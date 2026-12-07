import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import crypto from 'crypto';

let s3ClientInstance: S3Client | null = null;

export function getS3Client() {
  if (!s3ClientInstance) {
    s3ClientInstance = new S3Client({
      region: process.env.AWS_REGION!,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
      },
    });
  }
  return s3ClientInstance;
}

export function getBucketName() {
  return process.env.AWS_S3_BUCKET!;
}

export function isS3Configured(): boolean {
  const e = process.env;
  return Boolean(e.AWS_REGION && e.AWS_ACCESS_KEY_ID && e.AWS_SECRET_ACCESS_KEY && e.AWS_S3_BUCKET);
}

export function _setTestS3Client(client: S3Client | null): void {
  s3ClientInstance = client;
}

// Images live under resumes/<userId>/images/ because the app's IAM user may only write and read resumes/*.
// The bucket stays private; /api/images/<userId>/<file> streams them (see app/api/images).
const imageKey = (userId: string, file: string) => `resumes/${userId}/images/${file}`;

/** Stores a portfolio image under the user's prefix with a random name and returns the app path that serves it. */
export async function uploadPortfolioImage(userId: string, buffer: Buffer, ext: string, contentType: string) {
  if (!userId) {
    throw new Error('Access denied: Missing authenticated user ID');
  }
  const file = `${crypto.randomUUID()}.${ext}`;
  await getS3Client().send(
    new PutObjectCommand({
      Bucket: getBucketName(),
      Key: imageKey(userId, file),
      Body: buffer,
      ContentType: contentType,
    })
  );
  return { url: `/api/images/${userId}/${file}` };
}

/** Reads a stored portfolio image. The caller must have validated `userId` and `file` (IMAGE_OWNER_RE, IMAGE_FILE_RE). */
export async function getPortfolioImage(userId: string, file: string) {
  const { Body, ContentLength } = await getS3Client().send(new GetObjectCommand({ Bucket: getBucketName(), Key: imageKey(userId, file) }));
  return { body: Body, contentLength: ContentLength };
}

export function isUserOwnedS3Key(userId: string, objectKey: string): boolean {
  return Boolean(userId && objectKey.startsWith(`resumes/${userId}/`));
}

/**
 * Generates a presigned URL for an authenticated user to upload their resume directly to S3.
 */
export async function generateResumeUploadUrl(userId: string, contentType: string) {
  if (!userId) {
    throw new Error('Access denied: Missing authenticated user ID');
  }
  const uniqueId = crypto.randomUUID();
  const objectKey = `resumes/${userId}/${uniqueId}.pdf`;

  const command = new PutObjectCommand({
    Bucket: getBucketName(),
    Key: objectKey,
    ContentType: contentType,
  });

  const uploadUrl = await getSignedUrl(getS3Client(), command, { expiresIn: 300 });
  return { uploadUrl, objectKey };
}

/**
 * Uploads a resume buffer directly to S3 under the authenticated user's prefix.
 */
export async function uploadResumeBufferToS3(userId: string, buffer: Buffer, contentType: string) {
  if (!userId) {
    throw new Error('Access denied: Missing authenticated user ID');
  }
  const uniqueId = crypto.randomUUID();
  const objectKey = `resumes/${userId}/${uniqueId}.pdf`;

  const command = new PutObjectCommand({
    Bucket: getBucketName(),
    Key: objectKey,
    Body: buffer,
    ContentType: contentType,
  });

  await getS3Client().send(command);
  return { objectKey };
}

/**
 * Generates a short-lived presigned URL to download a resume after ownership is verified.
 */
export async function generateResumeDownloadUrl(
  userId: string,
  objectKey: string,
  verifiedDbOwnership = false
) {
  if (!verifiedDbOwnership && !isUserOwnedS3Key(userId, objectKey)) {
    throw new Error('Access denied: Unauthorized object key');
  }

  const command = new GetObjectCommand({
    Bucket: getBucketName(),
    Key: objectKey,
  });

  const downloadUrl = await getSignedUrl(getS3Client(), command, { expiresIn: 300 });
  return downloadUrl;
}
