# 🩸 LifeDrop
## Blood Donation & Social Welfare Management System

![License](https://img.shields.io/badge/License-MIT-green.svg)
![Status](https://img.shields.io/badge/Status-Active%20Development-blue.svg)
![React Native](https://img.shields.io/badge/React%20Native-0.81-61dafb.svg)
![NestJS](https://img.shields.io/badge/NestJS-10.2-e0234e.svg)

---

## 🎯 Overview

**LifeDrop** is a comprehensive blood donation and social welfare management system designed to connect blood donors with recipients in need. Built with modern technologies, it provides a seamless experience for both donors and recipients while enabling efficient blood bank management.

### 🌟 Core Features

- 🩸 **Smart Donor Matching** - Find compatible donors based on blood type and location
- 🚨 **Emergency Blood Requests** - Urgent request system for critical situations
- 👥 **Donor Profile Management** - Complete medical history and donation tracking
- 📊 **Donation History** - Track all donations with detailed analytics
- 🎯 **Social Projects** - Fundraising campaigns for blood drives and awareness
- 🔔 **Real-time Notifications** - Stay updated on requests and opportunities
- 📱 **Multi-platform Support** - iOS, Android, and Web

---

## 📁 Project Structure

```
lifeDrop/
├── lifeDrop-client/          # React Native mobile app (iOS, Android, Web)
│   ├── src/
│   │   ├── screens/          # App screens
│   │   ├── components/       # Reusable components
│   │   ├── navigation/       # Navigation setup
│   │   └── utils/            # Helper functions & API services
│   └── package.json
│
└── lifeDrop-server/          # Backend services
    └── apps/
        └── api/              # NestJS API server
            ├── src/
            │   ├── modules/  # Feature modules (auth, donor, blood-request, etc.)
            │   ├── common/   # Shared utilities (guards, interceptors, filters)
            │   └── config/   # Configuration
            └── prisma/       # Database schema
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v16+)
- **npm** or **yarn**
- **Expo CLI** (for mobile development)
- **Docker** (optional, for database)

### Setup

#### 1️⃣ Clone the Repository

```bash
git clone https://github.com/yourusername/lifedrop.git
cd lifeDrop
```

#### 2️⃣ Install Client Dependencies

```bash
cd lifeDrop-client
npm install
```

#### 3️⃣ Install Server Dependencies

```bash
cd ../lifeDrop-server/apps/api
npm install
```

#### 4️⃣ Setup Environment Variables

**For Server** (`lifeDrop-server/apps/api/.env`):
```env
DATABASE_URL="postgresql://user:password@localhost:5432/lifedrops"
JWT_SECRET="your-secret-key"
JWT_EXPIRATION="24h"
PORT=3000
```

**For Client** (`lifeDrop-client/.env`):
```env
REACT_APP_API_URL="http://localhost:3000/api"
```

#### 5️⃣ Start Development Servers

**Terminal 1 - Start Backend API:**
```bash
cd lifeDrop-server/apps/api
npm run start:dev
```

**Terminal 2 - Start Mobile App:**
```bash
cd lifeDrop-client
npm start
```

---

## 📱 Tech Stack

### Frontend (Client)
- **React Native** - Cross-platform mobile framework
- **Expo** - React Native development platform
- **React Navigation** - Navigation library
- **Axios** - HTTP client
- **React Native Vector Icons** - Icon library

### Backend (Server)
- **NestJS** - Progressive Node.js framework
- **Prisma** - Next-gen ORM
- **PostgreSQL** - Database
- **JWT** - Authentication
- **TypeScript** - Type-safe development

---

## 📚 Project Documentation

### Client Documentation
📖 [Read Client Setup Guide](./lifeDrop-client/README.md)

### Server Documentation
📖 [Read Server Setup Guide](./lifeDrop-server/apps/api/README.md)

---

## 🔧 Available Scripts

### Client Scripts

```bash
npm start          # Start development server
npm run android    # Run on Android emulator
npm run ios        # Run on iOS simulator
npm run web        # Run on web browser
```

### Server Scripts

```bash
npm run start       # Start production server
npm run start:dev   # Start with hot reload
npm run build       # Build for production
npm run test        # Run tests
npm run lint        # Check code style
npm run db:migrate  # Create database migrations
npm run db:push     # Push schema to database
```

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   Mobile Clients                         │
│         (iOS, Android via Expo/React Native)            │
└────────────────────┬────────────────────────────────────┘
                     │ HTTP/REST API
┌────────────────────▼────────────────────────────────────┐
│                  NestJS Backend API                      │
│     ├─ Authentication (JWT)                             │
│     ├─ Authorization (Role-based)                       │
│     ├─ Business Logic Modules                           │
│     └─ Error Handling & Logging                         │
└────────────────────┬────────────────────────────────────┘
                     │ Prisma ORM
┌────────────────────▼────────────────────────────────────┐
│              PostgreSQL Database                         │
│     (Users, Donors, Requests, History, etc.)           │
└─────────────────────────────────────────────────────────┘
```

---

## 🔐 Security

- ✅ JWT-based authentication
- ✅ Role-based access control (RBAC)
- ✅ Password encryption
- ✅ Request validation & sanitization
- ✅ HTTPS enforcement
- ✅ CORS configuration

---

## 📊 Database Schema

Key tables:
- **Users** - Authentication & profiles
- **Donors** - Blood donor information
- **BloodRequests** - Emergency requests
- **Donations** - Donation history
- **Notifications** - System notifications
- **Projects** - Social welfare projects

---

## 🤝 Contributing

We love contributions! Here's how to get started:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Code Standards

- Follow ESLint configuration
- Write meaningful commit messages
- Add tests for new features
- Update documentation

---

## 🐛 Issue Reporting

Found a bug? Have a suggestion? [Open an issue](../../issues/new) with:

- 📝 Clear description
- 🔄 Steps to reproduce
- 📸 Screenshots (if applicable)
- 🖥️ Your environment details

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

## 👥 Team

- **Project Lead** - LifeDrop Team
- **Contributors** - Community developers

---

## 📞 Support & Contact

- 📧 Email: support@lifedrops.com
- 💬 Discord: [Join Our Community](https://discord.gg/lifedrops)
- 🐦 Twitter: [@LifeDropApp](https://twitter.com/lifedrops)

---

## 🙏 Acknowledgments

- React Native community
- NestJS framework
- Prisma ORM
- All our amazing contributors

---

<div align="center">

**Built with ❤️ for saving lives**

⭐ If you find this project helpful, please give it a star!

</div>
