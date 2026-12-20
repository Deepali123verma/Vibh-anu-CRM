import { API_BASE_URL } from "./health.js";

export async function fetchCommunicationLeads(token) {
  const response = await fetch(`${API_BASE_URL}/api/v1/communication/leads`, {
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
    throw new Error("Access denied: Communication department required");
  }

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.detail || "Failed to fetch leads");
  }

  return response.json();
}

export async function scheduleMeeting(token, meetingData) {
  const response = await fetch(`${API_BASE_URL}/api/v1/communication/meetings`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(meetingData),
  });

  if (response.status === 401) {
    throw new Error("Invalid or expired token");
  }

  if (response.status === 403) {
    throw new Error("Access denied: Communication department required");
  }

  if (response.status === 404) {
    throw new Error("Lead not found");
  }

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.detail || "Failed to schedule meeting");
  }

  return response.json();
}

export async function fetchMeetings(token) {
  const response = await fetch(`${API_BASE_URL}/api/v1/communication/meetings`, {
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
    throw new Error("Access denied: Communication department required");
  }

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.detail || "Failed to fetch meetings");
  }

  return response.json();
}

export async function updateMeeting(token, meetingId, meetingData) {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/communication/meetings/${meetingId}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(meetingData),
    }
  );

  if (response.status === 401) {
    throw new Error("Invalid or expired token");
  }

  if (response.status === 403) {
    throw new Error("Access denied: Communication department required");
  }

  if (response.status === 404) {
    throw new Error("Meeting not found");
  }

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.detail || "Failed to update meeting");
  }

  return response.json();
}
