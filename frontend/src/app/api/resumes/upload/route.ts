import { NextRequest, NextResponse } from 'next/server';
import { uploadResumeBufferToS3 } from '@/lib/server/services/s3.service';
import { DEFAULT_USER_ID, createResume } from '@/lib/server/services/store.service';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const arrayBuffer = await req.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!buffer || buffer.length === 0) {
      return NextResponse.json({ error: 'Empty or invalid PDF payload.' }, { status: 400 });
    }

    const rawName = req.headers.get('x-file-name');
    const originalFilename =
      rawName && rawName.trim() ? decodeURIComponent(rawName) : 'resume.pdf';

    const { objectKey } = await uploadResumeBufferToS3(DEFAULT_USER_ID, buffer, 'application/pdf');

    const resumeRecord = await createResume({
      user_id: DEFAULT_USER_ID,
      s3_key: objectKey,
      original_filename: originalFilename,
      file_size: buffer.length,
      mime_type: 'application/pdf',
      status: 'uploaded',
    });

    return NextResponse.json({ resume: resumeRecord }, { status: 201 });
  } catch (error: any) {
    console.error('Error uploading resume to S3:', error);
    return NextResponse.json(
      { error: 'Failed to upload resume: ' + (error.message || 'Unknown error') },
      { status: 500 }
    );
  }
}
