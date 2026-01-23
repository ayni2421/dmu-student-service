# DMU Service Hub - Complete Documentation

## 🌟 Project Overview

A comprehensive digital service platform for Debre Markos University, streamlining student services, request management, and administrative workflows with multi-role processing and integrated payment systems.

## 🚀 Features

### Multi-Role Workflow System
- **Sequential Processing**: Requests flow through multiple departments automatically
- **Visual Progress Tracking**: Real-time workflow progress for staff and students
- **Automatic Routing**: Smart assignment to appropriate roles based on request type
- **Complete Audit Trail**: Full history of processing steps and decisions

### Role-Based Access Control
- **Secure Data Isolation**: Each role sees only relevant information
- **Permission-Based Actions**: Granular control over user capabilities
- **Work Distribution**: Superadmin can distribute work across staff members

### Integrated Payment Processing
- **Finance Officer Integration**: Seamless payment verification workflows
- **Automatic Pickup ID Generation**: Generated after successful payment verification (Format: DMU-YYMMDD-XXXX)
- **Real-time Status Updates**: Live payment and request status tracking

## 👥 User Roles & Permissions

### 🔥 SuperAdmin
- **Permissions**: All system access + work distribution
- **Responsibilities**: System oversight, work distribution, user management, escalation handling
- **Workflow**: Can process directly OR delegate to others

### 🛠️ Admin
- **Permissions**: Full system access (no work distribution)
- **Responsibilities**: General request processing, system administration, payment oversight

### 📚 Registrar
- **Permissions**: Academic requests, student records, notifications
- **Responsibilities**: Academic verification, document preparation, enrollment management
- **Workflows**: Transcript → Certificate → Diploma processing

### 💰 Finance Officer
- **Permissions**: Payment processing, financial oversight
- **Responsibilities**: Payment verification, fee management, pickup ID generation
- **Workflows**: Payment verification → Pickup ID generation

### 🏢 Department Head
- **Permissions**: Department requests, notifications, department management
- **Responsibilities**: Department approvals, academic oversight, faculty coordination

### 🎓 Student Affairs
- **Permissions**: Student services, student records, notifications
- **Responsibilities**: Student support, welfare services, activity coordination

## 🔄 Workflow Examples

### Transcript Request
```
Student → Registrar (Academic Review) → Finance Officer (Payment) → Registrar (Document Prep) → Pickup
```

### Diploma Request
```
Student → Registrar (Graduation Check) → Department Head (Approval) → Finance Officer (Payment) → Registrar (Document Prep) → Pickup
```

### Certificate Request
```
Student → Registrar (Academic Review) → Finance Officer (Payment) → Registrar (Document Prep) → Pickup
```

## 💳 Payment Processing

### Integrated Workflow
1. **Request Approval**: Staff sets payment requirement and fee amount
2. **Automatic Routing**: System routes to Finance Officer
3. **Payment Verification**: Finance Officer verifies payment
4. **Pickup ID Generation**: System generates unique ID (DMU-YYMMDD-XXXX)
5. **Document Preparation**: Registrar prepares documents
6. **Student Collection**: Student uses pickup ID to collect documents

## 🛡️ Security Features

- **JWT Authentication**: Secure token-based authentication
- **Role-Based Access**: Each role sees only authorized data
- **Data Filtering**: Controller-level data isolation
- **Permission Guards**: API endpoint protection
- **Input Validation**: SQL injection and XSS prevention

## 🚀 Installation & Setup

### Prerequisites
- Node.js 16+
- PostgreSQL 12+
- npm or yarn

### Quick Start
```bash
git clone https://github.com/ayni2421/dmu-student-service.git
cd dmu-student-service

# Backend
cd backend
npm install
cp .env.example .env
# Configure database settings
npm start

# Frontend
cd ../frontend
npm install
npm run dev
```

### Environment Variables

**Backend (.env)**
```env
NODE_ENV=development
PORT=5003
DB_HOST=localhost
DB_NAME=dmu_portal
DB_USER=your_db_user
DB_PASSWORD=your_db_password
JWT_SECRET=your_jwt_secret
CLIENT_ORIGIN=http://localhost:5175
```

**Frontend (.env)**
```env
VITE_API_BASE_URL=http://localhost:5003/api
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - Student registration
- `POST /api/auth/forgot-password` - Password reset

### Request Management
- `GET /api/admin/requests` - Get requests (role-filtered)
- `PUT /api/admin/requests/:id` - Update request
- `POST /api/admin/requests/:id/advance-workflow` - Advance workflow
- `GET /api/admin/requests/:id/workflow-status` - Get workflow status

### Payment Processing
- `GET /api/admin/payments` - Get payments (role-filtered)
- `PUT /api/admin/requests/:id/verify-payment` - Verify payment
- `POST /api/payments` - Submit payment

## 🚀 Production Deployment

### Server Setup
```bash
# Install dependencies
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs postgresql postgresql-contrib
sudo npm install -g pm2
```

### Database Configuration
```bash
sudo -u postgres psql
CREATE DATABASE dmu_portal;
CREATE USER dmu_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE dmu_portal TO dmu_user;
```

### Application Deployment
```bash
git clone https://github.com/ayni2421/dmu-student-service.git
cd dmu-student-service

# Backend
cd backend && npm install --production

# Frontend
cd ../frontend && npm install && npm run build
```

### Process Management
```bash
# PM2 Configuration
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### Nginx Configuration
```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;
    
    # Frontend
    location / {
        root /path/to/frontend/dist;
        try_files $uri $uri/ /index.html;
    }
    
    # Backend API
    location /api {
        proxy_pass http://localhost:5003;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## 📊 System Monitoring

### Performance Monitoring
```bash
# PM2 monitoring
pm2 monit
pm2 logs

# System resources
htop
df -h
free -h
```

### Database Backup
```bash
# Automated backup script
pg_dump -h localhost -U dmu_user dmu_portal > backup_$(date +%Y%m%d).sql
```

## 🔒 Security Hardening

### Firewall Configuration
```bash
sudo ufw enable
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw deny 5003
```

### SSL Certificate
```bash
sudo certbot --nginx -d yourdomain.com
```

## 📈 Version History

### Version 2.0.0 - Multi-Role Workflow & Security Enhancement
- ✅ Multi-role workflow system with sequential processing
- ✅ Enhanced role-based access control with data filtering
- ✅ Integrated payment processing with Finance Officer verification
- ✅ Automatic pickup ID generation (DMU-YYMMDD-XXXX format)
- ✅ Visual workflow progress tracking
- ✅ Consolidated documentation and improved security

### Version 1.0.0 - Initial Release
- Basic request management system
- User authentication and authorization
- Student profile management
- Payment processing
- Campus information system

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📞 Support

- Create issues in GitHub repository
- Check documentation for common solutions
- Contact development team for assistance

## 📄 License

MIT License - see LICENSE file for details.

---

**Built with ❤️ for Debre Markos University**

This comprehensive system transforms manual processes into an efficient, secure, and user-friendly digital platform that serves the entire university community.