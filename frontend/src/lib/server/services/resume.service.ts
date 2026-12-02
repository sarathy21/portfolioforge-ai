import { GetObjectCommand } from '@aws-sdk/client-s3';
import { getS3Client, getBucketName, isUserOwnedS3Key } from './s3.service';

/**
 * Downloads a resume from S3 as a Buffer.
 * Requires either matching user prefix or verified DB ownership (for migrated legacy keys).
 */
export async function downloadResumeFromS3(
  userId: string,
  s3Key: string,
  verifiedDbOwnership = false
): Promise<Buffer> {
  if (!verifiedDbOwnership && !isUserOwnedS3Key(userId, s3Key)) {
    throw new Error('Access denied: Unauthorized object key prefix');
  }

  const s3Client = getS3Client();
  const command = new GetObjectCommand({
    Bucket: getBucketName(),
    Key: s3Key,
  });

  try {
    const response = await s3Client.send(command);
    if (!response.Body) {
      throw new Error('S3 response body is empty');
    }

    if ('transformToByteArray' in response.Body) {
      const byteArray = await (response.Body as any).transformToByteArray();
      return Buffer.from(byteArray);
    }

    const chunks: Uint8Array[] = [];
    for await (const chunk of response.Body as any) {
      chunks.push(chunk);
    }
    return Buffer.concat(chunks);
  } catch (error: any) {
    throw new Error('Failed to download resume from S3: ' + error.message);
  }
}
