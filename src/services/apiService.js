import { APP_CONFIG } from "../config/config";

export async function apiRequest(endpoint, options = {}) {
  if (APP_CONFIG.DATA_MODE === "local") {
    return null; // Local горимд Zustand store ажиллана
  }

  const token = localStorage.getItem("auth_token");
  const response = await fetch(`${APP_CONFIG.API_BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }
  return response.json();
}
