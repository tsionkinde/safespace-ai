import { AnalysisResult, Incident, User } from "../types";

const TOKEN_KEY = "safespace_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(path, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  register: (data: { email: string; full_name: string; password: string }) =>
    request<{ access_token: string; user: User }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (data: { email: string; password: string }) =>
    request<{ access_token: string; user: User }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  me: () => request<User>("/api/auth/me"),

  analyzeMessage: (message: string, platform: string) =>
    request<AnalysisResult>("/api/analysis/detect", {
      method: "POST",
      body: JSON.stringify({ message, platform }),
    }),

  listIncidents: () => request<Incident[]>("/api/incidents"),

  createIncident: (data: {
    title: string;
    perpetrator_handle?: string;
    platform: string;
    description?: string;
  }) =>
    request<Incident>("/api/incidents", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  preserveEvidence: (formData: FormData) =>
    request("/api/evidence", {
      method: "POST",
      body: formData,
    }),

  exportIncidentHtml: async (incidentId: number): Promise<string> => {
    const token = getToken();
    const res = await fetch(`/api/incidents/${incidentId}/export`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error("Failed to export report");
    return res.text();
  },
};