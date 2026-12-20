import { useState, useEffect, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";
import {
  fetchCommunicationLeads,
  scheduleMeeting,
  fetchMeetings,
  updateMeeting,
} from "../../api/communication.js";

const STATUS_COLORS = {
  lead_created: "bg-indigo-500/10 text-indigo-300 border-indigo-500/20",
  meeting_logged: "bg-amber-500/10 text-amber-300 border-amber-500/20",
  verified_with_audio: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
  allocated: "bg-blue-500/10 text-blue-300 border-blue-500/20",
  claimed: "bg-purple-500/10 text-purple-300 border-purple-500/20",
  rejected: "bg-rose-500/10 text-rose-300 border-rose-500/20",
};

export default function CommunicationLeads() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [leads, setLeads] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [meetingModal, setMeetingModal] = useState(null);
  const [meetingDate, setMeetingDate] = useState("");
  const [meetingTime, setMeetingTime] = useState("");
  const [meetingType, setMeetingType] = useState("");
  const [meetingNotes, setMeetingNotes] = useState("");
  const [meetingError, setMeetingError] = useState("");

  const fetchLeads = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const data = await fetchCommunicationLeads(token);
      setLeads(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch leads");
    } finally {
      setLoading(false);
    }
  }, [token]);

  const fetchMeetingsList = useCallback(async () => {
    if (!token) return;
    try {
      const data = await fetchMeetings(token);
      setMeetings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch meetings");
    }
  }, [token]);

  useEffect(() => {
    fetchLeads();
    fetchMeetingsList();
  }, [fetchLeads, fetchMeetingsList]);

  const handleSchedule = (lead) => {
    setMeetingModal({ leadId: lead.id, leadName: lead.customer_name });
    setMeetingDate("");
    setMeetingTime("");
    setMeetingType("");
    setMeetingNotes("");
    setMeetingError("");
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    if (!meetingModal || !token) return;

    setMeetingError("");
    try {
      await scheduleMeeting(token, {
        lead_id: meetingModal.leadId,
        meeting_date: meetingDate,
        meeting_time: meetingTime,
        meeting_type: meetingType,
        notes: meetingNotes || undefined,
      });
      setMeetingModal(null);
      await fetchLeads();
      await fetchMeetingsList();
    } catch (err) {
      setMeetingError(err instanceof Error ? err.message : "Failed to schedule meeting");
    }
  };

  const statusLabel = (s) =>
    s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">Communication - Meeting Management</h1>
          <p className="text-sm text-slate-400">
            View leads ready for outreach and schedule discovery meetings.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-rose-900/20 px-4 py-3 text-sm text-rose-300 border border-rose-500/30">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Leads Ready for Outreach</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-800/50">
                  <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase">Lead ID</th>
                  <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase">Customer Name</th>
                  <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase">Phone</th>
                  <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase">Email</th>
                  <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                      Loading leads...
                    </td>
                  </tr>
                ) : leads.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <svg className="h-8 w-8 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M2 12h20M2 12l2.286-4.286a2 2 0 011.714-1.714L9.714 3h4.571a2 2 0 011.714 1.714L22 12M2 12l2.286 4.286a2 2 0 001.714 1.714L9.714 21h4.571a2 2 0 001.714-1.714L22 12M3 7l9-6m0 0l9 6m-9 6v6m0 0v6m0-6H3m6 0v-6m6 6v-6" />
                        </svg>
                        <p className="text-sm font-medium text-slate-300">No leads ready for outreach</p>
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
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleSchedule(lead)}
                          className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 transition"
                        >
                          Schedule Meeting
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800">
            <h2 className="text-lg font-semibold text-white">Scheduled Meetings</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-800/50">
                  <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase">Meeting ID</th>
                  <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase">Lead ID</th>
                  <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase">Date</th>
                  <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase">Time</th>
                  <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase">Type</th>
                  <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase">Status</th>
                </tr>
              </thead>
              <tbody>
                {meetings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <p className="text-sm text-slate-400">No meetings scheduled yet</p>
                    </td>
                  </tr>
                ) : (
                  meetings.map((m) => (
                    <tr key={m.id} className="border-b border-slate-800 hover:bg-slate-800/30 transition">
                      <td className="px-6 py-4 text-sm font-mono text-slate-400">#{m.id}</td>
                      <td className="px-6 py-4 text-sm text-slate-300">#{m.lead_id}</td>
                      <td className="px-6 py-4 text-sm text-slate-300">{m.meeting_date}</td>
                      <td className="px-6 py-4 text-sm text-slate-300">{m.meeting_time}</td>
                      <td className="px-6 py-4 text-sm text-slate-300">{m.meeting_type}</td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium border ${
                            m.status === "scheduled"
                              ? "bg-amber-500/10 text-amber-300 border-amber-500/20"
                              : "bg-slate-500/10 text-slate-300 border-slate-500/20"
                          }`}
                        >
                          {m.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Schedule Meeting Modal */}
      {meetingModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 max-w-md w-full">
            <h2 className="text-xl font-bold text-white mb-4">Schedule Meeting</h2>
            <p className="text-sm text-slate-400 mb-4">
              {meetingModal.leadName} (Lead #{meetingModal.leadId})
            </p>
            {meetingError && (
              <div className="rounded-lg bg-rose-900/20 px-4 py-3 text-sm text-rose-300 border border-rose-500/30 mb-4">
                {meetingError}
              </div>
            )}
            <form onSubmit={handleScheduleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">
                  Meeting Date <span className="text-rose-400">*</span>
                </label>
                <input
                  type="date"
                  value={meetingDate}
                  onChange={(e) => setMeetingDate(e.target.value)}
                  className="appearance-none rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">
                  Meeting Time <span className="text-rose-400">*</span>
                </label>
                <input
                  type="time"
                  value={meetingTime}
                  onChange={(e) => setMeetingTime(e.target.value)}
                  className="appearance-none rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">
                  Meeting Type <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={meetingType}
                  onChange={(e) => setMeetingType(e.target.value)}
                  className="appearance-none rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full"
                  placeholder="e.g., Discovery Call"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">Notes</label>
                <textarea
                  rows={3}
                  value={meetingNotes}
                  onChange={(e) => setMeetingNotes(e.target.value)}
                  className="appearance-none rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full"
                  placeholder="Meeting notes..."
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setMeetingModal(null)}
                  className="flex-1 py-2 border border-slate-700 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 transition"
                >
                  Schedule Meeting
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
