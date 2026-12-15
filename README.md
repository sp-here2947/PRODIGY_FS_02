# FOLIO – Employee Management System

**Prodigy InfoTech Full-Stack Web Development Internship – Task 2**

FOLIO is a focused employee management system built for the Prodigy InfoTech Full-Stack Web Development internship (Task 2). It provides a complete backend API, SQLite database, administrator authentication, sample employee seeding, and a React frontend foundation.

---

## Project Layout

```text
PRODIGY_FS_02/
  backend/          FastAPI application and SQLite database
  frontend/         React + TypeScript + Vite foundation
  START_APP.bat     Starts backend and frontend (Windows)
  STOP_APP.bat      Stops backend and frontend processes (Windows)
  README.md         This file
```

---

## Features

- **Administrator authentication**: Single admin account, no public registration, JWT-based login, protected routes, secure bcrypt password hashing
- **Employee database**: 40 fictional employees across 6 departments (FL-EMP-1001 through FL-EMP-1040)
- **Full CRUD operations**: Create, list, retrieve, update, delete employees
- **Search and filtering**: By name, employee ID, email; filter by department and employment status; sort by name and joining date
- **Dashboard statistics**: Real calculated values (total, active employees, department count, distribution, recent employees)
- **Department endpoint**: Returns the six predefined departments
- **No duplicate records on restart**: Seed data only when database is initially empty
- **Secure authentication**: Passwords hashed with bcrypt, JWT tokens never expose credentials

---

## Technology Stack

- **Backend**: Python, FastAPI, SQLAlchemy 2.x, SQLite, Pydantic 2.x, PyJWT, bcrypt
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Motion
- **Development**: Windows batch scripts (START_APP.bat, STOP_APP.bat)

---

## Installation & Setup (Windows)

### 1. Prerequisites

- [Python](https://www.python.org/) (3.10+ recommended)
- [Node.js](https://nodejs.org/) (for the React frontend)
- [Git](https://git-scm.com/) (optional, for version control)

### 2. Environment Configuration

Edit `backend/.env` (created from `.env.example` on first run) or use the provided development values:

```ini
ADMIN_EMAIL=admin@folio.local
ADMIN_FULL_NAME=FOLIO Administrator
ADMIN_PASSWORD=FolioAdmin#2026

JWT_SECRET=folio-dev-secret-change-me-in-production-minimum-32-chars
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=480

DATABASE_URL=sqlite:///./folio.db

CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

The first time `START_APP.bat` is run, it automatically creates `backend/.env` from `.env.example`.

### 3. Start the Application

Double-click or run `START_APP.bat` from the project root (`PRODIGY_FS_02/`). This will:

1. Detect the project root automatically
2. Check if Python is installed
3. Create a backend virtual environment (`.venv`) if missing
4. Install backend dependencies from `requirements.txt`
5. Prepare `backend/.env` from `.env.example` if missing
6. Start the FastAPI backend using Uvicorn (separate console window, port 8000)
7. Wait for the backend to be healthy
8. Start the React development server using `npm run dev` (separate console window, port 5173)
9. Open the frontend application in the default browser at `http://localhost:5173`
10. If the frontend cannot start, open the FastAPI documentation at `http://127.0.0.1:8000/docs` instead

### 4. Stop the Application

Run `STOP_APP.bat` from the project root to stop only the backend and frontend processes started by `START_APP.bat`. It uses PID files to target exactly those processes and never kills unrelated Python or Node.js applications.

---

## Admin Account Initialization

On first startup, when the `admins` table is empty, FOLIO creates one administrator from the `backend/.env` configuration:

- `ADMIN_EMAIL` — the admin's email address
- `ADMIN_FULL_NAME` — the admin's full name
- `ADMIN_PASSWORD` — the admin's password (minimum 8 characters)

The password is stored only as a bcrypt hash. Subsequent startups do not recreate the administrator if one already exists.

**Default development credentials:**

| Field        | Value          |
| ------------ | -------------- |
| Email        | `admin@folio.local` |
| Password     | `FolioAdmin#2026` |

Login returns an `access_token` that must be sent on subsequent requests as `Authorization: Bearer <access_token>`. Other API responses never include the password, password hash, or JWT signing secret.

---

## API Endpoint Summary

### Public Endpoints (no authentication required)

| Method | Path                | Purpose                     |
| ------ | ------------------- | --------------------------- |
| GET    | `/api/health`       | Liveness check              |
| POST   | `/api/auth/login`   | Administrator login         |

### Protected Endpoints (require `Authorization: Bearer <token>`)

| Method | Path                                | Purpose                                     |
| ------ | ----------------------------------- | ------------------------------------------- |
| POST   | `/api/auth/login`       | Administrator login (returns access token)  |
| POST   | `/api/auth/logout`    | Logout acknowledgement                      |
| GET    | `/api/auth/me`        | Current administrator information           |
| GET    | `/api/employees`      | List employees with search, filter, sort    |
| GET    | `/api/employees/{id}` | Retrieve one employee by employee ID        |
| POST   | `/api/employees`      | Create a new employee                       |
| PUT    | `/api/employees/{id}` | Update an employee                          |
| DELETE | `/api/employees/{id}` | Delete an employee                          |
| GET    | `/api/dashboard`      | Dashboard statistics (real DB values)       |
| GET    | `/api/departments`    | The six department options                  |

### Query Parameters for `GET /api/employees`

- `search` — search by name, work email, or employee ID
- `department` — filter by one of the six departments
- `employment_status` — filter by `Active`, `On Leave`, or `Inactive`
- `sort_by` — `name` or `joining_date`
- `sort_order` — `asc` or `desc`
- `page` — page number (default: 1)
- `page_size` — items per page (1-100, default: 10)

**Response notes:**

- Duplicate work emails return `409 Conflict`
- Invalid bodies return `422 Unprocessable Entity` with error details
- Missing or invalid tokens return `401 Unauthorized`
- Dashboard statistics are calculated from actual database values (never hardcoded)

---

## Sample Data

The first database initialization automatically inserts exactly 40 fictional employees, `FL-EMP-1001` through `FL-EMP-1040`, distributed across six departments:

| Department     | approximate count |
| -------------- | ----------------: |
| Engineering    | 8                |
| Design         | 7                |
| Marketing      | 7                |
| Human Resources | 6               |
| Finance        | 6                |
| Operations     | 6                |

- Unique employee IDs: `FL-EMP-1001` through `FL-EMP-1040`
- Unique work emails: `firstname.lastname@folio.example`
- Designations include: Manager, Engineer, Designer, Analyst, Specialist, Partner, Coordinator, etc.
- Employment types: Full-time, Part-time, Contract, Intern
- Employment statuses: Active, On Leave, Inactive

If any employee row already exists, seeding is skipped and current records are preserved unchanged.

---

## Security Considerations

- **Passwords are never exposed**: API responses never include passwords, password hashes, or JWT signing secrets
- **JWT tokens** contain only the admin ID, expiration, and token type — no sensitive data
- **No public registration**: Only the configured administrator account exists
- **bcrypt hashing**: Passwords are stored as bcrypt hashes only
- **CORS configured** for `localhost:5173` and `127.0.0.1:5173` (development only)
- **Environment variables** (`.env`) are excluded by `.gitignore` and must never be committed

---

## `.gitignore`

The following are excluded from version control (automatically by `.gitignore`):

- `.env` files
- Virtual environments (`.venv/`, `venv/`)
- SQLite databases (`*.db`, `folio.db`)
- Python caches (`__pycache__/`, `*.pyc`)
- Node modules (`node_modules/`)
- Frontend build output (`dist/`, `build/`)
- TypeScript build information (`*.tsbuildinfo`)
- Batch script logs (`*.log` in temp)

The example files `.env.example` **are** committed to support onboarding.

---

## Running the Application

### Using START_APP.bat (recommended)

1. Double-click `START_APP.bat` in `PRODIGY_FS_02/`
2. Two console windows open:
   - **Backend** (port 8000): FastAPI with Uvicorn
   - **Frontend** (port 5173): React + Vite + Tailwind
3. The default browser opens to `http://localhost:5173`
4. API documentation available at `http://127.0.0.1:8000/docs`

### Using STOP_APP.bat

1. Run `STOP_APP.bat` from `PRODIGY_FS_02/`
2. Targets only the backend and frontend processes started by `START_APP.bat`
3. Uses PID files for precise process termination
4. Safe to run even if the application is already stopped

### Manual alternative

If the batch scripts are not used:

**Backend:**

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

**Frontend:**

```powershell
cd frontend
npm install
npm run dev
```

---

## Test Results (Automated)

The following were verified with automated tests against a fresh database:

- Server starts successfully
- Database initializes with exactly 40 sample employees
- Repeated restarts do not create duplicates
- Admin login works with `admin@folio.local` / `FolioAdmin#2026`
- Invalid login is rejected (401)
- Unauthorized requests are rejected (401)
- Employee creation works with validation
- Employee listing works with pagination
- Individual employee retrieval works
- Employee updates work
- Employee deletion works
- Search by name, email, and employee ID works
- Filter by department and employment status works
- Sort by name and joining date works
- Dashboard statistics update after CRUD operations
- Department endpoint returns six entries
- Duplicate email prevention (409 Conflict)

---

## Project Structure (Expanded)

```text
PRODIGY_FS_02/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── constants.py       Department/employment type/status enums
│   │   ├── config.py          Pydantic Settings (env vars)
│   │   ├── database.py        SQLAlchemy engine & session
│   │   ├── main.py            FastAPI app with lifespan
│   │   ├── models.py          SQLAlchemy models (Admin, Employee)
│   │   ├── routers/
│   │   │   ├── __init__.py
│   │   │   ├── auth.py        Login/logout/me endpoints
│   │   │   ├── employees.py   CRUD + search/filter/sort
│   │   │   └── dashboard.py   Stats + departments
│   │   ├── schemas.py         Pydantic request/response models
│   │   ├── security.py        Password hashing + JWT
│   │   └── seed.py            40-sample-employee seeder
│   ├── requirements.txt       Python dependencies
│   ├── .env.example           Environment variable templates
│   └── .gitignore             Git exclusions
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx            Root component (foundation placeholder)
│   │   ├── main.tsx           React root render
│   │   ├── index.css          Tailwind base styles
│   │   ├── lib/
│   │   │   ├── api.ts         API client with auth helpers
│   │   │   ├── auth.ts        Login/logout/current admin
│   │   │   └── employees.ts   Employee/dashboard API calls
│   │   └── types/index.ts     TypeScript interfaces
│   ├── package.json           Dependencies (React, Vite, Tailwind)
│   ├── vite.config.ts         Vite config with proxy to backend
│   ├── tsconfig.json          TypeScript config
│   └── index.html             HTML entry point
│
├── START_APP.bat      Starts backend + frontend (Windows)
├── STOP_APP.bat       Stops backend + frontend processes (Windows)
├── README.md              This file
└── .gitignore             Git exclusions
```