# Security Policy

## Supported version

Security fixes are applied to the latest code on the `main` branch.

## Reporting a vulnerability

Please do not publish API keys, credentials, personal data, or exploit details in a public issue. Use GitHub's private vulnerability reporting feature when it is enabled for this repository. If it is unavailable, contact the repository owner privately through GitHub.

Include the affected route or file, impact, reproduction steps, and any safe proof of concept. Allow time for investigation and a fix before public disclosure.

## Deployment safeguards

- Store `GEMINI_API_KEY` only in the hosting provider's server-side environment settings.
- Never add secrets to frontend variables, commits, screenshots, or issue reports.
- The chat endpoint applies a best-effort per-instance limit of 20 requests per 15 minutes. Serverless instances do not share this in-memory counter; configure a platform-level WAF or shared rate-limit store for enforceable global limits.
- Image input is restricted to JPEG, PNG, and WebP, with a 4 MB decoded-size limit and basic file-signature checks.
- Conversation persistence remains disabled until authenticated, user-scoped storage and database row-level security are implemented.
- Keep dependencies updated and review Dependabot pull requests before merging.

## Important limitation

These controls reduce common accidental abuse but are not a substitute for authentication, a distributed rate limiter, monitoring, provider-side quota limits, or a full security assessment.
