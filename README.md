# Jobs&Talentz — Job Recruitment & Application Platform

Jobs&Talentz is a full-stack web recruitment platform connecting **Job Seekers** and **Employers** across Nigeria, built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **Drizzle ORM**, and **PostgreSQL**.

---

## Key Features

### For Job Seekers
- **Account Registration & Authentication**: Secure registration, login, and HTTP-only JWT cookie sessions.
- **Job Search & Filtering**: Search vacancies by title, company, skills, or keywords, and filter by location, employment type, and job category.
- **Job Details & Company Profiles**: Inspect full role descriptions, required qualifications, deadlines, and employer profiles.
- **PDF CV Upload & Management**: Upload and manage PDF resumes (validated by file extension, MIME type, and `%PDF-` header) stored privately with role-based access control.
- **One-Click & Duplicate-Protected Applications**: Apply with cover letter, experience, availability, and attached PDF CV; duplicate applications for the same vacancy are blocked automatically.
- **Live Application Tracking**: Track every application across `Pending`, `Under Review`, `Shortlisted`, `Accepted`, and `Rejected`.

### For Employers
- **Company Profile Management**: Maintain company overview, industry, size, website, headquarters, and founding year.
- **Job Lifecycle Management**: Create, edit, open/close, and delete job vacancies.
- **Applicant Review & CV Access**: View applicant profiles, cover letters, and securely preview or download candidate PDF CVs.
- **Pipeline Status Updates & Notes**: Move candidates through `Under Review`, `Shortlisted`, `Accepted`, or `Rejected` with internal review notes.

---

## Pages Implemented

1. `/` — Home / Landing Page
2. `/about` — About Page
3. `/jobs` — Browse Jobs & Search/Filter Page
4. `/jobs/[id]` — Job Details & Application Page
5. `/companies/[id]` — Public Employer Company Profile Page
6. `/register/job-seeker` — Job Seeker Registration Page
7. `/register/employer` — Employer Registration Page
8. `/login` — Login Page
9. `/dashboard/job-seeker` — Job Seeker Dashboard
10. `/dashboard/job-seeker/applications` — Application Tracking Page
11. `/profile/job-seeker` — Job Seeker Profile & CV Manager Page
12. `/dashboard/employer` — Employer Dashboard
13. `/profile/employer` — Employer Company Profile Page
14. `/employer/jobs/new` — Post a Job Page
15. `/employer/jobs` (and `/employer/jobs/[id]/edit`) — Manage Job Listings Page
16. `/employer/applications` — Employer Applications Review Page

---

## Local Development

The project runs locally with **zero external database setup** using embedded local PostgreSQL (`@electric-sql/pglite` stored in `.data/pglite`) and private local CV storage (`.data/uploads`). Sample employers, job listings, and demo accounts are seeded automatically on first launch.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo Accounts (Seeded Automatically)
- **Job Seeker**: `chukwuemeka.obi@example.com` / `Seeker123!`
- **Employer (NairaFlow Systems)**: `hr@nairaflow.ng` / `Employer123!`

---

## Deploying to GitHub & Vercel

1. **Push this repository to GitHub**.
2. **Create a PostgreSQL Database** (e.g. **Neon**, **Supabase**, or **Vercel Postgres** from the Vercel Storage tab).
3. **Import the GitHub repository into Vercel** and configure these Environment Variables:
   - `DATABASE_URL` *(required for production)*: Your PostgreSQL connection string (e.g. `postgresql://...`).
   - `AUTH_SECRET` *(required for production)*: A long random secret string used to sign session cookies (e.g. generated via `openssl rand -hex 32`).
   - `BLOB_READ_WRITE_TOKEN` *(optional)*: Vercel Blob token if you want uploaded PDFs stored in Vercel Blob instead of PostgreSQL.
4. **Deploy**: On first request, the application automatically ensures all PostgreSQL tables and indexes exist and seeds starter listings if the database is empty.
