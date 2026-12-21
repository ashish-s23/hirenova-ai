# HireNova AI

AI-assisted recruitment and job management platform built using the MERN Stack.

## Overview

HireNova AI connects candidates and recruiters through a centralized recruitment platform. Candidates can discover jobs, upload resumes, track applications and receive skill-based job matching feedback. Recruiters can manage companies, publish jobs and review applicants. Administrators can monitor platform activity through a dedicated dashboard.

## Features

### Candidate
- Secure registration and login
- Job search and filtering
- Job application tracking
- PDF resume upload
- Resume skill extraction
- Job matching percentage
- Missing skill identification
- Personalized job recommendations

### Recruiter
- Company registration and management
- Job posting and management
- Applicant monitoring
- Application status management

### Admin
- Platform statistics
- User management
- Account blocking and unblocking
- Job moderation
- Recruitment analytics
- AI usage analytics

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| Cloud Storage | Cloudinary |
| Resume Parsing | PDF Parse |
| AI Integration | Optional Ollama |
| Data Visualization | Recharts |
| Testing | Jest, Supertest, Postman |
| Deployment | Render, Netlify |

## Installation

Clone the repository:

```bash
git clone YOUR_REPOSITORY_URL
cd hirenova-ai
```

Install backend dependencies:

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example`.

Start the backend:

```bash
npm run dev
```

Install frontend dependencies in a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173

Backend: http://localhost:8000

## API Modules

- `/api/auth`
- `/api/company`
- `/api/job`
- `/api/application`
- `/api/profile`
- `/api/ai`
- `/api/admin`
- `/api/health`

## Security

- Password hashing using bcrypt
- JWT authentication
- Role-based access control
- API rate limiting
- Helmet security headers
- Restricted CORS configuration
- Authenticated resume storage

## AI Resume Matching

The platform extracts technical skills from PDF resumes and compares them against job requirements. Optional Ollama integration provides additional generative feedback.

Matching scores represent keyword-based skill coverage, not hiring probability or verified candidate proficiency. Hiring decisions remain with human recruiters.

## Deployment

Frontend: Add Netlify URL after deployment.

Backend: Add Render URL after deployment.

## Author

Ashish Kumar Singh