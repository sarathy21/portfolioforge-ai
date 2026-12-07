import { NextRequest, NextResponse } from 'next/server';
import { IMAGE_FILE_RE, IMAGE_OWNER_RE, IMAGE_TYPES } from '@/lib/image-upload';
import { getPortfolioImage, isS3Configured } from '@/lib/server/services/s3.service';

const TYPE_BY_EXT: Record<string, string> = { jpg: IMAGE_TYPES.jpeg, png: IMAGE_TYPES.png, webp: IMAGE_TYPES.webp };

/**
 * Public: streams an uploaded portfolio image from the private bucket so published portfolios can show it.
 * Only resumes/<uuid>/images/<uuid>.<jpg|png|webp> can ever be read; the strict patterns below keep every
 * other object (resume PDFs in particular) out of reach.
 */
export async function GET(_req: NextRequest, context: { params: Promise<{ userId: string; file: string }> }) {
  const { userId, file } = await context.params;
  if (!IMAGE_OWNER_RE.test(userId) || !IMAGE_FILE_RE.test(file) || !isS3Configured()) {
    return NextResponse.json({ error: 'Image not found' }, { status: 404 });
  }
  try {
    const { body, contentLength } = await getPortfolioImage(userId, file);
    if (!body) return NextResponse.json({ error: 'Image not found' }, { status: 404 });
    return new NextResponse(body.transformToWebStream(), {
      headers: {
        // From the extension the upload route chose after reading the bytes, never from stored metadata.
        'Content-Type': TYPE_BY_EXT[file.split('.').pop()!],
        ...(contentLength ? { 'Content-Length': String(contentLength) } : {}),
        // File names are random and never reused, so the image can be cached for good.
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    const name = error instanceof Error ? error.name : '';
    if (name !== 'NoSuchKey') console.error('Image read failed:', name || 'unknown error');
    return NextResponse.json({ error: 'Image not found' }, { status: 404 });
  }
}
