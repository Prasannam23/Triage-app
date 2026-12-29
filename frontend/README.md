# Triage

Mobile-first PWA for AI support-ticket triage. Users submit tickets, an AI classifies each one (category, priority, one-line summary), and the team views and manages them.

**Stack:** Next.js 14 (App Router) · TypeScript strict · Tailwind + shadcn/ui (Radix) · TanStack Query · react-hook-form + zod · Recharts · Serwist (PWA) · next-themes · sonner · lucide-react

## Setup

```bash
npm install
cp .env.example .env.local     # then edit NEXT_PUBLIC_API_URL
npm run dev                    # http://localhost:3000
```

| Script              | What it does                                          |
| ------------------- | ----------------------------------------------------- |
| `npm run dev`       | Dev server (service worker disabled)                  |
| `npm run build`     | Production build (generates `public/sw.js`)           |
| `npm start`         | Serve the production build                            |
| `npm run typecheck` | `tsc --noEmit`                                        |
| `npm run lint`      | ESLint (`no-explicit-any` is an error)                |
| `npm run format`    | Prettier                                              |

## Environment variables

| Name                  | Required | Example                     | Notes                                         |
| --------------------- | -------- | --------------------------- | --------------------------------------------- |
| `NEXT_PUBLIC_API_URL` | yes      | `https://api.example.com`   | No trailing slash. Inlined at build time.     |

The API must send CORS headers for the app's origin (FastAPI: `CORSMiddleware` with `allow_origins=[...]`, and allow `GET, POST, PATCH, DELETE` and the `Content-Type` header).

## Project layout

```
app/            routes, layouts, loading.tsx / error.tsx / not-found.tsx, sw.ts (service worker)
components/ui/  shadcn-style primitives (button, select, dialog, ...)
components/     tickets/, dashboard/, layout/, settings/, state + skeleton helpers
hooks/          use-tickets (all TanStack Query hooks), install prompt, pull-to-refresh, ...
lib/            api.ts (typed client, the only place that calls fetch), schemas, constants, utils
types/          Ticket and API types (mirror the contract)
public/         manifest.webmanifest, icons/
scripts/        generate-icons.py
```

## Deploy (Vercel)

1. Push to GitHub and import the repo in Vercel.
2. Add `NEXT_PUBLIC_API_URL` under Project → Settings → Environment Variables.
3. Deploy. Vercel serves HTTPS, which service workers and installation require.
4. Add the Vercel domain to your backend's CORS allow-list.

## Testing the install on a phone

Installation needs HTTPS and a **production build**. `localhost` won't install on a phone. Use the Vercel URL, or run `npm run build && npm start` and expose it with a tunnel (`ngrok http 3000`).

**Android (Chrome)**
1. Open the HTTPS URL in Chrome and use the app for a few seconds.
2. Go to **Settings → Install app** and tap **Install app** (or Chrome menu → *Install app*).
3. Launch from the home-screen icon. It opens with no browser chrome.

**iOS (Safari, iOS 16.4+ recommended)**
1. Open the HTTPS URL in **Safari** (other iOS browsers can't add to home screen on older iOS).
2. Go to **Settings → Install app → How to install**, or tap **Share → Add to Home Screen → Add**.
3. Launch from the home screen.

**Verify**
- Chrome desktop DevTools → Application → *Manifest* (no errors, icons incl. maskable) and *Service Workers* (activated).
- Tick **Offline** in DevTools → Network and reload: the app shell loads and previously viewed tickets still show, with an "You're offline" banner.
- Run Lighthouse on the deployed URL (mobile) for Performance / Accessibility / Best Practices / SEO.

## Offline behaviour

- App shell and static assets are precached. Unvisited pages show `/~offline`.
- `GET` requests to the API (cross-origin `/tickets*` and `/stats`) go to the network first and fall back to the cache, so lists and tickets you've opened stay viewable offline.
- `POST`, `PATCH` and `DELETE` are never cached. Mutations made offline fail with an error toast.
- If you serve the API from the **same origin** as the app (e.g. a rewrite), update the matcher in `app/sw.ts`.

## Keyboard shortcuts (desktop)

`C` new ticket · `/` focus search

## Notes and assumptions

- **Avg. triage time**: the dashboard card reads an optional `avg_triage_seconds` from `/stats`. The v1 contract doesn't include it, so the card shows "—" until the backend adds it.
- **Sorting**: the API has no sort params, so table sorting applies to the current page only. Sort state lives in the URL (`sort`, `dir`).
- **Pagination** is used rather than infinite scroll, which keeps pages shareable via `?page=`.
- Dashboard "Total open" shows `open` from `/stats`.
- Regenerate icons: `pip install pillow && python scripts/generate-icons.py`.
