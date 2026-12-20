import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { fetchMarketingLeads } from "../../api/marketing.js";

const STATUS_COLORS = {
  lead_created: "bg-indigo-500/10 text-indigo-300 border-indigo-500/20",
  meeting_logged: "bg-amber-500/10 text-amber-300 border-amber-500/20",
  verified_with_audio: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
  allocated: "bg-blue-500/10 text-blue-300 border-blue-500/20",
  claimed: "bg-purple-500/10 text-purple-300 border-purple-500/20",
  rejected: "bg-rose-500/10 text-rose-300 border-rose-500/20",
  closed_won: "bg-emerald-600/20 text-emerald-300 border-emerald-500/30",
  closed_lost: "bg-slate-600/20 text-slate-300 border-slate-500/30",
  follow_up: "bg-blue-500/10 text-blue-300 border-blue-500/20",
};

export default function LeadList() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const fetchLeads = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const data = await fetchMarketingLeads(token);
      setLeads(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load leads");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const filteredLeads = leads.filter((lead) => {
    const matchesSearch =
      !search ||
      lead.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
      lead.company?.toLowerCase().includes(search.toLowerCase()) ||
      lead.email?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !statusFilter || lead.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statuses = [...new Set(leads.map((l) => l.status))].sort();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">Leads</h1>
          <p className="text-sm text-slate-400">
            Manage your marketing leads. View, create, and track lead progress.
          </p>
        </div>
        <Link
          to="/marketing/leads/create"
          className="inline-flex items-center gap-2 px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Create Lead
        </Link>
      </div>

      {error && (
        <div className="rounded-lg bg-rose-900/20 px-4 py-3 text-sm text-rose-300 border border-rose-500/30">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="relative">
            <svg
              className="absolute left-3 top-3 h-4 w-4 text-slate-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search by name, company, or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="block w-full pl-9 pr-3 py-2 border border-slate-700 rounded-lg bg-slate-950 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition sm:w-72"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="block w-full pl-3 pr-10 py-2 border border-slate-700 rounded-lg bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition sm:w-48"
          >
            <option value="">All Statuses</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-800/50">
                <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase">Lead ID</th>
                <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase">Customer Name</th>
                <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase">Phone</th>
                <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase">Email</th>
                <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase">Company</th>
                <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase">Status</th>
                <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase">Created</th>
                <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                    Loading leads...
                  </td>
                </tr>
              ) : filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <svg className="h-8 w-8 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M2 12h20M2 12l2.286-4.286a2 2 0 011.714-1.714L9.714 3h4.571a2 2 0 011.714 1.714L22 12M2 12l2.286 4.286a2 2 0 001.714 1.714L9.714 21h4.571a2 2 0 001.714-1.714L22 12M3 7l9-6m0 0l9 6m-9 6v6m0 0v6m0-6H3m6 0v-6m6 6v-6" />
                      </svg>
                      <p className="text-sm font-medium text-slate-300">No leads found</p>
                      {search || statusFilter ? (
                        <button
                          onClick={() => {
                            setSearch("");
                            setStatusFilter("");
                          }}
                          className="text-xs font-medium text-indigo-400 hover:text-indigo-300 underline"
                        >
                          Clear filters
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => (
                  <tr
                    key={lead.id}
                    className="border-b border-slate-800 hover:bg-slate-800/30 transition"
                  >
                    <td className="px-6 py-4 text-sm font-mono text-slate-400">
                      #{lead.id}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-white">
                      {lead.customer_name}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300">
                      {lead.phone || "—"}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300">
                      {lead.email || "—"}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300">
                      {lead.company || "—"}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium border ${STATUS_COLORS[lead.status] || "bg-slate-500/10 text-slate-300 border-slate-500/20"}`}
                      >
                        {lead.status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400 font-mono">
                      {new Date(lead.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        to={`/marketing/leads/${lead.id}`}
                        className="text-sm font-medium text-indigo-400 hover:text-indigo-300"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
