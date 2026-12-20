export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");

/**
 * Query the FastAPI backend health endpoint without mocking offline states.
 */
export async function fetchBackendHealth(signal) {
  const endpoint = `${API_BASE_URL}/api/v1/health`;

  try {
    const response = await fetch(endpoint, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      signal,
    });

    if (!response.ok) {
      return {
        ok: false,
        endpoint,
        error: `Backend responded with HTTP ${response.status} (${response.statusText || "Error"}).`,
      };
    }

    const data = await response.json();
    return {
      ok: true,
      endpoint,
      data,
    };
  } catch (err) {
    if (err && err.name === "AbortError") {
      return { ok: false, aborted: true, endpoint };
    }

    return {
      ok: false,
      endpoint,
      error:
        "Unable to reach the FastAPI backend. Ensure the backend server is running and CORS allows this origin.",
    };
  }
}
