require('dotenv').config({ path: '.env.local' });
const { S3Client, PutBucketCorsCommand } = require('@aws-sdk/client-s3');

const client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

const command = new PutBucketCorsCommand({
  Bucket: process.env.AWS_S3_BUCKET,
  CORSConfiguration: {
    CORSRules: [
      {
        AllowedHeaders: ['*'],
        AllowedMethods: ['PUT', 'GET'],
        AllowedOrigins: ['http://localhost:3000', 'http://localhost:3001'],
        ExposeHeaders: ['ETag']
      }
    ]
  }
});

client.send(command)
  .then(() => console.log('CORS configured successfully on bucket:', process.env.AWS_S3_BUCKET))
  .catch(console.error);
