# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A client-only React 19 + Vite + Tailwind 3 app that shows a Spotify user's top tracks/artists and can save top tracks as a new playlist. There is no backend: it's served as static files from GitHub Pages at https://j0hnc0yne.github.io/spotify-data/.

## Commands

- `npm run dev`: Vite dev server on http://localhost:5173/. That exact URL is a registered Spotify redirect URI, so don't change the port.
- `npm run lint`: ESLint (flat config in `eslint.config.js`; `docs/` is ignored).
- `npm run build`: production build into `dist/`.
- `npm run pages`: runs `scripts/publish-pages.sh`, which builds with `--base=/spotify-data/` and copies `dist/` into `docs/`. GitHub Pages serves `docs/` from `main`, so after a user-facing change, run this and commit the regenerated `docs/`. Don't hand-edit files in `docs/`.

There is no test suite. To verify a change, run `npm run lint` and `npm run build`, then check it in the browser with `npm run dev`.

## Architecture

**Auth (PKCE, no server).** `src/oidc.js` runs Spotify's Authorization Code + PKCE flow entirely in the browser. It holds the hardcoded `clientId` and picks `redirectUri` by checking whether the URL contains `localhost` (local dev URL or the Pages URL). The verifier is kept in `sessionStorage` across the redirect to Spotify. Requested scopes: `user-top-read playlist-modify-public`. The app uses the post-February-2026 Web API endpoints (`POST /me/playlists`, `POST /playlists/{id}/items`); Spotify removed the older `/users/{id}/playlists` and `/playlists/{id}/tracks` forms for apps that aren't on extended quota.

**Sign-in status in `src/App.jsx`.** `initialStatus()` derives a `status` (`signedIn` / `signingIn` / `expired` / `failed` / `signedOut`) from `sessionStorage["spotAccess"]` and the `?code=` query param:
- no token + `code` → `signingIn`: a `useEffect` exchanges the code once (a ref guards against StrictMode's double run), stores the token, and strips the query string with `history.replaceState`. There's no page reload.
- a token → render `TopInfo`; otherwise render `AuthInfo` (the sign-in button), with an inline notice for `expired` / `failed`
- token `"expired"` / `"undefined"`, or `?code=expired` → `expired`: clear the token and the query string

All Web API calls in `src/spotifyApi.js` go through `spotifyFetch`. Only a 401 sets `spotAccess` to `"expired"` and redirects to `redirectUri?code=expired` for re-auth. Every other failure throws an `Error`, and callers catch it and show it inline with `ErrorMessage.jsx`. New API calls should use `spotifyFetch` and be wrapped in try/catch by their caller. Components read the token straight from `sessionStorage`; there's no context or prop for it.

**UI flow.** `TopInfo.jsx` holds the filter form (controlled state for type, limit and time range; a `useRef` in-flight guard against double submits). It stores results as `{type, timeRangeLabel, data, fetchedAt}` captured at submit time, so changing the Type select afterward doesn't change results already shown. `fetchedAt` is used as the `key` on `TopData.jsx`, which resets its playlist state on each fetch. `TopData` renders the list and, for tracks only, the "Create playlist" flow (`createPlaylist` → `addToPlaylist`).

**Styling.** Tailwind with a dark zinc palette and a custom `accent` color (Spotify green, plus `accent-hover`) defined in `tailwind.config.js`.

## OpenSpec workflow

Changes are planned with OpenSpec (`openspec/`, with project skills and `/opsx:*` commands in `.claude/`). Active changes live in `openspec/changes/<name>/` (proposal, design, specs, tasks.md). Use the `openspec-*` skills to propose, apply, sync and archive changes. When implementing a change, follow and tick off its `tasks.md`.
