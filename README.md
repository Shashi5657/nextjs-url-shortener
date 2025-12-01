# URL Shortener — Frontend (Next.js)

This directory contains the Next.js (app directory) frontend for the URL Shortener project. The frontend provides a Dashboard to create/list/delete short links and a Stats page for each code.

Requirements
- Node.js 16+ (or latest LTS)
- npm

Environment
Create a `.env.local` in the `frontend/` folder with:

```
NEXT_PUBLIC_API_URL=http://localhost:3000
# Adjust the URL to point at your backend origin if different
```

Install

```powershell
cd frontend
npm install
```

Run (development)

```powershell
npm run dev
```

Notes about API integration
- The frontend uses `NEXT_PUBLIC_API_URL` to call the backend API (create/list/get/delete) and to open the backend redirect endpoint for counting clicks.
- If frontend and backend run on different origins in development, set `NEXT_PUBLIC_API_URL` accordingly and restart the Next.js dev server so the env var is picked up.

Pages
- `/` — Dashboard: list links, create new link (optional custom code), delete, open redirect (click counts recorded)
- `/code/:code` — Stats page for a single short code (shows clicks, lastClicked, visitHistory)

How click counting works
- The frontend opens `http://<backend-host>:<port>/<code>` (the backend redirect route) to preserve 302 redirect semantics and ensure the backend increments the `clicks` counter and records `lastClicked`.

Optional: single-origin behavior
- If you prefer users to stay under the frontend origin, add a Next.js rewrite/proxy in `next.config.mjs` to forward `/:code` to the backend redirect endpoint. I can add this for you.

Troubleshooting
- If clicking a code returns 404: ensure the backend is running and `NEXT_PUBLIC_API_URL` points to it.
- If env changes don't appear: restart the Next dev server.

Example usage (PowerShell)

```powershell
# Start frontend
cd frontend
npm run dev

# Visit http://localhost:3000 (or the port shown by Next.js)
```

