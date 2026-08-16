import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

console.log({
  supabaseUrlConfigured: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
  supabaseAnonKeyConfigured: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  awsRegionConfigured: !!process.env.AWS_REGION,
  s3BucketConfigured: !!process.env.AWS_S3_BUCKET
});

if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
  console.error("FATAL: Supabase configuration is missing in backend environment.");
  process.exit(1);
}

import express, { Request, Response } from 'express';
import cors from 'cors';
import { createClient } from '@supabase/supabase-js';
import { generateResumeUploadUrl, generateResumeDownloadUrl } from './services/s3.service';
import { downloadResumeFromS3 } from './services/resume.service';
import { extractPdfText } from './services/pdf.service';
import { analyzeResume, ResumeAnalysisSchema } from './services/nemotron.service';
import { normalizeResumeAnalysis } from './services/resume-normalizer.service';
import { designPortfolio } from './services/portfolio-designer.service';
import { runCopilot } from './services/portfolio-copilot.service';
import { trackEvent, getPortfolioAnalyticsSummary } from './services/analytics.service';
import { PortfolioSpecificationSchema } from './schemas/portfolio-specification.schema';

const app = express();
const port = process.env.PORT || 4000;

// Supabase client for verifying JWT tokens in the backend
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());

// Middleware to verify Supabase Auth
async function requireAuth(req: Request, res: Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'UNAUTHORIZED', message: 'Your session has expired. Please sign in again.' });
  }

  const token = authHeader.split(' ')[1];
  const { data: { user }, error } = await supabase.auth.getUser(token);

  if (error || !user) {
    return res.status(401).json({ error: 'UNAUTHORIZED', message: 'Your session has expired. Please sign in again.' });
  }

  // Attach user and token to request for downstream handlers
  (req as any).user = user;
  (req as any).token = token;
  next();
}

app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'portfolioforge-api',
  });
});

app.post('/api/resumes/upload-url', requireAuth, async (req: Request, res: Response) => {
  try {
    const { fileName, contentType, fileSize } = req.body;
    const user = (req as any).user;

    // Validate Content-Type
    if (contentType !== 'application/pdf') {
      return res.status(400).json({ error: 'Invalid file type. Only PDFs are allowed.' });
    }

    // Validate File Size (max 5MB)
    const MAX_SIZE = 5 * 1024 * 1024;
    if (!fileSize || fileSize > MAX_SIZE) {
      return res.status(400).json({ error: 'File size exceeds the 5MB limit.' });
    }

    // Validate Filename
    if (!fileName || typeof fileName !== 'string' || !fileName.toLowerCase().endsWith('.pdf')) {
      return res.status(400).json({ error: 'Invalid file name.' });
    }

    const { uploadUrl, objectKey } = await generateResumeUploadUrl(user.id, contentType);

    res.json({ uploadUrl, objectKey });
  } catch (error: any) {
    console.error('--- S3 PRESIGNED URL GENERATION ERROR ---');
    console.error('Error Name:', error.name);
    console.error('Error Message:', error.message);
    console.error('AWS Region:', process.env.AWS_REGION);
    console.error('AWS Bucket Configured:', !!process.env.AWS_S3_BUCKET);
    console.error('AWS Credentials Configured:', !!process.env.AWS_ACCESS_KEY_ID && !!process.env.AWS_SECRET_ACCESS_KEY);
    console.error('HTTP Status:', error.$metadata?.httpStatusCode || error.statusCode || 'N/A');
    console.error('-------------------------------------------');
    res.status(500).json({ error: 'Internal server error while generating upload URL' });
  }
});

app.post('/api/resumes/download-url', requireAuth, async (req: Request, res: Response) => {
  try {
    const { objectKey } = req.body;
    const user = (req as any).user;

    if (!objectKey) {
      return res.status(400).json({ error: 'objectKey is required' });
    }

    const downloadUrl = await generateResumeDownloadUrl(user.id, objectKey);
    res.json({ downloadUrl });
  } catch (error: any) {
    console.error('Error generating download URL:', error);
    if (error.message.includes('Access denied')) {
      return res.status(403).json({ error: error.message });
    }
    res.status(500).json({ error: 'Internal server error while generating download URL' });
  }
});

app.post('/api/resumes', requireAuth, async (req: Request, res: Response) => {
  try {
    const { s3Key, originalFilename, fileSize, mimeType } = req.body;
    const user = (req as any).user;

    // Validate inputs
    if (!s3Key || typeof s3Key !== 'string') {
      return res.status(400).json({ error: 's3Key is required and must be a string' });
    }
    if (!originalFilename || typeof originalFilename !== 'string') {
      return res.status(400).json({ error: 'originalFilename is required and must be a string' });
    }
    if (mimeType !== 'application/pdf') {
      return res.status(400).json({ error: 'Invalid mimeType. Only application/pdf is allowed.' });
    }
    const MAX_SIZE = 5 * 1024 * 1024;
    if (typeof fileSize !== 'number' || fileSize <= 0 || fileSize > MAX_SIZE) {
      return res.status(400).json({ error: 'Invalid fileSize. Must be between 1 byte and 5MB.' });
    }

    // Validate ownership via S3 key prefix
    const expectedPrefix = `resumes/${user.id}/`;
    if (!s3Key.startsWith(expectedPrefix)) {
      return res.status(403).json({ error: 'Access denied: Unauthorized object key prefix' });
    }

    // Create a user-scoped Supabase client to satisfy RLS
    const authSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: { Authorization: `Bearer ${(req as any).token}` }
        }
      }
    );

    // Insert into Supabase
    const { data: resumeRecord, error: insertError } = await authSupabase
      .from('resumes')
      .insert({
        user_id: user.id,
        s3_key: s3Key,
        original_filename: originalFilename,
        file_size: fileSize,
        mime_type: mimeType,
        status: 'uploaded'
      })
      .select()
      .single();

    if (insertError) {
      console.error('Database Insertion Error:', insertError);
      // We must not silently report success if DB fails
      return res.status(500).json({ error: 'Failed to persist resume metadata to database: ' + insertError.message });
    }

    res.status(201).json({ resume: resumeRecord });
  } catch (error: any) {
    console.error('Error creating resume record:', error);
    res.status(500).json({ error: 'Internal server error while creating resume record' });
  }
});

app.post('/api/resumes/:resumeId/analyze', requireAuth, async (req: Request, res: Response) => {
  const { resumeId } = req.params;
  const user = (req as any).user;

  try {
    // Create a user-scoped Supabase client to satisfy RLS
    const authSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: { Authorization: `Bearer ${(req as any).token}` }
        }
      }
    );

    // 1. Load resume and verify ownership
    const { data: resume, error: fetchError } = await authSupabase
      .from('resumes')
      .select('*')
      .eq('id', resumeId)
      .eq('user_id', user.id)
      .single();

    if (fetchError || !resume) {
      return res.status(404).json({ error: 'Resume not found or access denied.' });
    }

    // 2. Set status to processing
    await authSupabase.from('resumes').update({ status: 'processing' }).eq('id', resumeId);

    // 3. Download from S3 & Extract Text
    let extractedText = resume.extracted_text;
    
    // Only re-extract if it wasn't already successfully extracted in a previous failed attempt
    if (!extractedText) {
      const buffer = await downloadResumeFromS3(user.id, resume.s3_key);
      extractedText = await extractPdfText(buffer);
      
      // Save it immediately so it is retained if Nemotron fails
      await authSupabase.from('resumes').update({ extracted_text: extractedText }).eq('id', resumeId);
    }

    // 4. Send to Nemotron
    const rawAnalysis = await analyzeResume(extractedText);

    // 5. Normalize analysis
    const analysis = normalizeResumeAnalysis(rawAnalysis);

    // 6. Save structured data and mark as analyzed
    const { error: finalUpdateError } = await authSupabase
      .from('resumes')
      .update({
        status: 'analyzed',
        analysis: analysis
      })
      .eq('id', resumeId);

    if (finalUpdateError) {
      throw new Error('Failed to save analysis to database: ' + finalUpdateError.message);
    }

    // Return the response as requested
    res.json({
      resumeId,
      status: 'analyzed',
      analysis,
      counts: {
        skills: analysis.skills.length,
        experience: analysis.experience.length,
        projects: analysis.projects.length,
        education: analysis.education.length
      }
    });

  } catch (error: any) {
    console.error(`Error analyzing resume ${resumeId}:`, error);

    // Determine if we managed to extract text before failing
    // If the error originated from analyzeResume, we might still have extracted text in memory.
    // However, tracking that precisely in a catch block requires local variable scoping.
    // Since we throw inside the try, we can't easily access `extractedText` here unless it was declared outside.
    // A safe fallback: just mark as failed. The next retry will fetch from S3 again if needed, 
    // or we can structure the catch safely.
    
    // Let's just update the status to failed.
    const authSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: { Authorization: `Bearer ${(req as any).token}` }
        }
      }
    );
    await authSupabase.from('resumes').update({ status: 'failed' }).eq('id', resumeId);
    
    res.status(500).json({ error: 'Analysis failed: ' + (error.message || 'Unknown error occurred') });
  }
});

app.post('/api/portfolios/generate', requireAuth, async (req: Request, res: Response) => {
  const user = (req as any).user;
  const { resumeId, template, direction } = req.body || {};
  
  try {
    const authSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: { Authorization: `Bearer ${(req as any).token}` }
        }
      }
    );

    let targetResume = null;

    if (resumeId) {
      // 1. Fetch specific resume
      const { data: resume, error: fetchError } = await authSupabase
        .from('resumes')
        .select('*')
        .eq('id', resumeId)
        .eq('user_id', user.id)
        .single();
        
      if (fetchError || !resume) {
        return res.status(404).json({ error: 'Requested resume not found or access denied.' });
      }
      if (resume.status !== 'analyzed') {
        return res.status(400).json({ error: 'Requested resume has not been fully analyzed yet.' });
      }
      targetResume = resume;
    } else {
      // 2. Fetch the latest analyzed resume as fallback
      const { data: resumes, error: fetchError } = await authSupabase
        .from('resumes')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'analyzed')
        .order('created_at', { ascending: false })
        .limit(1);

      if (fetchError || !resumes || resumes.length === 0) {
        return res.status(400).json({ error: 'No analyzed resume found. Please upload and analyze your resume first.' });
      }
      targetResume = resumes[0];
    }

    // 3. Validate existing analysis
    const parsed = ResumeAnalysisSchema.safeParse(targetResume.analysis);
    if (!parsed.success) {
      return res.status(500).json({ error: 'Stored resume analysis is malformed or invalid.' });
    }

    // 4. Normalize
    const normalizedAnalysis = normalizeResumeAnalysis(parsed.data);

    // 5. Generate Portfolio Specification via Nemotron
    const specification = await designPortfolio(normalizedAnalysis, {
      template: template,
      direction: direction
    });

    // 6. Generate Slug
    // We fetch user profile for name, or fallback to something derived from email/id
    const { data: profile } = await authSupabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .single();

    let baseSlug = (profile?.full_name || user.email?.split('@')[0] || 'portfolio').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    let finalSlug = baseSlug;
    let attempt = 1;
    
    while (true) {
      const { data: existingSlug } = await authSupabase
        .from('portfolios')
        .select('id')
        .eq('slug', finalSlug)
        .maybeSingle();
        
      if (!existingSlug) break; // Slug is available
      
      attempt++;
      finalSlug = `${baseSlug}-${attempt}`;
    }

    // 7. Insert Portfolio
    const { data: newPortfolio, error: insertError } = await authSupabase
      .from('portfolios')
      .insert({
        user_id: user.id,
        resume_id: targetResume.id,
        slug: finalSlug,
        template: specification.template,
        content: {
          specification: specification,
          resumeAnalysis: normalizedAnalysis
        },
        is_published: false
      })
      .select()
      .single();

    if (insertError) {
      throw new Error('Failed to create portfolio record: ' + insertError.message);
    }

    res.status(201).json({
      portfolio: newPortfolio,
      specification: specification
    });

  } catch (error: any) {
    console.error('Error generating portfolio:', error);
    res.status(500).json({ error: 'Failed to generate portfolio: ' + (error.message || 'Unknown error') });
  }
});

// Update portfolio endpoint
app.put('/api/portfolios/:portfolioId', requireAuth, async (req: Request, res: Response) => {
  const { portfolioId } = req.params;
  const user = (req as any).user;
  const { content } = req.body;

  try {
    if (!content || !content.specification || !content.resumeAnalysis) {
      return res.status(400).json({ error: 'Malformed payload: missing specification or resumeAnalysis' });
    }

    const authSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: { Authorization: `Bearer ${(req as any).token}` }
        }
      }
    );

    // 1. Verify ownership
    const { data: existingPortfolio, error: fetchError } = await authSupabase
      .from('portfolios')
      .select('id, user_id')
      .eq('id', portfolioId)
      .single();

    if (fetchError || !existingPortfolio) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }

    if (existingPortfolio.user_id !== user.id) {
      return res.status(403).json({ error: 'Unauthorized to update this portfolio' });
    }

    // 2. Validate content with Zod
    const parsedSpec = PortfolioSpecificationSchema.safeParse(content.specification);
    const parsedResume = ResumeAnalysisSchema.safeParse(content.resumeAnalysis);

    if (!parsedSpec.success) {
      return res.status(400).json({ error: 'Invalid specification', details: parsedSpec.error.issues });
    }
    if (!parsedResume.success) {
      return res.status(400).json({ error: 'Invalid resume data', details: parsedResume.error.issues });
    }

    // 3. Verify featured projects exist
    const actualProjects = parsedResume.data.projects.map((p: any) => p.name);
    for (const fp of parsedSpec.data.featuredProjects) {
      if (!actualProjects.includes(fp)) {
        return res.status(400).json({ error: `Featured project "${fp}" does not exist in projects list.` });
      }
    }

    // 4. Update
    const { data: updatedPortfolio, error: updateError } = await authSupabase
      .from('portfolios')
      .update({
        content: {
          specification: parsedSpec.data,
          resumeAnalysis: parsedResume.data
        },
        template: parsedSpec.data.template
      })
      .eq('id', portfolioId)
      .select()
      .single();

    if (updateError) {
      throw new Error('Database update failed: ' + updateError.message);
    }

    res.json({ portfolio: updatedPortfolio });
  } catch (error: any) {
    console.error('Error updating portfolio:', error);
    res.status(500).json({ error: 'Failed to update portfolio: ' + (error.message || 'Unknown error') });
  }
});

// Publish endpoint
app.patch('/api/portfolios/:portfolioId/publish', requireAuth, async (req: Request, res: Response) => {
  const { portfolioId } = req.params;
  const user = (req as any).user;
  const { isPublished } = req.body;

  try {
    if (typeof isPublished !== 'boolean') {
      return res.status(400).json({ error: 'isPublished must be a boolean' });
    }

    const authSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: { Authorization: `Bearer ${(req as any).token}` }
        }
      }
    );

    // 1. Verify ownership and fetch current content
    const { data: existingPortfolio, error: fetchError } = await authSupabase
      .from('portfolios')
      .select('id, user_id, content')
      .eq('id', portfolioId)
      .single();

    if (fetchError || !existingPortfolio) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }

    if (existingPortfolio.user_id !== user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    // 2. Validate content before publishing
    if (isPublished) {
      const parsedSpec = PortfolioSpecificationSchema.safeParse(existingPortfolio.content?.specification);
      const parsedResume = ResumeAnalysisSchema.safeParse(existingPortfolio.content?.resumeAnalysis);

      if (!parsedSpec.success || !parsedResume.success) {
        return res.status(400).json({ error: 'Cannot publish portfolio with invalid data.' });
      }
    }

    // 3. Update publish state
    const { data: updatedPortfolio, error: updateError } = await authSupabase
      .from('portfolios')
      .update({ is_published: isPublished })
      .eq('id', portfolioId)
      .select()
      .single();

    if (updateError) {
      throw new Error('Database update failed: ' + updateError.message);
    }

    res.json({ portfolio: updatedPortfolio });
  } catch (error: any) {
    console.error('Error publishing portfolio:', error);
    res.status(500).json({ error: 'Failed to publish portfolio: ' + (error.message || 'Unknown error') });
  }
});

// Delete portfolio endpoint
app.delete('/api/portfolios/:portfolioId', requireAuth, async (req: Request, res: Response) => {
  const { portfolioId } = req.params;
  const user = (req as any).user;

  try {
    const authSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: { Authorization: `Bearer ${(req as any).token}` }
        }
      }
    );

    // 1. Verify ownership
    const { data: existingPortfolio, error: fetchError } = await authSupabase
      .from('portfolios')
      .select('id, user_id')
      .eq('id', portfolioId)
      .single();

    if (fetchError || !existingPortfolio) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }

    if (existingPortfolio.user_id !== user.id) {
      return res.status(403).json({ error: 'Unauthorized to delete this portfolio' });
    }

    // 2. Delete
    const { error: deleteError } = await authSupabase
      .from('portfolios')
      .delete()
      .eq('id', portfolioId);

    if (deleteError) {
      throw new Error('Database deletion failed: ' + deleteError.message);
    }

    res.status(200).json({ success: true });
  } catch (error: any) {
    console.error('Error deleting portfolio:', error);
    res.status(500).json({ error: 'Failed to delete portfolio: ' + (error.message || 'Unknown error') });
  }
});

// Regenerate portfolio endpoint
app.post('/api/portfolios/:portfolioId/regenerate', requireAuth, async (req: Request, res: Response) => {
  const { portfolioId } = req.params;
  const user = (req as any).user;

  try {
    const authSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: { Authorization: `Bearer ${(req as any).token}` }
        }
      }
    );

    // 1. Verify ownership and get resume_id
    const { data: existingPortfolio, error: fetchError } = await authSupabase
      .from('portfolios')
      .select('id, user_id, resume_id')
      .eq('id', portfolioId)
      .single();

    if (fetchError || !existingPortfolio) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }

    if (existingPortfolio.user_id !== user.id) {
      return res.status(403).json({ error: 'Unauthorized to regenerate this portfolio' });
    }

    if (!existingPortfolio.resume_id) {
      return res.status(400).json({ error: 'Cannot regenerate this portfolio because it is not linked to a source resume.' });
    }

    // 2. Load linked resume
    const { data: resume, error: resumeFetchError } = await authSupabase
      .from('resumes')
      .select('id, user_id, status, analysis')
      .eq('id', existingPortfolio.resume_id)
      .single();

    if (resumeFetchError || !resume) {
      return res.status(404).json({ error: 'Linked resume not found or access denied.' });
    }
    
    if (resume.user_id !== user.id) {
      return res.status(403).json({ error: 'Unauthorized: you do not own the linked resume.' });
    }

    if (resume.status !== 'analyzed') {
      return res.status(400).json({ error: 'Linked resume is not fully analyzed.' });
    }

    // 3. Validate existing analysis
    const parsed = ResumeAnalysisSchema.safeParse(resume.analysis);
    if (!parsed.success) {
      return res.status(500).json({ error: 'Stored resume analysis is malformed or invalid.' });
    }

    // 4. Normalize
    const normalizedAnalysis = normalizeResumeAnalysis(parsed.data);

    // 5. Generate Portfolio Specification via Nemotron
    const specification = await designPortfolio(normalizedAnalysis);

    // 6. Update Portfolio
    const { data: updatedPortfolio, error: updateError } = await authSupabase
      .from('portfolios')
      .update({
        template: specification.template,
        content: {
          specification: specification,
          resumeAnalysis: normalizedAnalysis
        }
      })
      .eq('id', portfolioId)
      .select()
      .single();

    if (updateError) {
      throw new Error('Database update failed: ' + updateError.message);
    }

    res.status(200).json({
      portfolio: updatedPortfolio,
      specification: specification
    });

  } catch (error: any) {
    console.error('Error regenerating portfolio:', error);
    res.status(500).json({ error: 'Failed to regenerate portfolio: ' + (error.message || 'Unknown error') });
  }
});

// Copilot endpoint
app.post('/api/portfolios/:portfolioId/copilot', requireAuth, async (req: Request, res: Response) => {
  const { portfolioId } = req.params;
  const user = (req as any).user;
  const { action, target, currentContent, instruction } = req.body;
  const requestId = Math.random().toString(36).substring(2, 10);

  console.log(`[Copilot] request=${requestId} portfolio=${portfolioId} target=${target} action=${action}`);

  try {
    if (!action || !target) {
      console.log(`[Copilot] request=${requestId} validation=failed reason="Missing action or target"`);
      return res.status(400).json({ error: 'action and target are required' });
    }

    console.log(`[Copilot] request=${requestId} auth=success user=${user.id}`);

    const authSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: { Authorization: `Bearer ${(req as any).token}` }
        }
      }
    );

    // 1. Verify ownership and get resumeAnalysis
    const { data: existingPortfolio, error: fetchError } = await authSupabase
      .from('portfolios')
      .select('id, user_id, content')
      .eq('id', portfolioId)
      .single();

    if (fetchError || !existingPortfolio) {
      console.log(`[Copilot] request=${requestId} portfolio=failed reason="Not found"`);
      return res.status(404).json({ error: 'Portfolio not found' });
    }

    if (existingPortfolio.user_id !== user.id) {
      console.log(`[Copilot] request=${requestId} portfolio=failed reason="Unauthorized ownership"`);
      return res.status(403).json({ error: 'Unauthorized to use copilot on this portfolio' });
    }
    
    console.log(`[Copilot] request=${requestId} portfolio=success`);

    const factualContext = existingPortfolio.content?.resumeAnalysis;
    if (!factualContext) {
      console.log(`[Copilot] request=${requestId} resumeAnalysis=failed reason="No factual context"`);
      return res.status(400).json({ error: 'Cannot run copilot without factual resume context.' });
    }

    console.log(`[Copilot] request=${requestId} resumeAnalysis=success`);

    // 2. Run Copilot Service
    const provider = process.env.AI_PROVIDER || 'nemotron';
    console.log(`[Copilot] request=${requestId} provider=${provider}`);

    const suggestion = await runCopilot(action, target, currentContent || '', instruction || '', factualContext);

    console.log(`[Copilot] request=${requestId} response=received validation=success`);
    res.status(200).json({ success: true, result: suggestion });
  } catch (error: any) {
    console.error(`[Copilot] request=${requestId} error="${error.message}"`);
    
    // Map specific AI errors to frontend safe responses
    if (error.message.includes('AI_TIMEOUT')) {
      return res.status(504).json({ error: 'AI_TIMEOUT', message: 'The AI service timed out.' });
    }
    if (error.message.includes('AI_INVALID_RESPONSE')) {
      return res.status(422).json({ error: 'AI_INVALID_RESPONSE', message: 'The AI returned an invalid suggestion.' });
    }
    if (error.status === 429 || error.message.includes('429')) {
      return res.status(429).json({ error: 'AI_RATE_LIMIT', message: 'AI service is temporarily busy.' });
    }

    res.status(500).json({ error: 'Copilot failed: ' + (error.message || 'Unknown error') });
  }
});

// Analytics Ingestion Endpoint (Public)
app.post('/api/analytics/events', async (req: Request, res: Response) => {
  const { portfolioId, eventType, visitorId, sessionId, path, referrer, deviceType, metadata } = req.body;

  try {
    if (!portfolioId || !eventType || !visitorId || !sessionId) {
      return res.status(400).json({ error: 'Missing required analytics fields' });
    }

    const authSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    // Verify portfolio is published (only track published portfolios for public events)
    const { data: portfolio, error: fetchError } = await authSupabase
      .from('portfolios')
      .select('is_published')
      .eq('id', portfolioId)
      .single();

    if (fetchError || !portfolio || !portfolio.is_published) {
      // Return 200 silently to not break the client, but don't record
      return res.status(200).json({ success: true, ignored: true });
    }

    await trackEvent({
      portfolioId, eventType, visitorId, sessionId, path, referrer, deviceType, metadata
    });

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Analytics tracking error:', error);
    // Never fail the client for analytics
    res.status(200).json({ success: false }); 
  }
});

// Analytics Summary Endpoint (Authenticated)
app.get('/api/analytics/:portfolioId', requireAuth, async (req: Request, res: Response) => {
  const user = (req as any).user;
  const { portfolioId } = req.params;
  const days = parseInt(req.query.days as string) || 30;

  try {
    const authSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${(req as any).token}` } } }
    );

    // Verify ownership
    if (portfolioId) {
      const { data: portfolio } = await authSupabase
        .from('portfolios')
        .select('user_id')
        .eq('id', portfolioId)
        .single();
        
      if (!portfolio || portfolio.user_id !== user.id) {
        return res.status(403).json({ error: 'Unauthorized' });
      }
      
      const summary = await getPortfolioAnalyticsSummary(portfolioId as string, Number(days));
      return res.status(200).json(summary);
    } 
    
    // Otherwise, get analytics for all user's portfolios (aggregated for overview)
    const { data: portfolios } = await authSupabase
      .from('portfolios')
      .select('id')
      .eq('user_id', user.id);
      
    if (!portfolios || portfolios.length === 0) {
      return res.status(200).json({ totalViews: 0, uniqueVisitors: 0, totalClicks: 0, timeseries: [], topProjects: [], trafficSources: [] });
    }

    // For V1, if multiple portfolios, just return the summary for the most recently created or aggregated
    // To keep it simple, we'll aggregate all.
    let totalViews = 0;
    let uniqueVisitors = 0;
    let totalClicks = 0;
    
    // Simplistic aggregation across multiple portfolios for dashboard
    for (const p of portfolios) {
      const pSummary = await getPortfolioAnalyticsSummary(p.id, days);
      totalViews += pSummary?.totalViews || 0;
      uniqueVisitors += pSummary?.uniqueVisitors || 0;
      totalClicks += pSummary?.totalClicks || 0;
    }
    
    // For timeseries/projects we might want a unified view, but for now we just return top-level stats
    res.status(200).json({
      totalViews,
      uniqueVisitors,
      totalClicks,
      timeseries: [], // To do: merge timeseries
      topProjects: [],
      trafficSources: []
    });
    
  } catch (error: any) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// Delete resume endpoint
app.delete('/api/resumes/:resumeId', requireAuth, async (req: Request, res: Response) => {
  const { resumeId } = req.params;
  const user = (req as any).user;

  try {
    const authSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: { Authorization: `Bearer ${(req as any).token}` }
        }
      }
    );

    // 1. Verify ownership
    const { data: existingResume, error: fetchError } = await authSupabase
      .from('resumes')
      .select('id, user_id, s3_key')
      .eq('id', resumeId)
      .single();

    if (fetchError || !existingResume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    if (existingResume.user_id !== user.id) {
      return res.status(403).json({ error: 'Unauthorized to delete this resume' });
    }

    // 2. Delete from DB (ON DELETE SET NULL ensures portfolios aren't cascade deleted)
    const { error: deleteError } = await authSupabase
      .from('resumes')
      .delete()
      .eq('id', resumeId);

    if (deleteError) {
      throw new Error('Database deletion failed: ' + deleteError.message);
    }

    // NOTE: Ideally we'd also delete the object from S3 here to save space,
    // but the S3 service methods provided in `s3.service.ts` don't seem to include delete.
    // For now, we rely on the DB deletion.

    res.status(200).json({ success: true });
  } catch (error: any) {
    console.error('Error deleting resume:', error);
    res.status(500).json({ error: 'Failed to delete resume: ' + (error.message || 'Unknown error') });
  }
});

const server = app.listen(port as number, '0.0.0.0', () => {
  console.log(`Backend server is running on port ${port}`);
});

server.on('error', (err: any) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. Please kill the existing process or use a different port.`);
    process.exit(1);
  } else {
    console.error('Server error:', err);
  }
});
