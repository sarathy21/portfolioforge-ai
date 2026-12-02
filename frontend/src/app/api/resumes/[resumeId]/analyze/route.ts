import { NextRequest, NextResponse } from 'next/server';
import { downloadResumeFromS3 } from '@/lib/server/services/resume.service';
import { extractPdfText } from '@/lib/server/services/pdf.service';
import { analyzeResume } from '@/lib/server/services/nemotron.service';
import { normalizeResumeAnalysis } from '@/lib/server/services/resume-normalizer.service';
import { DEFAULT_USER_ID, getResumeById, updateResume } from '@/lib/server/services/store.service';

export const maxDuration = 60;

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ resumeId: string }> }
) {
  const { resumeId } = await context.params;

  try {
    const resume = await getResumeById(resumeId);
    if (!resume) {
      return NextResponse.json({ error: 'Resume not found.' }, { status: 404 });
    }

    await updateResume(resumeId, { status: 'processing' });

    let extractedText = resume.extracted_text;
    if (!extractedText) {
      const buffer = await downloadResumeFromS3(resume.user_id || DEFAULT_USER_ID, resume.s3_key);
      extractedText = await extractPdfText(buffer);
      await updateResume(resumeId, { extracted_text: extractedText });
    }

    const rawAnalysis = await analyzeResume(extractedText);
    const analysis = normalizeResumeAnalysis(rawAnalysis);

    await updateResume(resumeId, {
      status: 'analyzed',
      analysis,
    });

    return NextResponse.json({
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
    await updateResume(resumeId, { status: 'failed' });
    return NextResponse.json(
      { error: 'Analysis failed: ' + (error.message || 'Unknown error occurred') },
      { status: 500 }
    );
  }
}
