import { useState, useEffect, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";
import {
  fetchSupportLeads,
  assignLead,
} from "../../api/support.js";

const STATUS_COLORS = {
  lead_created: "bg-indigo-500/10 text-indigo-300 border-indigo-500/20",
  meeting_logged: "bg-amber-500/10 text-amber-300 border-amber-500/20",
  verified_with_audio: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
  allocated: "bg-blue-500/10 text-blue-300 border-blue-500/20",
  claimed: "bg-purple-500/10 text-purple-300 border-purple-500/20",
  rejected: "bg-rose-500/10 text-rose-300 border-rose-500/20",
};

export default function SupportLeads() {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [assignModal, setAssignModal] = useState(null);
  const [assignToUserId, setAssignToUserId] = useState("");
  const [assignError, setAssignError] = useState("");

  const fetchLeads = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const data = await fetchSupportLeads(token);
      setLeads(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load verified leads");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleAssign = (lead) => {
    setAssignModal({ leadId: lead.id, leadName: lead.customer_name });
    setAssignToUserId("");
    setAssignError("");
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignModal || !token) return;

    const assignedTo = parseInt(assignToUserId, 10);
    if (!assignedTo) {
      setAssignError("Please enter a valid Sales user ID");
      return;
    }

    setAssignError("");
    try {
      await assignLead(token, assignModal.leadId, assignedTo);
      setAssignModal(null);
      await fetchLeads();
    } catch (err) {
      setAssignError(err instanceof Error ? err.message : "Failed to assign lead");
    }
  };

  const statusLabel = (s) =>
    s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">Support - Lead Allocation</h1>
          <p className="text-sm text-slate-400">
            Review verified leads and allocate them to Sales users for follow-up.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-rose-900/20 px-4 py-3 text-sm text-rose-300 border border-rose-500/30">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800">
          <h2 className="text-lg font-semibold text-white">Verified Leads Awaiting Allocation</h2>
          <p className="text-sm text-slate-400">
            Leads at the verified_with_audio stage ready for Support assignment.
          </p>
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
                <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    Loading leads...
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <svg className="h-8 w-8 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M2 12h20M2 12l2.286-4.286a2 2 0 011.714-1.714L9.714 3h4.571a2 2 0 011.714 1.714L22 12M2 12l2.286 4.286a2 2 0 001.714 1.714L9.714 21h4.571a2 2 0 001.714-1.714L22 12M3 7l9-6m0 0l9 6m-9 6v6m0 0v6m0-6H3m6 0v-6m6 6v-6" />
                      </svg>
                      <p className="text-sm font-medium text-slate-300">No verified leads awaiting allocation</p>
                    </div>
                  </td>
                </tr>
              ) : (
                leads.map((lead) => (
                  <tr key={lead.id} className="border-b border-slate-800 hover:bg-slate-800/30 transition">
                    <td className="px-6 py-4 text-sm font-mono text-slate-400">#{lead.id}</td>
                    <td className="px-6 py-4 text-sm font-medium text-white">{lead.customer_name}</td>
                    <td className="px-6 py-4 text-sm text-slate-300">{lead.phone || "—"}</td>
                    <td className="px-6 py-4 text-sm text-slate-300">{lead.email || "—"}</td>
                    <td className="px-6 py-4 text-sm text-slate-300">{lead.company || "—"}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleAssign(lead)}
                        className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition"
                      >
                        Assign to Sales
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign Modal */}
      {assignModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 max-w-md w-full">
            <h2 className="text-xl font-bold text-white mb-4">Assign Lead to Sales</h2>
            <p className="text-sm text-slate-400 mb-4">
              {assignModal.leadName} (Lead #{assignModal.leadId})
            </p>
            {assignError && (
              <div className="rounded-lg bg-rose-900/20 px-4 py-3 text-sm text-rose-300 border border-rose-500/30 mb-4">
                {assignError}
              </div>
            )}
            <form onSubmit={handleAssignSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">
                  Sales User ID <span className="text-rose-400">*</span>
                </label>
                <input
                  type="number"
                  name="assigned_to"
                  value={assignToUserId}
                  onChange={(e) => setAssignToUserId(e.target.value)}
                  className="appearance-none rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full"
                  placeholder="Enter Sales user ID"
                />
                <p className="text-xs text-slate-500">
                  The assigned user must belong to the Sales department.
                </p>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setAssignModal(null)}
                  className="flex-1 py-2 border border-slate-700 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 transition"
                >
                  Assign Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
