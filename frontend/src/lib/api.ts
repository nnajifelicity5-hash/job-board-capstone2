export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const TOKEN_STORAGE_KEY = "jt_auth_token";

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const token = getAuthToken();
  const headers = new Headers(init.headers);

  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  });
}

export async function openProtectedDocument(
  docId: string,
  options: { download?: boolean; fileName?: string } = {}
): Promise<void> {
  const query = options.download ? "?download=1" : "";
  const res = await apiFetch(`/api/documents/${docId}${query}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Unable to open CV document." }));
    throw new Error(err.error || "Unable to open CV document.");
  }

  const blob = await res.blob();
  const blobUrl = URL.createObjectURL(blob);

  if (options.download) {
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = options.fileName || "document.pdf";
    document.body.appendChild(link);
    link.click();
    link.remove();
  } else {
    window.open(blobUrl, "_blank", "noopener,noreferrer");
  }

  setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
}
