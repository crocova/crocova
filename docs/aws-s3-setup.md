# AWS S3 Setup Guide for Crocova

This guide walks you through setting up AWS S3 for Crocova from scratch, including creating a dedicated IAM user for S3 operations.

## Overview

Crocova uses two S3 buckets:

| Bucket         | Purpose                           | Access         |
| -------------- | --------------------------------- | -------------- |
| Public bucket  | Organization logos, public assets | Public read    |
| Private bucket | Resumes, CVs, sensitive documents | API proxy only |

**Security Architecture**: We use a dedicated IAM user for S3 operations, separate from the GitHub Actions user (which handles ECR/deployments). This follows the principle of least privilege.

---

## Prerequisites

- AWS account with admin access
- AWS CLI installed (optional, for verification)

---

## Step 0: Create IAM User for S3

Create a dedicated user with only S3 permissions.

### 0.1 Create Custom Policy

1. Go to **AWS Console** → **IAM** → **Policies** → **Create policy**
2. Click **JSON** tab and paste:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "S3ObjectAccess",
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject", "s3:HeadObject"],
      "Resource": [
        "arn:aws:s3:::YOUR-PUBLIC-BUCKET-NAME/*",
        "arn:aws:s3:::YOUR-PRIVATE-BUCKET-NAME/*"
      ]
    },
    {
      "Sid": "S3ListBucket",
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": ["arn:aws:s3:::YOUR-PUBLIC-BUCKET-NAME", "arn:aws:s3:::YOUR-PRIVATE-BUCKET-NAME"]
    }
  ]
}
```

3. Click **Next**
4. **Policy name**: `CrocovaS3Access`
5. Click **Create policy**

> **Note**: Replace `YOUR-PUBLIC-BUCKET-NAME` and `YOUR-PRIVATE-BUCKET-NAME` with your actual bucket names after creating them in Steps 1-2. You can edit the policy later.

### 0.2 Create IAM User

1. Go to **IAM** → **Users** → **Create user**
2. **User name**: `crocova-s3-user`
3. Click **Next**
4. Select **Attach policies directly**
5. Search for `CrocovaS3Access` and check it
6. Click **Next** → **Create user**

### 0.3 Create Access Keys

1. Click on the user `crocova-s3-user`
2. Go to **Security credentials** tab
3. Click **Create access key**
4. Select **Application running outside AWS**
5. Click **Next** → **Create access key**
6. **Save both keys securely** - you won't see the secret key again!

```
Access Key ID:     AKIA...
Secret Access Key: xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

---

## Step 1: Create Public S3 Bucket

This bucket stores organization logos and public assets.

### 1.1 Create Bucket

1. Go to **S3 Console** → **Create bucket**
2. Configure:
   - **Bucket name**: `crocova-public-assets` (must be globally unique, add suffix if needed)
   - **AWS Region**: `us-east-1` (or your preferred region)
   - **Object Ownership**: ACLs disabled (recommended)
   - **Block Public Access**: **UNCHECK** "Block all public access"
   - Check the acknowledgment box
3. Click **Create bucket**

### 1.2 Set Bucket Policy

1. Open the bucket → **Permissions** tab
2. Scroll to **Bucket Policy** → **Edit**
3. Paste (replace `crocova-public-assets` with your bucket name):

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

4. Click **Save changes**

### 1.3 Configure CORS

1. Scroll to **Cross-origin resource sharing (CORS)** → **Edit**
2. Paste:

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

3. Click **Save changes**

---

## Step 2: Create Private S3 Bucket

This bucket stores resumes and sensitive documents. All access goes through the API.

### 2.1 Create Bucket

1. Go to **S3 Console** → **Create bucket**
2. Configure:
   - **Bucket name**: `crocova-private-documents` (must be globally unique)
   - **AWS Region**: `us-east-1` (same region recommended)
   - **Object Ownership**: ACLs disabled
   - **Block Public Access**: **KEEP ALL CHECKED** (block everything)
3. Click **Create bucket**

### 2.2 Configure CORS

1. Open the bucket → **Permissions** tab
2. Scroll to **Cross-origin resource sharing (CORS)** → **Edit**
3. Paste:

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

4. Click **Save changes**

No bucket policy needed - the bucket stays fully private.

---

## Step 3: Update IAM Policy with Bucket Names

Now that you have your bucket names, update the IAM policy:

1. Go to **IAM** → **Policies** → **CrocovaS3Access**
2. Click **Edit**
3. Replace `YOUR-PUBLIC-BUCKET-NAME` and `YOUR-PRIVATE-BUCKET-NAME` with your actual bucket names
4. Click **Save changes**

---

## Step 4: Configure Environment Variables

### Local Development (`.env`)

Add to `apps/api/.env`:

```bash
# AWS S3 Credentials (S3-specific user)
AWS_ACCESS_KEY_ID="AKIA..."
AWS_SECRET_ACCESS_KEY="your-secret-key"

# Public Bucket (logos, public assets)
AWS_S3_BUCKET="crocova-public-assets"
AWS_S3_REGION="us-east-1"

# Private Bucket (resumes, documents)
AWS_S3_PRIVATE_BUCKET="crocova-private-documents"
AWS_S3_PRIVATE_REGION="us-east-1"
AWS_PRESIGNED_URL_EXPIRATION=3600
```

### GitHub Secrets (Production)

Go to **Repository** → **Settings** → **Secrets and variables** → **Actions**

**Secrets** (click "New repository secret"):

| Name                       | Value                       |
| -------------------------- | --------------------------- |
| `AWS_S3_ACCESS_KEY_ID`     | Your S3 user access key     |
| `AWS_S3_SECRET_ACCESS_KEY` | Your S3 user secret key     |
| `AWS_S3_BUCKET`            | `crocova-public-assets`     |
| `AWS_S3_PRIVATE_BUCKET`    | `crocova-private-documents` |

**Variables** (click "Variables" tab → "New repository variable"):

| Name                           | Value       |
| ------------------------------ | ----------- |
| `AWS_S3_REGION`                | `us-east-1` |
| `AWS_S3_PRIVATE_REGION`        | `us-east-1` |
| `AWS_PRESIGNED_URL_EXPIRATION` | `3600`      |

> **Note**: The existing `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` secrets are used for ECR (Docker image registry). The new `AWS_S3_*` secrets are specifically for S3 operations.

---

## Step 5: Verify Setup

### Test Locally

```bash
# Start the API
pnpm --filter api dev

# Check logs - should NOT see these errors:
# - "S3 is not configured"
# - "Private S3 is not configured"
```

### Verify S3 Connection (AWS CLI)

```bash
# List public bucket
aws s3 ls s3://crocova-public-assets/

# List private bucket
aws s3 ls s3://crocova-private-documents/
```

---

## File Storage Structure

```
# Public bucket (direct URL access)
s3://crocova-public-assets/
  └── organizations/
      └── {orgId}/
          └── logos/
              └── {randomId}.png

# Private bucket (API proxy only)
s3://crocova-private-documents/
  └── resumes/
      └── {jobPostingId}/
          └── {uniqueId}/
              └── {filename}.pdf
```

---

## Security Notes

1. **Separate IAM Users**
   - ECR user: Has ECR permissions for GitHub Actions deployments
   - S3 user: Has only S3 permissions for application runtime

2. **Private Downloads**
   - Files stream through the API with JWT authentication
   - No direct S3 URLs exposed to clients

3. **Upload Presigned URLs**
   - Used for efficient direct-to-S3 uploads
   - Expire after `AWS_PRESIGNED_URL_EXPIRATION` seconds (default: 1 hour)

4. **Credential Security**
   - Never commit `.env` files to git
   - Store production credentials in GitHub Secrets

---

## Troubleshooting

### "Private S3 is not configured" error

- Verify `AWS_S3_PRIVATE_BUCKET` is set in `.env`
- Check that `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` are set

### "Access Denied" on upload

- Verify IAM user has `s3:PutObject` permission
- Check bucket name matches in IAM policy and `.env`

### CORS errors in browser

- Verify CORS configuration is saved on both buckets
- For uploads, ensure `PUT` and `POST` methods are allowed

### Images/logos not displaying

- Check bucket policy allows public `s3:GetObject`
- Verify "Block all public access" is disabled on public bucket

---

## Quick Reference

| Component                  | Value                       |
| -------------------------- | --------------------------- |
| S3 IAM User                | `crocova-s3-user`           |
| IAM Policy                 | `CrocovaS3Access`           |
| Public Bucket              | `crocova-public-assets`     |
| Private Bucket             | `crocova-private-documents` |
| GitHub Secret (Access Key) | `AWS_S3_ACCESS_KEY_ID`      |
| GitHub Secret (Secret Key) | `AWS_S3_SECRET_ACCESS_KEY`  |
