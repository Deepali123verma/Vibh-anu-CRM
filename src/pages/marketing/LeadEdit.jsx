import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { fetchMarketingLead, updateMarketingLead } from "../../api/marketing.js";

export default function LeadEdit() {
  const { leadId } = useParams();
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    customer_name: "",
    phone: "",
    email: "",
    company: "",
    description: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");

  const validate = useCallback(() => {
    const newErrors = {};
    if (!formData.customer_name.trim()) {
      newErrors.customer_name = "Customer full name is required";
    }
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Invalid email address";
    }
    if (formData.phone && !/^\+?[\d\s\-()]{7,}$/.test(formData.phone.trim())) {
      newErrors.phone = "Invalid phone number";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const fetchLead = useCallback(async () => {
    if (!token || !leadId) return;
    setLoading(true);
    try {
      const data = await fetchMarketingLead(token, parseInt(leadId));
      setFormData({
        customer_name: data.customer_name,
        phone: data.phone || "",
        email: data.email || "",
        company: data.company || "",
        description: data.description || "",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load lead");
    } finally {
      setLoading(false);
    }
  }, [token, leadId]);

  useEffect(() => {
    fetchLead();
  }, [fetchLead]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaveSuccess("");

    if (!validate()) return;
    if (!token || !user || !leadId) {
      setError("Authentication required");
      return;
    }

    setSaving(true);
    try {
      const payload = {};
      if (formData.customer_name.trim()) payload.customer_name = formData.customer_name.trim();
      if (formData.phone.trim()) payload.phone = formData.phone.trim();
      if (formData.email.trim()) payload.email = formData.email.trim();
      if (formData.company.trim()) payload.company = formData.company.trim();
      if (formData.description.trim()) payload.description = formData.description.trim();

      await updateMarketingLead(token, parseInt(leadId), payload);
      setSaveSuccess("Lead updated successfully");
      navigate(`/marketing/leads/${leadId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update lead");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-slate-400">Loading lead...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Edit Lead #{leadId}</h1>
          <p className="text-sm text-slate-400">
            Update lead details for {formData.customer_name || "this lead"}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigate(`/marketing/leads/${leadId}`)}
            className="px-4 py-2 border border-slate-700 rounded-lg shadow-sm text-sm font-medium text-slate-300 hover:bg-slate-800 transition"
          >
            Cancel
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-rose-900/20 px-4 py-3 text-sm text-rose-300 border border-rose-500/30">
          {error}
        </div>
      )}

      {saveSuccess && (
        <div className="rounded-lg bg-emerald-900/20 px-4 py-3 text-sm text-emerald-300 border border-emerald-500/30">
          {saveSuccess}
        </div>
      )}

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
        <form onSubmit={handleSubmit} className="space-y-6 max-w-xl">
          <div className="space-y-2">
            <label className="flex items-center gap-1 text-sm font-medium text-slate-300">
              Customer Full Name <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              autoComplete="off"
              value={formData.customer_name}
              onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
              className={`appearance-none rounded-lg border bg-slate-950 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition block w-full ${
                errors.customer_name ? "border-rose-500" : "border-slate-700"
              }`}
              placeholder="John Doe"
            />
            {errors.customer_name && (
              <p className="mt-1 text-xs text-rose-400">{errors.customer_name}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">Phone Number</label>
            <input
              type="tel"
              autoComplete="off"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className={`appearance-none rounded-lg border bg-slate-950 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition block w-full ${
                errors.phone ? "border-rose-500" : "border-slate-700"
              }`}
              placeholder="+1 (555) 000-0000"
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-rose-400">{errors.phone}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">Email Address</label>
            <input
              type="email"
              autoComplete="off"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className={`appearance-none rounded-lg border bg-slate-950 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition block w-full ${
                errors.email ? "border-rose-500" : "border-slate-700"
              }`}
              placeholder="john@example.com"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-rose-400">{errors.email}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">Company Name</label>
            <input
              type="text"
              autoComplete="off"
              value={formData.company}
              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              className="appearance-none rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition block w-full"
              placeholder="Acme Corp"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">Requirement / Description</label>
            <textarea
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="appearance-none rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition block w-full"
              placeholder="Describe the customer's requirements..."
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
