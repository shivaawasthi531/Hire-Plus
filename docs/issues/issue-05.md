# Store resumes in durable configurable storage

**Priority:** P2 - deployment reliability

## Problem

Resume files are written to `server/uploads/` on the application server's local filesystem. Ephemeral deployments or multiple server instances can lose files or make a resume available only on the instance that received the upload.

## Expected outcome

Support persistent production storage while retaining a convenient local-development option.

## Acceptance criteria

- Storage is selected through server-side configuration and does not expose credentials to the client.
- Upload, replacement, download, and cleanup use a shared storage interface.
- Existing access checks remain in force for downloads.
- Document a safe migration path for existing local files.
- Tests cover the storage contract and failure handling.

## Areas

- `server/src/middleware/uploadResume.js`
- `server/src/controllers/auth.controller.js`
- `server/src/controllers/application.controller.js`
- `server/.env.example`
- `README.md`
