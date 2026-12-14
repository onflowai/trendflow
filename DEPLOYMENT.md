# Docker Deployment Guide

## Overview

TrendFlow is deployed on DigitalOcean using Docker Compose in two environments:
- **Development**: `/root/docker/trendflow-dev/` → Port 5200 (proxied via NGINX)
- **Production**: `/root/docker/trendflow-prod/` → Port 5100 (proxied via NGINX)

NGINX configurations route traffic to the appropriate Docker Compose services:
- `/etc/nginx/sites-available/trendflow-dev`
- `/etc/nginx/sites-available/mern-trendflow-ai` (production)

---

## Running the Services

### Start Development Environment

```bash
cd /root/docker/trendflow-dev
docker-compose up -d
```

### Start Production Environment

```bash
cd /root/docker/trendflow-prod
docker-compose up -d
```

### Verify Services Are Running

```bash
docker-compose ps
```

Expected output:
```
NAME                  COMMAND             STATUS              PORTS
trendflow-dev         node server.js      Up X seconds        0.0.0.0:5200->5100/tcp
trendflow-prod        node server.js      Up X seconds        0.0.0.0:5100->5100/tcp
```

---

## Stopping the Services

### Stop Development Environment

```bash
cd /root/docker/trendflow-dev
docker-compose down
```

### Stop Production Environment

```bash
cd /root/docker/trendflow-prod
docker-compose down
```

### Stop All Services

```bash
docker-compose down
# Run from either directory or use the -f flag:
cd /root/docker
docker-compose -f trendflow-dev/docker-compose.yml down
docker-compose -f trendflow-prod/docker-compose.yml down
```

---

## Updating the Services

### Update to a New Image Tag

Edit the `docker-compose.yml` file in the respective directory and update the image tag:

```yaml
services:
  trendflow-dev:
    image: ghcr.io/onflowai/trendflow:sha-XXXXXXX  # Change this tag
```

Then pull the new image and restart:

```bash
cd /root/docker/trendflow-dev
docker-compose pull
docker-compose up -d
```

### Update Environment Variables

Edit the respective `.env` files:
- `/var/www/trendflow/.env.production` (shared by both dev and prod)
- `/var/www/trendflow/client/.env.production` (shared by both dev and prod)

Then restart the service:

```bash
cd /root/docker/trendflow-dev
docker-compose down
docker-compose up -d
```

### View Logs

```bash
cd /root/docker/trendflow-dev
docker-compose logs -f trendflow-dev
```

Or for production:

```bash
cd /root/docker/trendflow-prod
docker-compose logs -f trendflow-prod
```

### Restart Without Rebuilding

```bash
cd /root/docker/trendflow-dev
docker-compose restart trendflow-dev
```

---

## Monitoring

### Check Service Status

```bash
docker ps -a | grep trendflow
```

### View Recent Logs

```bash
cd /root/docker/trendflow-dev
docker-compose logs --tail 100 trendflow-dev
```

### SSH Into Container (for debugging)

```bash
cd /root/docker/trendflow-dev
docker-compose exec trendflow-dev /bin/sh
```

---

## NGINX Configuration

The Docker services are proxied through NGINX:
- Requests to dev domain → forwarded to `localhost:5200`
- Requests to prod domain → forwarded to `localhost:5100`

To reload NGINX after config changes:

```bash
sudo nginx -t  # Verify config syntax
sudo systemctl reload nginx
```

---

## Troubleshooting

### Service Won't Start

1. Check logs:
   ```bash
   cd /root/docker/trendflow-dev
   docker-compose logs
   ```

2. Verify port is not in use:
   ```bash
   sudo lsof -i :5200  # For dev
   sudo lsof -i :5100  # For prod
   ```

3. Verify environment variables are accessible:
   ```bash
   ls -la /var/www/trendflow/.env.production
   ```

### NGINX Not Routing Traffic

1. Check NGINX logs:
   ```bash
   sudo tail -f /var/log/nginx/error.log
   sudo tail -f /var/log/nginx/access.log
   ```

2. Test NGINX config:
   ```bash
   sudo nginx -t
   ```

### Environment Variables Not Updating

See **TODO: Environment Variable Management** below.

---

## TODO: Environment Variable Management

**Priority: High**

Currently, both dev and prod environments share the same `.env` files:
- `/var/www/trendflow/.env.production`
- `/var/www/trendflow/client/.env.production`

**Issue**: Changes to shared .env files affect both environments simultaneously.

**Solution Options**:
1. Separate .env files per environment:
   - `/var/www/trendflow/.env.development` → for dev
   - `/var/www/trendflow/.env.production` → for prod
   - Update docker-compose.yml volume mounts accordingly

2. Use Docker secrets (more secure):
   - Store sensitive values in Docker secrets
   - Reference in docker-compose.yml

3. Use environment variable precedence:
   - Set env vars in docker-compose.yml with default values
   - Allow .env files to override only specific values

**Recommended**: Option 1 (separate .env files) for simplicity and current setup.

---

## Quick Reference

```bash
# Start services
cd /root/docker/trendflow-dev && docker-compose up -d
cd /root/docker/trendflow-prod && docker-compose up -d

# Stop services
cd /root/docker/trendflow-dev && docker-compose down
cd /root/docker/trendflow-prod && docker-compose down

# View logs
cd /root/docker/trendflow-dev && docker-compose logs -f

# Restart with new image
cd /root/docker/trendflow-dev && docker-compose pull && docker-compose up -d

# Check status
docker ps | grep trendflow
```

