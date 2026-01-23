# DMU Service Hub

A comprehensive digital service platform for Debre Markos University, streamlining student services, request management, and administrative workflows.

## 🌟 Features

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
- **Automatic Pickup ID Generation**: Generated after successful payment verification
- **Real-time Status Updates**: Live payment and request status tracking

### Student Services
- **Request Submission**: Easy-to-use request forms with file attachments
- **Status Tracking**: Real-time updates on request progress
- **Profile Management**: Comprehensive student profile system
- **Campus Information**: Interactive campus guide and information system

## 🏗️ System Architecture

### Backend (Node.js/Express)
- RESTful API with JWT authentication
- PostgreSQL database with Sequelize ORM
- Real-time notifications with WebSocket
- Role-based middleware and permissions
- Advanced workflow engine

### Frontend (React/Vite)
- Modern React with hooks and context
- Bootstrap for responsive UI
- Real-time updates and notifications
- Role-specific dashboards and interfaces

## 👥 User Roles

### Students
- Submit and track requests
- Manage personal profiles
- Make payments and view status
- Access campus information

### Staff Roles

#### Superadmin
- Complete system oversight
- Work distribution and assignment
- User management and system administration

#### Admin
- System administration
- User and department management
- Full request and payment oversight

#### Registrar
- Academic record verification
- Document preparation and issuance
- Student academic data management

#### Finance Officer
- Payment verification and processing
- Fee management and financial oversight
- Integration with academic workflows

#### Department Head
- Department-specific approvals
- Academic program oversight
- Faculty coordination

#### Student Affairs
- Student services and support
- Non-academic request processing
- Student welfare coordination

## 🔄 Workflow Examples

### Transcript Request
1. **Student** submits transcript request
2. **Registrar** verifies academic records
3. **Finance Officer** processes payment
4. **Registrar** prepares and issues document
5. **System** generates pickup ID

### Diploma Request
1. **Student** submits diploma request
2. **Registrar** verifies graduation requirements
3. **Department Head** approves department requirements
4. **Finance Officer** processes fees
5. **Registrar** prepares diploma
6. **System** generates pickup ID

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/dmu-service-hub.git
   cd dmu-service-hub
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Configure your database and environment variables
   npm start
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. **Database Setup**
   ```bash
   # The application will automatically create tables and seed initial data
   # Make sure PostgreSQL is running and configured in .env
   ```

### Environment Variables

Create `.env` files in both backend and frontend directories:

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

## 📱 Usage

### For Students
1. Register with your student email
2. Complete your profile information
3. Submit requests through the request form
4. Track progress in your dashboard
5. Make payments when required
6. Use pickup ID to collect documents

### For Staff
1. Login with your staff credentials
2. Access role-specific dashboard
3. Process requests assigned to your role
4. Advance workflows to next steps
5. Verify payments (Finance Officers)
6. Generate reports and analytics

## 🛡️ Security Features

- JWT-based authentication
- Role-based access control
- Data encryption and validation
- Secure file upload handling
- SQL injection prevention
- XSS protection

## 🔧 API Documentation

### Authentication Endpoints
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - Student registration
- `POST /api/auth/forgot-password` - Password reset request
- `POST /api/auth/reset-password` - Password reset confirmation

### Request Management
- `GET /api/admin/requests` - Get requests (role-filtered)
- `PUT /api/admin/requests/:id` - Update request
- `POST /api/admin/requests/:id/advance-workflow` - Advance workflow
- `GET /api/admin/requests/:id/workflow-status` - Get workflow status

### Payment Processing
- `GET /api/admin/payments` - Get payments (role-filtered)
- `PUT /api/admin/requests/:id/verify-payment` - Verify payment
- `POST /api/payments` - Submit payment

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Debre Markos University for project requirements
- React and Node.js communities for excellent documentation
- Bootstrap team for responsive design components

## 📞 Support

For support and questions:
- Create an issue in this repository
- Contact the development team
- Check the documentation in the `/docs` folder

---

**Built with ❤️ for Debre Markos University**