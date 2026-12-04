const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  details?: { field: string; message: string }[];
  constructor(message: string, status: number, details?: ApiError["details"]) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

type Options = Omit<RequestInit, "body"> & { body?: unknown };

export async function api<T = unknown>(path: string, { body, headers, ...opts }: Options = {}): Promise<T> {
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/api${path}`, {
      credentials: "include",
      ...opts,
      headers: {
        Accept: "application/json",
        ...(body !== undefined && !isForm && { "Content-Type": "application/json" }),
        ...headers,
      },
      body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Unable to reach the server. Check your connection and try again.", 0);
  }

  const data = res.headers.get("content-type")?.includes("application/json") ? await res.json() : null;
  if (!res.ok) {
    if (res.status === 401 && path !== "/auth/login" && path !== "/auth/me") {
      window.dispatchEvent(new CustomEvent("auth:unauthorized"));
    }
    throw new ApiError(data?.message || `Request failed (${res.status})`, res.status, data?.details);
  }
  return data as T;
}

/** Resolve an image path stored by the API ("/uploads/x.jpg") or a full URL. */
export const assetUrl = (src?: string) => {
  if (!src) return "";
  if (/^(https?:|data:|blob:)/.test(src)) return src;
  return `${API_BASE}${src.startsWith("/") ? "" : "/"}${src}`;
};

/** Data the server embeds in the page (production), so the first view needs no API calls. */
export const bootData = (typeof window !== "undefined" && (window as unknown as { __TRIDEVA__?: Record<string, unknown> }).__TRIDEVA__) || {};

/** Smaller copies exist for the bundled catalogue photos; let the browser pick by screen size. */
export const catalogSrcSet = (src?: string) => {
  const m = src?.match(/^(\/uploads\/catalog\/[\w-]+?)(?<!-sm)\.webp$/);
  if (!m) return undefined;
  const full = /^\/uploads\/catalog\/detail-/.test(src!) ? 1200 : 1400;
  return `${assetUrl(`${m[1]}-sm.webp`)} ${full / 2}w, ${assetUrl(src)} ${full}w`;
};

export const downloadUrl = (path: string) => `${API_BASE}/api${path}`;
