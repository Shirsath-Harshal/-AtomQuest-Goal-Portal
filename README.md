# AtomQuest Goal Portal

An enterprise-grade in-house goal-setting and tracking portal for employees, managers, and admins. It supports goal creation, approvals, quarterly check-ins, escalations, reporting, and audit trails.

## 🚀 What’s Included

- Full React frontend with Tailwind styling
- Express backend with JWT auth and RBAC
- MySQL database powered by Prisma
- Demo seed data for Admin, Manager, and Employee workflows
- Docker support for fast local deployment

---

## 🧰 Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router, Axios
- **Backend**: Node.js, Express, Prisma
- **Database**: MySQL
- **Auth**: JWT, bcrypt
- **Automation**: n8n-ready webhook endpoints

---

## ✅ Quick Start

### Option 1 — One-click Windows launch

Double-click `start.bat` from the repository root.

This script will:
- install dependencies
- generate Prisma client
- push schema to MySQL
- seed demo data
- launch backend and frontend servers

### Option 2 — Manual local setup

#### 1. Start MySQL

If MySQL is not installed locally, use Docker:

```bash
docker run --name atomquest_mysql -e MYSQL_ROOT_PASSWORD=password -e MYSQL_DATABASE=atomquest_goals -p 3306:3306 -d mysql:8.0
```

#### 2. Backend

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
node prisma/seed.js
npm run dev
```

#### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## 🔧 Environment

Backend configuration is loaded from `backend/.env`.

Default local DB connection:

```env
DATABASE_URL="mysql://root:password@localhost:3306/atomquest_goals"
JWT_SECRET="atomquest_super_secret_jwt_key_2024_hackathon"
PORT=5000
FRONTEND_URL="http://localhost:5173"
```

> Make sure MySQL is running before starting the backend.

---

## 🌐 Local URLs

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`
- Health check: `http://localhost:5000/health`

---

## 🔐 Demo Accounts

The seeder creates these users with the password below.

**Password:** `Password@123`

| Role | Email | Access |
|---|---|---|
| Admin | `admin@atomquest.com` | Full system admin, user/cycle management, reports, escalations |
| Manager | `manager@atomquest.com` | Team dashboards, goal approvals, team check-in reviews |
| Employee | `john.doe@atomquest.com` | Own goals, submit and view check-ins |
| Employee | `jane.smith@atomquest.com` | Own goals, submit and view check-ins |

---

## 🔁 How It Works by Login Role

### Admin

- Access system-wide dashboards
- Manage users and cycles
- Review escalations and audit logs
- Generate reports
- Full backend and frontend admin capabilities

### Manager

- See team goal status and progress
- Approve or reject submitted goals
- Review team check-ins
- Create and manage shared team goals

### Employee

- Create and edit personal goals
- Submit goals for manager approval
- Log quarterly check-ins
- View personal progress and goal status

---

## 🏃 Running in Docker

From the repository root:

```bash
docker-compose up -d --build
```

After containers start, run:

```bash
docker exec -it atomquest_backend npx prisma db push
docker exec -it atomquest_backend node prisma/seed.js
```

Then open: `http://localhost:5173`

---

## ⚠️ Troubleshooting

- If login fails, verify backend is running on `http://localhost:5000`
- Make sure frontend is using the proxy from `frontend/vite.config.js`
- If MySQL is not reachable, check that port `3306` is open and the `DATABASE_URL` is correct
- If the admin user does not log in, rerun:

```bash
cd backend
node prisma/seed.js
```

---

## 📌 Notes

- The backend uses `prisma.db.push` and seeding for local development
- Auth tokens are stored in local storage by the frontend
- Routes are secured using RBAC middleware in the backend
- The app supports future React Router flag `v7_relativeSplatPath` for compatibility

---

## 📬 Contact

If you want help extending the portal, I can also add:
- user registration flows
- role invitation management
- full production deployment with Docker Compose or Kubernetes
