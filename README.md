# MovieDhamaka

**Discover. Dhamaka. Watch.**

A cinematic movie & TV-series discovery platform — trailers, ratings, cast, and
Netflix India availability, with an original editorial UI. MovieDhamaka does
**not** host any video content; it's a discovery + legitimate-redirect layer
on top of licensed metadata.

## Stack

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Motion, Lucide React
- **Backend:** Next.js Route Handlers (same app, `/app/api/**`)
- **Database:** MongoDB Atlas via Mongoose
- **Auth:** Auth.js (Credentials provider live; Google OAuth activates automatically once you add its env vars)
- **Metadata provider:** TMDB (`services/movieApi.ts` — swap this file if you use a different provider)

## Design system

Dark cinematic ground (`ink` scale, near-black) with an original **marigold**
accent (`#FF8A3D`) instead of Netflix red, a secondary **dusk violet**
(`#7C5CFF`) used sparingly, `Fraunces` for cinematic display type, `Manrope`
for body/UI, and `IBM Plex Mono` for metadata (ratings, runtime, year) —
giving the site an editorial, ticket-stub feel. The recurring signature motif
is a film-reel "sprocket" rail (see `.reel-rail` in `globals.css` and the
vertical index rail in `Hero.tsx`) instead of generic dot pagination.

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in MONGODB_URI, MOVIE_API_KEY, AUTH_SECRET
npm run dev
```

Open http://localhost:3000. The homepage will show an empty state until you
run a sync (see below) — it's designed to never crash, even with an empty
database or a failed provider call.

### Environment variables (`.env.example`)

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string (db name `movieDhamaka`) |
| `MOVIE_API_KEY` | Server-side-only key for the metadata provider (TMDB) |
| `AUTH_SECRET` | Auth.js session secret — `openssl rand -base64 32` |
| `AUTH_URL` | Base URL Auth.js runs on |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional, enables Google sign-in |
| `NEXT_PUBLIC_APP_URL` | Public site URL, used for metadata/sitemap |
| `ADMIN_EMAILS` | Comma-separated emails allowed into `/admin` |

Never commit `.env.local`. `MOVIE_API_KEY` and `MONGODB_URI` are only read in
server code (`lib/`, `services/`, `app/api/**`) — they're never sent to the client.

## Populating the catalog

Two ways to sync:

1. **From the app:** log in with an email listed in `ADMIN_EMAILS`, go to
   `/admin`, and click **Sync Movies** / **Sync Series** / **Sync Providers**.
2. **From the CLI:** `npm run sync:movies` / `npm run sync:series`
   (`scripts/sync-*.ts`, run via `tsx`).

Sync is idempotent — records are upserted by `externalId`, never duplicated,
and every run is logged to the `sync_logs` collection (`recordsFetched`,
`recordsCreated`, `recordsUpdated`, `errors`, timestamps).

## Architecture

```
app/
  page.tsx                 Homepage (server-rendered rails + hero)
  movies/ , series/         Browse pages with filter/sort/pagination via URL params
  movies/[id] , series/[id] Detail pages (similar titles via content-based ranking)
  search/                   Debounced search UI
  genres/[genre]/           Genre landing pages
  watchlist/ favorites/ history/ profile/   Authenticated user pages
  admin/                    Protected dashboard + manual sync triggers
  api/**                    Route Handlers backing all of the above
components/                 Reusable UI (Navbar, Hero, MovieCard, MovieRow, ...)
lib/                        mongodb.ts, auth.ts, session.ts, brand.ts, safeRedirect.ts, similarity.ts
models/                     Mongoose schemas + indexes
services/                   movieApi.ts (provider adapter), sync.ts (ingestion pipeline)
```

### Database

Collections: `movies`, `series`, `users`, `watchlists`, `favorites`,
`watch_history`, `ratings`, `sync_logs`. Indexes cover `externalId` (unique),
text search (`title`/`originalTitle`/`keywords`), and compound
`genres + year + rating` for filtered, sorted browsing without full scans.
Listing routes always paginate (`page`/`limit` query params) — the full
catalog is never sent to the browser.

### Recommendations

`lib/similarity.ts` scores candidates by weighted Jaccard similarity across
genres, keywords, cast, and directors/creators, plus a small quality term
(rating + popularity) — no hardcoded title-to-title lists. `/api/recommendations`
builds "Because You Watched", "Recommended For You", "More Like This", and
"Trending For You" rails from a signed-in user's history/favorites/watchlist,
falling back to popularity-based rails for signed-out visitors.

### Netflix redirects

`lib/safeRedirect.ts` only allows `https://netflix.com` / `https://www.netflix.com`
as redirect targets. `NetflixButton.tsx` never fabricates a URL: if a title
isn't verified as available, it renders **"Netflix availability unavailable"**
instead of a link.

### Security

- All authenticated writes resolve `userId` from the server session
  (`lib/session.ts`) — never from a client-supplied field.
- `/admin` and `/api/admin/**` check `ADMIN_EMAILS` server-side (`lib/admin.ts`).
- Input on write routes is validated with `zod`.
- Passwords are hashed with `bcryptjs` before storage.

## Scripts

```bash
npm run dev      # local dev server
npm run build    # production build
npm run start    # run the production build
npm run lint     # eslint (next/core-web-vitals)
npm run sync:movies
npm run sync:series
```

## Deploying

1. Push this repo to GitHub.
2. Import it into Vercel.
3. Add the env vars from `.env.example` in the Vercel project settings
   (use your production `MONGODB_URI`, a fresh `AUTH_SECRET`, etc).
4. Deploy. Trigger an initial sync from `/admin` once live.

## What's scaffolded vs. what to extend

This repo implements every route, model, and page listed in the product
spec end-to-end (browsing, search, details, auth, watchlist, favorites,
history, ratings, recommendations, admin, sync). A few things worth
hardening before a real production launch:

- Rate limiting on write API routes (currently relies on Vercel/hosting defaults).
- A dedicated `People` collection if you want richer cast/crew pages (search
  currently derives people from already-fetched cast/director fields).
- Background/cron scheduling for sync (currently manual, via `/admin` or CLI).
- Editorial/curated collections and a full personalized-recommendations rail
  on the homepage (the API and scoring exist in `/api/recommendations`; wiring
  a client-side rail into `app/page.tsx` for the *signed-in* homepage is a
  natural next step).
