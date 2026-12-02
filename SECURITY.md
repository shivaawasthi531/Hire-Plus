# Security Policy

## Reporting a vulnerability

Please do not report security vulnerabilities in a public issue or pull request. Use GitHub's **Report a vulnerability** option in the repository's Security tab when private vulnerability reporting is available. If it is not available, contact the project owner privately through the contact method listed on the GitHub profile: <https://github.com/shivaawasthi531>.

Include enough information to understand and reproduce the issue safely:

- The affected area, endpoint, or component.
- The impact and conditions required.
- Minimal reproduction steps or a proof of concept that does not access real user data.
- Any suggested mitigation, if known.

Do not include real credentials, API keys, session cookies, resumes, or other personal data. Redact secrets from logs and screenshots. If a credential was exposed, revoke or rotate it immediately and report the exposure privately.

## Response

The maintainers will acknowledge and assess reports as promptly as practical. Please allow time for investigation and coordinated remediation before sharing details publicly. The project does not currently promise a specific response or patch timeline.

## Security scope

The policy applies to the Hire Plus code in this repository. It does not provide a security guarantee for MongoDB, RapidAPI/JSearch, job-board publishers, hosting providers, or other third-party services. Deployments should use HTTPS, private secret storage, restricted CORS origins, and appropriately protected database and file storage.
