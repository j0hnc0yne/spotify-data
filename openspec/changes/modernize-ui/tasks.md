# Tasks

## 1. Theme tokens and page shell

- [x] 1.1 Add `accent` (`DEFAULT: #1DB954`, plus `hover`) under `theme.extend.colors` in `tailwind.config.js`, then verify `npm run build` succeeds and a `bg-accent` class appears in the built CSS
- [x] 1.2 In `src/index.css`, remove the `max-width`/`padding`/`text-align` rules on `#root` and set the `html` background to zinc-950, then verify in `npm run dev` that the page background is uniform with no doubled padding
- [x] 1.3 In `src/App.jsx`, put the title and subtitle in one `mx-auto w-full max-w-3xl px-4 md:px-6` container with the content, remove the `sm:max-w-md` wrapper and `<br/>`, and switch to zinc colors. Verify at 375px and 1024px that the title, subtitle and content share a left edge
- [x] 1.4 Restyle the `src/AuthInfo.jsx` sign-in button with the accent button classes (focus-visible ring, 44px min height), then verify the signed-out page renders the new button and still redirects to Spotify on click

## 2. Filters

- [x] 2.1 Convert `src/TopInfo.jsx` from refs to controlled state (`type`, `limit`, `timeRange`) with the existing options and defaults (songs, 5, Last 4 weeks). Verify in the browser that the default request returns 5 short-term songs and that changed selections change the request URL (Network tab)
- [x] 2.2 Lay out the filters as a card with `grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_auto] items-end`, `w-full` `appearance-none` selects with an inline SVG chevron, matching labels, and visible focus rings. Shorten the time range labels to "Last 4 weeks" / "Last 6 months" / "Last year" (values unchanged). Verify at 1024px that the three selects have identical widths and the button is bottom-aligned, that no option text is clipped at 640px and 1024px, and at 375px that everything stacks at full width with no horizontal scroll
- [x] 2.3 Make the form `onSubmit` the only submit path (`type="submit"` button), add `loading` state with a `try/finally`, disable the button and show an inline spinner while loading, and delete the svgrepo `<img>` and `getElementById` calls. Verify that Enter submits, that double-clicking sends one request (Network tab), and that no request goes to svgrepo.com
- [x] 2.4 Store results as `{ type, data }` captured at submit time and pass `type` from that state to `TopData`. Verify that switching the Type select after fetching songs leaves the song results and playlist button unchanged

## 3. Results

- [x] 3.1 Rebuild the `src/TopData.jsx` list as a card of `<li>` flex rows: tabular rank, a 48px thumbnail (album image for tracks, round artist image for artists, same-size placeholder when missing, alt text, `loading="lazy"`), and a truncated name and artists line. Verify that song and artist results both render aligned rows, with ellipses on a long title at 375px
- [x] 3.2 Replace the playlist `<a href="#">` with an accent "Create playlist" button that is shown only for tracks and disabled while creating, followed by an "Open in Spotify ↗" link (new tab) on success. Verify that one click creates one playlist with the songs in rank order, and that artist results show no button

## 4. Integration check

- [x] 4.1 In `eslint.config.js`, add `docs` to `ignores` (it holds build output) and turn off `react/prop-types` (the project doesn't use PropTypes). Drop the unused catch bindings in `src/ThemeToggle.jsx`. Then run `npm run lint` and `npm run build` and verify both pass with zero problems
- [ ] 4.2 Walk the full flow in `npm run dev` at 375px and 1024px (sign in, fetch songs, fetch artists, create a playlist, keyboard-tab through the controls) and verify every scenario in `specs/top-items-filters` and `specs/top-items-results`

## Workflow follow-up

- Publish with `npm run pages` to regenerate `docs/` for GitHub Pages, then commit.
- Archive the change once the result has been reviewed.
