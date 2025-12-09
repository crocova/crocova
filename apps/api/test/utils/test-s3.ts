import {
  CreateBucketCommand,
  DeleteObjectCommand,
  HeadBucketCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3"

let testS3Client: S3Client | null = null

// Use hardcoded values for test environment to ensure they're available
// before dotenv loads the .env.test file
const TEST_BUCKET = "crocova-test-private"
const TEST_ENDPOINT = "http://localhost:9000"
const TEST_REGION = "us-east-1"
const TEST_ACCESS_KEY = "minioadmin"
const TEST_SECRET_KEY = "minioadmin"

export function getTestS3Client(): S3Client {
  if (!testS3Client) {
    testS3Client = new S3Client({
      region: TEST_REGION,
      endpoint: TEST_ENDPOINT,
      forcePathStyle: true,
      credentials: {
        accessKeyId: TEST_ACCESS_KEY,
        secretAccessKey: TEST_SECRET_KEY,
      },
    })
  }
  return testS3Client
}

export async function initTestBucket(): Promise<void> {
  const s3 = getTestS3Client()

  try {
    // Check if bucket exists
    await s3.send(new HeadBucketCommand({ Bucket: TEST_BUCKET }))
  } catch {
    // Bucket doesn't exist, create it
    await s3.send(new CreateBucketCommand({ Bucket: TEST_BUCKET }))
  }
}

export async function uploadTestFile(
  key: string,
  content: Buffer | string,
  contentType: string
): Promise<void> {
  const s3 = getTestS3Client()

  await s3.send(
    new PutObjectCommand({
      Bucket: TEST_BUCKET,
      Key: key,
      Body: typeof content === "string" ? Buffer.from(content) : content,
      ContentType: contentType,
    })
  )
}

export async function deleteTestFile(key: string): Promise<void> {
  const s3 = getTestS3Client()

  await s3.send(
    new DeleteObjectCommand({
      Bucket: TEST_BUCKET,
      Key: key,
    })
  )
}

export async function cleanTestBucket(): Promise<void> {
  const s3 = getTestS3Client()

  try {
    // List all objects in the bucket
    const listResponse = await s3.send(
      new ListObjectsV2Command({
        Bucket: TEST_BUCKET,
      })
    )

    // Delete each object
    if (listResponse.Contents && listResponse.Contents.length > 0) {
      for (const object of listResponse.Contents) {
        if (object.Key) {
          await deleteTestFile(object.Key)
        }
      }
    }
  } catch {
    // Bucket might not exist yet, ignore
  }
}

export function getTestBucketName(): string {
  return TEST_BUCKET
}
