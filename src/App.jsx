import TopInfo from "./TopInfo.jsx";
import {getAccessToken, redirectUri} from "./oidc.js";
import AuthInfo from "./AuthInfo.jsx";

const AT = "spotAccess";

function App() {
    const params = new URLSearchParams(window.location.search);
    let token = sessionStorage.getItem(AT);
    let code = params.get("code");
    if (token === "expired" || token === "undefined") {
        sessionStorage.removeItem("spotAccess");
        alert("Token is expired");
        token = null;
        code = null;
    }
    if (code && !token) {
        console.log("time to fetch accessToken");
        sessionStorage.setItem("spotAccess", "inprogress");
        getAccessToken(code).then(accessToken => {
            console.log("got token:", accessToken);
            sessionStorage.setItem(AT, accessToken);
            token = accessToken;
            document.location = redirectUri;
        }).catch(err => {
            console.error("Failed to get access token:", err);
            sessionStorage.removeItem(AT);
            document.location = redirectUri;
        });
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
                {(token && token !== "undefined" && token !== "inprogress" && token !== "expired")
                    ? <TopInfo></TopInfo> : <AuthInfo></AuthInfo>
                }
            </main>
        </div>
    )

}

export default App
