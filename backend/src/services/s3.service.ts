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

/**
 * Generates a presigned URL for a user to upload their resume directly to S3.
 */
export async function generateResumeUploadUrl(userId: string, contentType: string) {
  // Discard arbitrary filename, use UUID
  const uniqueId = crypto.randomUUID();
  const objectKey = `resumes/${userId}/${uniqueId}.pdf`;

  const command = new PutObjectCommand({
    Bucket: getBucketName(),
    Key: objectKey,
    ContentType: contentType,
  });

  // 5 minutes expiry
  const uploadUrl = await getSignedUrl(getS3Client(), command, { expiresIn: 300 });

  return {
    uploadUrl,
    objectKey,
  };
}

/**
 * Generates a presigned URL to download a resume.
 */
export async function generateResumeDownloadUrl(userId: string, objectKey: string) {
  // SECURITY: Never trust an arbitrary objectKey. Verify user prefix!
  const expectedPrefix = `resumes/${userId}/`;
  if (!objectKey.startsWith(expectedPrefix)) {
    throw new Error('Access denied: Unauthorized object key');
  }

  const command = new GetObjectCommand({
    Bucket: getBucketName(),
    Key: objectKey,
  });

  // 5 minutes expiry
  const downloadUrl = await getSignedUrl(getS3Client(), command, { expiresIn: 300 });
  return downloadUrl;
}
