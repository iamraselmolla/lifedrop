# 🚀 LifeDrop API
## Core Backend Service

![NestJS](https://img.shields.io/badge/NestJS-10.2-e0234e.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178c6.svg)
![Prisma](https://img.shields.io/badge/Prisma-ORM-0C344B.svg)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14%2B-336791.svg)
![Build](https://img.shields.io/badge/Build-Passing-brightgreen.svg)

---

## 📋 Overview

The **LifeDrop API** is a production-ready RESTful API built with NestJS, providing comprehensive endpoints for blood donation management, user authentication, and social welfare projects.

---

## ⚡ Quick Setup

### 1️⃣ Install Dependencies

```bash
npm install
```

### 2️⃣ Setup Environment

Create `.env` file:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/lifedrops"

# JWT
JWT_SECRET="min-32-character-secret-key-here"
JWT_EXPIRATION="24h"
REFRESH_TOKEN_SECRET="min-32-character-refresh-secret"
REFRESH_TOKEN_EXPIRATION="7d"

# Server
PORT=3000
NODE_ENV="development"
```

### 3️⃣ Setup Database

```bash
# Push schema
npm run db:push

# Seed data (optional)
npm run db:seed
```

### 4️⃣ Start Server

```bash
npm run start:dev
```

API running at: `http://localhost:3000`

---

## 📂 Directory Structure

```
src/
├── main.ts                          # Application entry point
├── app.module.ts                    # Root module
├── app.controller.ts                # Root controller
│
├── modules/
│   ├── auth/
│   │   ├── auth.module.ts
│   │   ├── auth.service.ts
│   │   ├── auth.controller.ts
│   │   ├── strategies/
│   │   │   ├── jwt.strategy.ts
│   │   │   └── refresh-token.strategy.ts
│   │   ├── guards/
│   │   │   ├── jwt.guard.ts
│   │   │   ├── refresh-token.guard.ts
│   │   │   └── roles.guard.ts
│   │   ├── decorators/
│   │   │   ├── current-user.decorator.ts
│   │   │   └── roles.decorator.ts
│   │   ├── dto/
│   │   │   └── auth.dto.ts
│   │   └── types/
│   │       └── auth.types.ts
│   │
│   ├── user/                        # User management
│   ├── donor/                       # Donor profiles
│   ├── blood-request/               # Blood requests
│   ├── donation/                    # Donation records
│   ├── notification/                # Notifications
│   ├── project/                     # Social projects
│   ├── report/                      # Analytics & reports
│   └── file-upload/                 # File handling
│
├── common/
│   ├── decorators/                  # Custom decorators
│   ├── filters/                     # Exception filters
│   ├── guards/                      # Custom guards
│   ├── interceptors/                # HTTP interceptors
│   ├── pipes/                       # Validation pipes
│   └── types/                       # Shared TypeScript types
│
├── config/                          # Configuration management
└── database/                        # Database utilities
```

---

## 🔑 Core Modules

### 🔐 Authentication Module

**Features:**
- User registration & login
- JWT token generation
- Refresh token mechanism
- Password hashing with bcrypt
- Role-based access control

**Key Files:**
- `auth.service.ts` - Business logic
- `jwt.strategy.ts` - JWT authentication strategy
- `jwt.guard.ts` - Route protection
- `roles.guard.ts` - Role authorization

**Usage:**
```typescript
@Controller('auth')
export class AuthController {
  @Post('login')
  login(@Body() dto: LoginDto) { ... }

  @Post('register')
  register(@Body() dto: RegisterDto) { ... }

  @UseGuards(JwtGuard)
  @Get('profile')
  getProfile(@CurrentUser() user: User) { ... }
}
```

### 👥 User Module

Manage user profiles, information, and settings.

**Endpoints:**
- `GET /api/users` - List users (admin)
- `GET /api/users/:id` - Get user profile
- `PATCH /api/users/:id` - Update profile
- `DELETE /api/users/:id` - Delete account

### 🩸 Donor Module

Manage donor registrations and blood type information.

**Endpoints:**
- `GET /api/donor` - Search donors with filters
- `GET /api/donor/:id` - Get donor details
- `POST /api/donor` - Register as donor
- `PATCH /api/donor/:id` - Update donor info
- `DELETE /api/donor/:id` - Unregister

### 🚨 Blood Request Module

Handle emergency blood requests.

**Endpoints:**
- `GET /api/blood-request` - List requests
- `GET /api/blood-request/:id` - Get request details
- `POST /api/blood-request` - Create request
- `PATCH /api/blood-request/:id` - Update request
- `DELETE /api/blood-request/:id` - Cancel request

### 📊 Donation Module

Track donation history and statistics.

**Endpoints:**
- `GET /api/donation` - List donations
- `POST /api/donation` - Record donation
- `GET /api/donation/stats` - Get statistics

### 🔔 Notification Module

Send and manage notifications.

**Endpoints:**
- `GET /api/notification` - List notifications
- `PATCH /api/notification/:id` - Mark as read
- `DELETE /api/notification/:id` - Delete

---

## 🛠️ Scripts

```bash
# Development
npm run start              # Run production server
npm run start:dev         # Run with hot reload
npm run start:debug       # Run with debugging

# Building
npm run build             # Compile TypeScript
npm run prebuild          # Clean and prepare

# Code Quality
npm run lint              # Run ESLint
npm run format            # Format with Prettier

# Testing
npm run test              # Run unit tests
npm run test:watch        # Watch mode
npm run test:cov          # Coverage report
npm run test:e2e          # E2E tests

# Database
npm run db:migrate        # Create migration
npm run db:push           # Push schema
npm run db:generate       # Generate client
npm run db:seed           # Seed database
```

---

## 📡 API Examples

### 🔓 Public Endpoints

#### Register User

```bash
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890"
}

Response (201):
{
  "id": "uuid",
  "email": "user@example.com",
  "firstName": "John",
  "role": "user",
  "createdAt": "2024-01-01T00:00:00Z"
}
```

#### Login

```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}

Response (200):
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { ... }
}
```

### 🔒 Protected Endpoints

#### Get Current User

```bash
GET /api/auth/me
Authorization: Bearer <access_token>

Response (200):
{
  "id": "uuid",
  "email": "user@example.com",
  "firstName": "John",
  "role": "user"
}
```

#### Search Donors

```bash
GET /api/donor?blood_type=O+&location=New%20York&limit=20
Authorization: Bearer <access_token>

Response (200):
{
  "data": [
    {
      "id": "uuid",
      "userId": "uuid",
      "bloodType": "O+",
      "location": "New York",
      "eligibleForDonation": true,
      "lastDonationDate": "2024-01-15"
    }
  ],
  "total": 45,
  "page": 1,
  "limit": 20
}
```

#### Create Blood Request

```bash
POST /api/blood-request
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "bloodType": "O+",
  "quantity": 2,
  "urgency": "critical",
  "location": "City Hospital",
  "patientName": "Jane Doe"
}

Response (201):
{
  "id": "uuid",
  "bloodType": "O+",
  "quantity": 2,
  "urgency": "critical",
  "status": "pending",
  "createdAt": "2024-01-01T00:00:00Z"
}
```

---

## 🔄 Authentication Flow

```
┌─────────────────────────────────────────┐
│  1. User Registration                   │
│  POST /api/auth/register                │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│  2. User Login                          │
│  POST /api/auth/login                   │
│  → Returns: access_token, refresh_token │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│  3. Make Protected Requests             │
│  Add token: Authorization: Bearer token │
└──────────────┬──────────────────────────┘
               │
       ┌───────┴────────┐
       │                │
┌──────▼────────┐  ┌────▼──────────────┐
│ Token Valid   │  │ Token Expired      │
│ Continue ✅   │  │ Refresh Token      │
└──────────────┘  │ POST /refresh      │
                  │ Get new access     │
                  └────────────────────┘
```

---

## 🗄️ Database Schema Overview

### Core Tables

```sql
-- Users
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR UNIQUE,
  password VARCHAR,
  firstName VARCHAR,
  lastName VARCHAR,
  role VARCHAR,
  createdAt TIMESTAMP
);

-- Donors
CREATE TABLE donors (
  id UUID PRIMARY KEY,
  userId UUID REFERENCES users,
  bloodType VARCHAR,
  lastDonationDate DATE,
  eligibleForDonation BOOLEAN,
  location VARCHAR
);

-- BloodRequests
CREATE TABLE blood_requests (
  id UUID PRIMARY KEY,
  recipientId UUID REFERENCES users,
  bloodType VARCHAR,
  quantity INTEGER,
  urgency VARCHAR,
  status VARCHAR,
  createdAt TIMESTAMP
);

-- Donations
CREATE TABLE donations (
  id UUID PRIMARY KEY,
  donorId UUID REFERENCES donors,
  quantity INTEGER,
  dateOfDonation DATE,
  bloodType VARCHAR
);
```

---

## ✅ Validation & Error Handling

### Input Validation

```typescript
// DTOs with validation
export class CreateBloodRequestDto {
  @IsEnum(BloodTypeEnum)
  bloodType: string;

  @IsNumber()
  @Min(1)
  @Max(10)
  quantity: number;

  @IsEnum(['critical', 'high', 'normal'])
  urgency: string;

  @IsNotEmpty()
  location: string;
}
```

### Error Responses

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    {
      "field": "bloodType",
      "message": "Invalid blood type"
    }
  ]
}
```

---

## 🧪 Testing

### Run Tests

```bash
# All tests
npm test

# Watch mode
npm test:watch

# Coverage
npm test:cov

# Specific file
npm test auth.service
```

### Example Test

```typescript
describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    service = new AuthService(...);
  });

  it('should register a new user', async () => {
    const result = await service.register({
      email: 'test@example.com',
      password: 'Password123',
    });
    expect(result).toHaveProperty('id');
  });
});
```

---

## 🚀 Deployment

### Build

```bash
npm run build
# Output: dist/
```

### Start Production

```bash
NODE_ENV=production npm run start:prod
```

### Docker

```bash
# Build image
docker build -t lifedrops-api .

# Run container
docker run -p 3000:3000 --env-file .env lifedrops-api
```

---

## 🐛 Common Issues & Solutions

### Issue: "Cannot find module"

```bash
npm run db:generate
npm install
```

### Issue: Database connection error

```bash
# Check .env DATABASE_URL
# Verify PostgreSQL is running
psql -U user -d lifedrops
```

### Issue: JWT token invalid

```bash
# Regenerate tokens
npm run start:dev
# Clear old tokens from client storage
```

---

## 📚 Additional Resources

- [NestJS Documentation](https://docs.nestjs.com)
- [Prisma Guide](https://www.prisma.io/docs/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [JWT.io](https://jwt.io)

---

## 🤝 Contributing

1. Clone repository
2. Create feature branch
3. Make changes
4. Add tests
5. Submit PR

---

## 📄 License

MIT License

---

<div align="center">

**Made with ❤️ using NestJS & TypeScript**

⭐ Give a star if this helps!

</div>
