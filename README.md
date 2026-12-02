<p align="center">
  <img src="docs/placement-portal-isometric.svg" alt="Hire Plus placement portal, shown as an isometric application stack" width="100%">
</p>

<h1 align="center">Hire Plus · Placement Portal</h1>

<p align="center">
  A full-stack placement platform connecting students, recruiters, and placement teams.
  <br>
  Backend-first architecture · Role-based access · External job discovery
</p>

<p align="center">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-20.9%2B-339933?logo=nodedotjs&logoColor=white">
  <img alt="Express" src="https://img.shields.io/badge/Express-4-111111?logo=express">
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-App_Router-111111?logo=nextdotjs">
  <img alt="License" src="https://img.shields.io/badge/License-Private-lightgrey">
</p>

## What is Hire Plus?

Hire Plus is a placement-management application with three roles:

- **Students** maintain a placement profile, discover eligible campus jobs, apply, and follow application progress.
- **Recruiters** submit jobs for approval and manage applicants for their own approved postings.
- **Placement administrators (TPOs)** approve recruiters and jobs, manage users, and review placement statistics.

The backend is an Express/Mongoose API organized around MVC-style routes, controllers, models, and middleware. Authentication uses short-lived JWT access tokens and rotating refresh tokens in HTTP-only cookies. Student job discovery can also proxy search requests to JSearch without exposing the provider key to the browser.

## Contents

- [Highlights](#highlights)
- [Real-world problem and impact](#real-world-problem-and-impact)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Backend configuration](#backend-configuration)
- [API conventions](#api-conventions)
- [Backend API reference](#backend-api-reference)
- [Data models](#data-models)
- [Security and operational notes](#security-and-operational-notes)
- [Tests](#tests)
- [Troubleshooting](#troubleshooting)
- [Code of conduct](CODE_OF_CONDUCT.md)
- [Project documentation](#project-documentation)

## Highlights

| Area | Capabilities |
| --- | --- |
| Authentication | Registration, login, logout, refresh, current-user lookup, profile editing |
| Authorization | `admin`, `recruiter`, and `student` roles with ownership checks |
| Campus jobs | Approval workflow, eligibility rules, search, filters, and pagination |
| Applications | Duplicate prevention, resume snapshots, status history, authorized resume downloads |
| Administration | Recruiter approval, user blocking, user directory, placement metrics |
| External discovery | Server-side JSearch proxy, normalized results, in-memory caching, direct job-board fallback |
| File uploads | PDF resumes only, 5 MB limit, generated storage names, PDF signature validation |

## Real-world problem and impact

Campus recruiting can be difficult to coordinate when opportunities, eligibility rules, applications, and hiring updates are scattered across spreadsheets, email, and separate job boards. Students may not know which openings match their profile or what stage an application has reached; recruiters and placement teams may have to reconcile the same information in several places.

Hire Plus is designed to bring those campus workflows into one place:

- **A clearer opportunity path:** campus jobs, eligibility criteria, deadlines, and approval state are represented consistently.
- **More visible application progress:** students can review their own applications and statuses, while recruiters manage applicants for their own jobs.
- **A deliberate publishing workflow:** recruiter accounts and campus job posts can be reviewed by the placement administrator before they become available to students.
- **A better operational overview:** administrators can review placement counts and branch/company summaries instead of relying only on manually assembled snapshots.
- **Broader discovery:** optional JSearch recommendations can surface external listings alongside campus opportunities; students apply on the original job board.

The project provides workflow support, not a guarantee of placement or a replacement for institutional recruiting policies. Eligibility rules such as CGPA, branch, and backlogs should be set by the institution, clearly communicated, and reviewed for fairness. External listings may change or become unavailable and should be checked on the publisher's site. Placement statistics are only as accurate as the data entered into the portal.

## Architecture

```mermaid
flowchart LR
    Browser["Next.js App Router<br/>React + Tailwind + Axios"]
    API["Express API<br/>Helmet · CORS · Cookies"]
    Auth["JWT authentication<br/>RBAC · validation"]
    MVC["Controllers and services"]
    DB[("MongoDB<br/>Mongoose models")]
    Files[("Private resume uploads")]
    Search["JSearch API"]

    Browser -->|"HTTP + httpOnly cookies"| API
    API --> Auth
    Auth --> MVC
    MVC --> DB
    MVC --> Files
    MVC -->|"Server-side key only"| Search
```

### Backend request flow

1. A route applies authentication, role authorization, validation, and upload middleware as needed.
2. The controller applies business rules and ownership checks before reading or changing MongoDB documents.
3. Mongoose models enforce schema constraints and indexes.
4. Responses use a consistent JSON envelope; the resume-download route returns a PDF stream.

### Project layout

```text
Hireplus/
├── server/
│   ├── src/
│   │   ├── config/          # MongoDB connection
│   │   ├── controllers/     # Request handlers and business rules
│   │   ├── middleware/      # JWT auth, RBAC, validation, PDF upload, errors
│   │   ├── models/          # User, Job, Application
│   │   ├── routes/          # Versionless /api route groups
│   │   ├── scripts/         # Initial administrator seed
│   │   └── services/        # JSearch integration
│   ├── test/                # Node test-runner tests
│   ├── uploads/             # Local PDF storage (ignored by Git)
│   ├── .env.example
│   ├── server.js
│   └── package.json
├── client/
│   ├── app/                 # Next.js App Router pages
│   ├── components/
│   ├── context/
│   ├── lib/
│   ├── .env.local.example
│   └── package.json
└── README.md
```

## Getting started

### Requirements

- Node.js **20.9 or newer**
- npm
- MongoDB (local instance or hosted URI)

### 1. Configure and run the backend

From the repository root, open a terminal in `server/`.

```powershell
npm install
Copy-Item .env.example .env
```

Edit `server/.env` with a MongoDB URI, unique JWT secrets, and administrator details. Keep this file private and out of Git.

Start MongoDB, then create the first administrator and start the API:

```powershell
npm run seed:admin
npm run dev
```

The seed command refuses to overwrite an existing account with the configured admin email. The API listens at `http://localhost:5000` by default. Check it with:

```powershell
Invoke-RestMethod http://localhost:5000/api/health
```

### 2. Configure and run the frontend

In a second terminal, open `client/`.

```powershell
npm install
Copy-Item .env.local.example .env.local
npm run dev
```

The default frontend is `http://localhost:3000`. Its `.env.local` should contain:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 3. Register and use the portal

1. Register a student or recruiter account from the UI.
2. Complete the student profile and upload a PDF resume before applying.
3. Recruiter accounts must be approved by an administrator before login.
4. Sign in as the seeded administrator to approve recruiters and job postings.

## Backend configuration

`server/.env.example` is the template. The backend loads `server/.env` through `dotenv`.

| Variable | Required | Default / example | Purpose |
| --- | :---: | --- | --- |
| `NODE_ENV` | No | `development` | Cookie security behavior; use `production` behind HTTPS in deployment. |
| `PORT` | No | `5000` | Express listening port. |
| `MONGODB_URI` | Yes | `mongodb://127.0.0.1:27017/placement_portal` | MongoDB connection string. |
| `CLIENT_URL` | No | `http://localhost:3000` | Comma-separated allowed browser origins for credentialed CORS. |
| `JWT_ACCESS_SECRET` | Yes | Generate a unique secret | Signs 15-minute access tokens. |
| `JWT_REFRESH_SECRET` | Yes | Generate a different unique secret | Signs 7-day refresh tokens. |
| `COOKIE_DOMAIN` | No | Empty | Set only when deployment requires a shared cookie domain. |
| `ADMIN_NAME` | For seed | `Placement Admin` | Initial admin display name. |
| `ADMIN_EMAIL` | For seed | `admin@example.com` | Initial admin login email. |
| `ADMIN_PASSWORD` | For seed | Set a strong value (12+ characters) | Initial admin password. |
| `RAPIDAPI_HOST` | For JSearch | `jsearch.p.rapidapi.com` | RapidAPI host only; do not include protocol or endpoint path. |
| `RAPIDAPI_SEARCH_PATH` | No | `/search-v2` | JSearch endpoint path. Set it to the path shown by your subscribed RapidAPI endpoint. |
| `RAPIDAPI_COUNTRY` | No | `in` | Two-letter country code included in JSearch requests. |
| `RAPIDAPI_KEY` | For JSearch | Empty | RapidAPI key; server-only. Never put it in `client/.env.local` or commit it. |

Generate independent local JWT secrets with Node.js:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

Run the command twice and use a different value for each JWT secret. After changing backend environment variables, restart the backend to load them.

### Administrator seed

Set `ADMIN_NAME`, `ADMIN_EMAIL`, and an `ADMIN_PASSWORD` of at least 12 characters in `server/.env`, then run:

```powershell
cd server
npm run seed:admin
```

The seed script creates one approved `admin` account. It intentionally stops if an account with that email already exists..

## API conventions

### Base URL

```text
http://localhost:5000/api
```

### JSON response envelope

Successful JSON endpoints return:

```json
{
  "success": true,
  "message": "Jobs retrieved successfully",
  "data": {}
}
```

Errors use the same shape:

```json
{
  "success": false,
  "message": "Validation failed",
  "data": [
    { "field": "email", "message": "A valid email is required" }
  ]
}
```

Resume downloads are binary PDF responses, not JSON.

### Authentication and cookies

- Login sets `accessToken` and `refreshToken` as **HTTP-only** cookies.
- Access tokens expire after **15 minutes**; refresh tokens expire after **7 days**.
- The server stores only a hash of the current refresh token and rotates it on refresh.
- In development cookies use `SameSite=Lax`; production cookies are `Secure` and `SameSite=None`. Production requires HTTPS.
- Browser clients must send credentials (`withCredentials: true`) and the backend CORS origin must match `CLIENT_URL`.
- Do not send JWTs in query strings or expose them to client-side JavaScript.

### Roles

| Role | Access |
| --- | --- |
| `student` | Eligible approved jobs, own profile and applications, student-only recommendations |
| `recruiter` | Own jobs and their applicants; account must be approved to sign in |
| `admin` | User directory, recruiter/job moderation, statistics, and administrative application access |

Every protected request checks the access cookie. Role checks are enforced by the API; recruiter ownership is checked separately in controllers.

## Backend API reference

All paths below are relative to `/api`. Protected routes require the authentication cookies set by `/auth/login`.

### Health

| Method | Path | Access | Behavior |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | API health check; returns the standard JSON envelope. |

### Authentication and profile

Authentication attempts are limited to **30 requests per 15 minutes per client** on register, login, and refresh.

| Method | Path | Access | Body / query | Behavior |
| --- | --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | JSON: `name`, `email`, `password`, `role`; optional student fields `cgpa`, `branch`, `backlogs`; recruiters must also send `company`. | Creates a student or recruiter. Password must be 8–72 characters. Students are approved immediately; recruiters require admin approval. Returns `201`. |
| `POST` | `/auth/login` | Public | JSON: `email`, `password`. | Verifies credentials and sets access/refresh cookies. Pending recruiters and blocked accounts cannot sign in. |
| `POST` | `/auth/refresh` | Refresh cookie | No body. | Verifies and rotates the refresh token, then sets fresh cookies. |
| `POST` | `/auth/logout` | Public; clears cookies | No body. | Revokes the stored refresh-token hash when possible and clears cookies. |
| `GET` | `/auth/me` | Any signed-in role | No body. | Returns the current public user profile. |
| `PATCH` | `/auth/profile` | Any signed-in role | JSON or `multipart/form-data`; fields depend on role. Optional upload field: `resume`. | Updates editable profile fields; student resumes must be valid PDF files up to 5 MB. |

**Registration examples**

Student:

```json
{
  "name": "Aarav Student",
  "email": "aarav@example.com",
  "password": "replace-with-a-strong-password",
  "role": "student",
  "cgpa": 8.4,
  "branch": "Computer Science",
  "backlogs": 0
}
```

Recruiter:

```json
{
  "name": "Riya Recruiter",
  "email": "riya@company.example",
  "password": "replace-with-a-strong-password",
  "role": "recruiter",
  "company": "Example Technologies"
}
```

Editable profile fields:

- **Student:** `name`, `cgpa` (0–10), `branch`, `targetRole`, `preferredLocation`, `backlogs` (non-negative integer), and optional PDF `resume`.
- **Recruiter:** `name`, `company`.
- **Admin:** `name`.

When uploading a resume, send `multipart/form-data` with the file field named `resume`. The API checks both the PDF MIME/extension and the `%PDF-` file signature. Application records keep a reference to the resume used when the student applied.

### Jobs

`GET /jobs` is authenticated for all roles. Students see only approved, open, in-deadline jobs for which they meet the eligibility rules. Recruiters see their own jobs; admins can see all jobs.

| Method | Path | Access | Body / query | Behavior |
| --- | --- | --- | --- | --- |
| `GET` | `/jobs` | Student, recruiter, admin | Query: `q`, `type`, `location`, `page`, `limit`. | Searches and filters jobs. `page` defaults to 1; `limit` defaults to 10 and is capped at 100. Returns `data.jobs` and `data.pagination`. |
| `GET` | `/jobs/recommendations` | Student | Optional query: `q`, `location`. | Calls JSearch using the profile target role/branch and preferred location, unless overridden by query parameters. Requires a target role or branch. |
| `GET` | `/jobs/:id` | Student, recruiter, admin | MongoDB job id in path. | Returns an accessible job; students cannot retrieve unapproved, closed, expired, or ineligible jobs. |
| `POST` | `/jobs` | Approved recruiter | JSON job object. | Creates a job pending admin approval. Returns `201`. |
| `PUT` | `/jobs/:id` | Job owner recruiter or admin | JSON with at least one editable job field. | Updates a job. A recruiter edit resets approval; admin edits do not automatically reset it. |
| `DELETE` | `/jobs/:id` | Job owner recruiter or admin | No body. | Deletes a job only when it has no applications. Returns `409` if applications exist. |
| `PATCH` | `/jobs/:id/approve` | Admin | No body. | Approves a job for eligible students. |

**Job creation/update fields**

```json
{
  "title": "Software Engineer",
  "company": "Example Technologies",
  "description": "Build and maintain software services.",
  "package": "12 LPA",
  "location": "Pune, India",
  "type": "full-time",
  "deadline": "2027-06-30T23:59:59.000Z",
  "eligibility": {
    "minCgpa": 7,
    "branches": ["Computer Science", "Information Technology"],
    "maxBacklogs": 0
  }
}
```

Valid `type` values: `full-time`, `part-time`, `internship`, `contract`. Eligibility fields are `minCgpa` (0–10), `branches` (array of strings), and `maxBacklogs` (non-negative integer). The deadline must be a future ISO-8601 date.

**Job list query example**

```text
GET /api/jobs?q=software&type=full-time&location=Pune&page=1&limit=10
```

### Applications

| Method | Path | Access | Body / query | Behavior |
| --- | --- | --- | --- | --- |
| `POST` | `/applications` | Student | JSON: `{ "jobId": "<job-id>" }`. | Applies to an approved, open, unexpired, eligible job. Requires an uploaded resume. Duplicate applications return `409`; success returns `201`. |
| `GET` | `/applications/my` | Student | No body. | Returns only the signed-in student's applications, with job summaries. |
| `GET` | `/applications/job/:jobId` | Owning recruiter or admin | Job id in path. | Returns applicants for a job. Recruiters cannot view applicants for another recruiter's job. |
| `GET` | `/applications/:id/resume` | Applicant, owning recruiter, or admin | Application id in path. | Downloads the PDF resume attached to that application. |
| `PATCH` | `/applications/:id/status` | Owning recruiter or admin | JSON: `{ "status": "shortlisted" }`. | Updates an application status and appends a status-history entry. |
| `DELETE` | `/applications/:id` | Application owner student or admin | No body. | Withdraws/deletes an application. |

Valid application statuses are `applied`, `shortlisted`, `interview`, `selected`, and `rejected`. Each application has a unique `(job, student)` pair and starts with an `applied` history entry.

### Administration

All `/admin` routes require the `admin` role.

| Method | Path | Access | Body / query | Behavior |
| --- | --- | --- | --- | --- |
| `GET` | `/admin/stats` | Admin | No body. | Returns total users/students, placed students and placement percentage, recruiter/job/application counts, branch-wise placement metrics, and company-wise placements. |
| `GET` | `/admin/users` | Admin | Query: `role`, `isBlocked`, `page`, `limit`, `search`. | Lists users with optional filters. `page` defaults to 1; `limit` defaults to 20 and is capped at 100. Search matches name, email, or company. |
| `PATCH` | `/admin/recruiters/:id/approve` | Admin | No body. | Approves a recruiter account. |
| `PATCH` | `/admin/users/:id/block` | Admin | Optional JSON: `{ "isBlocked": true }`; omitted body defaults to blocking. | Blocks/unblocks a user. An admin cannot block their own account. Blocking invalidates the stored refresh token. |

**Unblock example**

```json
{ "isBlocked": false }
```

### JSearch provider behavior

The recommendations endpoint is a server-side proxy. It uses `RAPIDAPI_HOST`, `RAPIDAPI_SEARCH_PATH`, `RAPIDAPI_COUNTRY`, and `RAPIDAPI_KEY` from the backend environment. The default endpoint is `https://jsearch.p.rapidapi.com/search-v2`; verify the exact host and path in the RapidAPI code snippet for your subscribed JSearch product.

The integration:

- Sends the role/branch search query and location; it does not send student names, email addresses, or resumes.
- Normalizes both `data.jobs` and array-shaped `data` responses.
- Caches successful identical searches for 15 minutes and coalesces concurrent identical requests.
- Keeps the RapidAPI key on the server. Never place it in `NEXT_PUBLIC_*` variables or commit it.
- Returns external listings for application on the original job board; these are not campus applications stored by this portal.

## Data models

| Model | Important fields and rules |
| --- | --- |
| `User` | Name, unique email, bcrypt-hashed password, role, academic/profile fields, resume filename, recruiter company/approval, blocked flag, refresh-token hash. |
| `Job` | Title, description, company, package, location, type, eligibility, deadline, recruiter reference, approval and closed flags. |
| `Application` | Job/student references, resume snapshot, status, status history, applied timestamp. Unique index on `(job, student)`. |

Passwords are hashed with bcrypt before persistence. Password and refresh-token-hash fields are excluded from normal user queries.

## Security and operational notes

- Never commit `server/.env`, `client/.env.local`, uploaded resumes, or API credentials.
- Rotate any credential that has been pasted into a chat, screenshot, issue, or public repository.
- `helmet` sets security headers; CORS allows configured client origins with credentials.
- JSON request bodies are limited to 1 MB. Resume uploads are limited to one valid PDF of up to 5 MB.
- Authentication endpoints are rate-limited; write routes validate input and reject unknown fields where configured.
- Authorization is enforced on the backend, including recruiter ownership checks. Frontend route protection is not a substitute for API authorization.
- In production, use HTTPS, strong unique JWT secrets, a restricted `CLIENT_URL`, and a secure MongoDB deployment.
- The local `server/uploads/` directory is ignored by Git. Use persistent private storage for a production deployment.

## Tests

Run the backend tests from `server/`:

```powershell
npm test
```

The Node.js test runner covers JSearch request construction, response normalization, unsafe apply-link rejection, provider errors, and coalescing of identical concurrent searches. The tests mock provider requests; they do not consume RapidAPI quota.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Login shows “Network Error” | Confirm the frontend is running on port 3000 and the API on port 5000; check `NEXT_PUBLIC_API_URL`, `CLIENT_URL`, MongoDB availability, and restart both dev servers after environment changes. |
| Recruiter cannot sign in | An administrator must approve the recruiter account first. |
| Student sees no campus jobs | Jobs must be approved, open, before deadline, and match the student's CGPA, branch, and backlog eligibility. |
| JSearch returns HTTP 404 | Compare `RAPIDAPI_HOST` and `RAPIDAPI_SEARCH_PATH` with the exact request URL in RapidAPI's code snippet; confirm the app is subscribed to that JSearch API product, then restart the backend. |
| JSearch returns 401/403 | Check the backend-only key and RapidAPI subscription/plan. Do not paste the key into source code or client variables. |
| Resume upload is rejected | Use a real PDF with `.pdf` extension and MIME type; file size must be at most 5 MB. |

## Project documentation

| Document | Purpose |
| --- | --- |
| [Production deployment](docs/DEPLOYMENT.md) | Production configuration, cookie/CORS setup, persistent resumes, and release checks. |
| [JSearch integration](docs/JSEARCH_INTEGRATION.md) | RapidAPI setup, recommendation behavior, caching, and troubleshooting. |
| [Contributing](CONTRIBUTING.md) | Local checks and pull request expectations. |
| [Security policy](SECURITY.md) | Private vulnerability reporting and credential handling. |
| [Support guide](SUPPORT.md) | What to include when asking for help or reporting a bug. |
| [Changelog](CHANGELOG.md) | Project features and future release notes. |
| [Code of Conduct](CODE_OF_CONDUCT.md) | Expectations for respectful project participation. |
