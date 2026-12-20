import { API_BASE_URL } from "./health.js";

export async function fetchSupportLeads(token) {
  const response = await fetch(`${API_BASE_URL}/api/v1/support/leads`, {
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
    throw new Error("Access denied: Support department required");
  }

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.detail || "Failed to fetch verified leads");
  }

  return response.json();
}

export async function fetchAssignments(token) {
  const response = await fetch(`${API_BASE_URL}/api/v1/support/assignments`, {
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
    throw new Error("Access denied: Support department required");
  }

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.detail || "Failed to fetch assignments");
  }

  return response.json();
}

export async function assignLead(token, leadId, assignedTo) {
  const response = await fetch(`${API_BASE_URL}/api/v1/support/assignments`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ lead_id: leadId, assigned_to: assignedTo }),
  });

  if (response.status === 401) {
    throw new Error("Invalid or expired token");
  }

  if (response.status === 403) {
    throw new Error("Access denied: Support department required");
  }

  if (response.status === 404) {
    const data = await response.json();
    throw new Error(data.detail || "Lead or assigned user not found");
  }

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.detail || "Failed to assign lead");
  }

  return response.json();
}

export async function updateAssignment(token, assignmentId, status) {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/support/assignments/${assignmentId}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ status }),
    }
  );

  if (response.status === 401) {
    throw new Error("Invalid or expired token");
  }

  if (response.status === 403) {
    throw new Error("Access denied: Support department required");
  }

  if (response.status === 404) {
    throw new Error("Assignment not found");
  }

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.detail || "Failed to update assignment");
  }

  return response.json();
}

export async function fetchSalesUsers(token) {
  const response = await fetch(`${API_BASE_URL}/api/v1/auth/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch user profile");
  }

  return response.json();
}
