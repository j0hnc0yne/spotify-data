import {useRef, useState} from 'react'
import {addToPlaylist, createPlaylist} from "./spotifyApi.js";
import ErrorMessage from "./ErrorMessage.jsx";

// Smallest image at least 64px wide, falling back to the last (smallest) entry.
function pickImage(images) {
    if (!images?.length) return null;
    const fit = images.filter(img => (img.width ?? 0) >= 64);
    return (fit.length ? fit[fit.length - 1] : images[images.length - 1]).url;
}

export default function TopData({type, timeRangeLabel, topData}) {
    const [playlistUrl, setPlaylistUrl] = useState(null);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState(null);
    const inFlight = useRef(false);
    const items = topData?.items ?? [];
    const isTracks = type === 'tracks';

    async function makePlayList() {
        if (inFlight.current) return;
        inFlight.current = true;
        setCreating(true);
        setError(null);
        try {
            const token = sessionStorage.getItem("spotAccess");
            const name = `Top ${items.length} songs – ${timeRangeLabel}`;
            const today = new Date().toISOString().slice(0, 10);
            const desc = `My top ${items.length} songs on Spotify, ${timeRangeLabel.toLowerCase()} (as of ${today}).`;
            const playlistInfo = await createPlaylist(token, name, desc);
            const playlistId = playlistInfo.id;
            const uris = items.map(item => `spotify:track:${item.id}`);
            await addToPlaylist(token, playlistId, uris);
            setPlaylistUrl(playlistInfo.external_urls?.spotify ?? null);
        } catch (err) {
            setError(`Couldn't create the playlist. ${err.message}`);
        } finally {
            inFlight.current = false;
            setCreating(false);
        }
    }

    return (
        <section className="mt-8">
            {isTracks ? (
                <div className="mb-4 flex flex-wrap items-center gap-4">
                    <button type="button" onClick={makePlayList} disabled={creating}
                            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-zinc-950 transition-colors hover:bg-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 disabled:cursor-not-allowed disabled:opacity-60">
                        {creating ? (
                            <>
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true"/>
                                Creating…
                            </>
                        ) : "Create playlist"}
                    </button>
                    {playlistUrl ? (
                        <a href={playlistUrl} target="_blank" rel="noreferrer"
                           className="text-sm font-medium text-accent hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded">
                            Open in Spotify ↗
                        </a>
                    ) : null}
                    <ErrorMessage message={error} className="w-full"/>
                </div>
            ) : null}
            <ol className="divide-y divide-zinc-800 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
                {items.map((item, index) => {
                    const image = pickImage(isTracks ? item.album?.images : item.images);
                    const altName = isTracks ? item.album?.name : item.name;
                    const thumbShape = isTracks ? "rounded-md" : "rounded-full";
                    return (
                        <li key={item.id} className="flex items-center gap-4 px-4 py-3">
                            <span className="w-6 shrink-0 text-right text-sm tabular-nums text-zinc-500">{index + 1}</span>
                            {image ? (
                                <img src={image} alt={altName ?? ""} loading="lazy"
                                     className={`h-12 w-12 shrink-0 object-cover ${thumbShape}`}/>
                            ) : (
                                <div className={`h-12 w-12 shrink-0 bg-zinc-800 ${thumbShape}`} aria-hidden="true"/>
                            )}
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-medium text-white">{item.name}</p>
                                {item.artists ? (
                                    <p className="truncate text-sm text-zinc-400">
                                        {item.artists.map(artist => artist.name).join(', ')}
                                    </p>
                                ) : null}
                            </div>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}
