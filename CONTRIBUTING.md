# Contributing to DMU Service Hub

Thank you for considering contributing to the DMU Service Hub project! This document provides guidelines and information for contributors.

## 🤝 How to Contribute

### Reporting Issues

1. **Check existing issues** first to avoid duplicates
2. **Use the issue template** when creating new issues
3. **Provide detailed information** including:
   - Steps to reproduce the issue
   - Expected vs actual behavior
   - Screenshots if applicable
   - Environment details (OS, browser, Node.js version)

### Submitting Changes

1. **Fork the repository**
2. **Create a feature branch** from `main`:
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make your changes** following the coding standards
4. **Test your changes** thoroughly
5. **Commit with clear messages**:
   ```bash
   git commit -m "Add: brief description of changes"
   ```
6. **Push to your fork**:
   ```bash
   git push origin feature/your-feature-name
   ```
7. **Create a Pull Request** with a clear description

## 📝 Coding Standards

### JavaScript/React
- Use ES6+ features
- Follow consistent naming conventions (camelCase for variables, PascalCase for components)
- Add JSDoc comments for functions
- Use meaningful variable and function names
- Keep functions small and focused

### Backend (Node.js)
- Use async/await instead of callbacks
- Implement proper error handling
- Add input validation for all endpoints
- Follow RESTful API conventions
- Use middleware for common functionality

### Frontend (React)
- Use functional components with hooks
- Implement proper prop validation
- Follow component composition patterns
- Use Bootstrap classes consistently
- Implement responsive design

## 🧪 Testing

- Write unit tests for new functionality
- Ensure all tests pass before submitting PR
- Test on multiple browsers (Chrome, Firefox, Safari)
- Test responsive design on different screen sizes

### Running Tests

Backend:
```bash
cd backend
npm test
```

Frontend:
```bash
cd frontend
npm test
```

## 📁 Project Structure Guidelines

### Backend Structure
```
backend/
├── controllers/     # Route handlers
├── middleware/      # Custom middleware
├── models/          # Database models
├── routes/          # API route definitions
├── services/        # Business logic
└── config/          # Configuration files
```

### Frontend Structure
```
frontend/src/
├── components/      # Reusable UI components
├── pages/           # Page-level components
├── context/         # React context providers
├── hooks/           # Custom React hooks
├── services/        # API service functions
└── assets/          # Static assets
```

## 🔧 Development Setup

1. **Install dependencies**:
   ```bash
   # Backend
   cd backend && npm install
   
   # Frontend
   cd frontend && npm install
   ```

2. **Set up environment variables**:
   ```bash
   # Copy example files
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```

3. **Start development servers**:
   ```bash
   # Backend (in one terminal)
   cd backend && npm run dev
   
   # Frontend (in another terminal)
   cd frontend && npm run dev
   ```

## 📋 Pull Request Guidelines

### Before Submitting
- [ ] Code follows project coding standards
- [ ] All tests pass
- [ ] No console.log statements in production code
- [ ] Documentation updated if needed
- [ ] Changes tested in multiple browsers

### PR Description Template
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests added/updated
- [ ] Manual testing completed
- [ ] Cross-browser testing done

## Screenshots (if applicable)
Add screenshots for UI changes
```

## 🐛 Bug Reports

When reporting bugs, please include:

1. **Bug Description**: Clear description of the issue
2. **Steps to Reproduce**: Detailed steps to reproduce the bug
3. **Expected Behavior**: What should happen
4. **Actual Behavior**: What actually happens
5. **Environment**: OS, browser, Node.js version
6. **Screenshots**: If applicable

## 💡 Feature Requests

For new features:

1. **Check existing issues** for similar requests
2. **Describe the feature** clearly
3. **Explain the use case** and benefits
4. **Consider implementation** complexity
5. **Provide mockups** if applicable

## 📞 Getting Help

- **Documentation**: Check the README.md first
- **Issues**: Search existing issues for solutions
- **Discussions**: Use GitHub Discussions for questions
- **Email**: Contact maintainers for urgent issues

## 🏆 Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes for significant contributions
- GitHub contributor graphs

Thank you for contributing to DMU Service Hub! 🎉