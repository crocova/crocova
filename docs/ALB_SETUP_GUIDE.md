# Application Load Balancer Setup Guide

This guide will walk you through setting up an Application Load Balancer (ALB) to provide public HTTPS access to your private EC2 instances. The ALB uses **host-based routing** to serve multiple domains from a single load balancer.

## Architecture Overview

```
[Internet] → [ALB in Public Subnets]
    ├─ crocova.com → [Frontend EC2: Private Subnet 10.100.128.228]
    └─ api.crocova.com → [Backend EC2: Private Subnet 10.100.128.237]
```

Both the frontend and backend run in private subnets behind the same ALB. The ALB routes traffic based on the Host header:

## Prerequisites

- AWS Console access
- Two private EC2 instances running:
  - Frontend: `i-XXXXXXXXX` (to be migrated to private subnet)
  - Backend: `i-0dc256dda73c962cf` (already in private subnet)
- VPC with public and private subnets
- Domain names in Route 53 or other DNS provider:
  - `crocova.com` (frontend)
  - `api.crocova.com` (backend)

---

## Step 1: Request SSL Certificate (AWS Certificate Manager)

1. **Navigate to AWS Certificate Manager (ACM)**
   - Go to AWS Console → Services → Certificate Manager
   - Make sure you're in the correct region (us-west-2)

2. **Request a Certificate**
   - Click "Request a certificate"
   - Choose "Request a public certificate"
   - Click "Next"

3. **Add Domain Names (Wildcard Certificate)**
   - Domain name 1: `crocova.com`
   - Click "Add another name to this certificate"
   - Domain name 2: `*.crocova.com` (wildcard - covers www, api, and future subdomains)
   - Click "Next"

   **Why wildcard?** A single wildcard certificate covers all subdomains (www.crocova.com, api.crocova.com, app.crocova.com, etc.), simplifying management and reducing costs.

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

## Step 2: Create Target Groups

You need to create **two target groups**: one for the frontend and one for the backend.

### 2.1 Create Backend Target Group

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
   - VPC: Select your VPC (where your EC2 instances are)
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
   - Find your backend instance `i-0dc256dda73c962cf` in the list
   - Select the checkbox next to it
   - Port for the instance: `80`
   - Click "Include as pending below"
   - Review that your instance appears in "Review targets" section
   - Click "Create target group"

### 2.2 Create Frontend Target Group

Repeat the same process for the frontend:

1. **Create Target Group**
   - Click "Create target group"

2. **Basic Configuration**
   - Target type: `Instances`
   - Target group name: `crocova-frontend-tg`
   - Protocol: `HTTP`
   - Port: `80`
   - VPC: Select your VPC
   - Protocol version: `HTTP1`

3. **Health Checks**
   - Health check protocol: `HTTP`
   - Health check path: `/health`
   - Click "Advanced health check settings" to expand
   - Port: `Traffic port`
   - Healthy threshold: `2`
   - Unhealthy threshold: `2`
   - Timeout: `5` seconds
   - Interval: `30` seconds
   - Success codes: `200`

4. **Register Targets**
   - Click "Next"
   - Find your frontend instance in the list
   - Select the checkbox next to it
   - Port for the instance: `80`
   - Click "Include as pending below"
   - Click "Create target group"

**Note:** Both target groups now exist and should show their respective instances as "healthy" after a minute.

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
   - Load balancer name: `crocova-alb` (or keep `api-backend-alb` if already exists)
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

   **Listener HTTP:80**
   - Protocol: `HTTP`
   - Port: `80`
   - Default action: `Redirect to HTTPS`
     - Port: `443`
     - Status code: `301 - Permanently moved`

   **Listener HTTPS:443**
   - Click "Add listener"
   - Protocol: `HTTPS`
   - Port: `443`
   - Default action: `Return fixed response`
     - Response code: `404`
     - Response body: `Not Found`

   **Note:** We'll set up host-based routing rules after creating the ALB, not a default forward action.

7. **Secure Listener Settings** (for HTTPS listener)
   - Security policy: `ELBSecurityPolicy-TLS-1-2-2017-01` (or newer)
   - Certificate source: `From ACM`
   - Certificate: Select the wildcard certificate (`*.crocova.com`)

8. **Review and Create**
   - Review all settings
   - Click "Create load balancer"
   - Wait for state to change from "provisioning" to "active" (3-5 minutes)

---

## Step 6: Configure Host-Based Routing Rules

Now we'll set up routing rules to direct traffic to the correct target group based on the hostname.

1. **Navigate to Load Balancer Listeners**
   - Go to EC2 → Load Balancers
   - Select your ALB (`crocova-alb` or `api-backend-alb`)
   - Click on the "Listeners" tab
   - Find the HTTPS:443 listener
   - Click "View/edit rules"

2. **Add Frontend Routing Rule (Priority 1)**
   - Click the "+" icon at the top
   - Click "Insert Rule"

   **Conditions:**
   - Click "Add condition"
   - Choose "Host header"
   - Enter: `crocova.com`
   - Click "Add condition" again
   - Choose "Host header"
   - Enter: `www.crocova.com`
   - (Both conditions use OR logic - traffic to either domain goes to frontend)

   **Actions:**
   - Choose "Forward to"
   - Target group: `crocova-frontend-tg`
   - Click "Save"

3. **Add Backend Routing Rule (Priority 2)**
   - Click the "+" icon again
   - Click "Insert Rule"

   **Conditions:**
   - Click "Add condition"
   - Choose "Host header"
   - Enter: `api.crocova.com`

   **Actions:**
   - Choose "Forward to"
   - Target group: `api-backend-tg`
   - Click "Save"

4. **Verify Rule Priority**
   - Frontend rule should be Priority 1
   - Backend rule should be Priority 2
   - Default action (404) should be last

**How it works:**

- Requests to `crocova.com` or `www.crocova.com` → Frontend target group
- Requests to `api.crocova.com` → Backend target group
- All other hostnames → 404 Not Found

---

## Step 7: Update DNS Records

1. **Get ALB DNS Name**
   - Go to EC2 → Load Balancers
   - Click on your ALB (`crocova-alb` or `api-backend-alb`)
   - Copy the "DNS name" (e.g., `crocova-alb-123456789.us-west-2.elb.amazonaws.com`)

2. **Update Route 53 (or your DNS provider)**

   **If using Route 53:**

   **For Frontend (crocova.com):**
   - Go to Route 53 → Hosted zones
   - Click on your domain zone (`crocova.com`)
   - Find existing A record for `crocova.com`
   - Click on it and then "Edit record"
   - Change:
     - Record type: `A`
     - Alias: `Yes`
     - Route traffic to: `Alias to Application and Classic Load Balancer`
     - Region: `us-west-2`
     - Load balancer: Select your ALB
     - Evaluate target health: `Yes`
   - Click "Save"

   **For www.crocova.com (optional):**
   - Same process as above, or create CNAME to `crocova.com`

   **For Backend (api.crocova.com):**
   - Find existing A record for `api.crocova.com`
   - Edit record:
     - Record type: `A`
     - Alias: `Yes`
     - Route traffic to: `Alias to Application and Classic Load Balancer`
     - Region: `us-west-2`
     - Load balancer: Select your ALB
     - Evaluate target health: `Yes`
   - Click "Save"

   **If using external DNS:**
   - Create CNAME records pointing to the ALB DNS name:
     - `crocova.com` → ALB DNS
     - `www.crocova.com` → ALB DNS
     - `api.crocova.com` → ALB DNS

---

## Step 8: Verify the Setup

1. **Check Target Health for Both Services**

   **Frontend:**
   - Go to EC2 → Target Groups
   - Click on `crocova-frontend-tg`
   - Click on "Targets" tab
   - Verify your frontend instance shows "healthy"

   **Backend:**
   - Click on `api-backend-tg`
   - Click on "Targets" tab
   - Verify your backend instance shows "healthy"

   **If "unhealthy", check:**
   - Security groups (ALB SG → EC2 port 80)
   - Nginx is running on port 80
   - `/health` endpoint returns 200 locally
   - VPC routing (private subnet → NAT Gateway)

2. **Test HTTP to HTTPS Redirect**

   ```bash
   # Frontend
   curl -I http://crocova.com
   # Should return 301 redirect to https://crocova.com

   # Backend
   curl -I http://api.crocova.com
   # Should return 301 redirect to https://api.crocova.com
   ```

3. **Test HTTPS Access**

   ```bash
   # Frontend
   curl https://crocova.com/health
   # Should return "healthy"

   curl https://crocova.com/
   # Should return Next.js HTML

   # Backend
   curl https://api.crocova.com/health
   # Should return API health response
   ```

4. **Test SSL Certificate**

   ```bash
   # Frontend certificate
   openssl s_client -connect crocova.com:443 -servername crocova.com
   # Should show ACM wildcard certificate

   # Backend certificate
   openssl s_client -connect api.crocova.com:443 -servername api.crocova.com
   # Should show ACM wildcard certificate
   ```

5. **Test Host-Based Routing**

   ```bash
   # Get ALB DNS name
   ALB_DNS="crocova-alb-XXXXX.us-west-2.elb.amazonaws.com"

   # Test frontend routing
   curl -H "Host: crocova.com" https://$ALB_DNS/health
   # Should: Return frontend "healthy"

   # Test backend routing
   curl -H "Host: api.crocova.com" https://$ALB_DNS/health
   # Should: Return backend health response

   # Test unknown host (should 404)
   curl -H "Host: unknown.crocova.com" https://$ALB_DNS/
   # Should: Return 404 Not Found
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
   - EC2 instances must allow port 80 from ALB security group
   - ALB must allow 80/443 from internet
   - Verify both frontend and backend security groups

2. **Check Health Check Path**
   - For private instances, use AWS Systems Manager Session Manager:

   ```bash
   aws ssm start-session --target i-<instance-id> --region us-west-2
   ```

   - Test locally: `curl http://localhost/health`
   - Should return 200 status with "healthy" message

3. **Check Nginx Container**

   ```bash
   docker ps | grep nginx
   docker logs crocova-nginx  # for frontend
   docker logs crocova-api-nginx  # for backend
   ```

4. **Check VPC Routing**
   - Verify NAT Gateway is working (required for private subnets to pull Docker images)
   - Check route table for private subnet has route to NAT Gateway

### Wrong Service Responding

**Problem:** `api.crocova.com` shows frontend content, or `crocova.com` shows API

**Solution:**

1. **Check ALB listener rules**
   - Go to Load Balancer → Listeners → HTTPS:443 → View/edit rules
   - Verify priority order (frontend should be Priority 1, backend Priority 2)
   - Check Host header conditions are correct:
     - Frontend rule: `crocova.com` AND `www.crocova.com`
     - Backend rule: `api.crocova.com`

2. **Test routing directly**

   ```bash
   ALB_DNS="<your-alb-dns>"

   curl -H "Host: crocova.com" https://$ALB_DNS/
   # Should return Next.js HTML

   curl -H "Host: api.crocova.com" https://$ALB_DNS/health
   # Should return API health response
   ```

3. **Check target group configuration**
   - Verify each target group has the correct instance registered
   - Frontend TG → Frontend instance
   - Backend TG → Backend instance

### Certificate Not Working

1. **Check Certificate Status**
   - Go to Certificate Manager
   - Status should be "Issued"
   - If "Pending validation", check DNS validation records
   - Verify certificate covers both `crocova.com` and `*.crocova.com`

2. **Check ALB Listener**
   - Go to Load Balancer → Listeners
   - HTTPS:443 should show your wildcard certificate
   - If you have separate certificates, ensure both are attached

3. **Test certificate**
   ```bash
   openssl s_client -connect crocova.com:443 -servername crocova.com
   openssl s_client -connect api.crocova.com:443 -servername api.crocova.com
   # Both should show the same ACM certificate
   ```

### DNS Not Resolving

1. **Check DNS Propagation**

   ```bash
   nslookup crocova.com
   nslookup api.crocova.com

   dig crocova.com
   dig api.crocova.com
   ```

2. **Wait for TTL**
   - DNS changes can take up to 48 hours to propagate globally
   - Route 53 usually updates within 5-10 minutes

3. **Verify DNS records**
   - Both `crocova.com` and `api.crocova.com` should point to the same ALB
   - Records should be ALIAS records (for Route 53) or CNAME records (for external DNS)

### Both Services Down

**Problem:** Neither frontend nor backend accessible

**Solution:**

1. **Check ALB status**
   - Go to Load Balancers → Your ALB
   - State should be "active"
   - If "provisioning", wait a few minutes

2. **Check both target groups**
   - Both should have at least one healthy target
   - If all targets unhealthy, check security groups and health checks

3. **Check ALB security group**
   - Must allow inbound 80/443 from 0.0.0.0/0
   - Must allow outbound to both frontend and backend SGs on port 80

---

## Cost Breakdown

**Single ALB for Both Services:**

- **Application Load Balancer**: ~$0.0225/hour ($16.20/month)
- **LCU (Load Balancer Capacity Units)**: ~$0.008/LCU hour
  - Estimated for both services: $10-25/month (varies by traffic, connections, and rules)
- **Data Transfer**: $0.01/GB outbound (varies by usage)
- **AWS Certificate Manager**: FREE (wildcard certificate)
- **NAT Gateway**: ~$0.045/hour ($32.40/month) + data processing fees
  - Required for private subnet instances to access internet (ECR, packages)
- **Elastic IP savings**: -$3.60/month (if frontend previously had public IP)

**Total Estimate**: ~$55-75/month for both services

**Comparison:**

- Using a single ALB vs two separate ALBs: **Save $16.20/month**
- Private subnet architecture vs public instances: More secure, slight NAT cost increase
- ACM wildcard certificate vs Let's Encrypt: No renewal maintenance, more reliable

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

1. **Your services are now accessible:**
   - Frontend: `https://crocova.com`
   - Backend API: `https://api.crocova.com`

2. **Security improvements:**
   - Both EC2 instances are in private subnets (no direct internet access)
   - SSL/TLS is handled by ALB with ACM-managed certificates
   - Security groups enforce least-privilege access

3. **Operational benefits:**
   - Single ALB for cost efficiency
   - Host-based routing for flexible traffic management
   - Auto-renewing certificates (no manual maintenance)
   - Easy to scale horizontally (add more instances to target groups)

4. **Monitoring:**
   - Monitor health and performance via CloudWatch
   - Set up alarms for unhealthy targets and high error rates
   - Enable ALB access logs for detailed traffic analysis

5. **Access instances:**
   - Use AWS Systems Manager Session Manager for private instance access:
     ```bash
     aws ssm start-session --target i-<instance-id> --region us-west-2
     ```

## Additional Resources

For additional help, refer to:

- [AWS ALB Documentation](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/)
- [AWS Certificate Manager Documentation](https://docs.aws.amazon.com/acm/)
- [AWS Target Groups Documentation](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-target-groups.html)
- [ALB Host-Based Routing](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-listeners.html#host-conditions)
- [AWS Systems Manager Session Manager](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html)
