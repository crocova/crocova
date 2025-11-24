# Nginx Configuration for API Backend

This directory contains Nginx configuration files for the Crocova API backend service.

## Configuration Files

- **nginx.conf**: HTTP-only configuration (redirects to HTTPS)
- **nginx-ssl.conf**: HTTPS/SSL configuration for production

## SSL Certificate Setup

The API expects SSL certificates to be stored at `/opt/ssl/backend.crocova.com/` on the deployment server.

### Required Files

- `fullchain.pem` - Full certificate chain
- `privkey.pem` - Private key

### Generate SSL Certificates with Let's Encrypt

```bash
# Install Certbot
sudo apt-get update
sudo apt-get install certbot

# Generate certificates for api.crocova.com
sudo certbot certonly --standalone \
  -d api.crocova.com \
  -d www.api.crocova.com \
  --non-interactive \
  --agree-tos \
  --email admin@crocova.com

# Copy certificates to the expected location
sudo mkdir -p /opt/ssl/backend.crocova.com
sudo cp /etc/letsencrypt/live/api.crocova.com/fullchain.pem /opt/ssl/backend.crocova.com/
sudo cp /etc/letsencrypt/live/api.crocova.com/privkey.pem /opt/ssl/backend.crocova.com/

# Set proper permissions
sudo chmod 644 /opt/ssl/backend.crocova.com/fullchain.pem
sudo chmod 600 /opt/ssl/backend.crocova.com/privkey.pem
```

### Certificate Renewal

Set up auto-renewal with cron:

```bash
# Add to crontab
sudo crontab -e

# Add this line to renew certificates twice daily
0 0,12 * * * certbot renew --quiet --post-hook "cp /etc/letsencrypt/live/api.crocova.com/*.pem /opt/ssl/backend.crocova.com/ && docker restart crocova-api-nginx"
```

## Testing Configuration

### Test Nginx Configuration Syntax

```bash
# Test configuration file
docker run --rm \
  -v $(pwd)/nginx-ssl.conf:/etc/nginx/nginx.conf:ro \
  nginx:alpine \
  nginx -t
```

### Test Locally with Docker

```bash
# Create test network
docker network create test-network

# Run mock API backend
docker run -d \
  --name test-api \
  --network test-network \
  -e MESSAGE="API Backend Working" \
  hashicorp/http-echo \
  -listen=:4000

# Run Nginx
docker run -d \
  --name test-nginx \
  --network test-network \
  -p 8080:80 \
  -v $(pwd)/nginx.conf:/etc/nginx/nginx.conf:ro \
  nginx:alpine

# Test the proxy
curl http://localhost:8080/health

# Cleanup
docker rm -f test-api test-nginx
docker network rm test-network
```

## Production Deployment

The Nginx container is deployed via GitHub Actions workflow (`.github/workflows/deploy-backend.yml`) with:

- Container name: `crocova-api-nginx`
- Network: `crocova-network`
- Exposed ports: 80 (HTTP), 443 (HTTPS)
- SSL certificates mounted from: `/opt/ssl/backend.crocova.com/`

## Configuration Details

### Upstream Backend

- Points to `crocova-api:4000` (Docker service name)
- Uses Docker's internal DNS resolver (127.0.0.11)

### Security Headers

- **HSTS**: Enforces HTTPS with `max-age=31536000`
- **X-Frame-Options**: Prevents clickjacking with `DENY`
- **X-Content-Type-Options**: Prevents MIME-type sniffing with `nosniff`
- **X-XSS-Protection**: Enables XSS filter with `1; mode=block`
- **Referrer-Policy**: Controls referrer information with `strict-origin-when-cross-origin`

### CORS Configuration

- Allows origin: `https://crocova.com`
- Allows methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
- Allows credentials: true
- Max age: 86400 seconds (24 hours)

### Performance Optimizations

- **Gzip compression**: Enabled for text and JSON responses
- **HTTP/2**: Enabled for better performance
- **Keep-alive**: 65 seconds timeout
- **Client max body size**: 10MB for file uploads

### WebSocket Support

- Headers configured for WebSocket upgrade if needed for real-time features

## Health Check

The health check endpoint is available at:

- `http://api.crocova.com/health` (redirects to HTTPS)
- `https://api.crocova.com/health`

Returns: `200 OK` with body `healthy`

## Monitoring

Logs are available at:

- Access log: `/var/log/nginx/access.log`
- Error log: `/var/log/nginx/error.log`

View logs in Docker:

```bash
docker logs crocova-api-nginx
```

## Troubleshooting

### Common Issues

1. **502 Bad Gateway**
   - Check if API container is running: `docker ps | grep crocova-api`
   - Check API logs: `docker logs crocova-api`
   - Verify network connectivity: `docker network inspect crocova-network`

2. **SSL Certificate Errors**
   - Verify certificates exist: `ls -la /opt/ssl/backend.crocova.com/`
   - Check certificate validity: `openssl x509 -in /opt/ssl/backend.crocova.com/fullchain.pem -text -noout`
   - Ensure proper permissions (644 for cert, 600 for key)

3. **CORS Issues**
   - Verify frontend URL matches allowed origin
   - Check browser console for specific CORS errors
   - Test with curl: `curl -H "Origin: https://crocova.com" -I https://api.crocova.com`

4. **Container Not Starting**
   - Check Nginx config syntax: `docker run --rm -v $(pwd)/nginx-ssl.conf:/etc/nginx/nginx.conf:ro nginx:alpine nginx -t`
   - Review container logs: `docker logs crocova-api-nginx`

## DNS Configuration

Ensure DNS records are properly configured:

- `api.crocova.com` → Server IP (A record)
- `www.api.crocova.com` → Server IP (A record) or CNAME to `api.crocova.com`

## Related Documentation

- Frontend Nginx configuration: `/apps/web/nginx/`
- API Deployment workflow: `/.github/workflows/deploy-backend.yml`
- API Documentation: `/apps/api/README.md`
