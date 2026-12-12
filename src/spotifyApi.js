import {redirectUri} from "./oidc.js";

const BASE_URL = "https://api.spotify.com/v1";

// Calls the Web API. A 401 means the token is no longer valid: mark it expired and send the
// user back to sign in. Any other failure throws so the caller can show it inline.
async function spotifyFetch(token, path, {method = "GET", body} = {}) {
    const headers = {Authorization: `Bearer ${token}`};
    if (body !== undefined) headers["Content-Type"] = "application/json";
    const response = await fetch(`${BASE_URL}${path}`, {
        method, headers, body: body === undefined ? undefined : JSON.stringify(body)
    });
    if (response.status === 401) {
        sessionStorage.setItem("spotAccess", "expired");
        document.location = redirectUri + "?code=expired";
        throw new Error("Your Spotify session expired.");
    }
    if (!response.ok) {
        const detail = await response.json().catch(() => null);
        const message = detail?.error?.message;
        console.error(`Spotify ${method} ${path} failed: HTTP ${response.status}`, detail);
        throw new Error(`Spotify request failed (HTTP ${response.status}${message ? `: ${message}` : ""}).`);
    }
    return response.status === 204 ? null : response.json();
}

export function getTopTracks(token, type, timeRange, limit) {
    // Endpoint reference : https://developer.spotify.com/documentation/web-api/reference/get-users-top-artists-and-tracks
    return spotifyFetch(token, `/me/top/${type}?time_range=${timeRange}&limit=${limit}`);
}

export function createPlaylist(token, name, description) {
    // Endpoint reference : https://developer.spotify.com/documentation/web-api/reference/create-playlist
    return spotifyFetch(token, "/me/playlists", {method: "POST", body: {name, description}});
}

export function addToPlaylist(token, playlistId, uris) {
    // Endpoint reference : https://developer.spotify.com/documentation/web-api/reference/add-items-to-playlist
    // Accepts up to 100 URIs per request; the app never sends more than 50.
    return spotifyFetch(token, `/playlists/${playlistId}/items`, {method: "POST", body: {uris}});
}
