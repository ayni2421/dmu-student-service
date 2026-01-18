# Deployment Guide

This guide covers deploying the DMU Service Hub to various platforms.

## 🚀 Production Deployment

### Prerequisites
- Node.js 16+ installed on server
- PostgreSQL database
- Domain name (optional)
- SSL certificate (recommended)

### Environment Setup

1. **Clone the repository**:
```bash
git clone https://github.com/yourusername/dmu-service-hub.git
cd dmu-service-hub
```

2. **Install dependencies**:
```bash
# Backend
cd backend && npm install --production

# Frontend
cd ../frontend && npm install
```

3. **Configure environment variables**:
```bash
# Backend
cp backend/.env.example backend/.env
# Edit backend/.env with production values

# Frontend
cp frontend/.env.example frontend/.env
# Edit frontend/.env with production API URL
```

4. **Build frontend**:
```bash
cd frontend
npm run build
```

5. **Set up database**:
```bash
# Create PostgreSQL database
createdb dmu_portal

# The application will automatically sync tables on first run
```

6. **Start the application**:
```bash
cd backend
NODE_ENV=production npm start
```

## 🐳 Docker Deployment

### Using Docker Compose

1. **Create docker-compose.yml**:
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:13
    environment:
      POSTGRES_DB: dmu_portal
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: your_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  backend:
    build: ./backend
    ports:
      - "5003:5003"
    environment:
      NODE_ENV: production
      DB_HOST: postgres
      DB_NAME: dmu_portal
      DB_USER: postgres
      DB_PASSWORD: your_password
      JWT_SECRET: your_jwt_secret
    depends_on:
      - postgres
    volumes:
      - ./backend/uploads:/app/uploads

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  postgres_data:
```

2. **Create Dockerfiles**:

**Backend Dockerfile** (`backend/Dockerfile`):
```dockerfile
FROM node:16-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .

EXPOSE 5003

CMD ["npm", "start"]
```

**Frontend Dockerfile** (`frontend/Dockerfile`):
```dockerfile
FROM node:16-alpine as build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

3. **Deploy**:
```bash
docker-compose up -d
```

## ☁️ Cloud Platform Deployment

### Heroku

1. **Install Heroku CLI** and login
2. **Create Heroku apps**:
```bash
# Backend
heroku create dmu-service-hub-api

# Frontend
heroku create dmu-service-hub-web
```

3. **Add PostgreSQL addon**:
```bash
heroku addons:create heroku-postgresql:hobby-dev -a dmu-service-hub-api
```

4. **Set environment variables**:
```bash
heroku config:set NODE_ENV=production -a dmu-service-hub-api
heroku config:set JWT_SECRET=your_jwt_secret -a dmu-service-hub-api
# Add other environment variables
```

5. **Deploy**:
```bash
# Backend
git subtree push --prefix backend heroku main

# Frontend (after updating API URL)
git subtree push --prefix frontend heroku main
```

### AWS EC2

1. **Launch EC2 instance** (Ubuntu 20.04 LTS)
2. **Install dependencies**:
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib

# Install PM2 for process management
sudo npm install -g pm2
```

3. **Set up database**:
```bash
sudo -u postgres createuser --interactive
sudo -u postgres createdb dmu_portal
```

4. **Deploy application**:
```bash
git clone https://github.com/yourusername/dmu-service-hub.git
cd dmu-service-hub

# Install and build
cd backend && npm install --production
cd ../frontend && npm install && npm run build

# Start with PM2
cd ../backend
pm2 start server.js --name "dmu-backend"
pm2 startup
pm2 save
```

5. **Set up Nginx** (optional):
```bash
sudo apt install nginx

# Create Nginx config
sudo nano /etc/nginx/sites-available/dmu-service-hub
```

Nginx config:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Frontend
    location / {
        root /path/to/dmu-service-hub/frontend/dist;
        try_files $uri $uri/ /index.html;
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
}
```

## 🔒 Security Considerations

### Production Environment Variables
```bash
# Use strong, unique values
JWT_SECRET=your_very_long_random_string_here
DB_PASSWORD=strong_database_password

# Use production email service
EMAIL_HOST=smtp.your-email-provider.com
EMAIL_USER=noreply@yourdomain.com
```

### SSL/HTTPS Setup
1. **Get SSL certificate** (Let's Encrypt recommended)
2. **Configure Nginx** for HTTPS
3. **Update frontend** to use HTTPS API URLs

### Database Security
1. **Use strong passwords**
2. **Limit database access** to application only
3. **Regular backups**
4. **Enable SSL** for database connections

## 📊 Monitoring and Maintenance

### Health Checks
The application includes a health check endpoint:
```
GET /api/health
```

### Logging
- Application logs are written to console
- Use PM2 or Docker logs for log management
- Consider centralized logging (ELK stack, CloudWatch)

### Backups
```bash
# Database backup
pg_dump dmu_portal > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore
psql dmu_portal < backup_file.sql
```

### Updates
```bash
# Pull latest changes
git pull origin main

# Update dependencies
npm install --production

# Restart application
pm2 restart dmu-backend
```

## 🚨 Troubleshooting

### Common Issues

1. **Database connection failed**
   - Check database credentials
   - Ensure PostgreSQL is running
   - Verify network connectivity

2. **Port already in use**
   - Change PORT in .env file
   - Kill existing processes: `lsof -ti:5003 | xargs kill`

3. **File upload issues**
   - Check uploads directory permissions
   - Verify disk space
   - Check file size limits

4. **Email not sending**
   - Verify email credentials
   - Check firewall settings
   - Test with email service provider

### Logs and Debugging
```bash
# PM2 logs
pm2 logs dmu-backend

# Docker logs
docker-compose logs backend

# Database logs
sudo tail -f /var/log/postgresql/postgresql-13-main.log
```

## 📞 Support

For deployment issues:
1. Check this guide first
2. Review application logs
3. Create an issue on GitHub
4. Contact the development team

Remember to never commit sensitive information like passwords or API keys to version control!