# Report failures while cleaning up uploaded resume files

**Priority:** P2 - storage reliability

## Problem

Several validation and controller paths call `fs.unlink` with an empty callback. If cleanup fails, the orphaned file is silently left on disk and operators have no signal to investigate.

## Expected outcome

Keep cleanup best-effort for the user request while making persistent cleanup failures observable.

## Acceptance criteria

- Centralize cleanup behavior and report failures through the application logger.
- Never expose filesystem paths or cleanup internals in public responses.
- Preserve the original request error when cleanup also fails.
- Add tests for successful cleanup and simulated unlink failures.

## Areas

- `server/src/middleware/requestValidation.js`
- `server/src/controllers/auth.controller.js`
- `server/src/middleware/uploadResume.js`
- `server/src/controllers/application.controller.js`
