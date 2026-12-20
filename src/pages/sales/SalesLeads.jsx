import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";
import {
  fetchSalesLeads,
  claimLead,
  updateLeadStatus,
  getLeadAudio,
} from "../../api/sales.js";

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

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");

async function fetchAudioBlob(url, token) {
  const resp = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!resp.ok) throw new Error("Failed to fetch audio file");
  return URL.createObjectURL(await resp.blob());
}

export default function SalesLeads() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [audioModal, setAudioModal] = useState(null);
  const [audioError, setAudioError] = useState("");

  const fetchLeads = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const data = await fetchSalesLeads(token);
      setLeads(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch assigned leads");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleClaim = async (leadId) => {
    if (!token) return;
    try {
      await claimLead(token, leadId);
      await fetchLeads();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to claim lead");
    }
  };

  const handleStatusUpdate = async (leadId, status) => {
    if (!token) return;
    try {
      await updateLeadStatus(token, leadId, status);
      await fetchLeads();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update lead status");
    }
  };

  const audioPlaybackUrlRef = useRef(null);
  const audioFallbackUsedRef = useRef(false);

  const handleAudio = async (leadId, leadName) => {
    if (!token) return;
    audioFallbackUsedRef.current = false;
    setAudioModal({ leadId, leadName, recording: null, audioUrl: null });
    setAudioError("");
    try {
      const recording = await getLeadAudio(token, leadId);
      setAudioModal((prev) => (prev ? { ...prev, recording } : null));
      const base = `${API_BASE}/api/v1/vigilance/audio/${recording.id}`;
      audioPlaybackUrlRef.current = `${base}/playback`;
      let url;
      try {
        url = await fetchAudioBlob(`${base}/file`, token);      // try original AAC first
      } catch {
        url = await fetchAudioBlob(`${base}/playback`, token);  // WAV fallback if original fetch fails
      }
      setAudioModal((prev) => (prev ? { ...prev, audioUrl: url } : null));
    } catch (err) {
      setAudioError(err instanceof Error ? err.message : "Failed to load audio");
    }
  };

  const handleAudioError = () => {
    if (audioFallbackUsedRef.current) return;
    const playbackUrl = audioPlaybackUrlRef.current;
    if (!playbackUrl) return;
    audioFallbackUsedRef.current = true;
    fetchAudioBlob(playbackUrl, token)
      .then((url) => {
        setAudioModal((prev) => {
          if (!prev) return prev;
          if (prev.audioUrl) URL.revokeObjectURL(prev.audioUrl);
          return { ...prev, audioUrl: url };
        });
      })
      .catch(() => setAudioError("This browser could not decode the audio recording."));
  };

  const statusLabel = (s) =>
    s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">Sales - Lead Management</h1>
          <p className="text-sm text-slate-400">
            View leads assigned to you, claim them, update their status, and listen to verification audio.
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
          <h2 className="text-lg font-semibold text-white">Assigned Leads</h2>
          <p className="text-sm text-slate-400">
            Leads allocated or claimed and assigned to you.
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
                <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase">Status</th>
                <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    Loading leads...
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <svg className="h-8 w-8 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M2 12h20M2 12l2.286-4.286a2 2 0 011.714-1.714L9.714 3h4.571a2 2 0 011.714 1.714L22 12M2 12l2.286 4.286a2 2 0 001.714 1.714L9.714 21h4.571a2 2 0 001.714-1.714L22 12M3 7l9-6m0 0l9 6m-9 6v6m0 0v6m0-6H3m6 0v-6m6 6v-6" />
                      </svg>
                      <p className="text-sm font-medium text-slate-300">No assigned leads</p>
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
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium border ${STATUS_COLORS[lead.status] || "bg-slate-500/10 text-slate-300 border-slate-500/20"}`}
                      >
                        {statusLabel(lead.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {lead.status === "allocated" && (
                        <button
                          onClick={() => handleClaim(lead.id)}
                          className="mb-2 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition"
                        >
                          Claim Lead
                        </button>
                      )}
                      {lead.status === "claimed" && (
                        <div className="flex flex-col gap-1">
                          <button
                            onClick={() => () => handleStatusUpdate(lead.id, "closed_won")}
                            className="px-3 py-1.5 text-xs font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-500 transition"
                          >
                            Close Won
                          </button>
                          <button
                            onClick={() => () => handleStatusUpdate(lead.id, "closed_lost")}
                            className="px-3 py-1.5 text-xs font-medium text-white bg-rose-600 rounded-lg hover:bg-rose-500 transition"
                          >
                            Close Lost
                          </button>
                          <button
                            onClick={() => () => handleStatusUpdate(lead.id, "follow_up")}
                            className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition"
                          >
                            Follow Up
                          </button>
                        </div>
                      )}
                      {lead.status === "verified_with_audio" || lead.status === "allocated" || lead.status === "claimed" ? (
                        <button
                          onClick={() => handleAudio(lead.id, lead.customer_name)}
                          className="mt-2 px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 transition"
                        >
                          Play Audio
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audio Playback Modal */}
      {audioModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">Audio Recording</h2>
              <button
                onClick={() => {
                  if (audioModal?.audioUrl) URL.revokeObjectURL(audioModal.audioUrl);
                  setAudioModal(null);
                }}
                className="text-slate-400 hover:text-white"
                aria-label="Close"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <p className="text-sm text-slate-400 mb-4">
              {audioModal.leadName} (Lead #{audioModal.leadId})
            </p>
            {audioError && (
              <div className="rounded-lg bg-rose-900/20 px-4 py-3 text-sm text-rose-300 border border-rose-500/30 mb-4">
                {audioError}
              </div>
            )}
            {audioModal.recording && (
              <div className="space-y-3">
                <div className="rounded-lg border border-slate-800 bg-slate-800/50 p-4">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-2">
                    Recording Details
                  </p>
                  <div className="space-y-1 text-sm">
                    <p className="text-slate-300">
                      <span className="font-mono text-indigo-400">File:</span>{" "}
                      {audioModal.recording.file_name}
                    </p>
                    <p className="text-slate-300">
                      <span className="font-mono text-indigo-400">Size:</span>{" "}
                      {(audioModal.recording.file_size / 1024).toFixed(1)} KB
                    </p>
                    <p className="text-slate-300">
                      <span className="font-mono text-indigo-400">Type:</span>{" "}
                      {audioModal.recording.content_type}
                    </p>
                    <p className="text-slate-300">
                      <span className="font-mono text-indigo-400">Uploaded:</span>{" "}
                      {new Date(audioModal.recording.uploaded_at).toLocaleString()}
                    </p>
                    <p className="text-slate-300">
                      <span className="font-mono text-indigo-400">Uploaded By:</span>{" "}
                      User #{audioModal.recording.uploaded_by}
                    </p>
                  </div>
                </div>
                {audioModal.audioUrl && (
                  <div className="pt-4">
                    <audio
                      controls
                      autoPlay
                      className="w-full"
                      src={audioModal.audioUrl}
                      onError={handleAudioError}
                    ></audio>
                  </div>
                )}
                {!audioModal.audioUrl && !audioError && (
                  <div className="pt-4">
                    <p className="text-sm text-slate-400">Loading audio...</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
