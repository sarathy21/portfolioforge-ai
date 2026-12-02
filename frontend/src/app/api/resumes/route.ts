import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser } from '@/lib/auth';
import { authErrorResponse } from '@/lib/server/api-auth';
import { isUserOwnedS3Key } from '@/lib/server/services/s3.service';
import { createResume, listResumes } from '@/lib/server/services/store.service';

export async function GET() {
  try {
    const user = await requireAuthenticatedUser();
    const resumes = await listResumes(user.id);
    return NextResponse.json({ resumes });
  } catch (error) {
    return authErrorResponse(error, 'Failed to list resumes');
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuthenticatedUser();
    const { s3Key, originalFilename, fileSize, mimeType } = await req.json();

    if (!s3Key || typeof s3Key !== 'string') {
      return NextResponse.json({ error: 's3Key is required and must be a string' }, { status: 400 });
    }
    if (!originalFilename || typeof originalFilename !== 'string') {
      return NextResponse.json({ error: 'originalFilename is required and must be a string' }, { status: 400 });
    }
    if (mimeType !== 'application/pdf') {
      return NextResponse.json({ error: 'Invalid mimeType. Only application/pdf is allowed.' }, { status: 400 });
    }
    const MAX_SIZE = 5 * 1024 * 1024;
    if (typeof fileSize !== 'number' || fileSize <= 0 || fileSize > MAX_SIZE) {
      return NextResponse.json({ error: 'Invalid fileSize. Must be between 1 byte and 5MB.' }, { status: 400 });
    }

    if (!isUserOwnedS3Key(user.id, s3Key)) {
      return NextResponse.json({ error: 'Access denied: Unauthorized object key prefix' }, { status: 403 });
    }

    const resumeRecord = await createResume(user.id, {
      s3_key: s3Key,
      original_filename: originalFilename,
      file_size: fileSize,
      mime_type: mimeType,
      status: 'uploaded',
    });

    return NextResponse.json({ resume: resumeRecord }, { status: 201 });
  } catch (error) {
    return authErrorResponse(error, 'Internal server error while creating resume record');
  }
}
