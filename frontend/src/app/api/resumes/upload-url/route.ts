import { NextRequest, NextResponse } from 'next/server';
import { generateResumeUploadUrl } from '@/lib/server/services/s3.service';
import { DEFAULT_USER_ID } from '@/lib/server/services/store.service';

export async function POST(req: NextRequest) {
  try {
    const { fileName, contentType, fileSize } = await req.json();

    if (contentType !== 'application/pdf') {
      return NextResponse.json({ error: 'Invalid file type. Only PDFs are allowed.' }, { status: 400 });
    }

    const MAX_SIZE = 5 * 1024 * 1024;
    if (!fileSize || fileSize > MAX_SIZE) {
      return NextResponse.json({ error: 'File size exceeds the 5MB limit.' }, { status: 400 });
    }

    if (!fileName || typeof fileName !== 'string' || !fileName.toLowerCase().endsWith('.pdf')) {
      return NextResponse.json({ error: 'Invalid file name.' }, { status: 400 });
    }

    const { uploadUrl, objectKey } = await generateResumeUploadUrl(DEFAULT_USER_ID, contentType);
    return NextResponse.json({ uploadUrl, objectKey });
  } catch (error: any) {
    console.error('Error generating upload URL:', error);
    return NextResponse.json({ error: 'Internal server error while generating upload URL' }, { status: 500 });
  }
}
