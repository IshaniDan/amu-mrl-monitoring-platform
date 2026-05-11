# AMU & MRL Monitoring Platform

> **Monitoring of Antimicrobial Usage (AMU) and Maximum Residue Limits (MRL) in Livestock (2025)**

A comprehensive full-stack platform for monitoring antimicrobial usage in livestock and ensuring that animal-derived products meet safe Maximum Residue Limits (MRL) before entering the market.

## 🔑 Core Principle

**A livestock product should enter the market ONLY if the antimicrobial residue level is within the safe MRL threshold.**

- ✅ **SAFE FOR MARKET** — Residue ≤ MRL Threshold (Green badge)
- 🚫 **BLOCKED / UNSAFE** — Residue > MRL Threshold (Red warning)

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS 3 |
| Charts | Chart.js + react-chartjs-2 |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| PDF Export | jsPDF |
| QR Codes | qrcode.react |

## 📦 Prerequisites

- **Node.js** v18+ and npm
- **MongoDB** running locally or a MongoDB Atlas connection string

## 🚀 Setup Instructions

### 1. Clone & Install

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure Environment

Edit `server/.env`:
```
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/amu_mrl_platform
JWT_SECRET=amu_mrl_super_secret_key_2025
JWT_EXPIRE=7d
```

### 3. Seed Sample Data

```bash
cd server
node seed.js
```

This creates:
- 8 users (1 admin, 3 farmers, 2 labs, 2 authorities)
- 30 products with varying safety statuses
- Alerts for unsafe products

### 4. Run the Application

```bash
# Terminal 1: Start backend
cd server
npm run dev

# Terminal 2: Start frontend
cd client
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 🔐 Demo Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@amumrl.gov.in | admin123 |
| Farmer | farmer1@test.com | farmer123 |
| Laboratory | lab1@test.com | lab12345 |
| Authority | authority1@test.com | auth1234 |

## 📋 Features

### 🌐 Landing Page
- Animated hero section
- AMU & MRL education sections
- MRL reference table
- How it works flow
- Food safety & health risk awareness

### 👥 Role-Based Dashboards
- **Farmers**: Register products, track status
- **Labs**: Submit residue test results
- **Authorities**: Verify safety, review violations
- **Admin**: Full system overview

### 📊 Analytics
- AMU trend line charts
- Compliance rate doughnut chart
- Regional safety bar charts
- Antimicrobial violation analysis
- Product type distribution
- High-risk farmer/region indicators

### 🛡 Smart MRL Validation
- Automatic comparison: Lab Result vs. Safe MRL Threshold
- Green/Red safety cards
- Percentage safety indicators
- Alert generation for unsafe products

### 🔔 Alerts & Notifications
- Real-time unsafe product alerts
- Severity levels (critical, high, medium, low)
- Repeated violation detection
- Read/unread management

### ✨ Additional Features
- QR code product traceability
- PDF report export
- Search & filter products
- Dark/Light mode toggle
- Fully responsive design
- Glassmorphism UI design

## 📁 Project Structure

```
├── client/                 # React Frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   │   └── layout/     # Navbar, Footer, Layout
│   │   ├── context/        # Auth & Theme contexts
│   │   ├── pages/          # All pages
│   │   │   ├── auth/       # Login, Register
│   │   │   └── dashboard/  # Role-based dashboards
│   │   ├── utils/          # API utility
│   │   ├── App.jsx         # Main app with routing
│   │   ├── main.jsx        # Entry point
│   │   └── index.css       # Global styles
│   └── package.json
│
├── server/                 # Express Backend
│   ├── config/             # DB connection
│   ├── middleware/          # Auth middleware
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API routes
│   ├── utils/              # MRL validator
│   ├── index.js            # Server entry
│   ├── seed.js             # Sample data
│   └── package.json
│
└── README.md
```

## 🔬 MRL Validation Logic

```
IF Lab Result ≤ Safe MRL Threshold
THEN → Status = "SAFE FOR MARKET" ✅
       → Green approval badge
       → Product can proceed to market

ELSE → Status = "BLOCKED / UNSAFE" 🚫
     → Red warning badge
     → Product CANNOT enter market
     → Alert sent to authorities
```

## 🚀 Render Deployment

### Required Environment Variables

Set these in your Render dashboard under **Environment → Environment Variables**:

| Variable | Value | Required |
|----------|-------|----------|
| `MONGODB_URI` | Your MongoDB Atlas connection string | ✅ Yes |
| `JWT_SECRET` | A strong random secret (e.g. `openssl rand -hex 32`) | ✅ Yes |
| `JWT_EXPIRE` | `7d` | Optional (defaults to 7d) |
| `NODE_ENV` | `production` | Optional |

> ⚠️ **Important**: If `JWT_SECRET` is not set, authentication will use a fallback secret. Always set a unique, strong secret in production.

### Deploy Steps

1. Push code to GitHub
2. Create a new **Web Service** on [Render](https://render.com)
3. Connect your GitHub repository
4. Set **Build Command**: `npm run render-build`
5. Set **Start Command**: `npm start`
6. Add the environment variables listed above
7. Deploy

## 📜 License

MIT License — Built for food safety and public health.
