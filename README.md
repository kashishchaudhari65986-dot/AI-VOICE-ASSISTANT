# AI Voice Assistant

**Live demo:** https://quiet-marzipan-688aa9.netlify.app/

A portfolio project demonstrating a full-stack, browser-based AI assistant with Gemini-powered chat and browser speech capabilities.

A browser-based AI voice assistant built with React, TypeScript, Express, and Google's Gemini API. It combines text chat, speech recognition, speech synthesis, configurable assistant personalities, and optional image input in one responsive interface.

## Features

- **AI conversations:** Send prompts to Gemini through the Express API.
- **Voice input and output:** Uses the browser Web Speech APIs for speech recognition and text-to-speech. Available voices and browser support vary by device.
- **Assistant personalities:** Friendly, professional, teacher, interview, coding mentor, travel, fitness, business, and language tutor modes.
- **Language settings:** Includes English, Spanish, French, German, Japanese, and Hindi recognition settings.
- **Optional image prompts:** Attach an image to a conversation for multimodal requests.
- **Conversation interface:** Suggested follow-up prompts, chat controls, and responsive dashboard components.
- **Private session history:** Conversation history is sent with chat requests but is not stored in a shared database by this server.

## Technology

- React 19 + TypeScript
- Vite 6
- Express 4
- Google GenAI SDK
- Supabase JavaScript client
- Tailwind CSS 4
- Browser Web Speech API

## Run locally

**Requirements:** Node.js 20 or newer and npm.

1. Clone the repository and enter the project directory.
2. Install dependencies:

   ```bash
   npm ci
   ```

3. Create a local environment file named `.env.local` in the project root:

   ```env
   GEMINI_API_KEY=your_gemini_api_key
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL printed by the development server.

The server reads `GEMINI_API_KEY` from its environment. Do not use a `VITE_*` variable for private API credentials: Vite-prefixed variables can be included in browser bundles.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Express server with Vite middleware |
| `npm run build` | Build the frontend and bundle the production server |
| `npm start` | Start the production server bundle |
| `npm run lint` | Run the TypeScript compiler without emitting files |

## Deployment

The repository includes a Netlify configuration and a serverless function adapter. Configure `GEMINI_API_KEY` in the hosting provider's environment settings before deploying. Conversation persistence is intentionally disabled until authenticated, user-scoped storage and database access policies are implemented.

## Browser compatibility

Speech recognition is not supported consistently across all browsers. Microphone access requires user permission and a secure context (HTTPS, or localhost during development). If speech recognition is unavailable, users can still type prompts. Speech synthesis depends on voices installed by the browser or operating system.

## Security notes

- Keep API keys in server-side environment variables and out of source control.
- Do not commit `.env.local`, `.env`, or production secrets.
- On Netlify, the function applies an edge rate limit of 20 POST requests per visitor IP and site per 60 seconds before invoking the serverless function. This limit is configured in `netlify/functions/api.ts`; it is separate from the local in-memory development fallback. See [Netlify rate-limiting documentation](https://docs.netlify.com/manage/security/secure-access-to-sites/rate-limiting/).
- On non-Netlify deployments, the Express in-memory fallback allows 20 requests per IP per 15 minutes per running process. It is not shared across multiple instances; configure a WAF or shared rate-limit store for those deployments.
- Chat requests are bounded and validated. Image input accepts JPEG, PNG, or WebP up to 4 MB.
- Supabase tables should use Row Level Security and least-privilege policies appropriate to the deployment. Do not disable RLS in production.
- Conversation persistence endpoints are disabled. Do not re-enable them without authenticated, user-scoped authorization and database row-level security.
- Review `SECURITY.md` before deploying or reporting a vulnerability.

## Project status

This is a personal portfolio project under active development. Some dashboard widgets and device actions are client-side demonstrations; they should not be interpreted as operating-system-level controls or guaranteed live data integrations.
