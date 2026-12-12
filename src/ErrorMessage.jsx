export default function ErrorMessage({message, className = ""}) {
    if (!message) return null;
    return (
        <p role="alert"
           className={`rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300 ${className}`}>
            {message}
        </p>
    );
}
