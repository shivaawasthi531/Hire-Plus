# Restrict resume uploads to student accounts

**Priority:** P1 - authorization

## Problem

`PATCH /api/auth/profile` applies the resume-upload middleware to every authenticated role. The profile controller filters editable body fields by role, but processes an uploaded file separately, so a recruiter or administrator can save a resume.

## Expected outcome

Only student accounts can upload or replace profile resumes. Reject other roles before Multer writes the file.

## Acceptance criteria

- Non-student uploads are rejected without creating a file.
- Valid student PDF uploads continue to work.
- Tests cover student success, recruiter/admin rejection, and absence of orphan files.

## Areas

- `server/src/routes/auth.routes.js`
- `server/src/controllers/auth.controller.js`
- `server/src/middleware/uploadResume.js`
