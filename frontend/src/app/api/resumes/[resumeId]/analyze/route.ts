import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser } from '@/lib/auth';
import { HOUR_MS, rateLimit } from '@/lib/server/rate-limit';
import { assertValidUuid, authErrorResponse } from '@/lib/server/api-auth';
import { downloadResumeFromS3 } from '@/lib/server/services/resume.service';
import { extractPdfText } from '@/lib/server/services/pdf.service';
import { analyzeResume } from '@/lib/server/services/nemotron.service';
import { normalizeResumeAnalysis } from '@/lib/server/services/resume-normalizer.service';
import { getResumeById, updateResume } from '@/lib/server/services/store.service';

export const maxDuration = 60;

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ resumeId: string }> }
) {
  let resumeId = '';
  let userId = '';

  try {
    const user = await requireAuthenticatedUser();
    // One shared hourly budget for the paid AI calls.
    if (!rateLimit(`ai:${user.id}`, 20, HOUR_MS)) {
      return NextResponse.json({ error: 'Too many AI requests. Please try again in an hour.' }, { status: 429 });
    }
    userId = user.id;
    const params = await context.params;
    resumeId = assertValidUuid(params.resumeId, 'resumeId');

    const resume = await getResumeById(user.id, resumeId);
    if (!resume) {
      return NextResponse.json({ error: 'Resume not found.' }, { status: 404 });
    }

    await updateResume(user.id, resumeId, { status: 'processing' });

    let extractedText = resume.extracted_text;
    if (!extractedText) {
      const buffer = await downloadResumeFromS3(user.id, resume.s3_key, true);
      extractedText = await extractPdfText(buffer);
      await updateResume(user.id, resumeId, { extracted_text: extractedText });
    }

    const rawAnalysis = await analyzeResume(extractedText);
    const analysis = normalizeResumeAnalysis(rawAnalysis);

    await updateResume(user.id, resumeId, {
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
  } catch (error) {
    if (userId && resumeId) {
      await updateResume(userId, resumeId, { status: 'failed' }).catch(() => {});
    }
    return authErrorResponse(error, 'Analysis failed');
  }
}
