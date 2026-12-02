import { NextRequest, NextResponse } from 'next/server';
import { generateResumeDownloadUrl } from '@/lib/server/services/s3.service';
import { DEFAULT_USER_ID } from '@/lib/server/services/store.service';

export async function POST(req: NextRequest) {
  try {
    const { objectKey } = await req.json();
    if (!objectKey) {
      return NextResponse.json({ error: 'objectKey is required' }, { status: 400 });
    }

    const downloadUrl = await generateResumeDownloadUrl(DEFAULT_USER_ID, objectKey);
    return NextResponse.json({ downloadUrl });
  } catch (error: any) {
    console.error('Error generating download URL:', error);
    if (error.message?.includes('Access denied')) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    return NextResponse.json({ error: 'Internal server error while generating download URL' }, { status: 500 });
  }
}
