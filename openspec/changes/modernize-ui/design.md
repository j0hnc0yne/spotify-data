# Design

## Context

This is a React 19 + Vite app styled with Tailwind 3 (`darkMode: 'class'`). Dark mode is forced by an inline script in `index.html`. Today's page structure:

- `App.jsx`: the shell. The `h1` is wrapped in `sm:mx-auto sm:max-w-md` but the `h3` and content are not, which causes the header misalignment. `#root` in `index.css` also sets `max-width: 1280px; padding: 2rem`, which stacks with the shell's own padding.
- `TopInfo.jsx`: three uncontrolled `<select>`s read through refs. Each is `block` with no width, so each sizes to its content. Loading toggles a `hidden` class on `#spinner` with `document.getElementById`, and the spinner is an `<img>` from svgrepo.com. It passes `selectRef.current.value` to `TopData` at render time, so results follow the live select value rather than the submitted one.
- `TopData.jsx`: an `<ol>` of text, and an `<a href="#">` that runs the playlist flow.
- `ThemeToggle.jsx` is unused. No test framework is set up. Verification is `npm run lint`, `npm run build`, and a manual check in `npm run dev`.

The design covers the requirements in `specs/top-items-filters` and `specs/top-items-results`.

## Goals / Non-Goals

**Goals:**
- Equal-width, baseline-aligned filters, and one shared content column.
- Results rows with artwork, using data already returned.
- Loading and in-progress state driven by React state, not DOM manipulation.

**Non-Goals:**
- Adding a component library, icon package, or CSS-in-JS. Tailwind utilities only.
- Light theme or theme toggle. `ThemeToggle.jsx` stays as is and unused.
- Refactoring `spotifyApi.js` / `oidc.js` error handling (the `alert` and redirect on failure).
- Adding a test framework.

## Decisions

**1. Shared content column in `App.jsx`.**
Wrap the header and content in a single `mx-auto w-full max-w-3xl px-4 md:px-6` container, and drop the `sm:max-w-md` wrapper from the `h1`. Remove the `max-width`/`padding`/`text-align` rules on `#root` from `index.css`, so Tailwind owns the layout and padding doesn't stack. Keep the `html` background, updated to the new surface color. *Alternative:* keep `#root` sizing and fix only the wrapper. That leaves two sources of truth for width.

**2. Filters as a CSS grid card.**
Use `grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_auto] gap-4 items-end` inside a rounded card (`bg-zinc-900 border border-zinc-800 rounded-2xl p-5`). Each select gets `w-full`. `items-end` bottom-aligns the button with the selects, and identical label styling keeps the labels on one baseline. Selects get `appearance-none` with an inline SVG chevron positioned absolutely, so they look the same across browsers (iOS Safari in particular, given the recent iOS fix commits). Set a minimum height of 44px for touch targets, and use `text-base` on mobile to avoid iOS zoom-on-focus. *Alternative:* flex with `flex-1`. That works, but grid makes the equal widths and the auto-sized button column explicit.

**3. Controlled state instead of refs and `getElementById`.**
`TopInfo` holds `type`, `limit`, `timeRange`, `loading`, and `results` as `{ type, data }`. `submittedType` is captured at submit time, which satisfies "Results reflect the submitted type". Submit returns early when `loading` is true, and the button is `disabled={loading}`. The form's `onSubmit` is the single submit path. The button becomes `type="submit"`, which also makes Enter work. Wrap the request in `try/finally`, so `loading` clears even if `getTopTracks` redirects or throws.

**4. Inline spinner.**
Use a Tailwind `animate-spin` bordered circle (`h-5 w-5 rounded-full border-2 border-current border-t-transparent`) inside the button, next to "Loading…". This removes the third-party request and the layout jump from the 80px image. *Alternative:* a full-width skeleton list. That's nicer but more code. It can be a follow-up.

**5. Result rows.**
The `<ol>` stays semantically, and each `<li>` is a flex row: a fixed-width rank in tabular numbers (`w-6 text-right tabular-nums text-zinc-500`), a `h-12 w-12 rounded-md object-cover` thumbnail, then a `min-w-0 flex-1` text block with `truncate` on the name and on the artists line. The image source is `item.album?.images` for tracks and `item.images` for artists. Pick the smallest image of at least 64px, falling back to the last entry, and set `loading="lazy"`. If there's no image, render a same-size `bg-zinc-800` div. Artists get `rounded-full` thumbnails to distinguish them. Rows sit in a card with `divide-y divide-zinc-800`.

**6. Playlist action.**
"Create playlist" becomes a `<button>` with the accent style, plus local `creating` state and a disabled state. On success, show an inline "Open in Spotify ↗" link (`target="_blank" rel="noreferrer"`). The existing API flow (`getUserInfo` → `createPlaylist` → `addToPlaylist`) stays unchanged.

**7. Palette.**
Neutral `zinc` surfaces (`zinc-950` page, `zinc-900` cards, `zinc-800` borders) with a green accent close to Spotify's (`#1DB954`). Add it as `theme.extend.colors.accent` in `tailwind.config.js` (`DEFAULT` plus `hover`), so buttons and focus rings (`focus-visible:ring-2 ring-accent`) share one token. Since the app is dark only, drop the `dark:` variant pairs and write the dark colors directly. That way, styling doesn't depend on the forced class. `AuthInfo.jsx`'s button adopts the same accent button classes.

## Risks / Trade-offs

- [Spotify image URLs are third-party (`i.scdn.co`)] → They're already the app's data source domain, and they load lazily. A missing image falls back to the placeholder.
- [Spotify-like green and styling could read as official branding] → Use the accent color only. No Spotify logo or wordmark is added, and the title text stays as is.
- [Removing `dark:` variants means a future light theme needs rework] → The user confirmed dark only. If a light theme comes back, the classes can be re-split then.
- [`appearance-none` selects lose the native chevron] → Add an inline SVG chevron. Native option pickers still open on mobile.
- [No automated tests] → Each task verifies with lint, build, and a described manual check at 375px and 1024px.

## Migration Plan

This is a UI-only change. Ship with `npm run pages` to regenerate `docs/`, then commit. Roll back by reverting the commit and re-running `npm run pages`.
