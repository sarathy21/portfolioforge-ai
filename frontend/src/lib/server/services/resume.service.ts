import { GetObjectCommand } from '@aws-sdk/client-s3';
import { getS3Client, getBucketName } from './s3.service';

/**
 * Downloads a resume from S3 as a Buffer.
 * Verifies that the requested s3Key securely belongs to the requesting userId.
 */
export async function downloadResumeFromS3(userId: string, s3Key: string): Promise<Buffer> {
  const expectedPrefix = `resumes/${userId}/`;
  if (!s3Key.startsWith(expectedPrefix)) {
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
    
    // Convert the stream to a Buffer
    const chunks: Uint8Array[] = [];
    // Depending on the environment, response.Body might be a Readable or a ReadableStream
    if ('transformToByteArray' in response.Body) {
      const byteArray = await (response.Body as any).transformToByteArray();
      return Buffer.from(byteArray);
    } else {
      // Node.js fallback
      for await (const chunk of response.Body as any) {
        chunks.push(chunk);
      }
      return Buffer.concat(chunks);
    }
  } catch (error: any) {
    throw new Error('Failed to download resume from S3: ' + error.message);
  }
}
