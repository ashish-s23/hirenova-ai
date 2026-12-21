# HireNova AI

A MERN recruitment portfolio project for job discovery, application tracking, resume guidance and recruiter management.

## What it does

- Candidates: browse and filter jobs, apply, manage a profile and PDF resume, compare resume keywords with an open job, explore skill-matched suggestions, and view or delete their comparison history.
- Recruiters: manage companies and job listings, review applicant profiles for their own jobs, and update application statuses.
- Administrators: monitor platform statistics, moderate listings and manage accounts.
- The frontend uses lazy-loaded routes, paginated job search, responsive dashboards and clear loading, error and empty states.

## Technology

React, Vite, Tailwind CSS, Axios, React Router, Node.js, Express, MongoDB/Mongoose, JWT, bcrypt, Multer, pdf-parse, Recharts, Jest and Supertest.

Resume matching currently uses a deterministic skill dictionary and keyword coverage; **no Ollama model or external AI provider is required**. It is not an automated hiring decision or verified proficiency assessment. Resume PDFs up to 5 MB are stored with their metadata in MongoDB, excluded from normal profile responses, and served only by authorized download/analysis routes. Use synthetic data when demonstrating the project.

## Quick start

Use Node.js 24 (the project was developed with Node 24).

```bash
git clone https://github.com/ashish-s23/hirenova-ai.git
cd hirenova-ai/backend
npm ci
```

Copy `.env.example` to `.env`. Set your own MongoDB URI and generate a fresh random JWT secret, for example:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
npm run dev
```

In a **separate terminal** from the project root:

```bash
cd frontend
npm ci
npm run dev
```

Frontend: http://localhost:5173
Backend: http://localhost:8000
Database readiness: http://localhost:8000/api/health

For local development, the frontend defaults to `http://localhost:8000/api`. For a deployed frontend, set `VITE_API_URL` to your backend's HTTPS API URL ending in `/api`. Set the backend's `CLIENT_URL` to the exact trusted frontend origin(s). Never commit real `.env` files.

Admin setup: configure `ADMIN_EMAIL` and `ADMIN_PASSWORD` (at least 12 characters) in the backend environment, then run `node scripts/createAdmin.js` from the backend directory. Public registration cannot grant admin privileges.

## Demo job listings

Set `SEED_DEMO_JOBS=true` in the backend environment and restart/redeploy the backend to insert twenty synthetic job listings into the connected demo database. Seed records use deterministic IDs and insert-only updates to avoid duplicates and avoid overwriting existing jobs. Set the flag back to false after the first successful seed if desired. All sample listings are labelled "Demo job"; requests to apply to them are rejected by the backend. The listings can still be searched and used for resume matching. Use only a demonstration database.

## Quality checks

```bash
cd backend
npm test
```

The security and matcher tests use mock users or pure functions and do not connect to a real database.

```bash
cd frontend
npm run build
npm run lint
```

## Main API modules

| Endpoint | Purpose |
| --- | --- |
| /api/auth | Registration, authentication and current user |
| /api/company | Company management |
| /api/job | Open jobs, posting and editing |
| /api/application | Job applications |
| /api/profile | Profiles and authenticated PDF access |
| /api/ai | Candidate resume matching, recommendations and history |
| /api/admin | Admin-only platform management |
| /api/health | Database readiness |

Public job list: `GET /api/job?keyword=react&page=1&limit=12` returns `jobs`, `total`, `page`, `limit` and `totalPages`. The limit is capped at 50.

## Deployment notes

Deploy the backend and frontend separately. Ensure your frontend host rewrites client-side routes to index.html. Resume uploads now persist in MongoDB across backend restarts. PDFs uploaded before this storage change may need to be uploaded again if their old temporary file was lost. MongoDB storage is limited by your database plan; for larger production workloads use private object storage and a reviewed retention policy. Configure HTTPS, backups, least-privilege credentials and a data retention policy before using real personal data. The current project is a demonstration, not a production hiring system.

## Author

Ashish Kumar Singh
