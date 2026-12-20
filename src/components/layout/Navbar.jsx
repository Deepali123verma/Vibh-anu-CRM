export default function Navbar({ apiOnline }) {
  const appName = import.meta.env.VITE_APP_NAME || "Vibh-Anu CRM";

  return (
    <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 ring-1 ring-indigo-400/30">
            <svg
              className="h-5 w-5 text-indigo-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" x2="12" y1="19" y2="22" />
            </svg>
          </div>
          <div>
            <p className="text-base font-semibold tracking-tight text-white">{appName}</p>
            <p className="text-xs text-slate-400">
              Audio-Enabled Lead Management System
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-medium text-slate-300 sm:inline-flex">
            Project Foundation
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
              apiOnline === true
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : apiOnline === false
                  ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                  : "border-slate-700 bg-slate-900 text-slate-400"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                apiOnline === true
                  ? "bg-emerald-400"
                  : apiOnline === false
                    ? "bg-rose-400"
                    : "bg-slate-400 animate-pulse"
              }`}
            />
            {apiOnline === true
              ? "API Online"
              : apiOnline === false
                ? "API Offline"
                : "Checking API..."}
          </span>
        </div>
      </div>
    </header>
  );
}
