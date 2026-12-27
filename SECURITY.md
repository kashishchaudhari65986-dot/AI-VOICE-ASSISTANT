# Security Policy

## Supported versions

Security fixes are applied to the latest version on the default branch.

## Reporting a vulnerability

Please do not publish credentials, exploit details, or unpatched vulnerabilities in a public issue. Use GitHub's private vulnerability reporting feature for this repository (Security tab → Report a vulnerability), if enabled. If private reporting is unavailable, contact the repository owner privately through GitHub and include steps to reproduce, impact, and any relevant logs with secrets removed.

## Deployment checklist

- Store `GEMINI_API_KEY` only in the hosting provider's server-side environment settings.
- Never expose provider keys through `VITE_*` variables or browser code.
- Enable hosting-provider rate limiting or a WAF for `/api/chat`; the application's in-memory limiter is per instance and is not a complete serverless abuse-control solution.
- Keep dependencies updated and review Dependabot alerts.
- Do not enable conversation persistence until authentication, per-user authorization, and database Row Level Security have been implemented and tested.
- Rotate any credential that may have been committed or exposed. Removing it from the latest commit does not remove it from Git history.
