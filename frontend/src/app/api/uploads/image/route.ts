import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser, UnauthorizedError } from '@/lib/auth';
import { authErrorResponse } from '@/lib/server/api-auth';
import { MAX_IMAGE_BYTES, validateImage } from '@/lib/image-upload';
import { HOUR_MS, rateLimit } from '@/lib/server/rate-limit';
import { isS3Configured, uploadPortfolioImage } from '@/lib/server/services/s3.service';

const NOT_CONFIGURED = 'Image uploads are not configured on this server.';

/** Lets the editor show "uploads not configured" before the user picks a file. */
export async function GET() {
  try {
    await requireAuthenticatedUser();
    return NextResponse.json({ configured: isS3Configured() });
  } catch (error) {
    return authErrorResponse(error, 'Failed to check uploads');
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuthenticatedUser();
    if (!isS3Configured()) {
      return NextResponse.json({ error: NOT_CONFIGURED }, { status: 503 });
    }
    // Cheap early exit; the real size check on the bytes is in validateImage.
    if (Number(req.headers.get('content-length') ?? 0) > MAX_IMAGE_BYTES + 64 * 1024) {
      return NextResponse.json({ error: 'The image is larger than 4 MB. Choose a smaller file.' }, { status: 413 });
    }
    if (!rateLimit(`upload:${user.id}`, 30, HOUR_MS)) {
      return NextResponse.json({ error: 'Too many uploads. Please try again in an hour.' }, { status: 429 });
    }

    let file: FormDataEntryValue | null = null;
    try {
      file = (await req.formData()).get('file');
    } catch {
      // Not multipart: handled below.
    }
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Send the image as a multipart form field named "file".' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const check = validateImage(buffer);
    if (!check.ok) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }

    // The key is built from the user id and a random id only; the uploaded file name is never used.
    const ext = check.kind === 'jpeg' ? 'jpg' : check.kind;
    const { url } = await uploadPortfolioImage(user.id, buffer, ext, check.contentType);
    return NextResponse.json({ url }, { status: 201 });
  } catch (error) {
    if (error instanceof UnauthorizedError) return authErrorResponse(error);
    // Storage errors can name the bucket or key, so they are logged, not returned.
    console.error('Image upload failed:', error);
    return NextResponse.json({ error: 'The upload failed. Please try again.' }, { status: 500 });
  }
}
