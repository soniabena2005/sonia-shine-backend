import { API_URL, API_ORIGIN } from "../config";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export function imageSrc(url) {
  if (!url) return null;
  return url.startsWith("/") ? API_ORIGIN + url : url;
}

export async function request(path, { method = "GET", body, token, timeout = 10000 } = {}) {
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    if (err && err.name === "AbortError") {
      throw new ApiError("The server took too long to answer. Please try again.", 0);
    }
    throw new ApiError("Cannot reach the server. Check that the backend is running and that the API address is correct.", 0);
  } finally {
    clearTimeout(timer);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const details = Array.isArray(data?.errors) ? data.errors.join(". ") : "";
    throw new ApiError(details || data?.message || `Request failed (${response.status}).`, response.status);
  }
  return data;
}
