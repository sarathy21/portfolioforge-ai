import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

console.log({
  authMode: 'open (no authentication)',
  storageMode: 'local-json + aws-s3 (resumes)',
  awsRegionConfigured: !!process.env.AWS_REGION,
  s3BucketConfigured: !!process.env.AWS_S3_BUCKET,
});

import express, { Request, Response } from 'express';
import cors from 'cors';
import { generateResumeUploadUrl, generateResumeDownloadUrl, uploadResumeBufferToS3 } from './services/s3.service';
import { downloadResumeFromS3 } from './services/resume.service';
import { extractPdfText } from './services/pdf.service';
import { analyzeResume, ResumeAnalysisSchema } from './services/nemotron.service';
import { normalizeResumeAnalysis } from './services/resume-normalizer.service';
import { designPortfolio } from './services/portfolio-designer.service';
import { runCopilot } from './services/portfolio-copilot.service';
import { trackEvent, getPortfolioAnalyticsSummary } from './services/analytics.service';
import { PortfolioSpecificationSchema } from './schemas/portfolio-specification.schema';
import {
  DEFAULT_USER_ID,
  getProfile,
  updateProfile,
  listResumes,
  getResumeById,
  createResume,
  updateResume,
  deleteResume,
  listPortfolios,
  getPortfolioById,
  getPortfolioBySlug,
  createPortfolio,
  updatePortfolio,
  deletePortfolio,
} from './services/store.service';

const app = express();
const port = process.env.PORT || 4000;

const allowedOrigins = new Set([
  'http://localhost:3000',
  'http://localhost:3001',
  ...(process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',').map((o) => o.trim()) : []),
]);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.has(origin) || /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-file-name'],
}));

app.use(express.json());

app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'portfolioforge-api',
    auth: 'disabled',
  });
});

// Profile endpoints (open workspace)
app.get('/api/profile', (req: Request, res: Response) => {
  res.json({ profile: getProfile() });
});

app.put('/api/profile', (req: Request, res: Response) => {
  const { full_name, email, username } = req.body || {};
  const updated = updateProfile({
    ...(typeof full_name === 'string' && full_name.trim() ? { full_name: full_name.trim() } : {}),
    ...(typeof email === 'string' && email.trim() ? { email: email.trim() } : {}),
    ...(typeof username === 'string' && username.trim() ? { username: username.trim() } : {}),
  });
  res.json({ profile: updated });
});

// List & get resumes
app.get('/api/resumes', (req: Request, res: Response) => {
  res.json({ resumes: listResumes() });
});

app.get('/api/resumes/:resumeId', (req: Request, res: Response) => {
  const resume = getResumeById(req.params.resumeId as string);
  if (!resume) {
    return res.status(404).json({ error: 'Resume not found' });
  }
  res.json({ resume });
});

app.post(
  '/api/resumes/upload',
  express.raw({ type: 'application/pdf', limit: '5mb' }),
  async (req: Request, res: Response) => {
    try {
      const buffer = req.body as Buffer;
      if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
        return res.status(400).json({ error: 'Empty or invalid PDF payload.' });
      }

      const rawName = req.headers['x-file-name'];
      const originalFilename =
        typeof rawName === 'string' && rawName.trim()
          ? decodeURIComponent(rawName)
          : 'resume.pdf';

      const { objectKey } = await uploadResumeBufferToS3(DEFAULT_USER_ID, buffer, 'application/pdf');

      const resumeRecord = createResume({
        user_id: DEFAULT_USER_ID,
        s3_key: objectKey,
        original_filename: originalFilename,
        file_size: buffer.length,
        mime_type: 'application/pdf',
        status: 'uploaded',
      });

      res.status(201).json({ resume: resumeRecord });
    } catch (error: any) {
      console.error('Error uploading resume to S3:', error);
      res.status(500).json({ error: 'Failed to upload resume: ' + (error.message || 'Unknown error') });
    }
  }
);

app.post('/api/resumes/upload-url', async (req: Request, res: Response) => {
  try {
    const { fileName, contentType, fileSize } = req.body;

    if (contentType !== 'application/pdf') {
      return res.status(400).json({ error: 'Invalid file type. Only PDFs are allowed.' });
    }

    const MAX_SIZE = 5 * 1024 * 1024;
    if (!fileSize || fileSize > MAX_SIZE) {
      return res.status(400).json({ error: 'File size exceeds the 5MB limit.' });
    }

    if (!fileName || typeof fileName !== 'string' || !fileName.toLowerCase().endsWith('.pdf')) {
      return res.status(400).json({ error: 'Invalid file name.' });
    }

    const { uploadUrl, objectKey } = await generateResumeUploadUrl(DEFAULT_USER_ID, contentType);

    res.json({ uploadUrl, objectKey });
  } catch (error: any) {
    console.error('--- S3 PRESIGNED URL GENERATION ERROR ---');
    console.error('Error Name:', error.name);
    console.error('Error Message:', error.message);
    res.status(500).json({ error: 'Internal server error while generating upload URL' });
  }
});

app.post('/api/resumes/download-url', async (req: Request, res: Response) => {
  try {
    const { objectKey } = req.body;
    if (!objectKey) {
      return res.status(400).json({ error: 'objectKey is required' });
    }

    const downloadUrl = await generateResumeDownloadUrl(DEFAULT_USER_ID, objectKey);
    res.json({ downloadUrl });
  } catch (error: any) {
    console.error('Error generating download URL:', error);
    if (error.message.includes('Access denied')) {
      return res.status(403).json({ error: error.message });
    }
    res.status(500).json({ error: 'Internal server error while generating download URL' });
  }
});

app.post('/api/resumes', async (req: Request, res: Response) => {
  try {
    const { s3Key, originalFilename, fileSize, mimeType } = req.body;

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

    const expectedPrefix = `resumes/${DEFAULT_USER_ID}/`;
    if (!s3Key.startsWith(expectedPrefix)) {
      return res.status(403).json({ error: 'Access denied: Unauthorized object key prefix' });
    }

    const resumeRecord = createResume({
      user_id: DEFAULT_USER_ID,
      s3_key: s3Key,
      original_filename: originalFilename,
      file_size: fileSize,
      mime_type: mimeType,
      status: 'uploaded',
    });

    res.status(201).json({ resume: resumeRecord });
  } catch (error: any) {
    console.error('Error creating resume record:', error);
    res.status(500).json({ error: 'Internal server error while creating resume record' });
  }
});

app.post('/api/resumes/:resumeId/analyze', async (req: Request, res: Response) => {
  const resumeId = req.params.resumeId as string;

  try {
    const resume = getResumeById(resumeId);
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found.' });
    }

    updateResume(resumeId, { status: 'processing' });

    let extractedText = resume.extracted_text;
    if (!extractedText) {
      const buffer = await downloadResumeFromS3(resume.user_id || DEFAULT_USER_ID, resume.s3_key);
      extractedText = await extractPdfText(buffer);
      updateResume(resumeId, { extracted_text: extractedText });
    }

    const rawAnalysis = await analyzeResume(extractedText);
    const analysis = normalizeResumeAnalysis(rawAnalysis);

    updateResume(resumeId, {
      status: 'analyzed',
      analysis,
    });

    res.json({
      resumeId,
      status: 'analyzed',
      analysis,
      counts: {
        skills: analysis.skills.length,
        experience: analysis.experience.length,
        projects: analysis.projects.length,
        education: analysis.education.length,
      },
    });
  } catch (error: any) {
    console.error(`Error analyzing resume ${resumeId}:`, error);
    updateResume(resumeId, { status: 'failed' });
    res.status(500).json({ error: 'Analysis failed: ' + (error.message || 'Unknown error occurred') });
  }
});

app.delete('/api/resumes/:resumeId', async (req: Request, res: Response) => {
  const resumeId = req.params.resumeId as string;
  try {
    const existingResume = getResumeById(resumeId);
    if (!existingResume) {
      return res.status(404).json({ error: 'Resume not found' });
    }
    deleteResume(resumeId);
    res.status(200).json({ success: true });
  } catch (error: any) {
    console.error('Error deleting resume:', error);
    res.status(500).json({ error: 'Failed to delete resume: ' + (error.message || 'Unknown error') });
  }
});

// List & get portfolios
app.get('/api/portfolios', (req: Request, res: Response) => {
  res.json({ portfolios: listPortfolios() });
});

app.get('/api/portfolios/slug/:slug', (req: Request, res: Response) => {
  const portfolio = getPortfolioBySlug(req.params.slug as string);
  if (!portfolio) {
    return res.status(404).json({ error: 'Portfolio not found' });
  }
  res.json({ portfolio });
});

app.get('/api/portfolios/:portfolioId', (req: Request, res: Response) => {
  const portfolio = getPortfolioById(req.params.portfolioId as string);
  if (!portfolio) {
    return res.status(404).json({ error: 'Portfolio not found' });
  }
  res.json({ portfolio });
});

app.post('/api/portfolios/generate', async (req: Request, res: Response) => {
  const { resumeId, template, direction } = req.body || {};

  try {
    let targetResume = null;

    if (resumeId) {
      const resume = getResumeById(resumeId);
      if (!resume) {
        return res.status(404).json({ error: 'Requested resume not found.' });
      }
      if (resume.status !== 'analyzed') {
        return res.status(400).json({ error: 'Requested resume has not been fully analyzed yet.' });
      }
      targetResume = resume;
    } else {
      const analyzed = listResumes().filter((r) => r.status === 'analyzed');
      if (analyzed.length === 0) {
        return res.status(400).json({ error: 'No analyzed resume found. Please upload and analyze your resume first.' });
      }
      targetResume = analyzed[0];
    }

    const parsed = ResumeAnalysisSchema.safeParse(targetResume.analysis);
    if (!parsed.success) {
      return res.status(500).json({ error: 'Stored resume analysis is malformed or invalid.' });
    }

    const normalizedAnalysis = normalizeResumeAnalysis(parsed.data);
    const specification = await designPortfolio(normalizedAnalysis, {
      template,
      direction,
    });

    const profile = getProfile();
    const candidateName = normalizedAnalysis.personal?.name || profile.full_name || 'portfolio';
    const baseSlug =
      candidateName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'portfolio';

    let finalSlug = baseSlug;
    let attempt = 1;
    while (getPortfolioBySlug(finalSlug)) {
      attempt++;
      finalSlug = `${baseSlug}-${attempt}`;
    }

    const newPortfolio = createPortfolio({
      user_id: DEFAULT_USER_ID,
      resume_id: targetResume.id,
      slug: finalSlug,
      template: specification.template,
      content: {
        specification,
        resumeAnalysis: normalizedAnalysis,
      },
      is_published: false,
    });

    res.status(201).json({
      portfolio: newPortfolio,
      specification,
    });
  } catch (error: any) {
    console.error('Error generating portfolio:', error);
    res.status(500).json({ error: 'Failed to generate portfolio: ' + (error.message || 'Unknown error') });
  }
});

app.put('/api/portfolios/:portfolioId', async (req: Request, res: Response) => {
  const portfolioId = req.params.portfolioId as string;
  const { content } = req.body;

  try {
    if (!content || !content.specification || !content.resumeAnalysis) {
      return res.status(400).json({ error: 'Malformed payload: missing specification or resumeAnalysis' });
    }

    const existingPortfolio = getPortfolioById(portfolioId);
    if (!existingPortfolio) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }

    const parsedSpec = PortfolioSpecificationSchema.safeParse(content.specification);
    const parsedResume = ResumeAnalysisSchema.safeParse(content.resumeAnalysis);

    if (!parsedSpec.success) {
      return res.status(400).json({ error: 'Invalid specification', details: parsedSpec.error.issues });
    }
    if (!parsedResume.success) {
      return res.status(400).json({ error: 'Invalid resume data', details: parsedResume.error.issues });
    }

    const actualProjects = parsedResume.data.projects.map((p: any) => p.name);
    for (const fp of parsedSpec.data.featuredProjects) {
      if (!actualProjects.includes(fp)) {
        return res.status(400).json({ error: `Featured project "${fp}" does not exist in projects list.` });
      }
    }

    const updatedPortfolio = updatePortfolio(portfolioId, {
      content: {
        specification: parsedSpec.data,
        resumeAnalysis: parsedResume.data,
      },
      template: parsedSpec.data.template,
    });

    res.json({ portfolio: updatedPortfolio });
  } catch (error: any) {
    console.error('Error updating portfolio:', error);
    res.status(500).json({ error: 'Failed to update portfolio: ' + (error.message || 'Unknown error') });
  }
});

app.patch('/api/portfolios/:portfolioId/publish', async (req: Request, res: Response) => {
  const portfolioId = req.params.portfolioId as string;
  const { isPublished } = req.body;

  try {
    if (typeof isPublished !== 'boolean') {
      return res.status(400).json({ error: 'isPublished must be a boolean' });
    }

    const existingPortfolio = getPortfolioById(portfolioId);
    if (!existingPortfolio) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }

    if (isPublished) {
      const parsedSpec = PortfolioSpecificationSchema.safeParse(existingPortfolio.content?.specification);
      const parsedResume = ResumeAnalysisSchema.safeParse(existingPortfolio.content?.resumeAnalysis);
      if (!parsedSpec.success || !parsedResume.success) {
        return res.status(400).json({ error: 'Cannot publish portfolio with invalid data.' });
      }
    }

    const updatedPortfolio = updatePortfolio(portfolioId, { is_published: isPublished });
    res.json({ portfolio: updatedPortfolio });
  } catch (error: any) {
    console.error('Error publishing portfolio:', error);
    res.status(500).json({ error: 'Failed to publish portfolio: ' + (error.message || 'Unknown error') });
  }
});

app.delete('/api/portfolios/:portfolioId', async (req: Request, res: Response) => {
  const portfolioId = req.params.portfolioId as string;
  try {
    const existingPortfolio = getPortfolioById(portfolioId);
    if (!existingPortfolio) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }
    deletePortfolio(portfolioId);
    res.status(200).json({ success: true });
  } catch (error: any) {
    console.error('Error deleting portfolio:', error);
    res.status(500).json({ error: 'Failed to delete portfolio: ' + (error.message || 'Unknown error') });
  }
});

app.post('/api/portfolios/:portfolioId/regenerate', async (req: Request, res: Response) => {
  const portfolioId = req.params.portfolioId as string;

  try {
    const existingPortfolio = getPortfolioById(portfolioId);
    if (!existingPortfolio) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }

    if (!existingPortfolio.resume_id) {
      return res.status(400).json({ error: 'Cannot regenerate this portfolio because it is not linked to a source resume.' });
    }

    const resume = getResumeById(existingPortfolio.resume_id);
    if (!resume) {
      return res.status(404).json({ error: 'Linked resume not found.' });
    }

    if (resume.status !== 'analyzed') {
      return res.status(400).json({ error: 'Linked resume is not fully analyzed.' });
    }

    const parsed = ResumeAnalysisSchema.safeParse(resume.analysis);
    if (!parsed.success) {
      return res.status(500).json({ error: 'Stored resume analysis is malformed or invalid.' });
    }

    const normalizedAnalysis = normalizeResumeAnalysis(parsed.data);
    const specification = await designPortfolio(normalizedAnalysis);

    const updatedPortfolio = updatePortfolio(portfolioId, {
      template: specification.template,
      content: {
        specification,
        resumeAnalysis: normalizedAnalysis,
      },
    });

    res.status(200).json({
      portfolio: updatedPortfolio,
      specification,
    });
  } catch (error: any) {
    console.error('Error regenerating portfolio:', error);
    res.status(500).json({ error: 'Failed to regenerate portfolio: ' + (error.message || 'Unknown error') });
  }
});

app.post('/api/portfolios/:portfolioId/copilot', async (req: Request, res: Response) => {
  const portfolioId = req.params.portfolioId as string;
  const { action, target, currentContent, instruction } = req.body;
  const requestId = Math.random().toString(36).substring(2, 10);

  console.log(`[Copilot] request=${requestId} portfolio=${portfolioId} target=${target} action=${action}`);

  try {
    if (!action || !target) {
      return res.status(400).json({ error: 'action and target are required' });
    }

    const existingPortfolio = getPortfolioById(portfolioId);
    if (!existingPortfolio) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }

    const factualContext = existingPortfolio.content?.resumeAnalysis;
    if (!factualContext) {
      return res.status(400).json({ error: 'Cannot run copilot without factual resume context.' });
    }

    const suggestion = await runCopilot(action, target, currentContent || '', instruction || '', factualContext);
    res.status(200).json({ success: true, result: suggestion });
  } catch (error: any) {
    console.error(`[Copilot] request=${requestId} error="${error.message}"`);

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

    const portfolio = getPortfolioById(portfolioId);
    if (!portfolio || !portfolio.is_published) {
      return res.status(200).json({ success: true, ignored: true });
    }

    await trackEvent({
      portfolioId,
      eventType,
      visitorId,
      sessionId,
      path,
      referrer,
      deviceType,
      metadata,
    });

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Analytics tracking error:', error);
    res.status(200).json({ success: false });
  }
});

// Analytics Summary Endpoint (Open)
app.get('/api/analytics/:portfolioId', async (req: Request, res: Response) => {
  const portfolioId = req.params.portfolioId as string;
  const days = parseInt(req.query.days as string) || 30;

  try {
    const portfolio = getPortfolioById(portfolioId);
    if (!portfolio) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }

    const summary = await getPortfolioAnalyticsSummary(portfolioId, Number(days));
    return res.status(200).json(summary);
  } catch (error: any) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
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
