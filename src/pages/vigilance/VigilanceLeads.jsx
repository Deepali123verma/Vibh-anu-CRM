import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";
import {
  fetchVigilanceLeads,
  fetchVigilanceVerifiedLeads,
  verifyLead,
  rejectLead,
  uploadAudioWithProgress,
} from "../../api/vigilance.js";

const STATUS_COLORS = {
  lead_created: "bg-indigo-500/10 text-indigo-300 border-indigo-500/20",
  meeting_logged: "bg-amber-500/10 text-amber-300 border-amber-500/20",
  verified_with_audio: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
  allocated: "bg-blue-500/10 text-blue-300 border-blue-500/20",
  claimed: "bg-purple-500/10 text-purple-300 border-purple-500/20",
  rejected: "bg-rose-500/10 text-rose-300 border-rose-500/20",
};

export default function VigilanceLeads() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [verifyModal, setVerifyModal] = useState(null);
  const [verifyRemarks, setVerifyRemarks] = useState("");
  const [audioModal, setAudioModal] = useState(null);
  const [audioFile, setAudioFile] = useState(null);
  const [audioError, setAudioError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [verifiedLeads, setVerifiedLeads] = useState([]);
  const [verifiedLoading, setVerifiedLoading] = useState(true);
  const [verifiedError, setVerifiedError] = useState("");
  const [uploadProgress, setUploadProgress] = useState(null);

  const fetchLeads = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const data = await fetchVigilanceLeads(token);
      setLeads(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load leads");
    } finally {
      setLoading(false);
    }
  }, [token]);

  const fetchVerifiedLeads = useCallback(async () => {
    if (!token) return;
    setVerifiedLoading(true);
    setVerifiedError("");
    try {
      const data = await fetchVigilanceVerifiedLeads(token);
      setVerifiedLeads(data);
    } catch (err) {
      setVerifiedError(err instanceof Error ? err.message : "Failed to load verified leads");
    } finally {
      setVerifiedLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  useEffect(() => {
    fetchVerifiedLeads();
  }, [fetchVerifiedLeads]);

  useEffect(() => {
    if (!successMsg) return;
    const t = setTimeout(() => setSuccessMsg(""), 7000);
    return () => clearTimeout(t);
  }, [successMsg]);

  const handleVerify = (lead) => {
    setVerifyModal({ leadId: lead.id, leadName: lead.customer_name });
    setVerifyRemarks("");
  };

  const handleSubmitVerify = async (e) => {
    e.preventDefault();
    if (!verifyModal || !token || verifying) return;

    // Determine the action from the submit button that triggered the form
    // (type="submit" with value="verified" | "rejected").
    const submitter = e.nativeEvent?.submitter;
    const status = submitter?.value === "rejected" ? "rejected" : "verified";

    setVerifying(true);
    setVerifyError("");
    setSuccessMsg("");
    try {
      if (status === "verified") {
        await verifyLead(token, verifyModal.leadId, "verified", verifyRemarks);
      } else {
        await rejectLead(token, verifyModal.leadId, verifyRemarks);
      }
      setSuccessMsg(
        status === "verified"
          ? `Lead #${verifyModal.leadId} verified successfully.`
          : `Lead #${verifyModal.leadId} rejected successfully.`
      );
      setVerifyModal(null);
      await fetchLeads();
    } catch (err) {
      setVerifyError(err instanceof Error ? err.message : "Failed to process verification");
    } finally {
      setVerifying(false);
    }
  };

  const handleAudioUpload = (lead) => {
    setAudioModal({ leadId: lead.id, leadName: lead.customer_name });
    setAudioFile(null);
    setAudioError("");
    setUploadProgress(null);
  };

  const handleAudioSubmit = async (e) => {
    e.preventDefault();
    if (!audioModal || !audioFile || !token) return;

    setAudioError("");
    setUploadProgress(0);
    try {
      await uploadAudioWithProgress(token, audioModal.leadId, audioFile, (pct) => setUploadProgress(pct));
      setSuccessMsg(`Audio uploaded successfully for Lead #${audioModal.leadId}.`);
      setAudioModal(null);
      setAudioFile(null);
      await fetchLeads();
      await fetchVerifiedLeads();
    } catch (err) {
      setAudioError(err instanceof Error ? err.message : "Failed to upload audio");
    } finally {
      setUploadProgress(null);
    }
  };

  const statusLabel = (s) =>
    s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">Vigilance - Lead Verification</h1>
          <p className="text-sm text-slate-400">
            Review leads at the meeting_logged stage. Verify or reject leads, and upload assessment audio for verified leads.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-rose-900/20 px-4 py-3 text-sm text-rose-300 border border-rose-500/30">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="rounded-lg bg-emerald-900/20 px-4 py-3 text-sm text-emerald-300 border border-emerald-500/30">
          {successMsg}
        </div>
      )}

      <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800">
          <h2 className="text-lg font-semibold text-white">Leads Requiring Verification</h2>
          <p className="text-sm text-slate-400">
            Leads at the meeting_logged stage awaiting Vigilance review.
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
                      <p className="text-sm font-medium text-slate-300">No leads requiring verification</p>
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
                        onClick={() => handleVerify(lead)}
                        className="mr-2 px-3 py-1.5 text-xs font-medium text-white bg-amber-600 rounded-lg hover:bg-amber-500 transition"
                      >
                        Verify / Reject
                      </button>
                      {lead.status === "verified_with_audio" ? (
                        <button
                          onClick={() => handleAudioUpload(lead)}
                          className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 transition"
                        >
                          Upload Audio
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

      {/* Verified Leads - Assessment Audio */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white">Verified Leads – Assessment Audio</h2>
            <p className="text-sm text-slate-400">
              Leads at the verified_with_audio stage. Upload assessment audio (AAC, MP3, WAV) for each.
            </p>
          </div>
          <button
            onClick={fetchVerifiedLeads}
            className="px-3 py-1.5 text-xs font-medium text-white bg-slate-700 rounded-lg hover:bg-slate-600 transition shrink-0"
          >
            {verifiedLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {verifiedError && (
          <div className="px-6 py-3 text-sm text-rose-300 border-b border-slate-800">{verifiedError}</div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-800/50">
                <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase">Lead ID</th>
                <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase">Customer Name</th>
                <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase">Company</th>
                <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase">Audio Recordings</th>
                <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {verifiedLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">Loading verified leads...</td>
                </tr>
              ) : verifiedLeads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <p className="text-sm font-medium text-slate-300">No verified leads awaiting assessment audio</p>
                  </td>
                </tr>
              ) : (
                verifiedLeads.map((lead) => (
                  <tr key={lead.id} className="border-b border-slate-800 hover:bg-slate-800/30 transition">
                    <td className="px-6 py-4 text-sm font-mono text-slate-400">#{lead.id}</td>
                    <td className="px-6 py-4 text-sm font-medium text-white">{lead.customer_name}</td>
                    <td className="px-6 py-4 text-sm text-slate-300">{lead.company || "—"}</td>
                    <td className="px-6 py-4 text-sm">
                      {lead.audio_count > 0 ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                          {lead.audio_count} recording{lead.audio_count > 1 ? "s" : ""}
                        </span>
                      ) : (
                        <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-slate-500/10 text-slate-300 border border-slate-500/20">
                          None
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleAudioUpload(lead)}
                        className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 transition"
                      >
                        Upload Audio
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Verify / Reject Modal */}
      {verifyModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 max-w-md w-full">
            <h2 className="text-xl font-bold text-white mb-1">Verify / Reject Lead</h2>
            <p className="text-sm text-slate-400 mb-4">
              {verifyModal.leadName} (Lead #{verifyModal.leadId})
            </p>
            <form onSubmit={handleSubmitVerify} className="space-y-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">Remarks</label>
                <textarea
                  rows={3}
                  value={verifyRemarks}
                  onChange={(e) => setVerifyRemarks(e.target.value)}
                  className="appearance-none rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full"
                  placeholder="Enter verification remarks..."
                />
              </div>
              {verifyError && (
                <div className="rounded-lg bg-rose-900/20 px-4 py-3 text-sm text-rose-300 border border-rose-500/30">
                  {verifyError}
                </div>
              )}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setVerifyModal(null)}
                  disabled={verifying}
                  className="flex-1 py-2 border border-slate-700 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  name="action"
                  value="verified"
                  disabled={verifying}
                  className="flex-1 py-2 rounded-lg text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {verifying ? "Verifying..." : "Verify Lead"}
                </button>
                <button
                  type="submit"
                  name="action"
                  value="rejected"
                  disabled={verifying}
                  className="flex-1 py-2 rounded-lg text-sm font-medium text-white bg-rose-600 hover:bg-rose-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {verifying ? "Rejecting..." : "Reject Lead"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Audio Upload Modal */}
      {audioModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 max-w-md w-full">
            <h2 className="text-xl font-bold text-white mb-4">Upload Assessment Audio</h2>
            <p className="text-sm text-slate-400 mb-4">
              {audioModal.leadName} (Lead #{audioModal.leadId})
            </p>
            {audioError && (
              <div className="rounded-lg bg-rose-900/20 px-4 py-3 text-sm text-rose-300 border border-rose-500/30 mb-4">
                {audioError}
              </div>
            )}
            <form onSubmit={handleAudioSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">
                  Select Audio File <span className="text-rose-400">*</span>
                </label>
                <input
                  type="file"
                  accept="audio/mpeg,audio/mp3,audio/wav,audio/wave,audio/ogg,audio/aac,audio/mp4,audio/x-m4a,audio/webm"
                  disabled={uploadProgress !== null}
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    setAudioFile(file);
                  }}
                  className="block w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                />
                {audioFile && (
                  <p className="text-xs text-slate-400">
                    Selected: {audioFile.name} ({Math.round(audioFile.size / 1024)} KB)
                  </p>
                )}
              </div>

              {uploadProgress !== null && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Uploading...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 transition-all duration-200"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setAudioModal(null)}
                  disabled={uploadProgress !== null}
                  className="flex-1 py-2 border border-slate-700 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!audioFile || uploadProgress !== null}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium text-white transition disabled:opacity-50 disabled:cursor-not-allowed ${
                    !audioFile || uploadProgress !== null
                      ? "bg-slate-500 cursor-not-allowed"
                      : "bg-indigo-600 hover:bg-indigo-500"
                  }`}
                >
                  {uploadProgress !== null ? `Uploading... ${uploadProgress}%` : "Upload Audio"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
