import {useEffect, useRef, useState} from "react";
import TopInfo from "./TopInfo.jsx";
import {getAccessToken} from "./oidc.js";
import AuthInfo from "./AuthInfo.jsx";

const AT = "spotAccess";

// Work out where we are in the sign-in flow from sessionStorage and the ?code= param.
function initialStatus() {
    const code = new URLSearchParams(window.location.search).get("code");
    const token = sessionStorage.getItem(AT);
    if (token === "expired" || token === "undefined" || code === "expired") return "expired";
    if (token && token !== "inprogress") return "signedIn";
    if (code) return "signingIn";
    return "signedOut";
}

// Drop ?code=… from the address bar without reloading.
function clearQuery() {
    window.history.replaceState(null, "", window.location.pathname);
}

function Notice({children}) {
    return (
        <p role="status" className="mb-4 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-zinc-300">
            {children}
        </p>
    );
}

function App() {
    const [status, setStatus] = useState(initialStatus);
    const exchangeStarted = useRef(false);

    useEffect(() => {
        if (status === "expired") {
            sessionStorage.removeItem(AT);
            clearQuery();
        }
        // The ref keeps StrictMode's double effect run from spending the one-time code twice.
        if (status !== "signingIn" || exchangeStarted.current) return;
        exchangeStarted.current = true;
        const code = new URLSearchParams(window.location.search).get("code");
        getAccessToken(code).then(accessToken => {
            sessionStorage.setItem(AT, accessToken);
            setStatus("signedIn");
        }).catch(err => {
            console.error("Failed to get access token:", err);
            sessionStorage.removeItem(AT);
            setStatus("failed");
        }).finally(clearQuery);
    }, [status]);

    let content;
    if (status === "signedIn") {
        content = <TopInfo/>;
    } else if (status === "signingIn") {
        content = <Notice>Signing in…</Notice>;
    } else {
        content = (
            <>
                {status === "expired" ? <Notice>Your Spotify session expired. Sign in again to continue.</Notice> : null}
                {status === "failed" ? <Notice>Sign-in didn&apos;t complete. Please try again.</Notice> : null}
                <AuthInfo/>
            </>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100">
            <main className="mx-auto w-full max-w-3xl px-4 py-12 md:px-6">
                <header className="mb-8">
                    <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                        Spotify Top Music
                    </h1>
                    <p className="mt-2 text-base text-zinc-400">
                        View your top Songs or Artists.
                    </p>
                </header>
                {content}
            </main>
        </div>
    )
}

export default App
