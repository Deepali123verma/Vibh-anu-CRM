import { API_BASE_URL } from "./health.js";

export async function fetchVigilanceLeads(token) {
  const response = await fetch(`${API_BASE_URL}/api/v1/vigilance/leads`, {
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
    throw new Error("Access denied: Vigilance department required");
  }

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.detail || "Failed to fetch leads");
  }

  return response.json();
}

export async function verifyLead(token, leadId, status, remarks) {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/vigilance/leads/${leadId}/verify`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ status, remarks }),
    }
  );

  if (response.status === 401) {
    throw new Error("Invalid or expired token");
  }

  if (response.status === 403) {
    throw new Error("Access denied: Vigilance department required");
  }

  if (response.status === 404) {
    throw new Error("Lead not found");
  }

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.detail || "Failed to verify lead");
  }

  return response.json();
}

export async function rejectLead(token, leadId, remarks) {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/vigilance/leads/${leadId}/reject`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ status: "rejected", remarks }),
    }
  );

  if (response.status === 401) {
    throw new Error("Invalid or expired token");
  }

  if (response.status === 403) {
    throw new Error("Access denied: Vigilance department required");
  }

  if (response.status === 404) {
    throw new Error("Lead not found");
  }

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.detail || "Failed to reject lead");
  }

  return response.json();
}

export async function uploadAudio(token, leadId, file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${API_BASE_URL}/api/v1/vigilance/audio/upload?lead_id=${leadId}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      body: formData,
    }
  );

  if (response.status === 401) {
    throw new Error("Invalid or expired token");
  }

  if (response.status === 403) {
    throw new Error("Access denied: Vigilance department required");
  }

  if (response.status === 404) {
    throw new Error("Lead not found or audio upload not allowed at this stage");
  }

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.detail || "Failed to upload audio");
  }

  return response.json();
}

export async function fetchVigilanceVerifiedLeads(token) {
  const response = await fetch(`${API_BASE_URL}/api/v1/vigilance/leads/verified`, {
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
    throw new Error("Access denied: Vigilance department required");
  }

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.detail || "Failed to fetch verified leads");
  }

  return response.json();
}

// Upload with real progress via XHR (fetch does not expose upload progress).
export function uploadAudioWithProgress(token, leadId, file, onProgress) {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_BASE_URL}/api/v1/vigilance/audio/upload?lead_id=${leadId}`, true);
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };
    xhr.onload = () => {
      if (xhr.status === 201) {
        try { resolve(JSON.parse(xhr.responseText)); } catch { resolve(null); }
      } else if (xhr.status === 401) {
        reject(new Error("Invalid or expired token"));
      } else if (xhr.status === 403) {
        reject(new Error("Access denied: Vigilance department required"));
      } else {
        let data = {};
        try { data = JSON.parse(xhr.responseText); } catch {}
        reject(new Error(data.detail || "Failed to upload audio"));
      }
    };
    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.ontimeout = () => reject(new Error("Upload timed out"));
    xhr.send(formData);
  });
}

export async function getAudioRecording(token, audioId) {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/vigilance/audio/${audioId}`,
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
    throw new Error("Access denied");
  }

  if (response.status === 404) {
    throw new Error("Audio recording not found");
  }

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.detail || "Failed to fetch audio recording");
  }

  return response.json();
}

export async function downloadAudioFile(token, audioId) {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/vigilance/audio/${audioId}/file`,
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
    throw new Error("Access denied");
  }

  if (response.status === 404) {
    throw new Error("Audio file not found");
  }

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.detail || "Failed to download audio file");
  }

  return response.blob();
}
