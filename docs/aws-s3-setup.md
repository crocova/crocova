# AWS S3 Setup for Organization Logo Upload

This guide walks you through setting up AWS S3 for storing organization logos.

## Prerequisites

- AWS Account ([Create one here](https://aws.amazon.com/))
- AWS CLI installed (optional, for command-line setup)

---

## Step 1: Create an S3 Bucket

### Via AWS Console

1. Go to [S3 Console](https://s3.console.aws.amazon.com/s3/)
2. Click **Create bucket**
3. Configure:
   - **Bucket name**: `crocova-uploads` (or your preferred name)
   - **AWS Region**: `us-east-1` (or your preferred region)
   - **Object Ownership**: ACLs disabled (recommended)
   - **Block Public Access**: Uncheck "Block all public access" (we need public read for logos)
   - Acknowledge the warning about public access
4. Click **Create bucket**

### Via AWS CLI

```bash
aws s3 mb s3://crocova-uploads --region us-east-1
```

---

## Step 2: Configure Bucket Policy (Public Read)

This allows anyone to view uploaded logos (required for displaying them on the frontend).

1. Go to your bucket → **Permissions** tab
2. Scroll to **Bucket policy** and click **Edit**
3. Paste this policy (replace `crocova-uploads` with your bucket name):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadForLogos",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::crocova-uploads/organizations/*"
    }
  ]
}
```

4. Click **Save changes**

---

## Step 3: Configure CORS (Cross-Origin Resource Sharing)

1. In your bucket → **Permissions** tab
2. Scroll to **Cross-origin resource sharing (CORS)** and click **Edit**
3. Paste this configuration:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": []
  }
]
```

4. Click **Save changes**

---

## Step 4: Create IAM User with Access Keys

### Create IAM Policy

1. Go to [IAM Console](https://console.aws.amazon.com/iam/)
2. Navigate to **Policies** → **Create policy**
3. Click **JSON** tab and paste:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "S3LogoUploadAccess",
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:DeleteObject", "s3:GetObject"],
      "Resource": "arn:aws:s3:::crocova-uploads/organizations/*"
    }
  ]
}
```

4. Click **Next**
5. Name it `CrocovaS3UploadPolicy`
6. Click **Create policy**

### Create IAM User

1. Go to **Users** → **Create user**
2. **User name**: `crocova-api-s3`
3. Click **Next**
4. Select **Attach policies directly**
5. Search for and select `CrocovaS3UploadPolicy`
6. Click **Next** → **Create user**

### Generate Access Keys

1. Click on the newly created user
2. Go to **Security credentials** tab
3. Scroll to **Access keys** → **Create access key**
4. Select **Application running outside AWS**
5. Click **Next** → **Create access key**
6. **Important**: Copy both the **Access key ID** and **Secret access key** (you won't see the secret again!)

---

## Step 5: Configure Environment Variables

Add these to your `apps/api/.env` file:

```env
# AWS S3 Configuration
AWS_S3_BUCKET=crocova-uploads
AWS_S3_REGION=us-east-1
AWS_ACCESS_KEY_ID=AKIAXXXXXXXXXXXXXXXX
AWS_SECRET_ACCESS_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

Replace:

- `crocova-uploads` with your bucket name
- `us-east-1` with your bucket's region
- Access key values with your actual keys from Step 4

---

## Step 6: Verify Setup

1. Start the API server:

   ```bash
   pnpm --filter @crocova/api dev
   ```

2. Start the web app:

   ```bash
   pnpm --filter @crocova/web dev
   ```

3. Go to **Dashboard** → **Settings**

4. Try uploading a logo image

---

## File Storage Structure

Uploaded logos are stored with this path structure:

```
s3://crocova-uploads/organizations/{organizationId}/logos/{randomId}.jpg
```

Example:

```
s3://crocova-uploads/organizations/abc123/logos/f7a9b2c1.jpg
```

---

## Image Optimization

Before upload, images are automatically:

- Resized to max 400x400 pixels (maintaining aspect ratio)
- Converted to JPEG format
- Compressed to 85% quality
- Made progressive for faster perceived loading

---

## Security Notes

1. **Access Keys**: Never commit `.env` files to git. They're already in `.gitignore`.

2. **Minimal Permissions**: The IAM policy only allows access to the `organizations/` prefix, not the entire bucket.

3. **Public Read Only**: The bucket policy only allows reading files, not listing or modifying.

4. **Authorization**: Upload/delete endpoints require authentication and OWNER/ADMIN role in the organization.

---

## Troubleshooting

### "Access Denied" on upload

- Verify IAM user has `s3:PutObject` permission
- Check the bucket name matches in policy and `.env`
- Ensure access keys are correct

### "Access Denied" on viewing logo

- Check bucket policy allows `s3:GetObject` for the `organizations/*` path
- Verify "Block all public access" is disabled

### CORS errors in browser

- Verify CORS configuration is saved on the bucket
- Check `AllowedOrigins` includes your frontend domain (or `*` for all)

### Images not displaying

- Check the logo URL in browser dev tools
- Verify the S3 region in the URL matches your bucket's region
