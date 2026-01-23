# DMU Service Hub - Deployment Guide

## 🚀 Production Deployment

### Prerequisites
- Node.js 16+ 
- PostgreSQL 12+
- Git
- Domain name (optional)
- SSL certificate (recommended)

### Environment Setup

#### 1. Server Preparation
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib -y

# Install PM2 for process management
sudo npm install -g pm2
```

#### 2. Database Setup
```bash
# Switch to postgres user
sudo -u postgres psql

# Create database and user
CREATE DATABASE dmu_portal;
CREATE USER dmu_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE dmu_portal TO dmu_user;
\q
```

#### 3. Application Deployment
```bash
# Clone repository
git clone https://github.com/your-username/dmu-service-hub.git
cd dmu-service-hub

# Backend setup
cd backend
npm install --production
cp .env.example .env
# Edit .env with production values

# Frontend setup
cd ../frontend
npm install
npm run build
```

### Environment Configuration

#### Backend (.env)
```env
NODE_ENV=production
PORT=5003
DB_HOST=localhost
DB_NAME=dmu_portal
DB_USER=dmu_user
DB_PASSWORD=secure_password
JWT_SECRET=your_very_secure_jwt_secret_here
CLIENT_ORIGIN=https://yourdomain.com
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

#### Frontend (.env)
```env
VITE_API_BASE_URL=https://yourdomain.com/api
```

### Process Management with PM2

#### 1. Create PM2 Configuration
```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'dmu-backend',
    script: './backend/server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 5003
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
};
```

#### 2. Start Application
```bash
# Start with PM2
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Setup PM2 startup
pm2 startup
```

### Nginx Configuration

#### 1. Install Nginx
```bash
sudo apt install nginx -y
```

#### 2. Configure Nginx
```nginx
# /etc/nginx/sites-available/dmu-service-hub
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    
    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;
    
    # SSL Configuration
    ssl_certificate /path/to/your/certificate.crt;
    ssl_certificate_key /path/to/your/private.key;
    
    # Frontend (React build)
    location / {
        root /path/to/dmu-service-hub/frontend/dist;
        try_files $uri $uri/ /index.html;
        
        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }
    
    # Backend API
    location /api {
        proxy_pass http://localhost:5003;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
    
    # WebSocket support
    location /socket.io/ {
        proxy_pass http://localhost:5003;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

#### 3. Enable Site
```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/dmu-service-hub /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

### SSL Certificate (Let's Encrypt)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Obtain certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### Database Backup

#### 1. Create Backup Script
```bash
#!/bin/bash
# backup.sh
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/backups/dmu-portal"
mkdir -p $BACKUP_DIR

pg_dump -h localhost -U dmu_user dmu_portal > $BACKUP_DIR/dmu_portal_$DATE.sql

# Keep only last 7 days of backups
find $BACKUP_DIR -name "*.sql" -mtime +7 -delete
```

#### 2. Schedule Backups
```bash
# Add to crontab
sudo crontab -e
# Add: 0 2 * * * /path/to/backup.sh
```

### Monitoring

#### 1. PM2 Monitoring
```bash
# Monitor processes
pm2 monit

# View logs
pm2 logs

# Restart application
pm2 restart dmu-backend
```

#### 2. System Monitoring
```bash
# Install htop for system monitoring
sudo apt install htop -y

# Monitor disk space
df -h

# Monitor memory usage
free -h
```

### Security Hardening

#### 1. Firewall Configuration
```bash
# Enable UFW
sudo ufw enable

# Allow SSH, HTTP, HTTPS
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443

# Block direct access to backend port
sudo ufw deny 5003
```

#### 2. Fail2Ban (Optional)
```bash
# Install Fail2Ban
sudo apt install fail2ban -y

# Configure for Nginx
sudo cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local
# Edit jail.local to enable nginx protection
```

### Performance Optimization

#### 1. Node.js Optimization
```javascript
// In server.js, add compression
import compression from 'compression';
app.use(compression());
```

#### 2. Database Optimization
```sql
-- Add indexes for better performance
CREATE INDEX idx_requests_user_id ON "Requests"(user_id);
CREATE INDEX idx_requests_status ON "Requests"(status);
CREATE INDEX idx_requests_assigned_to ON "Requests"(assigned_to);
CREATE INDEX idx_requests_created_at ON "Requests"("createdAt");
```

### Maintenance

#### 1. Regular Updates
```bash
# Update application
git pull origin main
cd backend && npm install --production
cd ../frontend && npm install && npm run build
pm2 restart dmu-backend
```

#### 2. Log Rotation
```bash
# Configure logrotate
sudo nano /etc/logrotate.d/dmu-service-hub

# Add configuration:
/path/to/dmu-service-hub/logs/*.log {
    daily
    missingok
    rotate 52
    compress
    notifempty
    create 644 www-data www-data
    postrotate
        pm2 reloadLogs
    endscript
}
```

### Troubleshooting

#### Common Issues
1. **Port conflicts**: Check if port 5003 is available
2. **Database connection**: Verify PostgreSQL is running and credentials are correct
3. **File permissions**: Ensure proper permissions for uploads directory
4. **SSL issues**: Check certificate validity and Nginx configuration

#### Useful Commands
```bash
# Check application status
pm2 status

# View application logs
pm2 logs dmu-backend

# Check Nginx status
sudo systemctl status nginx

# Check database connection
sudo -u postgres psql -d dmu_portal -c "SELECT version();"
```

This deployment guide ensures a secure, scalable, and maintainable production environment for the DMU Service Hub.