import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL, fetchBackendHealth } from "../api/health.js";
import Navbar from "../components/layout/Navbar.jsx";
import { TECH_STACK_SUMMARY, WORKFLOW_DEPARTMENTS } from "../config/departments.js";

function formatDbBadge(dbStatus) {
  switch (dbStatus) {
    case "connected":
      return {
        label: "Connected",
        classes: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
      };
    case "not_configured":
    case "placeholder_config":
      return {
        label: "Not Configured",
        classes: "border-amber-500/30 bg-amber-500/10 text-amber-300",
      };
    case "unreachable":
      return {
        label: "Unreachable",
        classes: "border-rose-500/30 bg-rose-500/10 text-rose-300",
      };
    default:
      return {
        label: "Unknown",
        classes: "border-slate-700 bg-slate-800 text-slate-300",
      };
  }
}

export default function HomePage() {
  const [healthState, setHealthState] = useState({
    loading: true,
    ok: null,
    endpoint: `${API_BASE_URL}/api/v1/health`,
    data: null,
    error: null,
  });

  const runHealthCheck = useCallback(async (signal) => {
    setHealthState((prev) => ({ ...prev, loading: true, error: null }));
    const result = await fetchBackendHealth(signal);
    if (result.aborted) return;

    if (result.ok) {
      setHealthState({
        loading: false,
        ok: true,
        endpoint: result.endpoint,
        data: result.data,
        error: null,
      });
    } else {
      setHealthState({
        loading: false,
        ok: false,
        endpoint: result.endpoint,
        data: null,
        error: result.error,
      });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    runHealthCheck(controller.signal);
    return () => controller.abort();
  }, [runHealthCheck]);

  const dbStatus = healthState.data?.database?.status;
  const dbBadge = formatDbBadge(dbStatus);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar apiOnline={healthState.ok} />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        {/* Overview Hero */}
        <section className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 p-6 sm:p-8 shadow-xl">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
              Initial Project Scaffold &bull; Independent Frontend &amp; Backend
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Vibh-Anu CRM &ndash; Audio-Enabled Lead Management System
            </h1>
            <p className="text-sm leading-6 text-slate-300 sm:text-base">
              Foundational React + Vite + Tailwind CSS client and FastAPI + SQLAlchemy +
              PostgreSQL backend. This workspace establishes the core architecture, environment
              configuration, and health-check verification prior to implementing JWT RBAC and
              the five departmental workflow modules.
            </p>
          </div>
        </section>

        {/* Live Backend Health Verification */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Backend &amp; PostgreSQL Health Check
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Endpoint:{" "}
                <code className="rounded bg-slate-800 px-1.5 py-0.5 text-indigo-300">
                  {healthState.endpoint}
                </code>
              </p>
            </div>
            <button
              type="button"
              onClick={() => runHealthCheck()}
              disabled={healthState.loading}
              className="inline-flex items-center justify-center rounded-lg border border-indigo-500/40 bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {healthState.loading ? "Checking..." : "Refresh Health Check"}
            </button>
          </div>

          <div className="mt-5">
            {healthState.loading ? (
              <p className="text-sm text-slate-400">
                Contacting FastAPI health endpoint...
              </p>
            ) : healthState.ok && healthState.data ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    FastAPI Service
                  </p>
                  <p className="mt-2 text-base font-semibold text-emerald-300">
                    {healthState.data.status.toUpperCase()}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {healthState.data.service} v{healthState.data.version}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    PostgreSQL Status
                  </p>
                  <div className="mt-2">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${dbBadge.classes}`}
                    >
                      {dbBadge.label}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-400">
                    {healthState.data.database?.detail}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Environment &amp; JWT
                  </p>
                  <p className="mt-2 text-base font-semibold text-white">
                    {healthState.data.environment}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    JWT secret:{" "}
                    {healthState.data.jwt_configured ? "Configured" : "Not configured"}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Department Modules
                  </p>
                  <p className="mt-2 text-base font-semibold text-amber-300">
                    {healthState.data.departments_implemented ? "Active" : "Scaffold Only"}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    5-department workflows pending implementation
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
                <p className="font-medium">Backend Health Check Failed</p>
                <p className="mt-1 text-xs text-rose-300/90">{healthState.error}</p>
              </div>
            )}
          </div>
        </section>

        {/* Planned 5-Department Sequential Workflow */}
        <section className="space-y-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Planned 5-Department Business Workflow
              </h2>
              <p className="text-xs text-slate-400">
                Sequential handoff architecture from lead origination to playback-gated sales claim.
              </p>
            </div>
            <span className="text-xs font-medium text-amber-300">
              Implementation Status: Pending Next Phase
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            {WORKFLOW_DEPARTMENTS.map((dept) => (
              <article
                key={dept.id}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-indigo-500/15 text-xs font-bold text-indigo-300 ring-1 ring-indigo-400/30">
                      {dept.step}
                    </span>
                    <span className="rounded-full border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                      {dept.status}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-white">{dept.name}</h3>
                  <p className="text-xs font-medium text-indigo-300">{dept.stageLabel}</p>
                  <p className="mt-2 text-xs leading-5 text-slate-400">
                    {dept.responsibility}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Architecture Stack */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-white">Architecture Foundation</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TECH_STACK_SUMMARY.map((item) => (
              <div
                key={item.layer}
                className="rounded-xl border border-slate-800 bg-slate-900/40 p-4"
              >
                <p className="text-xs font-medium uppercase tracking-wider text-indigo-300">
                  {item.layer}
                </p>
                <p className="mt-1 text-sm font-semibold text-white">{item.technology}</p>
                <p className="mt-2 text-xs leading-5 text-slate-400">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 py-5 text-center text-xs text-slate-500">
        Vibh-Anu CRM &ndash; Audio-Enabled Lead Management System &bull; Foundation Scaffold
      </footer>
    </div>
  );
}
