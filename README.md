# XAM XAM Elite - Backend API

Backend API for the XAM XAM Elite E-Learning Platform built with NestJS.

## 🚀 Quick Start

### Prerequisites
- Node.js >= 20
- PostgreSQL database (Neon recommended for development)
- npm >= 10

### Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Update .env with your database credentials
```

### Development

```bash
# Start development server with hot reload
npm run start:dev

# API will be available at http://localhost:3000
# Swagger documentation at http://localhost:3000/api/docs
```

### Database

```bash
# Sync database schema (development only)
# Set DATABASE_SYNCHRONIZE=true in .env

# Run migrations (production)
npm run typeorm migration:run

# Generate migrations
npm run typeorm migration:generate
```

### Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

### Build & Deploy

```bash
# Build for production
npm run build

# Start production server
npm run start:prod
```

## 📁 Project Structure

```
src/
├── modules/           # Feature modules
│   ├── auth/         # Authentication (JWT, refresh tokens)
│   ├── users/        # User management
│   ├── domains/      # Training domains
│   ├── courses/      # Course management
│   ├── lessons/      # Lesson content
│   ├── quizzes/      # Quiz system
│   ├── progress/     # Progress tracking
│   ├── certificates/ # Certificate generation
│   ├── payments/     # Payment processing
│   ├── forum/        # Forum discussions
│   ├── chat/         # Real-time chat (WebSocket)
│   └── cloudinary/   # File storage
├── common/           # Shared utilities
│   ├── guards/       # Custom guards
│   ├── interceptors/ # Request/response interceptors
│   ├── filters/      # Exception filters
│   ├── decorators/   # Custom decorators
│   └── pipes/        # Validation pipes
├── config/           # Configuration files
├── database/         # TypeORM entities & migrations
│   └── entities/     # Database entities
└── utils/            # Helper functions
```

## 🔐 Authentication

The API uses JWT authentication with access and refresh tokens:

1. **Access Token**: Short-lived (1 day), used in `Authorization: Bearer <token>` header
2. **Refresh Token**: Long-lived (7 days), stored securely

### Protected Endpoints
Most endpoints require authentication. Add the JWT token to requests:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Roles
- `ADMIN`: Full access to all endpoints
- `FORMATEUR`: Content management for assigned domains
- `APPRENANT`: Access to enrolled content

## 📖 API Documentation

Swagger documentation is available at `http://localhost:3000/api/docs` when running the server.

## 🛠 Key Features

- ✅ JWT Authentication with refresh tokens
- ✅ Role-based access control (RBAC)
- ✅ TypeORM with PostgreSQL
- ✅ Cloudinary file storage
- ✅ Real-time chat (WebSocket/Socket.io)
- ✅ Forum discussions
- ✅ Progress tracking
- ✅ Certificate generation
- ✅ Payment integration (Stripe)
- ✅ Comprehensive validation
- ✅ Global exception handling
- ✅ Request/response transformation
- ✅ API rate limiting
- ✅ Security headers (Helmet)
- ✅ CORS configuration

## 🧪 Environment Variables

See `.env.example` for all available configuration options.

## 📝 License

MIT
