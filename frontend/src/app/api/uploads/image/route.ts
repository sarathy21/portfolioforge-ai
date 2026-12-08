import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser, UnauthorizedError } from '@/lib/auth';
import { IMAGE_EXT, MAX_IMAGE_BYTES, TOO_LARGE, validateImage } from '@/lib/image-upload';
import { HOUR_MS, rateLimit } from '@/lib/server/rate-limit';
import { isS3Configured, uploadPortfolioImage } from '@/lib/server/services/s3.service';

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
const SIGN_IN = 'Please sign in again to upload images.';

/** Lets the editor show "uploads aren't configured" before the user picks a file. */
export async function GET() {
  try {
    await requireAuthenticatedUser();
    return NextResponse.json({ configured: isS3Configured() });
  } catch (error) {
    if (error instanceof UnauthorizedError) return fail(SIGN_IN, 401);
    console.error('Upload config check failed:', error);
    return fail('Could not check image uploads.', 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuthenticatedUser();
    if (!isS3Configured()) return fail("Image uploads aren't configured on this server.", 503);
    // Cheap early exit (the multipart wrapper adds a little); the exact check on the bytes is in validateImage.
    if (Number(req.headers.get('content-length') ?? 0) > MAX_IMAGE_BYTES + 64 * 1024) return fail(TOO_LARGE, 413);
    if (!rateLimit(`upload:${user.id}`, 30, HOUR_MS)) return fail('Too many uploads. Please try again in an hour.', 429);

    let file: FormDataEntryValue | null = null;
    try {
      file = (await req.formData()).get('file');
    } catch {
      // Not multipart: handled below.
    }
    if (!(file instanceof File)) return fail('Send the image as a multipart form field named "file".', 400);

    const buffer = Buffer.from(await file.arrayBuffer());
    const check = validateImage(buffer);
    if (!check.ok) return fail(check.error, check.status);

    try {
      // The key is built from the user id and a random id only; the uploaded file name is never used.
      const { url } = await uploadPortfolioImage(user.id, buffer, IMAGE_EXT[check.kind], check.contentType);
      return NextResponse.json({ url }, { status: 201 });
    } catch (error) {
      // Storage errors name the bucket, key and IAM user, so they are logged here and never returned.
      console.error('Image upload to storage failed:', error);
      return fail('The image storage rejected the upload. Please try again later.', 502);
    }
  } catch (error) {
    if (error instanceof UnauthorizedError) return fail(SIGN_IN, 401);
    console.error('Image upload failed:', error);
    return fail('The upload failed. Please try again.', 500);
  }
}
