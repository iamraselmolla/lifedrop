# 🔧 LifeDrop Server
## Backend Services & API Infrastructure

![NestJS](https://img.shields.io/badge/NestJS-10.2-e0234e.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178c6.svg)
![Prisma](https://img.shields.io/badge/Prisma-5.0-0C344B.svg)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14+-336791.svg)
![Status](https://img.shields.io/badge/Status-Production%20Ready-brightgreen.svg)

---

## 🎯 Overview

The **LifeDrop Server** is the core backend infrastructure providing RESTful APIs for the blood donation management system. Built with NestJS and Prisma, it handles authentication, authorization, business logic, and database operations.

### ✨ Key Components

- 🔐 **Authentication & Authorization** - JWT-based with role-based access control
- 👥 **User Management** - User profiles and account management
- 🩸 **Donor Management** - Donor profiles and blood type tracking
- 🚨 **Blood Request System** - Emergency request handling
- 📊 **Donation Tracking** - Donation history and analytics
- 🎯 **Project Management** - Social welfare projects
- 🔔 **Notifications** - Real-time notification system
- 📁 **File Upload** - Document and image handling

---

## 📁 Project Structure

```
lifeDrop-server/
└── apps/
    └── api/
        ├── src/
        │   ├── main.ts                    # Entry point
        │   ├── app.module.ts              # Root module
        │   ├── app.controller.ts          # Root controller
        │   ├── modules/                   # Feature modules
        │   │   ├── auth/                  # Authentication
        │   │   │   ├── auth.module.ts
        │   │   │   ├── auth.service.ts
        │   │   │   ├── auth.controller.ts
        │   │   │   ├── strategies/        # JWT strategies
        │   │   │   ├── guards/            # Auth guards
        │   │   │   ├── decorators/        # Custom decorators
        │   │   │   └── dto/               # Data Transfer Objects
        │   │   ├── user/                  # User management
        │   │   ├── donor/                 # Donor management
        │   │   ├── blood-request/         # Blood requests
        │   │   ├── donation/              # Donation records
        │   │   ├── notification/          # Notifications
        │   │   ├── project/               # Projects/Campaigns
        │   │   ├── report/                # Reports & Analytics
        │   │   └── file-upload/           # File handling
        │   ├── common/                    # Shared utilities
        │   │   ├── decorators/            # Custom decorators
        │   │   ├── filters/               # Exception filters
        │   │   ├── guards/                # Auth guards
        │   │   ├── interceptors/          # HTTP interceptors
        │   │   ├── pipes/                 # Validation pipes
        │   │   └── types/                 # Shared types
        │   ├── config/                    # Configuration
        │   └── database/                  # Database setup
        ├── prisma/
        │   ├── schema.prisma              # Database schema
        │   └── seed.ts                    # Database seeding
        ├── test/                          # E2E tests
        ├── .env.example                   # Environment template
        ├── package.json
        ├── tsconfig.json
        └── README.md
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** v18+
- **npm** or **yarn**
- **PostgreSQL** 14+ (locally or via Docker)
- **Docker & Docker Compose** (optional)

### Installation

#### 1️⃣ Install Dependencies

```bash
cd lifeDrop-server/apps/api
npm install
```

#### 2️⃣ Setup Environment Variables

Create `.env` file:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/lifedrops"

# JWT Configuration
JWT_SECRET="your-super-secret-key-min-32-chars-long"
JWT_EXPIRATION="24h"
REFRESH_TOKEN_SECRET="your-refresh-token-secret"
REFRESH_TOKEN_EXPIRATION="7d"

# Server
PORT=3000
NODE_ENV="development"

# File Upload
UPLOAD_PATH="./uploads"
MAX_FILE_SIZE=5242880

# Email (Optional)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-password"
```

#### 3️⃣ Setup Database

```bash
# Push schema to database
npm run db:push

# Or run migrations
npm run db:migrate

# Optional: Seed database with sample data
npm run db:seed
```

#### 4️⃣ Start Development Server

```bash
npm run start:dev
```

Server will run on `http://localhost:3000`

---

## 🛠️ Available Scripts

```bash
# Development
npm run start           # Start production server
npm run start:dev      # Start with hot reload (watch mode)
npm run start:debug    # Start with debugging enabled

# Building
npm run build          # Build for production
npm run prebuild       # Clean dist folder

# Code Quality
npm run lint           # Run ESLint
npm run format         # Format code with Prettier

# Testing
npm run test           # Run unit tests
npm run test:watch     # Run tests in watch mode
npm run test:cov       # Generate coverage report
npm run test:e2e       # Run E2E tests
npm run test:debug     # Debug tests

# Database
npm run db:migrate     # Create/apply migrations
npm run db:push        # Push schema changes
npm run db:generate    # Generate Prisma client
npm run db:seed        # Seed database
```

---

## 🗄️ Database Schema

### Key Tables

#### Users
- `id` - UUID
- `email` - Unique email
- `password` - Hashed password
- `firstName` - User's first name
- `lastName` - User's last name
- `phone` - Contact number
- `role` - User role (admin, donor, recipient)
- `createdAt`, `updatedAt` - Timestamps

#### Donors
- `id` - UUID
- `userId` - FK to Users
- `bloodType` - A+, B+, O+, O-, etc.
- `lastDonationDate` - Date of last donation
- `eligibleForDonation` - Boolean flag
- `medicalConditions` - JSON array
- `location` - Geographical location
- `availability` - Availability status

#### BloodRequests
- `id` - UUID
- `recipientId` - FK to Users
- `bloodType` - Required blood type
- `quantity` - Units needed
- `urgency` - Critical, High, Normal
- `location` - Delivery location
- `status` - Pending, Fulfilled, Cancelled
- `createdAt`, `updatedAt` - Timestamps

#### Donations
- `id` - UUID
- `donorId` - FK to Donors
- `quantity` - Units donated
- `dateOfDonation` - Date
- `bloodType` - Type donated
- `recipientId` - FK to Users (nullable)
- `notes` - Additional notes

#### Notifications
- `id` - UUID
- `userId` - FK to Users
- `type` - Email, SMS, In-app
- `subject` - Notification title
- `message` - Notification content
- `read` - Read status
- `createdAt` - Timestamp

---

## 🔐 Authentication & Authorization

### JWT Strategy

```javascript
// After successful login, receive JWT token
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { ... }
}
```

### Using Tokens

Add to request headers:
```
Authorization: Bearer <access_token>
```

### Refresh Token

When access token expires:
```bash
POST /api/auth/refresh
{
  "refresh_token": "<refresh_token>"
}
```

### Role-Based Access Control

```typescript
// Using decorators
@UseGuards(JwtGuard, RolesGuard)
@Roles('admin', 'donor')
findOne(@Param('id') id: string) {
  return this.service.findOne(id);
}
```

---

## 📡 API Endpoints

### Authentication

```bash
POST   /api/auth/register      # Register new user
POST   /api/auth/login         # Login with credentials
POST   /api/auth/refresh       # Refresh access token
POST   /api/auth/logout        # Logout user
GET    /api/auth/me            # Get current user
```

### Users

```bash
GET    /api/users              # List all users (admin)
GET    /api/users/:id          # Get user by ID
PATCH  /api/users/:id          # Update user profile
DELETE /api/users/:id          # Delete user (admin)
```

### Donors

```bash
GET    /api/donor              # List all donors with filters
GET    /api/donor/:id          # Get donor details
POST   /api/donor              # Register as donor
PATCH  /api/donor/:id          # Update donor info
DELETE /api/donor/:id          # Unregister as donor
```

### Blood Requests

```bash
GET    /api/blood-request      # List blood requests
GET    /api/blood-request/:id  # Get request details
POST   /api/blood-request      # Create blood request
PATCH  /api/blood-request/:id  # Update request
DELETE /api/blood-request/:id  # Cancel request
```

### Donations

```bash
GET    /api/donation           # List donations with filters
GET    /api/donation/:id       # Get donation details
POST   /api/donation           # Record donation
PATCH  /api/donation/:id       # Update donation
```

### Notifications

```bash
GET    /api/notification       # Get user notifications
GET    /api/notification/:id   # Get notification details
PATCH  /api/notification/:id   # Mark as read
DELETE /api/notification/:id   # Delete notification
```

---

## 📊 Query Parameters & Filtering

### Common Filters

```bash
# Pagination
?page=1&limit=20

# Search
?search=john

# Sort
?sort=createdAt:desc

# Filter by blood type
?blood_type=O+

# Filter by status
?status=pending

# Date range
?startDate=2024-01-01&endDate=2024-12-31

# Location radius
?latitude=40.7128&longitude=-74.0060&radius=50km
```

### Example Request

```bash
GET /api/donor?blood_type=O+&location_radius=10&sort=createdAt:desc&limit=20
```

---

## 🧪 Testing

### Run All Tests

```bash
npm test
```

### Run Specific Test Suite

```bash
npm test -- auth.service.spec.ts
```

### Generate Coverage Report

```bash
npm run test:cov
```

### Run E2E Tests

```bash
npm run test:e2e
```

---

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

### Start Production Server

```bash
npm run start:prod
```

### Docker Deployment

```bash
# Build Docker image
docker build -t lifedrops-api .

# Run container
docker run -p 3000:3000 --env-file .env lifedrops-api
```

### Using Docker Compose

```bash
# Start all services
docker-compose up -d

# Stop services
docker-compose down
```

---

## 🔄 Database Migrations

### Create New Migration

```bash
npm run db:migrate
# Enter migration name: "add_blood_type_field"
```

### View Migration Status

```bash
npm run db:status
```

### Seed Database

```bash
npm run db:seed
```

---

## 🐛 Debugging

### Enable Debug Logging

```env
DEBUG=lifedrops:*
```

### Use Chrome DevTools

```bash
npm run start:debug
# Opens on chrome://inspect
```

### VS Code Debugging

Add to `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Launch Program",
      "skipFiles": ["<node_internals>/**"],
      "program": "${workspaceFolder}/apps/api/src/main.ts",
      "preLaunchTask": "tsc: build",
      "outFiles": ["${workspaceFolder}/dist/**/*.js"]
    }
  ]
}
```

---

## 📦 Dependencies

### Core
- `@nestjs/core@^10.2.10` - Core framework
- `@nestjs/common@^10.2.10` - Common utilities
- `typescript@^5.0` - TypeScript compiler

### Database
- `@prisma/client@^5.0` - ORM
- `prisma@^5.0` - Prisma CLI

### Authentication
- `@nestjs/jwt@^12.0.1` - JWT handling
- `@nestjs/passport@^10.0.3` - Passport integration
- `passport-jwt@^4.0.1` - JWT strategy
- `bcrypt@^5.1.0` - Password hashing

### Validation
- `class-validator@^0.14.0` - DTO validation
- `class-transformer@^0.5.1` - Object transformation

### Utilities
- `axios@^1.6.0` - HTTP client
- `dotenv@^16.3.1` - Environment variables

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/awesome-feature`
3. Make changes and commit: `git commit -m 'feat: add awesome feature'`
4. Push: `git push origin feature/awesome-feature`
5. Create Pull Request

### Code Standards

- Follow NestJS best practices
- Write unit tests for services
- Use meaningful commit messages
- Document complex functions with JSDoc
- Maintain >80% code coverage

---

## 📞 Support & Issues

- 📧 Email: support@lifedrops.com
- 🐛 [Report Bug](../../issues/new?labels=bug)
- 💡 [Request Feature](../../issues/new?labels=enhancement)

---

## 📄 License

MIT License - see [LICENSE](../../LICENSE) for details

---

<div align="center">

**Built with ❤️ using NestJS & TypeScript**

⭐ If this helps you, please star us!

</div>
