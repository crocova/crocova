# Nginx Configuration

This directory contains Nginx reverse proxy configurations for the Crocova application.

## Configuration Files

### `nginx.conf` (HTTP Only)

- Current production configuration
- Listens on ports 80 and 8080
- Redirects www.crocova.com → crocova.com
- Proxies all requests to Next.js app on port 3000

### `nginx-ssl.conf` (HTTPS Ready)

- Ready for production with SSL certificates
- Redirects HTTP → HTTPS
- Redirects www → non-www
- Requires SSL certificates to be mounted

## DNS Setup Required

To use `crocova.com` domain, you need to:

1. **Point DNS A records to your server IP:**

   ```
   crocova.com        A    <your-server-ip>
   www.crocova.com    A    <your-server-ip>
   ```

2. **Wait for DNS propagation** (can take up to 48 hours, usually faster)

3. **Verify DNS is working:**
   ```bash
   nslookup crocova.com
   nslookup www.crocova.com
   ```

## Enabling HTTPS (Recommended for Production)

### Option 1: Using Certbot (Let's Encrypt) - Recommended

1. **Install Certbot on your server:**

   ```bash
   # On Ubuntu/Debian
   sudo apt update
   sudo apt install certbot
   ```

2. **Stop Nginx temporarily:**

   ```bash
   docker stop crocova-nginx
   ```

3. **Obtain SSL certificate:**

   ```bash
   sudo certbot certonly --standalone -d crocova.com -d www.crocova.com
   ```

4. **Certificates will be stored at:**
   - Certificate: `/etc/letsencrypt/live/crocova.com/fullchain.pem`
   - Private Key: `/etc/letsencrypt/live/crocova.com/privkey.pem`

5. **Update deployment workflow to use `nginx-ssl.conf`:**

   In `.github/workflows/deploy.yml`, change:

   ```yaml
   -v ${{ github.workspace }}/nginx/nginx.conf:/etc/nginx/nginx.conf:ro \
   ```

   To:

   ```yaml
   -v ${{ github.workspace }}/nginx/nginx-ssl.conf:/etc/nginx/nginx.conf:ro \
   -v /etc/letsencrypt/live/crocova.com:/etc/nginx/ssl:ro \
   -p 443:443 \
   ```

6. **Setup auto-renewal:**

   ```bash
   # Test renewal
   sudo certbot renew --dry-run

   # Add cron job for auto-renewal
   sudo crontab -e
   # Add this line:
   0 0,12 * * * certbot renew --quiet --deploy-hook "docker restart crocova-nginx"
   ```

### Option 2: Using AWS Certificate Manager + ALB

If you're using AWS, consider using:

- AWS Certificate Manager for SSL certificates
- Application Load Balancer (ALB) to handle SSL termination
- ALB forwards HTTP traffic to your EC2 instance

This approach:

- Handles SSL at the ALB level
- Auto-renews certificates
- Provides better scalability
- Keep using `nginx.conf` (no SSL needed at instance level)

## Testing Locally

Test nginx configuration syntax:

```bash
docker run --rm -v $(pwd)/nginx/nginx.conf:/etc/nginx/nginx.conf:ro nginx:alpine nginx -t
```

## Security Headers Explained

The configuration includes important security headers:

- **X-Frame-Options**: Prevents clickjacking attacks
- **X-Content-Type-Options**: Prevents MIME type sniffing
- **X-XSS-Protection**: Enables browser XSS protection
- **Referrer-Policy**: Controls referrer information
- **Strict-Transport-Security** (HTTPS only): Forces HTTPS connections

## Performance Features

- **Gzip compression**: Reduces bandwidth usage
- **Static file caching**: Caches Next.js static files for 1 hour
- **Connection keepalive**: Improves performance for multiple requests
- **Proxy buffering**: Optimizes data transfer between Nginx and Next.js

## Monitoring

Health check endpoint available at:

```
http://crocova.com/health
```

Should return `200 OK` with body `healthy`
