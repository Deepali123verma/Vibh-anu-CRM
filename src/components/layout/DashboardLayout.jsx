import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";

const DEPARTMENT_NAV = {
  admin: [
    { label: "Dashboard", icon: "LayoutDashboard", path: "/dashboard" },
    { label: "Marketing Leads", icon: "Users", path: "/marketing/leads" },
    { label: "Communication", icon: "Phone", path: "/communication" },
    { label: "Vigilance", icon: "Shield", path: "/vigilance" },
    { label: "Support", icon: "Headphones", path: "/support" },
    { label: "Sales", icon: "DollarSign", path: "/sales" },
  ],
  marketing: [
    { label: "Dashboard", icon: "LayoutDashboard", path: "/dashboard" },
    { label: "Leads", icon: "Users", path: "/marketing/leads" },
    { label: "Create Lead", icon: "UserPlus", path: "/marketing/leads/create" },
  ],
  communication: [
    { label: "Dashboard", icon: "LayoutDashboard", path: "/dashboard" },
    { label: "Communication", icon: "Phone", path: "/communication" },
  ],
  vigilance: [
    { label: "Dashboard", icon: "LayoutDashboard", path: "/dashboard" },
    { label: "Vigilance", icon: "Shield", path: "/vigilance" },
  ],
  support: [
    { label: "Dashboard", icon: "LayoutDashboard", path: "/dashboard" },
    { label: "Support", icon: "Headphones", path: "/support" },
  ],
  sales: [
    { label: "Dashboard", icon: "LayoutDashboard", path: "/dashboard" },
    { label: "Sales", icon: "DollarSign", path: "/sales" },
  ],
};

const ICON_PATHS = {
  LayoutDashboard: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
  Users: "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2",
  UserPlus: "M12 4v3m0 0v3m0-3v3m0-3h3m-3 0h-3m0-7v3m0 0v3m0-3h3m-3 0h-3m0-3V4m0 0h3m-3 0h-3",
  Phone: "M3 5a2 2 0 012-2h3.28a1 1 0 011.168 0l.978 1.371a1 1 0 001.168 0l.978 1.371a1 1 0 011.168 0l.978 1.371c.337.473.457 1.063.335 1.646l-.421 1.977a2 2 0 01-1.794 1.43c-.42.181-.84.24-1.253.218a2 2 0 01-1.794-.43l-.978-1.371a1 1 0 00-1.168 0l-.978-1.371a1 1 0 01-1.168 0l-.978-1.371A2 2 0 015.72 3h3.28a1 1 0 011 1v12a1 1 0 01-1 1H5a2 2 0 01-2-2z",
  Shield: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
  Headphones: "M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z",
  DollarSign: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
};

function SidebarIcon({ name, active }) {
  const path = ICON_PATHS[name];
  if (!path) return null;
  return (
    <svg
      className={`h-[22px] w-[22px] shrink-0 transition-colors ${active ? "text-indigo-400" : "text-slate-500 group-hover:text-slate-300"}`}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={path} />
    </svg>
  );
}

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const department = user?.department.toLowerCase() || "marketing";
  const navItems = DEPARTMENT_NAV[department] || DEPARTMENT_NAV.marketing;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) => {
    if (path === "/dashboard") return location.pathname === "/dashboard";
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/80 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-60 flex-shrink-0 flex-col border-r border-slate-800 bg-slate-900 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Sidebar"
      >
        {/* Logo / brand */}
        <div className="flex h-16 flex-shrink-0 items-center justify-between border-b border-slate-800 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/15 ring-1 ring-indigo-400/30">
              <svg className="h-5 w-5 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" x2="12" y1="19" y2="22" />
              </svg>
            </div>
            <div className="leading-tight">
              <p className="text-base font-semibold text-white">Vibh-Anu</p>
              <p className="text-xs text-slate-400">CRM</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Main Menu
          </p>
          {navItems.map((item) => {
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`group flex items-center gap-3 rounded-lg px-4 py-3 text-base font-medium transition ${
                  active
                    ? "bg-indigo-500/15 text-indigo-300 ring-1 ring-inset ring-indigo-500/30"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <SidebarIcon name={item.icon} active={active} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User + Logout */}
        <div className="flex-shrink-0 border-t border-slate-800 p-3">
          <div className="flex items-center gap-3 rounded-lg bg-slate-800/50 p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-sm font-semibold text-indigo-300">
              {user?.full_name?.charAt(0).toUpperCase() || "U"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-medium text-white">{user?.full_name || "User"}</p>
              <p className="text-xs capitalize text-slate-400">{user?.department || ""}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-rose-500/30 bg-rose-900/30 px-4 py-2.5 text-base font-medium text-rose-300 transition hover:bg-rose-800/50"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m9 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h10a2 2 0 012 2v1" />
            </svg>
            Logout
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-60">
        {/* Header */}
        <header className="sticky top-0 z-20 flex h-16 flex-shrink-0 items-center justify-between border-b border-slate-800 bg-slate-950/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
              aria-label="Open sidebar"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="hidden lg:block">
              <p className="text-base font-semibold text-white">Dashboard</p>
              <p className="text-xs capitalize text-slate-400">{department}</p>
            </div>
            <span className="text-sm font-medium capitalize text-slate-300 lg:hidden">{department}</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-1.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500/20 text-base font-semibold text-indigo-300">
                {user?.full_name?.charAt(0).toUpperCase() || "U"}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium leading-tight text-white">{user?.full_name || "User"}</p>
                <p className="text-xs capitalize leading-tight text-slate-400">{user?.department || ""}</p>
              </div>
              <button
                onClick={handleLogout}
                className="ml-1 flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium text-rose-400 transition hover:bg-rose-900/30 hover:text-rose-300"
                title="Logout"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m9 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h10a2 2 0 012 2v1" />
                </svg>
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-10">
          <div className="mx-auto w-full">{children}</div>
        </main>
      </div>
    </div>
  );
}
