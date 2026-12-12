const clientId = "2aa923dd520445aaa8958353cfe52b1d";
const redirectUri = window.location.href.includes("localhost") ?
    "http://localhost:5173/" : "https://j0hnc0yne.github.io/spotify-data/";

export function redirectToAuthCodeFlow() {
    const verifier = generateCodeVerifier(128);
    generateCodeChallenge(verifier).then(challenge => {
        sessionStorage.setItem("verifier", verifier);
        const params = new URLSearchParams();
        params.append("client_id", clientId);
        params.append("response_type", "code");
        params.append("redirect_uri", redirectUri);
        params.append("scope", "user-read-private user-top-read playlist-modify-public");
        params.append("code_challenge_method", "S256");
        params.append("code_challenge", challenge);
        document.location = `https://accounts.spotify.com/authorize?${params.toString()}`;
    });
}

function generateCodeVerifier(length) {
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    // 62 symbols: reject bytes >= 248 (4 * 62) so every symbol is equally likely.
    let text = '';
    while (text.length < length) {
        for (const byte of crypto.getRandomValues(new Uint8Array(length))) {
            if (byte < 248 && text.length < length) text += possible[byte % 62];
        }
    }
    return text;
}

async function generateCodeChallenge(codeVerifier) {
    const data = new TextEncoder().encode(codeVerifier);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    return btoa(String.fromCharCode.apply(null, [...new Uint8Array(digest)]))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
}

export async function getAccessToken(code) {
    const verifier = sessionStorage.getItem("verifier");

    const params = new URLSearchParams();
    params.append("client_id", clientId);
    params.append("grant_type", "authorization_code");
    params.append("code", code);
    params.append("redirect_uri", redirectUri);
    params.append("code_verifier", verifier);

    const result = await fetch("https://accounts.spotify.com/api/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params
    });
    if (!result.ok) {
        const error = await result.json().catch(() => ({}));
        throw new Error(error.error_description ?? `Token request failed: ${result.status}`);
    }
    const { access_token } = await result.json();
    return access_token;
}

export {redirectUri};