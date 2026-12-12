import { useRef, useState } from 'react'
import {getTopTracks} from "./spotifyApi.js";
import TopData from "./TopData.jsx";
import ErrorMessage from "./ErrorMessage.jsx";

const TIME_RANGES = {
    short_term: "Last 4 weeks",
    medium_term: "Last 6 months",
    long_term: "Last year",
};

const selectClass = "block w-full min-h-11 appearance-none rounded-lg border border-zinc-700 bg-zinc-800 py-2 pl-3 pr-8 text-base text-white sm:text-sm focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent";
const labelClass = "mb-2 block text-sm font-medium text-zinc-300";

function Chevron() {
    return (
        <svg className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
             viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06z"
                  clipRule="evenodd"/>
        </svg>
    );
}

function TopInfo() {
    const [type, setType] = useState("tracks");
    const [limit, setLimit] = useState("5");
    const [timeRange, setTimeRange] = useState("short_term");
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState(null);
    const [error, setError] = useState(null);
    const inFlight = useRef(false);

    async function handleSubmit(event) {
        event.preventDefault();
        if (inFlight.current) return;
        inFlight.current = true;
        setLoading(true);
        setError(null);
        const submittedType = type;
        try {
            const token = sessionStorage.getItem("spotAccess");
            const data = await getTopTracks(token, submittedType, timeRange, limit);
            setResults({type: submittedType, timeRangeLabel: TIME_RANGES[timeRange], data, fetchedAt: Date.now()});
        } catch (err) {
            setError(err.message);
        } finally {
            inFlight.current = false;
            setLoading(false);
        }
    }

    return (
        <>
            <form onSubmit={handleSubmit}
                  className="grid grid-cols-1 items-end gap-3 rounded-2xl border border-zinc-800 bg-zinc-900 p-5 sm:grid-cols-[1fr_1fr_1fr_auto]">
                <div>
                    <label htmlFor="selt" className={labelClass}>Type</label>
                    <div className="relative">
                        <select id="selt" value={type} onChange={e => setType(e.target.value)} className={selectClass}>
                            <option value="tracks">Songs</option>
                            <option value="artists">Artists</option>
                        </select>
                        <Chevron/>
                    </div>
                </div>

                <div>
                    <label htmlFor="number" className={labelClass}>Count</label>
                    <div className="relative">
                        <select id="number" value={limit} onChange={e => setLimit(e.target.value)} className={selectClass}>
                            <option value="5">5</option>
                            <option value="10">10</option>
                            <option value="20">20</option>
                            <option value="25">25</option>
                            <option value="30">30</option>
                            <option value="40">40</option>
                            <option value="50">50</option>
                        </select>
                        <Chevron/>
                    </div>
                </div>

                <div>
                    <label htmlFor="time" className={labelClass}>Time range</label>
                    <div className="relative">
                        <select id="time" value={timeRange} onChange={e => setTimeRange(e.target.value)} className={selectClass}>
                            {Object.entries(TIME_RANGES).map(([value, label]) => (
                                <option key={value} value={value}>{label}</option>
                            ))}
                        </select>
                        <Chevron/>
                    </div>
                </div>

                <button type="submit" id="regButton" disabled={loading}
                        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
                    {loading ? (
                        <>
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true"/>
                            Loading…
                        </>
                    ) : <>Get &apos;em</>}
                </button>
            </form>
            <ErrorMessage message={error} className="mt-4"/>
            {results ? <TopData key={results.fetchedAt} type={results.type} timeRangeLabel={results.timeRangeLabel} topData={results.data}/> : null}
        </>
    )
}

export default TopInfo
