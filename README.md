# Jobs&Talentz — Job Recruitment & Application Platform
## Live Links

- **Live website (frontend):** https://job-board-frontend-six-psi.vercel.app
- **Live API (backend):** https://job-board-capstone2.onrender.com
- **GitHub repository:** https://github.com/nnajifelicity5-hash/job-board-capstone2

> Note: the backend runs on a free server that sleeps when idle, so the first load can take up to a minute.

**Jobs&Talentz** is a full-stack Nigerian-based Job Recruitment and Application Platform built to match the **Tech4Youth Capstone Handbook** architecture:

- **`frontend/`**: React + TypeScript + Vite + React Router + Tailwind CSS
- **`backend/`**: Node.js + Express + JWT Authentication (`bcryptjs` & `jsonwebtoken`) + MySQL (`mysql2`)

---

## Project Structure

```text
capstone_2/
├── backend/
│   ├── schema.sql                # MySQL 8+ DDL for all 5 tables
│   ├── .env.example              # Backend environment variables template
│   ├── package.json
│   ├── src/
│   │   ├── app.js                # Express app, CORS, JSON, route mounting
│   │   ├── server.js             # Entry point (process.env.PORT)
│   │   ├── config/
│   │   │   ├── env.js            # Loads .env (PORT, DATABASE_URL, JWT_SECRET)
│   │   │   └── db.js             # mysql2/promise pool & auto-schema initializer
│   │   ├── db/
│   │   │   ├── init.js           # CLI schema + seed script (npm run db:init)
│   │   │   └── seedData.js       # Nigerian companies, jobs (₦), and demo accounts
│   │   ├── middleware/
│   │   │   ├── auth.js           # JWT Bearer verification & role guards
│   │   │   └── errorHandler.js   # Zod, Multer & central error handler
│   │   ├── controllers/          # Business logic for auth, jobs, profiles, CVs, applications
│   │   ├── routes/               # Express route definitions
│   │   └── utils/                # Validation schemas, PDF storage, formatters
│   └── tests/
│       └── api.test.js           # Automated API, RBAC, and PDF upload tests
├── frontend/
│   ├── .env.example              # Frontend environment variables template
│   ├── package.json
│   ├── vite.config.ts
│   └── src/
│       ├── App.tsx               # React Router routes & protected role wrappers
│       ├── lib/                  # API client (VITE_API_BASE_URL), constants, helpers
│       ├── components/           # Navbar, Footer, AuthProvider, JobCard, Forms
│       └── pages/                # All 16+ public, auth, seeker & employer pages
└── README.md
```

---

## Setup Instructions

### 1. Prerequisites
- **Node.js** (v18+ or v20+) and **npm**
- **MySQL 8.0+** (local MySQL / XAMPP / MySQL Workbench, or a cloud MySQL host like Aiven or Railway)

### 2. Create the MySQL Database
In MySQL, create an empty database:
```sql
CREATE DATABASE jobs_and_talentz CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
*(You can also run `backend/schema.sql` directly, or let the backend run it automatically on startup.)*

### 3. Configure & Run the Backend (`backend/`)
```bash
cd backend
cp .env.example .env
```
Edit `backend/.env` with your MySQL `DATABASE_URL` and `JWT_SECRET`:
```env
PORT=5000
DATABASE_URL=mysql://root:your_password@localhost:3306/jobs_and_talentz
JWT_SECRET=your-long-random-secret
FRONTEND_URL=http://localhost:5173
```
Install packages, initialize/seed tables, and start the Express server:
```bash
npm install
npm run db:init
npm run dev
```
The Express API will listen on `http://localhost:5000` (or `process.env.PORT`).

### 4. Configure & Run the Frontend (`frontend/`)
Open a second terminal:
```bash
cd frontend
cp .env.example .env
```
Verify `frontend/.env` points to your backend URL:
```env
VITE_API_BASE_URL=http://localhost:5000
```
Install packages and start the Vite development server:
```bash
npm install
npm run dev
```
Open **http://localhost:5173** in your browser.

---

## Seeded Nigerian Demo Accounts
Once initialized, you can sign in immediately using the Quick Demo buttons on `/login`:
- **Job Seeker**: `chukwuemeka.obi@example.com` / `Seeker123!`
- **Employer (NairaFlow Systems, Lagos)**: `hr@nairaflow.ng` / `Employer123!`

---

## API Endpoint Reference

### Health
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Verifies Express & MySQL connectivity |

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register/job-seeker` | Public | Register a new Job Seeker account & return JWT |
| `POST` | `/api/auth/register/employer` | Public | Register a new Employer + Company Profile & return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate with email & password, returns JWT |
| `POST` | `/api/auth/logout` | Public | Sign out endpoint |
| `GET` | `/api/auth/me` | Optional JWT | Returns current user, employer profile, or uploaded CVs |

### Profiles (`/api/profile`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `PUT` | `/api/profile/job-seeker` | Job Seeker | Update candidate profile details & skills |
| `PUT` | `/api/profile/employer` | Employer | Update recruiter & company profile details |

### Jobs & Companies (`/api/jobs`, `/api/companies`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/jobs/overview` | Public | Home page stats, featured jobs, and hiring companies |
| `GET` | `/api/jobs` | Public / Employer (`mine=true`) | Search (`q`) and filter (`location`, `employmentType`, `category`, `status`) jobs |
| `GET` | `/api/jobs/:id` | Public / Optional JWT | Detailed job listing, company profile, and existing application check |
| `POST` | `/api/jobs` | Employer | Publish a new job vacancy |
| `PUT` | `/api/jobs/:id` | Employer (Owner) | Edit an existing job listing |
| `DELETE` | `/api/jobs/:id` | Employer (Owner) | Delete a job listing |
| `GET` | `/api/companies/:id` | Public | View company profile and its open vacancies |

### CV Documents (`/api/documents`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/documents` | Job Seeker | List authenticated candidate's uploaded PDF CVs |
| `POST` | `/api/documents` | Job Seeker | Upload a PDF CV (`multipart/form-data`, validated `%PDF-` header & max 3.5 MB) |
| `GET` | `/api/documents/:id` | Owner or Target Employer | Privately preview/download an uploaded PDF CV |
| `DELETE` | `/api/documents/:id` | Job Seeker (Owner) | Delete an unused PDF CV |

### Applications (`/api/applications`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/applications` | Authenticated | Job Seeker: own applications; Employer: applications to own vacancies |
| `POST` | `/api/applications` | Job Seeker | Submit application with PDF CV (blocks duplicate applications with `409`) |
| `PATCH` | `/api/applications/:id` | Employer (Owner) | Update status (`Pending`, `Under Review`, `Shortlisted`, `Accepted`, `Rejected`) & notes |
