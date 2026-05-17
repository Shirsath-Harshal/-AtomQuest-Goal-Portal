# AtomQuest Goal Portal — Project Status & Launch Guide

## ✅ BUILD STATUS: COMPLETE

The full-stack project has been generated. Below is the complete file inventory and launch instructions.

---

## 📁 Project Structure

```
atomquest-goal-portal/
├── start.bat                    ← Double-click to install & launch everything
├── docker-compose.yml
├── README.md
│
├── backend/
│   ├── .env                     ← DB credentials configured
│   ├── package.json
│   ├── Dockerfile
│   ├── prisma/
│   │   ├── schema.prisma        ← Full DB schema (10 models)
│   │   └── seed.js              ← Demo data seeder
│   └── src/
│       ├── app.js               ← Express entry point
│       ├── config/index.js
│       ├── middleware/
│       │   ├── auth.js          ← JWT middleware
│       │   ├── rbac.js          ← Role guard
│       │   ├── errorHandler.js
│       │   └── rateLimiter.js
│       ├── controllers/
│       │   ├── auth.controller.js
│       │   ├── goals.controller.js      ← Full CRUD + shared goals
│       │   ├── checkins.controller.js   ← Progress computation
│       │   ├── admin.controller.js      ← Users, cycles, audit
│       │   ├── reports.controller.js    ← CSV export, analytics
│       │   └── escalations.controller.js ← n8n webhook endpoints
│       ├── routes/
│       │   ├── auth.routes.js
│       │   ├── goals.routes.js
│       │   ├── checkins.routes.js
│       │   ├── admin.routes.js
│       │   ├── reports.routes.js
│       │   └── automation.routes.js     ← n8n-ready APIs
│       ├── services/
│       │   ├── progress.service.js      ← MIN/MAX/TIMELINE/ZERO engine
│       │   ├── audit.service.js         ← Immutable audit writer
│       │   └── cycle.service.js         ← Window enforcement
│       └── utils/
│           ├── validators.js
│           └── helpers.js
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── public/favicon.svg
    └── src/
        ├── App.jsx              ← Full RBAC routing + ErrorBoundary
        ├── main.jsx
        ├── index.css            ← Full design system
        ├── api/axios.js         ← Typed API client (all endpoints)
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── common/
        │   │   ├── Layout.jsx
        │   │   ├── Sidebar.jsx   ← Role-aware nav + Profile + SharedGoals
        │   │   ├── UI.jsx        ← StatCard, Modal, Badge, Skeleton, etc.
        │   │   └── ErrorBoundary.jsx
        │   └── goals/
        │       ├── GoalCard.jsx
        │       └── GoalForm.jsx
        └── pages/
            ├── Login.jsx
            ├── NotFound.jsx
            ├── Profile.jsx
            ├── employee/
            │   ├── Dashboard.jsx
            │   ├── Goals.jsx
            │   └── CheckIns.jsx
            ├── manager/
            │   ├── Dashboard.jsx
            │   ├── Approvals.jsx
            │   ├── TeamCheckins.jsx
            │   └── SharedGoals.jsx
            └── admin/
                ├── Dashboard.jsx
                ├── Users.jsx
                ├── Cycles.jsx
                ├── Escalations.jsx
                ├── Audit.jsx
                └── Reports.jsx
```

---

## 🚀 How to Run (Step by Step)

### Option 1 — Windows One-Click (Recommended)

```
Double-click: start.bat
```

This script will automatically:
1. Install all npm packages
2. Generate the Prisma client
3. Push the schema to MySQL (`db push`)
4. Seed the database with demo accounts
5. Launch both servers in separate windows

### Option 2 — Manual Terminal Commands

Open **two separate terminals**:

**Terminal 1 — Backend:**
```bash
cd "D:\Hackathon Projects\atomquest-goal-portal\backend"
npm install
npx prisma generate
npx prisma db push
node prisma/seed.js
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd "D:\Hackathon Projects\atomquest-goal-portal\frontend"
npm install
npm run dev
```

### Option 3 — Docker (Full Stack)
```bash
cd "D:\Hackathon Projects\atomquest-goal-portal"
docker-compose up -d --build
docker exec -it atomquest_backend npx prisma db push
docker exec -it atomquest_backend node prisma/seed.js
```

---

## ⚠️ Prerequisites

| Requirement | Version | Check |
|-------------|---------|-------|
| Node.js | v18+ | `node --version` |
| MySQL | v8.0+ | Running on port 3306 |
| npm | v9+ | `npm --version` |

**MySQL must be running BEFORE you start the backend.**

Default DB config (in `backend/.env`):
```
DATABASE_URL="mysql://root:password@localhost:3306/atomquest_goals"
```
Change `password` to match your MySQL root password.

---

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@atomquest.com | Password@123 |
| Manager | manager@atomquest.com | Password@123 |
| Employee (John) | john.doe@atomquest.com | Password@123 |
| Employee (Jane) | jane.smith@atomquest.com | Password@123 |

---

## 🌐 Application URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000 |
| Health Check | http://localhost:5000/health |
| Prisma Studio | `npm run db:studio` (in backend/) |
