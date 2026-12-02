import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser } from '@/lib/auth';
import { authErrorResponse } from '@/lib/server/api-auth';
import { uploadResumeBufferToS3 } from '@/lib/server/services/s3.service';
import { createResume } from '@/lib/server/services/store.service';

export const maxDuration = 60;

const MAX_SIZE = 4 * 1024 * 1024;

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuthenticatedUser();
    const contentType = req.headers.get('content-type') || '';
    if (!contentType.includes('application/pdf')) {
      return NextResponse.json({ error: 'Invalid file type. Only PDFs are allowed.' }, { status: 400 });
    }

    const arrayBuffer = await req.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!buffer || buffer.length === 0) {
      return NextResponse.json({ error: 'Empty or invalid PDF payload.' }, { status: 400 });
    }
    if (buffer.length > MAX_SIZE) {
      return NextResponse.json({ error: 'File size exceeds the 5MB limit.' }, { status: 400 });
    }

    const rawName = req.headers.get('x-file-name');
    const originalFilename =
      rawName && rawName.trim() ? decodeURIComponent(rawName) : 'resume.pdf';

    const { objectKey } = await uploadResumeBufferToS3(user.id, buffer, 'application/pdf');

    const resumeRecord = await createResume(user.id, {
      s3_key: objectKey,
      original_filename: originalFilename,
      file_size: buffer.length,
      mime_type: 'application/pdf',
      status: 'uploaded',
    });

    return NextResponse.json({ resume: resumeRecord }, { status: 201 });
  } catch (error) {
    return authErrorResponse(error, 'Failed to upload resume');
  }
}
