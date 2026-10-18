import {redirectToAuthCodeFlow} from "./oidc.js";

export default function AuthInfo() {
    function redirect() {
        redirectToAuthCodeFlow();
    }
    return (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
            <p className="text-zinc-300">
                You will be re-directed to Spotify to login and verify sharing data.
            </p>
            <button type="button" id="regButton" onClick={redirect}
                    className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-6 text-sm font-semibold text-zinc-950 transition-colors hover:bg-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900">
                Lets Go!
            </button>
        </div>
    );
}
