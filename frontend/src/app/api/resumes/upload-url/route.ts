import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser } from '@/lib/auth';
import { authErrorResponse } from '@/lib/server/api-auth';
import { generateResumeUploadUrl } from '@/lib/server/services/s3.service';

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuthenticatedUser();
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

    const { uploadUrl, objectKey } = await generateResumeUploadUrl(user.id, contentType);
    return NextResponse.json({ uploadUrl, objectKey });
  } catch (error) {
    return authErrorResponse(error, 'Internal server error while generating upload URL');
  }
}
