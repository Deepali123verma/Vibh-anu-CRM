import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";
import { fetchBackendHealth } from "../api/health.js";
import { fetchMarketingLeads } from "../api/marketing.js";
import { fetchCommunicationLeads } from "../api/communication.js";
import { fetchVigilanceLeads } from "../api/vigilance.js";
import { fetchSupportLeads } from "../api/support.js";
import { fetchSalesLeads } from "../api/sales.js";

const VERIFIED_STATUSES = ["verified_with_audio", "allocated", "claimed", "closed_won"];
const PENDING_STATUSES = ["lead_created", "meeting_logged"];

const fetchLeadsForDepartment = (department, token) => {
  switch (department) {
    case "communication":
      return fetchCommunicationLeads(token);
    case "vigilance":
      return fetchVigilanceLeads(token);
    case "support":
      return fetchSupportLeads(token);
    case "sales":
      return fetchSalesLeads(token);
    case "marketing":
    case "admin":
    default:
      return fetchMarketingLeads(token);
  }
};

const DEPARTMENT_QUICK_ACTIONS = {
  admin: [
    { label: "Manage Leads", path: "/marketing/leads", icon: "Users" },
    { label: "Communication", path: "/communication", icon: "Phone" },
    { label: "Vigilance", path: "/vigilance", icon: "Shield" },
    { label: "Support", path: "/support", icon: "Headphones" },
    { label: "Sales", path: "/sales", icon: "DollarSign" },
  ],
  marketing: [
    { label: "Manage Leads", path: "/marketing/leads", icon: "Users" },
    { label: "Create Lead", path: "/marketing/leads/create", icon: "UserPlus" },
  ],
  communication: [
    { label: "View Leads", path: "/communication", icon: "Phone" },
  ],
  vigilance: [
    { label: "Verify Leads", path: "/vigilance", icon: "Shield" },
  ],
  support: [
    { label: "Allocate Leads", path: "/support", icon: "Headphones" },
  ],
  sales: [
    { label: "Assigned Leads", path: "/sales", icon: "DollarSign" },
  ],
};

const ICON_PATHS = {
  Users: "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2",
  UserPlus: "M12 4v3m0 0v3m0-3v3m0-3h3m-3 0h-3m0-7v3m0 0v3m0-3h3m-3 0h-3m0-3V4m0 0h3m-3 0h-3",
  Phone: "M3 5a2 2 0 012-2h3.28a1 1 0 011.168 0l.978 1.371a1 1 0 001.168 0l.978 1.371a1 1 0 011.168 0l.978 1.371c.337.473.457 1.063.335 1.646l-.421 1.977a2 2 0 01-1.794 1.43c-.42.181-.84.24-1.253.218a2 2 0 01-1.794-.43l-.978-1.371a1 1 0 00-1.168 0l-.978-1.371a1 1 0 01-1.168 0l-.978-1.371A2 2 0 015.72 3h3.28a1 1 0 011 1v12a1 1 0 01-1 1H5a2 2 0 01-2-2z",
  Shield: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
  Headphones: "M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z",
  DollarSign: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  LayoutDashboard: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
  TrendingUp: "M13 7h8m0 0v8m0-0l-8 8-8-8m8-8v8",
  CheckCircle: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  Clock: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
  XCircle: "M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z",
};

const renderIcon = (name, colorClass, sizeClass = "h-5 w-5") => {
  const path = ICON_PATHS[name];
  if (!path) return null;
  return (
    <svg className={`${sizeClass} ${colorClass}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={path} />
    </svg>
  );
};

function StatCard({ label, value, iconName, iconColor, accentColor, subtitle }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl border ${accentColor} bg-slate-900 p-6 transition hover:border-slate-600`}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium uppercase tracking-wide text-slate-400">{label}</p>
          <p className="mt-2 text-4xl font-bold leading-tight text-white">{value}</p>
          {subtitle && <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>}
        </div>
        <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl ${iconColor} bg-opacity-10`}>
          {renderIcon(iconName, iconColor, "h-7 w-7")}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [apiOnline, setApiOnline] = useState(false);
  const [stats, setStats] = useState({ total: 0, verified: 0, pending: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);

  const department = user?.department.toLowerCase() || "marketing";
  const quickActions = DEPARTMENT_QUICK_ACTIONS[department] || DEPARTMENT_QUICK_ACTIONS.marketing;

  useEffect(() => {
    const controller = new AbortController();
    fetchBackendHealth(controller.signal)
      .then((result) => setApiOnline(result.ok))
      .catch(() => setApiOnline(false));
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    fetchLeadsForDepartment(department, token)
      .then((leads) => {
        const total = leads.length;
        const verified = leads.filter((l) => VERIFIED_STATUSES.includes(l.status)).length;
        const pending = leads.filter((l) => PENDING_STATUSES.includes(l.status)).length;
        const rejected = leads.filter((l) => l.status === "rejected").length;
        setStats({ total, verified, pending, rejected });
      })
      .catch(() => setStats({ total: 0, verified: 0, pending: 0, rejected: 0 }))
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [token, department]);

  const displayName = user?.full_name || "User";

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white sm:text-4xl">Dashboard</h1>
          <p className="mt-1.5 text-base text-slate-400">
            Welcome back, {displayName}. Here is your CRM overview.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 self-start rounded-full border border-slate-700 bg-slate-900 px-4 py-1.5 text-sm font-medium text-slate-300 sm:self-auto">
          <span className={`h-2.5 w-2.5 rounded-full ${apiOnline ? "bg-emerald-400" : "bg-rose-400"}`} />
          {apiOnline ? "API Online" : "API Offline"}
        </span>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Leads"
          value={loading ? "—" : stats.total}
          iconName="Users"
          iconColor="text-indigo-400"
          accentColor="border-indigo-500/20"
          subtitle="All leads in pipeline"
        />
        <StatCard
          label="Verified Leads"
          value={loading ? "—" : stats.verified}
          iconName="CheckCircle"
          iconColor="text-emerald-400"
          accentColor="border-emerald-500/20"
          subtitle="Passed verification"
        />
        <StatCard
          label="Pending Verification"
          value={loading ? "—" : stats.pending}
          iconName="Clock"
          iconColor="text-amber-400"
          accentColor="border-amber-500/20"
          subtitle="Awaiting review"
        />
        <StatCard
          label="Rejected Leads"
          value={loading ? "—" : stats.rejected}
          iconName="XCircle"
          iconColor="text-rose-400"
          accentColor="border-rose-500/20"
          subtitle="Rejected by verification"
        />
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8">
        <h2 className="text-xl font-semibold text-white sm:text-2xl">Quick Actions</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {apiOnline
            ? quickActions.map((action) => (
                <Link
                  key={action.path}
                  to={action.path}
                  className="flex items-center gap-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-5 py-4 text-base font-medium text-indigo-300 transition hover:border-indigo-400/50 hover:bg-indigo-500/20"
                >
                  {renderIcon(action.icon, "text-indigo-400", "h-6 w-6")}
                  <span>{action.label}</span>
                  {renderIcon("LayoutDashboard", "ml-auto text-slate-600", "h-5 w-5")}
                </Link>
              ))
            : (
              <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/50 px-5 py-4 text-base text-slate-400 sm:col-span-2 lg:col-span-3">
                {renderIcon("Clock", "text-slate-400", "h-5 w-5")}
                Backend offline — actions unavailable
              </div>
            )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8">
        <h2 className="text-xl font-semibold text-white sm:text-2xl">Department Information</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-800/50 p-4">
            <span className="text-base text-slate-400">Your Department</span>
            <span className="text-base font-medium capitalize text-white">{user?.department || "Unknown"}</span>
          </div>
          <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-800/50 p-4">
            <span className="text-base text-slate-400">Account Status</span>
            <span className={`text-base font-medium ${user?.is_active ? "text-emerald-400" : "text-rose-400"}`}>
              {user?.is_active ? "Active" : "Inactive"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-800/50 p-4">
            <span className="text-base text-slate-400">Backend API</span>
            <span className={`text-base font-medium ${apiOnline ? "text-emerald-400" : "text-rose-400"}`}>
              {apiOnline ? "Online" : "Offline"}
            </span>
          </div>
        </div>
      </div>

      {!apiOnline && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-900/20 p-6 text-base text-rose-200">
          <p className="font-semibold">Backend API is not reachable.</p>
          <p className="mt-1 text-sm text-rose-300/80">
            Ensure the FastAPI backend is running on http://127.0.0.1:8001 and CORS allows this origin.
          </p>
        </div>
      )}
    </div>
  );
}