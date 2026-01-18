# DMU Service Hub

A comprehensive student service management system for De Montfort University, built with React.js, Node.js, Express, and PostgreSQL.

## 🚀 Features

- **Student Portal**: Submit and track service requests
- **Admin Dashboard**: Manage requests, users, and system settings
- **Real-time Notifications**: WebSocket-based instant updates
- **Role-based Access Control**: Different access levels for students, staff, and administrators
- **Document Management**: Upload and manage supporting documents
- **Payment Tracking**: Handle payment-related requests and proofs
- **Campus Information**: Interactive campus guide and information system

## 🛠️ Tech Stack

### Backend
- **Node.js** with Express.js
- **PostgreSQL** with Sequelize ORM
- **JWT** for authentication
- **Socket.io** for real-time communication
- **Multer** for file uploads
- **Nodemailer** for email notifications

### Frontend
- **React.js** with React Router
- **Bootstrap** for responsive UI
- **Axios** for API communication
- **Socket.io-client** for real-time updates

## 📋 Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn package manager

## 🔧 Installation

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/dmu-service-hub.git
cd dmu-service-hub
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Copy the environment template and configure your settings:
```bash
cp .env.example .env
```

Edit `.env` file with your database and email configuration:
```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=dmu_portal
DB_USER=your_db_user
DB_PASSWORD=your_db_password

# JWT Secret (use a strong random string)
JWT_SECRET=your_jwt_secret_key_here

# Email Configuration
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
EMAIL_FROM=DMU Service Hub <your_email@gmail.com>
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

Copy the environment template:
```bash
cp .env.example .env
```

### 4. Database Setup
Create a PostgreSQL database named `dmu_portal` and ensure your database user has the necessary permissions.

## 🚀 Running the Application

### Development Mode

1. **Start the backend server:**
```bash
cd backend
npm run dev
```
The backend will run on `http://localhost:5003`

2. **Start the frontend development server:**
```bash
cd frontend
npm run dev
```
The frontend will run on `http://localhost:5175`

### Production Mode

1. **Build the frontend:**
```bash
cd frontend
npm run build
```

2. **Start the backend:**
```bash
cd backend
npm start
```

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Request Management
- `GET /api/requests/my` - Get user's requests
- `POST /api/requests` - Submit new request
- `GET /api/request-types` - Get available request types

### Admin Endpoints
- `GET /api/admin/requests` - Get all requests (admin only)
- `PUT /api/admin/requests/:id` - Update request status
- `GET /api/admin/users` - Get all users

## 🔐 User Roles

- **Student**: Can submit requests, view their own requests, manage profile
- **Staff**: Can view and process requests in their department
- **Admin**: Full system access, user management, system configuration
- **Registrar**: Handle academic-related requests
- **Finance Officer**: Handle payment-related requests

## 🧪 Testing

Run backend tests:
```bash
cd backend
npm test
```

Run frontend tests:
```bash
cd frontend
npm test
```

## 📁 Project Structure

```
dmu-service-hub/
├── backend/
│   ├── config/          # Database and app configuration
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Custom middleware
│   ├── models/          # Sequelize models
│   ├── routes/          # API routes
│   ├── services/        # Business logic services
│   ├── uploads/         # File upload directory
│   └── server.js        # Main server file
├── frontend/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   ├── context/     # React context
│   │   ├── hooks/       # Custom hooks
│   │   └── services/    # API services
│   └── public/          # Static assets
└── README.md
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Authors

- **Student Name** - *Initial work* - [YourGitHub](https://github.com/yourusername)

## 🙏 Acknowledgments

- De Montfort University for the project requirements
- All contributors who helped with the development
- Open source libraries and frameworks used in this project

## 📞 Support

For support, email your_email@example.com or create an issue in this repository.

## 🔄 Version History

- **v1.0.0** - Initial release with core functionality
  - User authentication and authorization
  - Request management system
  - Admin dashboard
  - Real-time notifications
  - File upload capabilities