import { API_BASE_URL } from "./health.js";

export async function fetchMarketingLeads(token) {
  const response = await fetch(`${API_BASE_URL}/api/v1/marketing/leads`, {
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
    throw new Error("Access denied: Marketing department required");
  }

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.detail || "Failed to fetch leads");
  }

  return response.json();
}

export async function fetchMarketingLead(token, leadId) {
  const response = await fetch(`${API_BASE_URL}/api/v1/marketing/leads/${leadId}`, {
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
    throw new Error("Access denied: You can only view leads you created");
  }

  if (response.status === 404) {
    throw new Error("Lead not found");
  }

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.detail || "Failed to fetch lead");
  }

  return response.json();
}

export async function createMarketingLead(token, data) {
  const response = await fetch(`${API_BASE_URL}/api/v1/marketing/leads`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(data),
  });

  if (response.status === 401) {
    throw new Error("Invalid or expired token");
  }

  if (response.status === 403) {
    throw new Error("Access denied: Marketing department required");
  }

  if (!response.ok) {
    const errData = await response.json();
    if (errData.detail) {
      if (Array.isArray(errData.detail)) {
        throw new Error(errData.detail.map((e) => e.msg).join(", "));
      }
      throw new Error(errData.detail);
    }
    throw new Error("Failed to create lead");
  }

  return response.json();
}

export async function updateMarketingLead(token, leadId, data) {
  const response = await fetch(`${API_BASE_URL}/api/v1/marketing/leads/${leadId}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(data),
  });

  if (response.status === 401) {
    throw new Error("Invalid or expired token");
  }

  if (response.status === 403) {
    throw new Error("Access denied: You can only update leads you created");
  }

  if (response.status === 404) {
    throw new Error("Lead not found");
  }

  if (!response.ok) {
    const errData = await response.json();
    if (errData.detail) {
      if (Array.isArray(errData.detail)) {
        throw new Error(errData.detail.map((e) => e.msg).join(", "));
      }
      throw new Error(errData.detail);
    }
    throw new Error("Failed to update lead");
  }

  return response.json();
}
