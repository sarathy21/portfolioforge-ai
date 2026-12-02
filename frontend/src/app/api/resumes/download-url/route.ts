import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser } from '@/lib/auth';
import { authErrorResponse } from '@/lib/server/api-auth';
import { generateResumeDownloadUrl } from '@/lib/server/services/s3.service';
import { getResumeByS3Key } from '@/lib/server/services/store.service';

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuthenticatedUser();
    const { objectKey } = await req.json();
    if (!objectKey || typeof objectKey !== 'string') {
      return NextResponse.json({ error: 'objectKey is required' }, { status: 400 });
    }

    // Verify DB ownership (supports both user-prefixed keys and migrated legacy keys)
    const ownedResume = await getResumeByS3Key(user.id, objectKey);
    if (!ownedResume) {
      return NextResponse.json({ error: 'Access denied: Unauthorized object key' }, { status: 403 });
    }

    const downloadUrl = await generateResumeDownloadUrl(user.id, objectKey, true);
    return NextResponse.json({ downloadUrl });
  } catch (error) {
    return authErrorResponse(error, 'Internal server error while generating download URL');
  }
}
