# Proposal

## Why

The Spotify Top Music UI looks dated, and its layout is visibly inconsistent. The three filter selects size to their own content, so their widths differ ("5" vs. "Medium Term (~6 months)"). The page title is centered in a narrow wrapper while the subtitle and form are not, so they don't line up. Results are a plain text list. A modern, aligned layout would make the app feel polished without changing what it does.

## What Changes

- Replace the stacked, content-width selects with a **Filters** card. Type, Count and Time range sit side by side at equal widths, with the "Get 'em" button aligned to them. On narrow screens they stack, full width.
- Use one container width and left edge for the header, filters and results, so everything lines up.
- Restyle results as ranked rows with artwork. Each row shows the rank, an album image (tracks) or artist image (artists), the name, and the artists for tracks. All of this data is already in the API response.
- Turn the "Create playlist with below tracks" text link into a real button. Show a clear success link to the new playlist. Prevent double-submits while the playlist is being created.
- Replace the externally hosted spinner image (svgrepo.com) with a self-contained loading indicator. Disable the submit button while loading.
- Polish the dark palette: surfaces, borders, focus rings and a Spotify-style green accent. The app stays **dark only**.
- No change to the Spotify API calls, authentication flow, or the options offered in each filter.

## Capabilities

### New Capabilities
- `top-items-filters`: The controls a signed-in user uses to choose item type, count and time range and request their top items, including layout, alignment and loading state.
- `top-items-results`: How fetched top tracks or artists are presented, including ranked rows with artwork and the create-playlist action for tracks.

### Modified Capabilities
<!-- None: no main specs exist yet in openspec/specs/. -->

## Impact

- **Code:** `src/App.jsx` (page shell and header), `src/TopInfo.jsx` (filters, loading), `src/TopData.jsx` (results, playlist action), `src/AuthInfo.jsx` (sign-in button styling, to match), `src/index.css` (base and background styles), and possibly `tailwind.config.js` (accent color tokens).
- **Dependencies:** none added. Tailwind 3 is already in use.
- **APIs:** none. The images come from the existing `/me/top/{type}` response (`album.images` for tracks, `images` for artists).
- **Deploy:** the GitHub Pages build in `docs/` is regenerated with `npm run pages` when the change is published.
