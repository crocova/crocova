# Crocova Deployment Setup Guide

This guide will walk you through setting up AWS infrastructure and GitHub Actions for automated deployment.

## Table of Contents

1. [AWS Setup](#aws-setup)
2. [GitHub Secrets Configuration](#github-secrets-configuration)
3. [Self-Hosted Runner Setup](#self-hosted-runner-setup)
4. [First Deployment](#first-deployment)

---

## AWS Setup

### 1. Create IAM User for GitHub Actions

**Step 1: Go to AWS IAM Console**

- Navigate to [AWS IAM Console](https://console.aws.amazon.com/iam/)
- Click **Users** → **Create user**

**Step 2: Configure User**

- User name: `github-actions-crocova`
- Select: **Access key - Programmatic access**
- Click **Next**

**Step 3: Set Permissions**

- Click **Attach policies directly**
- Add these policies:
  - `AmazonEC2ContainerRegistryFullAccess` (for ECR)
  - `AmazonRDSReadOnlyAccess` (if you need RDS access)
- Click **Next** → **Create user**

**Step 4: Get AWS Credentials**

- After user creation, click **Create access key**
- Select **Application running outside AWS**
- Click **Next** → **Create access key**
- **IMPORTANT:** Copy and save these values:
  - **Access key ID** → This is your `AWS_ACCESS_KEY_ID`
  - **Secret access key** → This is your `AWS_SECRET_ACCESS_KEY`
  - ⚠️ You won't be able to see the secret key again!

### 2. Create ECR Repository

**Option A: Via AWS Console**

1. Go to [ECR Console](https://console.aws.amazon.com/ecr/)
2. Click **Create repository**
3. Repository name: `crocova`
4. Keep other settings as default (Private)
5. Click **Create repository**
6. Note your repository URI (looks like: `123456789012.dkr.ecr.us-east-1.amazonaws.com/crocova`)

**Option B: Via AWS CLI**

```bash
# Install AWS CLI if you haven't
# macOS: brew install awscli
# Linux: sudo apt install awscli

# Configure AWS CLI with your credentials
aws configure
# Enter:
# - AWS Access Key ID: [from step 1.4]
# - AWS Secret Access Key: [from step 1.4]
# - Default region: us-east-1 (or your preferred region)
# - Default output format: json

# Create ECR repository
aws ecr create-repository --repository-name crocova --region us-east-1
```

### 3. Determine Your AWS Region

Your `AWS_REGION` is where you created your ECR repository and RDS database.

Common regions:

- `us-east-1` - US East (N. Virginia)
- `us-west-2` - US West (Oregon)
- `eu-west-1` - Europe (Ireland)
- `ap-southeast-1` - Asia Pacific (Singapore)

Check your region in the AWS Console (top-right corner).

### 4. Understanding IMAGE_TAG

**You don't need to set this manually!**

`IMAGE_TAG` is automatically set in the workflow to the Git commit SHA. This happens on line 36 of `.github/workflows/deploy.yml`:

```yaml
IMAGE_TAG: ${{ github.sha }}
```

This ensures each deployment is tagged with the specific commit that triggered it.

---

## GitHub Secrets Configuration

### How to Add Secrets to GitHub

1. Go to your GitHub repository
2. Click **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**
4. Add each secret below

### Required Secrets

#### AWS Credentials (from AWS Setup above)

| Secret Name             | Value           | Where to Get It                   |
| ----------------------- | --------------- | --------------------------------- |
| `AWS_ACCESS_KEY_ID`     | Your access key | From IAM user creation (Step 1.4) |
| `AWS_SECRET_ACCESS_KEY` | Your secret key | From IAM user creation (Step 1.4) |

#### Database Configuration

| Secret Name    | Example Value                                                                                   | Description                           |
| -------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------- |
| `DATABASE_URL` | `postgresql://username:password@your-db.us-east-1.rds.amazonaws.com:5432/crocova?schema=public` | Your RDS PostgreSQL connection string |

**How to get your RDS connection string:**

1. Go to [RDS Console](https://console.aws.amazon.com/rds/)
2. Click on your database instance
3. Copy the **Endpoint** (e.g., `your-db.us-east-1.rds.amazonaws.com`)
4. Format: `postgresql://[username]:[password]@[endpoint]:5432/[database-name]?schema=public`

#### NextAuth Configuration

| Secret Name       | How to Generate                                   |
| ----------------- | ------------------------------------------------- |
| `NEXTAUTH_SECRET` | Run: `openssl rand -base64 32`                    |
| `NEXTAUTH_URL`    | Your production URL (e.g., `https://crocova.com`) |

#### Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Create a new project or select existing
3. Click **Create Credentials** → **OAuth 2.0 Client ID**
4. Application type: **Web application**
5. Add authorized redirect URIs:
   - `https://yourdomain.com/api/auth/callback/google`
6. Click **Create**
7. Copy the credentials:

| Secret Name            | Value                             |
| ---------------------- | --------------------------------- |
| `GOOGLE_CLIENT_ID`     | Client ID from Google Console     |
| `GOOGLE_CLIENT_SECRET` | Client Secret from Google Console |

#### Email Service (Resend)

1. Go to [Resend Dashboard](https://resend.com/api-keys)
2. Create an API key
3. Add secrets:

| Secret Name      | Example Value         |
| ---------------- | --------------------- |
| `RESEND_API_KEY` | `re_xxxxxxxxxxxx`     |
| `EMAIL_FROM`     | `noreply@crocova.com` |

**Note:** You need to verify your domain in Resend first.

#### Application Configuration

| Secret Name           | Example Value                           |
| --------------------- | --------------------------------------- |
| `NEXT_PUBLIC_APP_URL` | `https://crocova.com`                   |
| `ADMIN_WHITELIST`     | `admin@crocova.com,founder@crocova.com` |

---

## Self-Hosted Runner Setup

GitHub Actions will build your Docker image, but you need a server (runner) to deploy it.

### 1. Prepare Your Server

You need a server (EC2, DigitalOcean, etc.) with:

- Ubuntu 20.04+ or similar Linux distribution
- Docker installed
- Internet access
- Public IP (for your app)

### 2. Install Docker on Server

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add your user to docker group
sudo usermod -aG docker $USER

# Log out and back in for group changes to take effect
```

### 3. Install GitHub Actions Runner

**On your GitHub repository:**

1. Go to **Settings** → **Actions** → **Runners**
2. Click **New self-hosted runner**
3. Select **Linux** and **x64**
4. Follow the instructions shown (they'll look like this):

```bash
# Download
mkdir actions-runner && cd actions-runner
curl -o actions-runner-linux-x64-2.311.0.tar.gz -L https://github.com/actions/runner/releases/download/v2.311.0/actions-runner-linux-x64-2.311.0.tar.gz
tar xzf ./actions-runner-linux-x64-2.311.0.tar.gz

# Configure
./config.sh --url https://github.com/yourusername/yourrepo --token YOUR_TOKEN_HERE

# When prompted:
# - Runner name: crocova-runner (or whatever you prefer)
# - Runner group: Default
# - Labels: self-hosted,Linux,X64 (default)
# - Work folder: _work (default)
```

### 4. Run as a Service

```bash
# Install as a service
sudo ./svc.sh install

# Start the service
sudo ./svc.sh start

# Check status
sudo ./svc.sh status
```

### 5. Install AWS CLI on Runner

Your runner needs AWS CLI to pull images from ECR:

```bash
# Install AWS CLI
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
sudo apt install unzip
unzip awscliv2.zip
sudo ./aws/install

# Verify installation
aws --version
```

---

## First Deployment

### 1. Update Workflow Region

Edit `.github/workflows/deploy.yml` line 9 to match your AWS region:

```yaml
env:
  AWS_REGION: us-east-1 # Change to your region
  ECR_REPOSITORY: crocova
```

### 2. Verify All Secrets

Make sure you've added all secrets to GitHub:

- [ ] `AWS_ACCESS_KEY_ID`
- [ ] `AWS_SECRET_ACCESS_KEY`
- [ ] `DATABASE_URL`
- [ ] `NEXTAUTH_URL`
- [ ] `NEXTAUTH_SECRET`
- [ ] `GOOGLE_CLIENT_ID`
- [ ] `GOOGLE_CLIENT_SECRET`
- [ ] `RESEND_API_KEY`
- [ ] `EMAIL_FROM`
- [ ] `NEXT_PUBLIC_APP_URL`
- [ ] `ADMIN_WHITELIST`

### 3. Push to Main Branch

```bash
git add .
git commit -m "Add deployment configuration"
git push origin main
```

### 4. Monitor Deployment

1. Go to your GitHub repository
2. Click **Actions** tab
3. You should see your workflow running
4. Click on it to see real-time logs

### 5. Verify Deployment

Once the workflow completes:

```bash
# SSH into your server
ssh user@your-server-ip

# Check if container is running
docker ps

# Check logs
docker logs crocova-app

# Your app should be accessible at:
# http://your-server-ip:3000
```

### 6. Set Up Reverse Proxy (Optional but Recommended)

Install Nginx to serve your app on port 80/443:

```bash
sudo apt install nginx certbot python3-certbot-nginx

# Create Nginx config
sudo nano /etc/nginx/sites-available/crocova

# Add this configuration:
server {
    listen 80;
    server_name crocova.com www.crocova.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Enable site
sudo ln -s /etc/nginx/sites-available/crocova /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Get SSL certificate
sudo certbot --nginx -d crocova.com -d www.crocova.com
```

---

## Troubleshooting

### Workflow fails with "no basic auth credentials"

- Check that `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` are correctly set in GitHub secrets
- Verify the IAM user has ECR permissions

### Container won't start

```bash
# Check logs
docker logs crocova-app

# Common issues:
# - DATABASE_URL incorrect
# - Missing environment variables
# - Port 3000 already in use
```

### Can't pull from ECR

```bash
# Manually test ECR login on your runner
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin \
  123456789012.dkr.ecr.us-east-1.amazonaws.com
```

### Database connection fails

- Check your RDS security group allows inbound traffic from your server's IP
- Verify DATABASE_URL format is correct
- Test connection: `psql "postgresql://user:pass@host:5432/dbname"`

---

## Summary

**Environment Variables Explained:**

1. **AWS_ACCESS_KEY_ID** - Created in IAM (Step 1.4)
2. **AWS_SECRET_ACCESS_KEY** - Created in IAM (Step 1.4)
3. **AWS_REGION** - Where you created ECR/RDS (e.g., `us-east-1`)
4. **ECR_REPOSITORY** - Already set to `crocova` in workflow
5. **IMAGE_TAG** - Automatically set by GitHub (commit SHA)

Only the first 3 need to be added as GitHub secrets. The last 2 are handled by the workflow automatically!

---

## Next Steps

- Set up monitoring (CloudWatch, Datadog, etc.)
- Configure automatic database backups
- Set up staging environment
- Add health checks to workflow
- Configure container resource limits

For questions or issues, check the GitHub Actions logs or AWS CloudWatch.
