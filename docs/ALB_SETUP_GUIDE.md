# Application Load Balancer Setup Guide for Private EC2 API

This guide will walk you through setting up an Application Load Balancer (ALB) to provide public HTTPS access to your private EC2 instance running the API backend.

## Architecture Overview

```
[Internet] → [ALB in Public Subnets] → [Private EC2 Instance: 10.100.128.237]
```

## Prerequisites

- AWS Console access
- Private EC2 instance running (`i-0dc256dda73c962cf`)
- VPC with public and private subnets
- Domain name (`api.crocova.com`) in Route 53 or other DNS provider

---

## Step 1: Request SSL Certificate (AWS Certificate Manager)

1. **Navigate to AWS Certificate Manager (ACM)**
   - Go to AWS Console → Services → Certificate Manager
   - Make sure you're in the correct region (us-west-2)

2. **Request a Certificate**
   - Click "Request a certificate"
   - Choose "Request a public certificate"
   - Click "Next"

3. **Add Domain Names**
   - Domain name 1: `api.crocova.com`
   - Click "Add another name to this certificate"
   - Domain name 2: `www.api.crocova.com`
   - Click "Next"

4. **Select Validation Method**
   - Choose "DNS validation" (recommended)
   - Click "Next"

5. **Review and Request**
   - Review your domain names
   - Click "Confirm and request"

6. **Validate the Certificate**
   - Click "View Certificate"
   - For each domain, you'll see a CNAME record
   - If using Route 53:
     - Click "Create records in Route 53" button
     - Click "Create records"
   - If using external DNS:
     - Add the CNAME records manually to your DNS provider
   - Wait for validation (usually 5-30 minutes)
   - Status will change from "Pending validation" to "Issued"

---

## Step 2: Create Target Group

1. **Navigate to EC2 Console**
   - Go to AWS Console → Services → EC2
   - In left menu, under "Load Balancing", click "Target Groups"

2. **Create Target Group**
   - Click "Create target group"

3. **Basic Configuration**
   - Target type: `Instances`
   - Target group name: `api-backend-tg`
   - Protocol: `HTTP`
   - Port: `80`
   - VPC: Select your VPC (where your EC2 instance is)
   - Protocol version: `HTTP1`

4. **Health Checks**
   - Health check protocol: `HTTP`
   - Health check path: `/health`
   - Click "Advanced health check settings" to expand
   - Port: `Traffic port`
   - Healthy threshold: `2`
   - Unhealthy threshold: `2`
   - Timeout: `5` seconds
   - Interval: `30` seconds
   - Success codes: `200`

5. **Register Targets**
   - Click "Next"
   - Find your instance `i-0dc256dda73c962cf` in the list
   - Select the checkbox next to it
   - Port for the instance: `80`
   - Click "Include as pending below"
   - Review that your instance appears in "Review targets" section
   - Click "Create target group"

---

## Step 3: Create Security Group for ALB

1. **Navigate to Security Groups**
   - In EC2 Console, click "Security Groups" in left menu

2. **Create Security Group**
   - Click "Create security group"

3. **Basic Details**
   - Security group name: `api-alb-sg`
   - Description: `Security group for API Application Load Balancer`
   - VPC: Select your VPC

4. **Inbound Rules**
   - Click "Add rule"
   - Rule 1:
     - Type: `HTTP`
     - Source: `Anywhere-IPv4` (0.0.0.0/0)
   - Click "Add rule" again
   - Rule 2:
     - Type: `HTTPS`
     - Source: `Anywhere-IPv4` (0.0.0.0/0)

5. **Outbound Rules**
   - Leave default (All traffic allowed)

6. **Create**
   - Click "Create security group"

---

## Step 4: Update EC2 Instance Security Group

1. **Navigate to your EC2 Instance's Security Group**
   - Go to EC2 → Instances
   - Click on your instance `i-0dc256dda73c962cf`
   - Click on the "Security" tab
   - Click on the security group link

2. **Edit Inbound Rules**
   - Click "Edit inbound rules"
   - Add a new rule:
     - Type: `Custom TCP`
     - Port range: `80`
     - Source: Custom → Select the ALB security group (`api-alb-sg`)
     - Description: `Allow traffic from ALB`
   - Click "Save rules"

---

## Step 5: Create Application Load Balancer

1. **Navigate to Load Balancers**
   - In EC2 Console, click "Load Balancers" in left menu

2. **Create Load Balancer**
   - Click "Create load balancer"
   - Select "Application Load Balancer"
   - Click "Create"

3. **Basic Configuration**
   - Load balancer name: `api-backend-alb`
   - Scheme: `Internet-facing`
   - IP address type: `IPv4`

4. **Network Mapping**
   - VPC: Select your VPC
   - Mappings: Select at least 2 Availability Zones
     - For each AZ, select a PUBLIC subnet
     - Example:
       - us-west-2a: Select public subnet
       - us-west-2b: Select public subnet

5. **Security Groups**
   - Remove the default security group
   - Add the `api-alb-sg` security group created earlier

6. **Listeners and Routing**
   - Listener HTTP:80
     - Protocol: `HTTP`
     - Port: `80`
     - Default action: `Redirect to HTTPS`
       - Port: `443`
       - Status code: `301 - Permanently moved`

   - Click "Add listener"
   - Listener HTTPS:443
     - Protocol: `HTTPS`
     - Port: `443`
     - Default action: `Forward to`
       - Target group: Select `api-backend-tg`

7. **Secure Listener Settings** (for HTTPS listener)
   - Security policy: `ELBSecurityPolicy-TLS-1-2-2017-01` (or newer)
   - Certificate source: `From ACM`
   - Certificate: Select the certificate for `api.crocova.com`

8. **Review and Create**
   - Review all settings
   - Click "Create load balancer"
   - Wait for state to change from "provisioning" to "active" (3-5 minutes)

---

## Step 6: Update DNS Records

1. **Get ALB DNS Name**
   - Go to EC2 → Load Balancers
   - Click on your `api-backend-alb`
   - Copy the "DNS name" (e.g., `api-backend-alb-123456789.us-west-2.elb.amazonaws.com`)

2. **Update Route 53 (or your DNS provider)**

   **If using Route 53:**
   - Go to Route 53 → Hosted zones
   - Click on your domain zone
   - Find existing A record for `api.crocova.com`
   - Click on it and then "Edit record"
   - Change:
     - Record type: `A`
     - Alias: `Yes`
     - Route traffic to: `Alias to Application and Classic Load Balancer`
     - Region: `us-west-2`
     - Load balancer: Select your `api-backend-alb`
   - Click "Save"
   - Repeat for `www.api.crocova.com`

   **If using external DNS:**
   - Delete existing A records for `api.crocova.com`
   - Create new CNAME record:
     - Name: `api`
     - Type: `CNAME`
     - Value: ALB DNS name (e.g., `api-backend-alb-123456789.us-west-2.elb.amazonaws.com`)
   - Repeat for `www.api.crocova.com`

---

## Step 7: Verify the Setup

1. **Check Target Health**
   - Go to EC2 → Target Groups
   - Click on `api-backend-tg`
   - Click on "Targets" tab
   - Verify your instance shows "healthy"
   - If "unhealthy", check:
     - Security groups
     - Nginx is running on port 80
     - `/health` endpoint returns 200

2. **Test HTTP to HTTPS Redirect**

   ```bash
   curl -I http://api.crocova.com
   # Should return 301 redirect to https://
   ```

3. **Test HTTPS Access**

   ```bash
   curl https://api.crocova.com/health
   # Should return "healthy"
   ```

4. **Test SSL Certificate**
   ```bash
   openssl s_client -connect api.crocova.com:443 -servername api.crocova.com
   # Should show certificate details
   ```

---

## Step 8: Update Your Application Configuration

1. **Update GitHub Variables**
   - Set `NEXT_PUBLIC_API_URL` to `https://api.crocova.com`
   - Set `GOOGLE_CALLBACK_URL` to `https://api.crocova.com/auth/google/callback`

2. **Update Backend Nginx** (already configured for HTTP only)
   - The backend only needs to serve HTTP on port 80
   - No SSL configuration needed (ALB handles it)

---

## Troubleshooting

### Target Shows Unhealthy

1. **Check Security Groups**
   - EC2 instance must allow port 80 from ALB security group
   - ALB must allow 80/443 from internet

2. **Check Health Check Path**
   - SSH into instance: `ssh ubuntu@10.100.128.237`
   - Test locally: `curl http://localhost/health`
   - Should return 200 status

3. **Check Nginx Container**
   ```bash
   docker ps | grep nginx
   docker logs crocova-api-nginx
   ```

### Certificate Not Working

1. **Check Certificate Status**
   - Go to Certificate Manager
   - Status should be "Issued"
   - If "Pending validation", check DNS validation records

2. **Check ALB Listener**
   - Go to Load Balancer → Listeners
   - HTTPS:443 should show your certificate

### DNS Not Resolving

1. **Check DNS Propagation**

   ```bash
   nslookup api.crocova.com
   dig api.crocova.com
   ```

2. **Wait for TTL**
   - DNS changes can take up to 48 hours to propagate
   - Route 53 usually updates within minutes

---

## Cost Breakdown

- **Application Load Balancer**: ~$0.0225/hour ($16.20/month)
- **LCU (Load Balancer Capacity Units)**: ~$0.008/LCU hour (varies by traffic)
- **Data Transfer**: $0.01/GB (varies by usage)
- **AWS Certificate Manager**: FREE
- **Total Estimate**: ~$23-30/month for low-moderate traffic

---

## Security Best Practices

1. **Use Security Groups Properly**
   - ALB only allows 80/443 from internet
   - EC2 only allows traffic from ALB
   - No direct internet access to EC2

2. **Enable Access Logs**
   - Go to Load Balancer → Attributes
   - Enable access logs to S3 bucket

3. **Enable WAF (Optional)**
   - Attach AWS WAF to ALB for additional protection
   - Can add rate limiting, IP filtering, etc.

4. **Use Latest TLS Policy**
   - Update to latest ELBSecurityPolicy as they become available

---

## Maintenance

### Certificate Renewal

- AWS Certificate Manager auto-renews certificates
- No manual intervention needed

### Monitoring

- Set up CloudWatch alarms for:
  - Unhealthy targets
  - High response times
  - Error rates

### Scaling

- Can easily add more EC2 instances to target group
- ALB automatically distributes traffic

---

## Next Steps

After completing this setup:

1. Your API will be accessible at `https://api.crocova.com`
2. SSL/TLS is handled by ALB (not EC2)
3. Your EC2 instance remains private and secure
4. You can monitor health and performance via CloudWatch

For additional help, refer to:

- [AWS ALB Documentation](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/)
- [AWS Certificate Manager Documentation](https://docs.aws.amazon.com/acm/)
- [AWS Target Groups Documentation](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-target-groups.html)
