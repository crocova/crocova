# reCAPTCHA v3 Setup Guide

This guide explains how to set up Google reCAPTCHA v3 for spam protection on job application forms.

## Prerequisites

- A Google account
- Access to your GitHub repository settings
- Admin access to the Crocova deployment

## Step 1: Create a reCAPTCHA v3 Site

1. Go to the [Google reCAPTCHA Admin Console](https://www.google.com/recaptcha/admin)

2. Click **"+ Create"** (or "Add" if you have existing sites)

3. Fill in the form:
   - **Label**: `Crocova Production` (or any name you prefer)
   - **reCAPTCHA type**: Select **"Score based (v3)"**
   - **Domains**: Add your domains:
     ```
     localhost
     your-production-domain.com
     www.your-production-domain.com
     ```
   - **Accept the Terms of Service**

4. Click **"Submit"**

## Step 2: Get Your Keys

After creating the site, you'll see two keys:

| Key            | Description                 | Where to Use               |
| -------------- | --------------------------- | -------------------------- |
| **Site Key**   | Public key (safe to expose) | Frontend - GitHub Variable |
| **Secret Key** | Private key (keep secret!)  | Backend - GitHub Secret    |

**Copy both keys** - you'll need them in the next step.

> **Important**: The Secret Key must never be exposed in client-side code or committed to the repository.

## Step 3: Configure GitHub Repository

Go to your GitHub repository:
**Settings → Secrets and variables → Actions**

### Add the Secret (Backend)

1. Click **"Secrets"** tab
2. Click **"New repository secret"**
3. Add:
   - **Name**: `RECAPTCHA_SECRET_KEY`
   - **Secret**: Paste your Secret Key from Step 2

### Add the Variables (Frontend + Config)

1. Click **"Variables"** tab
2. Click **"New repository variable"**
3. Add these two variables:

| Name                             | Value                       |
| -------------------------------- | --------------------------- |
| `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` | Your Site Key from Step 2   |
| `RECAPTCHA_SCORE_THRESHOLD`      | `0.5` (recommended default) |

## Step 4: Deploy

After configuring the secrets and variables:

1. Push any change to `main` branch (or trigger a manual release)
2. The Release workflow will run
3. Deploy workflows will pick up the new configuration

## Step 5: Verify It's Working

### Frontend Verification

1. Visit your job application page
2. Open browser DevTools (F12)
3. Look for the reCAPTCHA badge in the bottom-right corner
4. In the Network tab, look for requests to `google.com/recaptcha`

### Backend Verification

1. Submit a test job application
2. Check API logs for:
   ```
   reCAPTCHA verification passed { score: 0.9 }
   ```

### If reCAPTCHA is NOT Configured

You'll see this warning in the API logs:

```
RECAPTCHA_SECRET_KEY not configured, skipping verification
```

## Score Threshold

reCAPTCHA v3 returns a score between 0.0 and 1.0:

- **1.0** = Very likely a human
- **0.0** = Very likely a bot

The default threshold is `0.5`. Adjust based on your needs:

- **Higher (0.7-0.9)**: More strict, may block some legitimate users
- **Lower (0.3-0.5)**: More lenient, may allow some bots

## Troubleshooting

### "reCAPTCHA verification failed"

- Check that the Site Key and Secret Key match (from the same reCAPTCHA site)
- Verify the domain is registered in the reCAPTCHA console
- Check if the score is below threshold (try lowering `RECAPTCHA_SCORE_THRESHOLD`)

### Badge not appearing

- Verify `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` is set correctly
- Check browser console for JavaScript errors
- Ensure the domain is registered in reCAPTCHA console

### Token generation failing

- Check browser console for errors
- Verify the Site Key is correct
- Ensure you're not blocking Google scripts (ad blockers)

## Security Notes

1. **Never commit secrets**: The Secret Key should only exist in GitHub Secrets
2. **Domain validation**: reCAPTCHA validates the domain - unauthorized domains will fail
3. **Fail-open strategy**: If Google's API is down, submissions are allowed (to avoid blocking legitimate users)
4. **Strict mode**: Token is required when reCAPTCHA is configured - missing tokens are rejected

## References

- [Google reCAPTCHA Admin Console](https://www.google.com/recaptcha/admin)
- [reCAPTCHA v3 Documentation](https://developers.google.com/recaptcha/docs/v3)
- [reCAPTCHA FAQ](https://developers.google.com/recaptcha/docs/faq)
