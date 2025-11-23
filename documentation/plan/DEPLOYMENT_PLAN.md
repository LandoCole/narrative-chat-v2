# Deployment Plan

## Overview

Deployment strategy for Narrative MVP using Railway for both frontend and backend services.

---

## Environments

### Development
- **Frontend**: `http://localhost:3000`
- **Backend**: `http://localhost:8000`
- **Database**: In-memory (no persistence)
- **File Storage**: Local filesystem

### Production
- **Frontend**: Railway deployment
- **Backend**: Railway deployment
- **Database**: None (MVP)
- **File Storage**: Local filesystem (ephemeral)

---

## Railway Deployment

### Backend Service

**Configuration**:
```yaml
# railway.toml
[build]
builder = "NIXPACKS"
buildCommand = "pip install -r requirements.txt"

[deploy]
startCommand = "uvicorn main:app --host 0.0.0.0 --port $PORT"
healthcheckPath = "/health"
healthcheckTimeout = 100
restartPolicyType = "ON_FAILURE"
restartPolicyMaxRetries = 10
```

**Environment Variables**:
```
OPENAI_API_KEY=sk-...
ENVIRONMENT=production
ALLOWED_ORIGINS=https://your-frontend.railway.app
PORT=8000
```

**Resource Limits**:
- Memory: 2GB
- CPU: 1 vCPU
- Disk: 10GB (ephemeral)

### Frontend Service

**Configuration**:
```yaml
# railway.toml
[build]
builder = "NIXPACKS"
buildCommand = "npm install && npm run build"

[deploy]
startCommand = "npm start"
```

**Environment Variables**:
```
NEXT_PUBLIC_API_URL=https://your-backend.railway.app
NODE_ENV=production
```

**Resource Limits**:
- Memory: 1GB
- CPU: 0.5 vCPU

---

## Deployment Steps

### Initial Deployment

1. **Create Railway Project**
   ```bash
   railway login
   railway init
   ```

2. **Deploy Backend**
   ```bash
   cd backend
   railway up
   railway variables set OPENAI_API_KEY=sk-...
   ```

3. **Deploy Frontend**
   ```bash
   cd frontend
   railway up
   railway variables set NEXT_PUBLIC_API_URL=https://backend-url
   ```

4. **Verify Deployment**
   - Check backend health: `https://backend-url/health`
   - Check frontend loads: `https://frontend-url`
   - Test chart creation flow

### Continuous Deployment

**Automatic Deployment**:
- Push to `main` branch triggers deployment
- Railway automatically rebuilds and redeploys
- Zero-downtime deployment

**Manual Deployment**:
```bash
railway up --service backend
railway up --service frontend
```

---

## Environment Variables

### Backend Required
- `OPENAI_API_KEY`: OpenAI API key
- `ENVIRONMENT`: production
- `ALLOWED_ORIGINS`: Frontend URL for CORS

### Frontend Required
- `NEXT_PUBLIC_API_URL`: Backend API URL

### Optional
- `LOG_LEVEL`: debug, info, warning, error
- `MAX_FILE_SIZE`: Maximum upload size (default: 100MB)

---

## Monitoring

### Health Checks
- Backend: `GET /health` every 30 seconds
- Expected response: `{"status": "healthy"}`

### Logs
```bash
# View backend logs
railway logs --service backend

# View frontend logs
railway logs --service frontend

# Follow logs
railway logs --service backend --follow
```

### Metrics to Monitor
- Request latency (P50, P95, P99)
- Error rate
- Memory usage
- CPU usage
- Disk usage

---

## Rollback Strategy

### Automatic Rollback
- If health check fails 3 times, Railway auto-rollbacks
- Previous deployment restored

### Manual Rollback
```bash
# List deployments
railway deployments

# Rollback to specific deployment
railway rollback <deployment-id>
```

---

## Scaling

### MVP (No Scaling Needed)
- Single backend instance
- Single frontend instance
- No database
- No load balancer

### Future Scaling
- Horizontal: Multiple backend instances
- Vertical: Increase memory/CPU
- Database: Add PostgreSQL
- File Storage: Migrate to S3
- Load Balancer: Add Railway load balancer

---

## Security

### API Keys
- Store in Railway environment variables
- Never commit to Git
- Rotate regularly

### CORS
- Restrict to frontend domain only
- No wildcard in production

### File Uploads
- Validate file types
- Limit file size
- Scan for malware (future)

---

## Backup & Recovery

### MVP (No Backups)
- No persistent data
- Sessions are ephemeral
- Notebooks not saved

### Future
- Database backups (daily)
- S3 file backups
- Notebook persistence

---

## Cost Estimates

### Railway Pricing
- **Backend**: ~$10-20/month (2GB memory, 1 vCPU)
- **Frontend**: ~$5-10/month (1GB memory, 0.5 vCPU)
- **Total**: ~$15-30/month

### OpenAI API
- GPT-4o: ~$0.01 per request
- Estimated: $50-100/month (500-1000 charts)

### Total Monthly Cost
- **MVP**: ~$65-130/month

---

## Changelog

### Version 1.0.0 (2025-11-23)
- Initial deployment plan
- Railway configuration
- Environment setup
- Monitoring strategy
