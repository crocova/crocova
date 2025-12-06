# AWS S3 Setup Guide for Crocova

This guide covers setting up both S3 buckets used by Crocova:

- **Public bucket** - Organization logos, public assets
- **Private bucket** - Resumes, CVs, sensitive documents

## Prerequisites

If you already have AWS credentials for ECR, you can reuse them for S3 by adding S3 permissions to the IAM user.

---

## Step 1: Add S3 Permissions to Your IAM User

If using existing ECR credentials, add S3 permissions:

1. Go to **IAM Console** → **Users** → Select your user
2. Click **Add permissions** → **Attach policies directly**
3. Search and attach: `AmazonS3FullAccess` (or use the custom policy below)

### Custom Policy (Recommended for Production)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:DeleteObject",
        "s3:ListBucket",
        "s3:HeadObject"
      ],
      "Resource": [
        "arn:aws:s3:::your-public-bucket-name",
        "arn:aws:s3:::your-public-bucket-name/*",
        "arn:aws:s3:::your-private-bucket-name",
        "arn:aws:s3:::your-private-bucket-name/*"
      ]
    }
  ]
}
```

---

## Step 2: Create Public Bucket (Logos, Public Assets)

1. Go to **S3 Console** → **Create bucket**
2. Configure:
   - **Bucket name**: `crocova-public-assets` (must be globally unique)
   - **Region**: `us-east-1` (or your preferred region)
   - **Object Ownership**: ACLs disabled
   - **Block Public Access**: **UNCHECK** "Block all public access"
   - Acknowledge the warning checkbox

3. After creation, go to bucket → **Permissions** → **Bucket Policy**:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::crocova-public-assets/*"
    }
  ]
}
```

4. Go to **Permissions** → **Cross-origin resource sharing (CORS)**:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": ["ETag"]
  }
]
```

---

## Step 3: Create Private Bucket (Resumes, Documents)

1. Go to **S3 Console** → **Create bucket**
2. Configure:
   - **Bucket name**: `crocova-private-documents` (must be globally unique)
   - **Region**: `us-east-1` (same region recommended)
   - **Object Ownership**: ACLs disabled
   - **Block Public Access**: **KEEP ALL CHECKED** (block everything)

3. Go to **Permissions** → **Cross-origin resource sharing (CORS)**:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "HEAD"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": ["ETag", "Content-Length", "Content-Type"]
  }
]
```

No bucket policy needed - bucket stays private, accessed only via API proxy.

---

## Step 4: Configure Environment Variables

### Local Development (`.env`)

```bash
# AWS Credentials (same as ECR if reusing)
AWS_ACCESS_KEY_ID="your-access-key"
AWS_SECRET_ACCESS_KEY="your-secret-key"

# Public Bucket (logos, public assets)
AWS_S3_BUCKET="crocova-public-assets"
AWS_S3_REGION="us-east-1"

# Private Bucket (resumes, documents)
AWS_S3_PRIVATE_BUCKET="crocova-private-documents"
AWS_S3_PRIVATE_REGION="us-east-1"
AWS_PRESIGNED_URL_EXPIRATION=3600
```

### GitHub Actions Secrets/Variables

Go to **Repository** → **Settings** → **Secrets and variables** → **Actions**

**Secrets** (click "New repository secret"):

| Name                    | Value                       |
| ----------------------- | --------------------------- |
| `AWS_ACCESS_KEY_ID`     | Your access key             |
| `AWS_SECRET_ACCESS_KEY` | Your secret key             |
| `AWS_S3_BUCKET`         | `crocova-public-assets`     |
| `AWS_S3_PRIVATE_BUCKET` | `crocova-private-documents` |

**Variables** (click "Variables" tab → "New repository variable"):

| Name                           | Value       |
| ------------------------------ | ----------- |
| `AWS_S3_REGION`                | `us-east-1` |
| `AWS_S3_PRIVATE_REGION`        | `us-east-1` |
| `AWS_PRESIGNED_URL_EXPIRATION` | `3600`      |

---

## Step 5: Verify Setup

### Test Locally

```bash
# Start the API
pnpm --filter api dev

# Check logs - should NOT see "Private S3 is not configured" errors
```

### Test Upload (via API)

```bash
# Request upload URL for resume
curl -X POST http://localhost:4000/organizations/{orgId}/job-postings/{jobId}/documents/upload-url \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"fileName":"test.pdf","contentType":"application/pdf","fileSize":1000}'
```

---

## Summary

| Bucket                      | Purpose              | Public Access   | CORS    |
| --------------------------- | -------------------- | --------------- | ------- |
| `crocova-public-assets`     | Logos, public images | Yes (read-only) | Enabled |
| `crocova-private-documents` | Resumes, CVs         | No (API proxy)  | Enabled |

---

## File Storage Structure

```
# Public bucket
s3://crocova-public-assets/organizations/{orgId}/logos/{randomId}.jpg

# Private bucket
s3://crocova-private-documents/resumes/{jobPostingId}/{uniqueId}/{filename}.pdf
```

---

## Security Notes

1. **Private bucket downloads** - Files stream through the API with JWT authentication. No presigned URLs exposed to clients.

2. **Upload presigned URLs** - Used for efficient direct-to-S3 uploads. Expire after `AWS_PRESIGNED_URL_EXPIRATION` seconds.

3. **Access Keys** - Never commit `.env` files to git.

4. **Minimal Permissions** - Use the custom IAM policy to limit access to specific buckets only.

---

## Troubleshooting

### "Private S3 is not configured" error

- Verify `AWS_S3_PRIVATE_BUCKET` is set in `.env`
- Check that `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` are set

### "Access Denied" on upload

- Verify IAM user has `s3:PutObject` permission for the bucket
- Check the bucket name matches in IAM policy and `.env`

### CORS errors in browser

- Verify CORS configuration is saved on both buckets
- For uploads, ensure `PUT` and `POST` methods are allowed

### Images/logos not displaying

- Check bucket policy allows public `s3:GetObject`
- Verify "Block all public access" is disabled on public bucket
