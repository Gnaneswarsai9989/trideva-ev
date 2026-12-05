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

// An untransformed Cloudinary file: https://res.cloudinary.com/<cloud>/<image|video>/upload/(v123/)trideva-ev/...
const CLOUDINARY = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/(?:image|video)\/upload\/)((?:v\d+\/)?trideva-ev\/.+)$/;
const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "pbvnwxw1";

/** A fixed website image on Cloudinary, e.g. cdnImage("catalog/haze-blue-2.webp") (uploaded by npm run migrate:cloudinary). */
export const cdnImage = (path: string) => `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/trideva-ev/${path}`;

/** Cloudinary URL with automatic format/quality and an optional max width. */
export const cloudinaryAt = (src: string, width?: number) =>
  src.replace(CLOUDINARY, `$1f_auto,q_auto${width ? `,c_limit,w_${width}` : ""}/$2`);

/** Resolve an image or video path stored by the API ("/uploads/x.jpg") or a full URL. */
export const assetUrl = (src?: string) => {
  if (!src) return "";
  if (CLOUDINARY.test(src)) return cloudinaryAt(src);
  if (/^(https?:|data:|blob:)/.test(src)) return src;
  return `${API_BASE}${src.startsWith("/") ? "" : "/"}${src}`;
};

/** Data the server embeds in the page (production), so the first view needs no API calls. */
export const bootData = (typeof window !== "undefined" && (window as unknown as { __TRIDEVA__?: Record<string, unknown> }).__TRIDEVA__) || {};

/** Smaller copies exist for the bundled catalogue photos (Cloudinary makes them on the fly); let the browser pick by screen size. */
export const catalogSrcSet = (src?: string) => {
  if (src && CLOUDINARY.test(src)) return `${cloudinaryAt(src, 700)} 700w, ${cloudinaryAt(src, 1400)} 1400w`;
  const m = src?.match(/^(\/uploads\/catalog\/[\w-]+?)(?<!-sm)\.webp$/);
  if (!m) return undefined;
  const full = /^\/uploads\/catalog\/detail-/.test(src!) ? 1200 : 1400;
  return `${assetUrl(`${m[1]}-sm.webp`)} ${full / 2}w, ${assetUrl(src)} ${full}w`;
};

export const downloadUrl = (path: string) => `${API_BASE}/api${path}`;
