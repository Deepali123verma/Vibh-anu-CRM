import { API_BASE_URL } from "./health.js";

export async function fetchSalesLeads(token) {
  const response = await fetch(`${API_BASE_URL}/api/v1/sales/leads`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
  });

  if (response.status === 401) {
    throw new Error("Invalid or expired token");
  }

  if (response.status === 403) {
    throw new Error("Access denied: Sales department required");
  }

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.detail || "Failed to fetch assigned leads");
  }

  return response.json();
}

export async function claimLead(token, leadId) {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/sales/leads/${leadId}/claim`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    }
  );

  if (response.status === 401) {
    throw new Error("Invalid or expired token");
  }

  if (response.status === 403) {
    throw new Error("Access denied: Sales department required");
  }

  if (response.status === 404) {
    throw new Error("Lead not found");
  }

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.detail || "Failed to claim lead");
  }

  return response.json();
}

export async function updateLeadStatus(token, leadId, status) {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/sales/leads/${leadId}/status?status=${encodeURIComponent(status)}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    }
  );

  if (response.status === 401) {
    throw new Error("Invalid or expired token");
  }

  if (response.status === 403) {
    throw new Error("Access denied: Sales department required");
  }

  if (response.status === 404) {
    throw new Error("Lead not found");
  }

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.detail || "Failed to update lead status");
  }

  return response.json();
}

export async function getLeadAudio(token, leadId) {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/sales/leads/${leadId}/audio`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    }
  );

  if (response.status === 401) {
    throw new Error("Invalid or expired token");
  }

  if (response.status === 403) {
    throw new Error("Access denied: This lead is not assigned to you");
  }

  if (response.status === 404) {
    throw new Error("No audio recording found for this lead");
  }

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.detail || "Failed to fetch audio recording");
  }

  return response.json();
}
