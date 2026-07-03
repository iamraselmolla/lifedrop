# 📱 LifeDrop Client
## React Native Mobile Application

![Platform](https://img.shields.io/badge/Platform-iOS%20%7C%20Android%20%7C%20Web-blue.svg)
![React Native](https://img.shields.io/badge/React%20Native-0.81-61dafb.svg)
![Expo](https://img.shields.io/badge/Expo-54-000000.svg)
![Status](https://img.shields.io/badge/Status-Active-brightgreen.svg)

---

## 🎯 Overview

The **LifeDrop Client** is a cross-platform mobile application built with React Native and Expo. It provides an intuitive interface for blood donors and recipients to connect, manage donations, and access emergency blood services.

### ✨ Key Features

- 🩸 **Donor Registration** - Easy multi-step registration process
- 🔍 **Smart Donor Search** - Find compatible donors near you
- 🚨 **Emergency Requests** - Post urgent blood requests
- 👤 **Profile Management** - Maintain donation history and medical info
- 📊 **Donation Tracking** - View all past donations and statistics
- 🎯 **Social Projects** - Participate in fundraising campaigns
- 🔔 **Notifications** - Real-time alerts for requests and opportunities
- ⚙️ **Settings** - Customize app preferences and notifications

---

## 📁 Project Structure

```
lifeDrop-client/
├── App.js                          # Main app component & navigation setup
├── app.json                        # Expo configuration
├── package.json                    # Dependencies & scripts
├── index.js                        # Entry point
├── assets/                         # Images, fonts, icons
├── src/
│   ├── components/
│   │   ├── theme.js               # Design system (colors, spacing, typography)
│   │   └── ...other components
│   ├── screens/
│   │   ├── LoginScreen.js          # Authentication
│   │   ├── RegisterScreen.js       # User registration
│   │   ├── HomeScreen.js           # Home dashboard
│   │   ├── DonorDetailScreen.js    # Donor profile view
│   │   ├── ProfileScreen.js        # User profile management
│   │   ├── HistoryScreen.js        # Donation history
│   │   ├── ProjectScreen.js        # Social projects
│   │   ├── RequestBloodScreen.js   # Create blood request
│   │   └── SettingsScreen.js       # App settings
│   ├── navigation/
│   │   └── ...navigation setup
│   └── utils/
│       ├── apiServices.js          # API client setup
│       └── httpServices.js         # HTTP utilities
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** v16+ & npm
- **Expo CLI** - Install globally: `npm install -g expo-cli`
- **iOS Simulator** (Mac) or **Android Emulator** installed
- **Expo Go** app (for testing on physical device)

### Installation

#### 1️⃣ Install Dependencies

```bash
cd lifeDrop-client
npm install
```

#### 2️⃣ Configure Environment

Create a `.env` file:

```env
REACT_APP_API_URL=http://localhost:3000/api
REACT_APP_DEBUG=true
```

#### 3️⃣ Start Development Server

```bash
npm start
```

You'll see the Expo startup screen with a QR code.

---

## 📱 Running on Different Platforms

### 🤖 Android Emulator

```bash
npm run android
```

**Or press `a` after `npm start`**

### 🍎 iOS Simulator (Mac only)

```bash
npm run ios
```

**Or press `i` after `npm start`**

### 🌐 Web Browser

```bash
npm run web
```

**Or press `w` after `npm start`**

### 📲 Physical Device

1. Install **Expo Go** app from App Store or Google Play
2. Run: `npm start`
3. Scan the QR code with Expo Go
4. App loads on your device

---

## 🛠️ Available Scripts

```bash
# Development
npm start              # Start dev server
npm run android        # Run Android emulator
npm run ios           # Run iOS simulator
npm run web           # Run web version

# Building
npm run build          # Build app
npm run eject         # Eject from Expo (careful!)

# Code Quality
npm run lint          # Check code style
npm run format        # Format code
```

---

## 🎨 Design System

### Colors

```javascript
// src/components/theme.js
const colors = {
  primary: '#E63946',      // Red (Blood/Energy)
  secondary: '#457B9D',    // Blue (Trust/Health)
  success: '#06D6A0',      // Green
  warning: '#F4A261',      // Orange
  danger: '#E63946',       // Red
  light: '#F1FAEE',        // Off-white
  dark: '#1D3557',         // Dark Blue
};
```

### Typography

- **Headings**: Inter Bold (18-28px)
- **Body**: Inter Regular (14-16px)
- **Captions**: Inter Light (12px)

### Spacing

- Unit: 8px
- Padding: 8px, 16px, 24px
- Margin: 8px, 16px, 24px

---

## 🔌 API Integration

### Base Configuration

```javascript
// src/utils/apiServices.js
import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
  timeout: 10000,
});

// Add token to requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### Example API Calls

```javascript
// Login
POST /api/auth/login
{ email, password }

// Get donors
GET /api/donor?blood_type=O+

// Create blood request
POST /api/blood-request
{ blood_type, quantity, urgency, location }

// Get history
GET /api/donation/history
```

---

## 🔐 Authentication Flow

```
1. User enters credentials → LoginScreen
2. POST /api/auth/login
3. Receive JWT token
4. Store token in device storage
5. Add token to all subsequent requests
6. On token expiry, refresh using refresh token
7. Navigate to HomeScreen
```

---

## 📊 Screen Navigation

```
LoginScreen
    ↓
RegisterScreen (3-step)
    ↓
HomeScreen (Dashboard)
    ├─ DonorDetailScreen
    ├─ ProfileScreen
    ├─ HistoryScreen
    ├─ ProjectScreen
    ├─ RequestBloodScreen
    └─ SettingsScreen
```

---

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage
```

---

## 🐛 Debugging

### Enable Debug Mode

```javascript
// App.js
import { enableScreens } from 'react-native-screens';
enableScreens();

console.log('Debug mode enabled');
```

### Use Expo DevTools

```bash
npm start
# Press `d` to open DevTools
# Press `j` to open console
```

---

## 📦 Dependencies

### Core
- `react@19.1.0` - UI library
- `react-native@0.81.5` - Mobile framework
- `expo@54.0.33` - Development platform

### Navigation
- `@react-navigation/native@7.2.2` - Navigation core
- `@react-navigation/bottom-tabs@7.15.9` - Tab navigation
- `@react-navigation/native-stack@7.14.11` - Stack navigation

### HTTP & Networking
- `axios@1.16.0` - HTTP client

### UI Components
- `react-native-vector-icons@10.3.0` - Icon library
- `react-native-safe-area-context@5.6.0` - Safe area handling

---

## 🚀 Performance Optimization

### ⚡ Tips

1. **Lazy Load Screens** - Use `React.lazy()` for code splitting
2. **Optimize Images** - Compress and use appropriate sizes
3. **Memoization** - Use `useMemo` and `useCallback`
4. **List Optimization** - Use `FlatList` with `keyExtractor`
5. **Bundle Size** - Monitor with `npx expo analyze`

```bash
# Analyze bundle size
npx expo analyze
```

---

## 🔄 Git Workflow

```bash
# Create feature branch
git checkout -b feature/donor-search

# Make changes and commit
git add .
git commit -m "feat: add donor search"

# Push to remote
git push origin feature/donor-search

# Create Pull Request
```

---

## 📋 Checklist Before Publishing

- [ ] All screens tested on iOS & Android
- [ ] No console warnings or errors
- [ ] Performance metrics acceptable
- [ ] API endpoints verified
- [ ] Authentication flow working
- [ ] Offline handling tested
- [ ] Bundle size optimized
- [ ] All dependencies updated
- [ ] README updated
- [ ] Changelog documented

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/your-feature`
3. Make changes and commit: `git commit -m 'Add feature'`
4. Push to branch: `git push origin feature/your-feature`
5. Submit a Pull Request

### Code Standards

- Use functional components with hooks
- Follow ESLint rules
- Write descriptive component names
- Add JSDoc comments for complex functions
- Test screens on both platforms

---

## 🐛 Troubleshooting

### Issue: "Metro bundler not running"

```bash
# Clear cache and restart
npm start -- -c
```

### Issue: "Module not found"

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Issue: "Emulator not starting"

```bash
# Check if emulator is available
emulator -list-avds
# Start specific emulator
emulator -avd <emulator_name>
```

---

## 📞 Support

- 📧 Email: support@lifedrops.com
- 💬 Issues: [GitHub Issues](../../issues)
- 📚 Docs: [Documentation](../../docs)

---

## 📄 License

MIT License - see [LICENSE](../LICENSE) for details

---

<div align="center">

**Made with ❤️ using React Native & Expo**

⭐ Star us on GitHub!

</div>

### Authentication

- **Login** — Animated hero with floating droplet, email/password
- **Register** — 3-step wizard: Personal → Medical → Account
  - Blood group selector (chip UI)
  - District selector
  - Medical condition toggles (smoker, Hepatitis B/C, HIV, diabetes, etc.)

### Home Screen

- Live stats: total donors, lives saved, active requests
- **Urgent Requests** horizontal carousel with pulsing blood group badge
- Blood group filter pills
- Donor cards with availability indicator, distance, donation count
- Tap donor → full detail screen

### Donor Detail Screen

- Full blood safety profile (8 conditions shown as green/red badges)
- Hemoglobin + blood pressure vitals
- Donation history & eligibility info
- Contact CTA

### My Profile Screen

- Donation progress toward "Gold Donor" (10 donations)
- Before Donating guide (6 essential tips)
- Medical profile summary
- Full donation history

### Projects Screen

- Community fundraising campaigns
- Progress bars with ৳ amounts
- Category filter (Emergency, Oncology, Infrastructure)
- Featured banner + urgent ribbons

### History Screen

- Yearly activity overview with monthly dot grid
- Eligibility status card
- Detailed activity cards with impact tags

### Settings Screen

- Availability toggle (show in search)
- Notification preferences
- Account management

---

## 🎨 Design System

| Token         | Value                  |
| ------------- | ---------------------- |
| Primary       | `#C62828`              |
| Primary Dark  | `#8E0000`              |
| Success       | `#43A047`              |
| Warning       | `#FB8C00`              |
| Border Radius | 8 / 14 / 20 / 28px     |
| Shadows       | small / medium / large |

---

## 🔌 Backend Integration

Replace the hardcoded `userData`, `DONORS`, etc. with API calls:

```js
// Example: Fetch donors
const fetchDonors = async () => {
  const res = await fetch(
    "https://your-api.com/donors?blood=A+&district=Dhaka",
  );
  const data = await res.json();
  setDonors(data);
};
```

Recommended backend: **Node.js + Express + PostgreSQL** or **Supabase**

---

## 📦 Dependencies

- `@react-navigation/native` — Navigation
- `@react-navigation/native-stack` — Stack navigator
- `@react-navigation/bottom-tabs` — Tab bar
- `@expo/vector-icons` — Ionicons
- `react-native-screens` — Native screen optimization
- `react-native-safe-area-context` — Safe area
