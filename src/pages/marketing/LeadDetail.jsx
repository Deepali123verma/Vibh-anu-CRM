import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { fetchMarketingLead } from "../../api/marketing.js";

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

export default function LeadDetail() {
  const { leadId } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchLead = useCallback(async () => {
    if (!token || !leadId) return;
    setLoading(true);
    setError("");
    try {
      const data = await fetchMarketingLead(token, parseInt(leadId));
      setLead(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load lead");
    } finally {
      setLoading(false);
    }
  }, [token, leadId]);

  useEffect(() => {
    fetchLead();
  }, [fetchLead]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-slate-400">Loading lead...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-20 text-center">
        <div className="rounded-lg bg-rose-900/20 px-6 py-4 text-sm text-rose-300 border border-rose-500/30 inline-block">
          {error}
        </div>
        <div className="mt-6">
          <button
            onClick={() => navigate("/marketing/leads")}
            className="px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Back to Leads
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Lead #{lead.id}</h1>
          <p className="text-sm text-slate-400">
            Lead details for {lead.customer_name}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/marketing/leads"
            className="px-4 py-2 border border-slate-700 rounded-lg shadow-sm text-sm font-medium text-slate-300 hover:bg-slate-800 transition"
          >
            Back to List
          </Link>
          <Link
            to={`/marketing/leads/${lead.id}/edit`}
            className="px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition"
          >
            Edit Lead
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-rose-900/20 px-4 py-3 text-sm text-rose-300 border border-rose-500/30">
          {error}
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-3">
            Customer Name
          </p>
          <p className="text-lg font-semibold text-white">{lead.customer_name}</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-3">
            Status
          </p>
          <span
            className={`inline-flex px-3 py-1 rounded-full text-xs font-medium border ${STATUS_COLORS[lead.status] || "bg-slate-500/10 text-slate-300 border-slate-500/20"}`}
          >
            {lead.status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
          </span>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-3">
            Lead ID
          </p>
          <p className="text-lg font-mono font-semibold text-slate-300">#{lead.id}</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-3">
            Phone
          </p>
          <p className="text-sm text-slate-300">{lead.phone || "—"}</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-3">
            Email
          </p>
          <p className="text-sm text-slate-300">{lead.email || "—"}</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-3">
            Company
          </p>
          <p className="text-sm text-slate-300">{lead.company || "—"}</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 lg:col-span-2">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-3">
            Description / Requirements
          </p>
          <p className="text-sm text-slate-300 whitespace-pre-wrap">
            {lead.description || "No description provided."}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-3">
            Created By
          </p>
          <p className="text-sm font-mono text-slate-300">User #{lead.created_by}</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-3">
            Created At
          </p>
          <p className="text-sm font-mono text-slate-300">
            {new Date(lead.created_at).toLocaleString()}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-3">
            Updated At
          </p>
          <p className="text-sm font-mono text-slate-300">
            {new Date(lead.updated_at).toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}
