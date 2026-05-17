# 🎯 AtomQuest Goal Portal — Complete Project Summary

> An enterprise-grade, full-stack **Goal Setting & Performance Tracking** platform built for employees, managers, and admins in an organization. Built for **AtomQuest Hackathon 1.0**.

---

## 🧠 What Is This Project?

The **AtomQuest Goal Portal** is an **in-house performance management system** that digitizes the entire employee goal lifecycle within an organization:

1. **Employees** set their annual goals at the start of a cycle.
2. **Managers** review and approve/reject those goals.
3. Each quarter, employees log their progress via **check-ins**.
4. **Managers** review check-ins, add comments, and monitor team performance.
5. **Admins** control the system — managing users, cycles, escalations, and generating analytics reports.
6. Every critical action is written to an **immutable audit trail** for governance and compliance.

---

## ⚙️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, React Router v6 |
| **Backend** | Node.js, Express.js |
| **Database** | MySQL 8 |
| **ORM** | Prisma (10 models) |
| **Auth** | JWT (Bearer tokens) + bcrypt |
| **Security** | Helmet, CORS, Rate Limiter |
| **Automation** | n8n-compatible webhook endpoints |
| **Deployment** | Docker + Docker Compose |

---

## 🏗️ System Architecture Diagram

```mermaid
graph TB
    subgraph CLIENT["🖥️ Client Layer — React Frontend (Vite, Port 5173)"]
        direction TB
        Login["🔐 Login Page"]
        AuthCtx["AuthContext\n(JWT stored in localStorage)"]
        Guard["RequireAuth + RequireRole\n(RBAC Route Guards)"]
        SmartDB["SmartDashboard\n(role-based redirect)"]

        subgraph PAGES["Role-Based Pages"]
            direction LR
            EmpPages["👤 Employee\n─────────────\nDashboard\nGoals\nCheck-Ins"]
            MgrPages["👔 Manager\n─────────────\nDashboard\nApprovals\nTeam Check-Ins\nShared Goals\nReports"]
            AdminPages["🛡️ Admin\n─────────────\nDashboard\nUsers\nCycles\nEscalations\nAudit Logs\nReports"]
        end

        Login -->|"JWT token"| AuthCtx
        AuthCtx --> Guard
        Guard --> SmartDB
        SmartDB --> EmpPages
        SmartDB --> MgrPages
        SmartDB --> AdminPages
    end

    subgraph API["🌐 API Layer — Axios Client"]
        AxiosClient["api/axios.js\n(Typed API Client — all endpoints)"]
    end

    subgraph SERVER["⚙️ Server Layer — Express Backend (Port 5000)"]
        direction TB

        subgraph MW["Security Middleware Stack"]
            Helmet["🪖 Helmet\n(HTTP headers)"]
            CORS["🔀 CORS\n(origin whitelist)"]
            RateLim["🚦 Rate Limiter\n(express-rate-limit)"]
            AuthMW["🔑 auth.js\n(JWT Verify → req.user)"]
            RBAC["🎭 rbac.js\n(Role Guard)"]
        end

        subgraph ROUTES["API Routes"]
            R1["/api/auth"]
            R2["/api/goals"]
            R3["/api/checkins"]
            R4["/api/admin"]
            R5["/api/reports"]
            R6["/api/escalations (n8n)"]
        end

        subgraph CTRL["Controllers"]
            C1["auth.controller.js\nlogin, profile"]
            C2["goals.controller.js\nCRUD, submit, approve\nshared goals, lock"]
            C3["checkins.controller.js\nsubmit, review\nprogress compute"]
            C4["admin.controller.js\nusers, cycles\nescalations, audit"]
            C5["reports.controller.js\nCSV export, analytics"]
            C6["escalations.controller.js\nn8n webhook triggers"]
        end

        subgraph SVC["Business Services"]
            S1["progress.service.js\nMIN / MAX / TIMELINE\nZERO score engines"]
            S2["audit.service.js\nImmutable log writer"]
            S3["cycle.service.js\nWindow enforcement"]
        end

        MW --> ROUTES
        ROUTES --> CTRL
        CTRL --> SVC
    end

    subgraph DB["🗄️ Data Layer — MySQL via Prisma ORM"]
        direction LR
        T1[("users")]
        T2[("departments")]
        T3[("cycles")]
        T4[("goals")]
        T5[("shared_goals")]
        T6[("goal_assignments")]
        T7[("quarterly_checkins")]
        T8[("audit_logs")]
        T9[("escalations")]
        T10[("notifications")]
    end

    subgraph AUTO["🤖 Automation Layer"]
        N8N["n8n Workflows\n(external)"]
    end

    CLIENT -->|"HTTP REST + Bearer Token"| API
    API -->|"Proxied via Vite"| SERVER
    SVC -->|"Prisma Client queries"| DB
    C6 -->|"Webhook triggers"| AUTO
```

---

## 🔄 Full Data Flow Diagram

```mermaid
sequenceDiagram
    participant U as 👤 User (Browser)
    participant FE as React Frontend
    participant AX as Axios Client
    participant EX as Express Server
    participant MW as Auth + RBAC Middleware
    participant CTR as Controller
    participant SVC as Service Layer
    participant PRI as Prisma ORM
    participant DB as MySQL Database
    participant AUD as Audit Service

    U->>FE: Opens app / navigates
    FE->>FE: RequireAuth checks localStorage JWT
    alt No token
        FE-->>U: Redirect to /login
    else Has token
        FE-->>U: Render role-specific dashboard
    end

    U->>FE: Submits form (e.g. Create Goal)
    FE->>AX: api.post('/api/goals', payload)
    AX->>EX: HTTP POST /api/goals\n+ Authorization: Bearer <token>

    EX->>MW: Helmet → CORS → RateLimiter → auth.js
    MW->>PRI: prisma.user.findUnique(decoded.userId)
    PRI->>DB: SELECT from users WHERE id=?
    DB-->>PRI: User record
    PRI-->>MW: req.user = { id, role, ... }

    MW->>MW: rbac.js: check req.user.role
    alt Unauthorized role
        MW-->>U: 403 Forbidden
    else Authorized
        MW->>CTR: goals.controller.js → createGoal()
        CTR->>SVC: cycle.service.js → validateWindow()
        SVC->>PRI: prisma.cycle.findFirst({ isActive: true })
        PRI->>DB: SELECT cycles WHERE isActive=true
        DB-->>SVC: Active cycle record

        CTR->>PRI: prisma.goal.create({ data })
        PRI->>DB: INSERT INTO goals
        DB-->>PRI: New goal record

        CTR->>AUD: logAudit({ GOAL_CREATED, userId, goalId })
        AUD->>PRI: prisma.auditLog.create(...)
        PRI->>DB: INSERT INTO audit_logs

        CTR-->>AX: 201 { success: true, goal }
        AX-->>FE: Response data
        FE-->>U: UI updates with new goal
    end
```

---

## 👥 User Role Workflows

```mermaid
flowchart TD
    START([User Logs In]) --> AUTH{JWT Issued\nRole Detected}

    AUTH -->|EMPLOYEE| EMP_DASH[Employee Dashboard\nView own goal summary]
    AUTH -->|MANAGER| MGR_DASH[Manager Dashboard\nView team metrics]
    AUTH -->|ADMIN| ADM_DASH[Admin Dashboard\nSystem-wide overview]

    %% ── Employee Flow ─────────────────────────
    EMP_DASH --> E1[Create Goals\nDRAFT status]
    E1 --> E2{Weightage valid?\nTotal = 100%\nMax 8 goals}
    E2 -->|No| E2E[❌ Validation Error]
    E2 -->|Yes| E3[Submit Goal\n→ SUBMITTED status]
    E3 --> E4{Manager\nDecision}
    E4 -->|Approved| E5[Goal → APPROVED\n✅ Locked for edits]
    E4 -->|Rejected| E6[Goal → REJECTED\n📝 Employee edits & resubmits]
    E5 --> E7[Log Quarterly Check-In\nQ1 / Q2 / Q3 / Q4]
    E7 --> E8[Progress Score Computed\nMIN / MAX / TIMELINE / ZERO]
    E8 --> E9[View progress on Dashboard]

    %% ── Manager Flow ───────────────────────────
    MGR_DASH --> M1[Review Pending Approvals]
    M1 --> M2{Decision}
    M2 -->|Approve| M3[Goal → APPROVED ✅]
    M2 -->|Reject| M4[Goal → REJECTED ❌\nwith comment]
    MGR_DASH --> M5[Review Team Check-Ins\nAdd Manager Comments]
    MGR_DASH --> M6[Create Shared Goal\nAssign to multiple employees]

    %% ── Admin Flow ─────────────────────────────
    ADM_DASH --> A1[Manage Users\nCreate / Deactivate]
    ADM_DASH --> A2[Manage Cycles\nSet active Goal-Setting\nor Check-In window]
    ADM_DASH --> A3[Handle Escalations\nResolve / Escalate]
    ADM_DASH --> A4[View Audit Logs\nImmutable trail of all actions]
    ADM_DASH --> A5[Generate Reports\nCSV export / Analytics]

    %% ── Automation ─────────────────────────────
    A3 --> N8N[🤖 n8n Webhook\nTriggered for missed\ncheck-ins / escalations]
```

---

## 🗄️ Database Schema & Relationships

```mermaid
erDiagram
    Department {
        int id PK
        string name
        string code
    }

    User {
        int id PK
        string name
        string email
        string password
        enum role "EMPLOYEE | MANAGER | ADMIN"
        int departmentId FK
        int managerId FK
        boolean isActive
    }

    Cycle {
        int id PK
        string name
        int year
        string phase "GOAL_SETTING | Q1 | Q2 | Q3 | Q4"
        datetime startDate
        datetime endDate
        boolean isActive
    }

    Goal {
        int id PK
        int employeeId FK
        int cycleId FK
        int approvedById FK
        string title
        enum uomType "NUMERIC | PERCENTAGE | TIMELINE | ZERO_BASED"
        enum uomDirection "MIN | MAX | TIMELINE | ZERO"
        decimal target
        int weightage
        enum status "DRAFT | SUBMITTED | APPROVED | REJECTED | LOCKED"
        boolean isShared
        decimal progressScore
    }

    SharedGoal {
        int id PK
        int goalId FK
        int ownerId
        int cycleId
    }

    GoalAssignment {
        int id PK
        int sharedGoalId FK
        int employeeId FK
        int weightage
    }

    QuarterlyCheckin {
        int id PK
        int goalId FK
        int userId FK
        int cycleId FK
        enum quarter "Q1 | Q2 | Q3 | Q4"
        decimal actualAchievement
        decimal progressScore
        enum status "NOT_STARTED | ON_TRACK | COMPLETED"
        string employeeComment
        string managerComment
    }

    AuditLog {
        int id PK
        int userId FK
        int goalId FK
        enum action
        json oldValue
        json newValue
        string ipAddress
        datetime timestamp
    }

    Escalation {
        int id PK
        int goalId FK
        int fromUserId FK
        int toUserId FK
        string reason
        enum status "PENDING | RESOLVED | ESCALATED"
    }

    Notification {
        int id PK
        int userId FK
        string title
        string message
        boolean isRead
    }

    Department ||--o{ User : "has"
    User ||--o{ User : "manages (self-ref)"
    User ||--o{ Goal : "creates"
    User ||--o{ QuarterlyCheckin : "submits"
    User ||--o{ AuditLog : "triggers"
    User ||--o{ Notification : "receives"
    Cycle ||--o{ Goal : "scopes"
    Cycle ||--o{ QuarterlyCheckin : "scopes"
    Goal ||--o{ QuarterlyCheckin : "has"
    Goal ||--o{ AuditLog : "tracked by"
    Goal ||--o| SharedGoal : "can be"
    SharedGoal ||--o{ GoalAssignment : "assigned to"
    User ||--o{ GoalAssignment : "assigned"
    Goal ||--o{ Escalation : "triggers"
```

---

## 📐 Progress Score Engine

The system uses **4 distinct scoring algorithms** depending on the goal type:

| Direction | When Used | Formula |
|---|---|---|
| **MIN** | Higher is better (e.g., revenue, units) | `Achievement / Target × 100` |
| **MAX** | Lower is better (e.g., cost, defects) | `Target / Achievement × 100` |
| **TIMELINE** | Deadline-based goals | `100 if on/before deadline, else 0` |
| **ZERO** | Zero-incident goals (e.g., safety) | `100 if Achievement = 0, else 0` |

> All scores are **capped at 150%** to prevent extreme outliers. Weighted scores are computed using integer weightage math to avoid floating-point precision errors.

---

## 🔐 Security Architecture

```mermaid
flowchart LR
    REQ[Incoming HTTP Request]
    REQ --> H[🪖 Helmet\nSecurity Headers]
    H --> C[🔀 CORS\nOrigin Whitelist]
    C --> RL[🚦 Rate Limiter\nAbuse Prevention]
    RL --> JWT[🔑 JWT Verify\nExtract req.user]
    JWT --> RBAC[🎭 RBAC Guard\nRole check]
    RBAC -->|Pass| CTRL[✅ Controller\nBusiness Logic]
    RBAC -->|Fail| E403[❌ 403 Forbidden]
    JWT -->|Invalid| E401[❌ 401 Unauthorized]
```

---

## 🚀 Deployment Architecture

```mermaid
graph LR
    subgraph Docker Compose
        FE_C["frontend container\nnginx:alpine\nPort: 5173"]
        BE_C["backend container\nnode:18-alpine\nPort: 5000"]
        DB_C["mysql container\nmysql:8.0\nPort: 3306"]
    end

    FE_C -->|"API calls"| BE_C
    BE_C -->|"Prisma TCP"| DB_C
    DEV([Developer]) -->|"localhost:5173"| FE_C
    DEV -->|"localhost:5000"| BE_C
```

---

## 🗂️ Key File Map

| File | Purpose |
|---|---|
| `backend/src/app.js` | Express entry — mounts all middleware + routes |
| `backend/src/middleware/auth.js` | JWT validation, populates `req.user` |
| `backend/src/middleware/rbac.js` | Role-based access guard |
| `backend/src/services/progress.service.js` | MIN/MAX/TIMELINE/ZERO score engine |
| `backend/src/services/audit.service.js` | Immutable audit log writer |
| `backend/src/services/cycle.service.js` | Enforces active goal-setting windows |
| `backend/prisma/schema.prisma` | Full 10-model DB schema with enums |
| `frontend/src/App.jsx` | RBAC routing, SmartDashboard, auth guards |
| `frontend/src/context/AuthContext.jsx` | Global JWT state + user context |
| `frontend/src/api/axios.js` | Typed API client for all endpoints |
| `docker-compose.yml` | Full-stack container orchestration |
| `start.bat` | One-click Windows dev launcher |
