# Placement Portal

A full-stack placement management application for students, recruiters, and placement administrators (TPO). The API uses Express, MongoDB/Mongoose, JWT cookies, and MVC-style modules. The client uses Next.js App Router, React, Tailwind CSS, and Axios.

## Requirements

- Node.js 20.9 or newer (required by the current Next.js client; also supports the API)
- MongoDB (local or hosted)
- npm

## Backend setup

1. Open a terminal in `server/` and run `npm install`.
2. Copy `.env.example` to `.env`.
3. Configure `MONGODB_URI`, distinct long random values for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`, and `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` (at least 12 characters).
4. To enable external student job recommendations, set `RAPIDAPI_KEY` to your JSearch key and keep `RAPIDAPI_HOST=jsearch.p.rapidapi.com`. The key stays on the server; do not add it to the client environment or commit `.env`.
5. Create the initial administrator with `npm run seed:admin`.
6. Start the API with `npm run dev`. The default address is `http://localhost:5000`.
7. Check `GET /api/health`.

The seed command will not overwrite an existing account with the configured admin email. Keep `.env` private.

## Frontend setup

1. Open a second terminal in `client/` and run `npm install`.
2. Copy `.env.local.example` to `.env.local`:

   ```text
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```

3. Start the client with `npm run dev`. The default address is `http://localhost:3000`.

Set `CLIENT_URL` in the backend environment to the client origin when using a non-default host or port. In production, configure HTTPS and the appropriate `COOKIE_DOMAIN`; authentication cookies are HTTP-only.

## Roles and flow

- Students can register, complete their profile, upload a PDF resume, browse eligible approved jobs, apply, and track their applications.
- Students can add a target role or branch and preferred location to their profile to get external JSearch recommendations. Search terms and preferred location are sent to the JSearch provider; personal details and resumes are not. Listings link to the original publisher, and applications for those listings happen on the publisher's site.
- Recruiters register with a company name and must be approved by an administrator before signing in. Approved recruiters can post jobs and manage applicants for their own jobs.
- Administrators are created through the seed script. They can approve recruiters and jobs, block accounts, and view placement statistics.

All API responses use `{ "success": boolean, "message": string, "data": any }`. Access tokens expire after 15 minutes; refresh tokens expire after 7 days and are rotated on refresh. Browser API calls include credentials for cookie authentication.
