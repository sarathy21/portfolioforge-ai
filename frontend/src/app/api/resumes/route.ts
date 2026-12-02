import { NextRequest, NextResponse } from 'next/server';
import { DEFAULT_USER_ID, createResume, listResumes } from '@/lib/server/services/store.service';

export async function GET() {
  const resumes = await listResumes();
  return NextResponse.json({ resumes });
}

export async function POST(req: NextRequest) {
  try {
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

    const expectedPrefix = `resumes/${DEFAULT_USER_ID}/`;
    if (!s3Key.startsWith(expectedPrefix)) {
      return NextResponse.json({ error: 'Access denied: Unauthorized object key prefix' }, { status: 403 });
    }

    const resumeRecord = await createResume({
      user_id: DEFAULT_USER_ID,
      s3_key: s3Key,
      original_filename: originalFilename,
      file_size: fileSize,
      mime_type: mimeType,
      status: 'uploaded',
    });

    return NextResponse.json({ resume: resumeRecord }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating resume record:', error);
    return NextResponse.json({ error: 'Internal server error while creating resume record' }, { status: 500 });
  }
}
