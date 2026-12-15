const origin = (import.meta.env.VITE_BACKEND_URL || "").replace(/\/$/, "");
export function read(key, fallback = null) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
export async function api(path, { method = "GET", body, signal, auth = false } = {}) {
  const headers = {};
  const token = localStorage.getItem("token");
  if (auth && token) headers.Authorization = "Bearer " + token;
  if (body && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }
  let response;
  try {
    response = await fetch(origin + "/api/" + path, {
      method,
      headers,
      body,
      signal: signal || AbortSignal.timeout(18000),
    });
  } catch (e) {
    if (signal?.aborted) throw e;
    throw new Error("Could not connect. Check your connection and try again.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    if (auth && response.status === 401 && localStorage.getItem("token") === token)
      window.dispatchEvent(new Event("session-ended"));
    const msg =
      typeof data?.message === "string"
        ? data.message
        : "This request could not be completed. Please try again.";
    throw Object.assign(new Error(msg), { status: response.status });
  }
  return data;
}
