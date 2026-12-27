# Security Policy

## Supported version

Security fixes are applied to the latest code on the `main` branch.

## Reporting a vulnerability

Please do not publish API keys, credentials, personal data, or exploit details in a public issue. Use GitHub's private vulnerability reporting feature when it is enabled for this repository. If it is unavailable, contact the repository owner privately through GitHub.

Include the affected route or file, impact, reproduction steps, and any safe proof of concept. Allow time for investigation and a fix before public disclosure.

## Deployment safeguards

- Store `GEMINI_API_KEY` only in the hosting provider's server-side environment settings.
- Never add secrets to frontend variables, commits, screenshots, or issue reports.
- On Netlify, the function is configured for an edge rate limit of 20 POST requests per visitor IP and site per 60 seconds. Netlify applies this before the function runs and returns HTTP 429 after the limit is exceeded. See the [Netlify rate-limiting documentation](https://docs.netlify.com/manage/security/secure-access-to-sites/rate-limiting/).
- Outside Netlify, an in-memory fallback allows 20 requests per IP per 15 minutes per process. This is not shared across multiple instances; configure a WAF or shared rate-limit store on other hosting platforms.
- Image input is restricted to JPEG, PNG, and WebP, with a 4 MB decoded-size limit and basic file-signature checks.
- Netlify deployment headers enable MIME sniffing protection, clickjacking protection, a strict referrer policy, HSTS, and a permissions policy that allows microphone access for this site.
- Conversation persistence remains disabled until authenticated, user-scoped storage and database row-level security are implemented.
- Keep dependencies updated and review Dependabot pull requests before merging.

## Important limitations

Rate limits are based on visitor IP and site, not authenticated user identity. Shared IP addresses (such as campus, office, or carrier networks) may share a limit. These controls reduce common abuse but are not a substitute for authentication, monitoring, provider-side quota limits, or a full security assessment. Verify the deployed behavior after publishing the change.
