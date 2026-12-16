import { StorageBucket } from "@/app/types/ecodohmi";

export const SUPABASE_BUCKETS = {
  AVATARS: "avatars",
  PRODUCT_IMAGES: "product-images",
  CASERA_QR: "casera-qr",
  RIDER_VERIFICATIONS: "rider-verifications",
} as const satisfies Record<string, StorageBucket>;

export const VALID_BUCKETS: ReadonlyArray<StorageBucket> = [
  SUPABASE_BUCKETS.AVATARS,
  SUPABASE_BUCKETS.PRODUCT_IMAGES,
  SUPABASE_BUCKETS.CASERA_QR,
  SUPABASE_BUCKETS.RIDER_VERIFICATIONS,
];

export type SupabaseTable =
  | "zones"
  | "users"
  | "products"
  | "orders"
  | "academy_progress"
  | "loyalty_stamps"
  | "partner_applications";

const SUPABASE_TIMEOUT_MS = 3500;
const CIRCUIT_OPEN_MS = 60_000;

const globalState = globalThis as unknown as {
  ecoDohmiSupabaseDownUntil?: number;
  ecoDohmiMemoryFiles?: Map<string, { buffer: Buffer; contentType: string }>;
};

function getMemoryFiles(): Map<string, { buffer: Buffer; contentType: string }> {
  if (!globalState.ecoDohmiMemoryFiles) {
    globalState.ecoDohmiMemoryFiles = new Map();
  }
  return globalState.ecoDohmiMemoryFiles;
}

export function isValidBucket(bucket: string): bucket is StorageBucket {
  return (VALID_BUCKETS as ReadonlyArray<string>).includes(bucket);
}

export function isPrivateBucket(bucket: StorageBucket): boolean {
  return bucket === SUPABASE_BUCKETS.RIDER_VERIFICATIONS;
}

function getCredentials(): { url: string; key: string } | null {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "")
    .trim()
    .replace(/\/+$/, "");
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    ""
  ).trim();

  if (
    !url ||
    !key ||
    url.includes("tu-proyecto.supabase.co") ||
    key.startsWith("tu_")
  ) {
    return null;
  }
  return { url, key };
}

export function isSupabaseActive(): boolean {
  if (!getCredentials()) return false;
  if (
    globalState.ecoDohmiSupabaseDownUntil &&
    Date.now() < globalState.ecoDohmiSupabaseDownUntil
  ) {
    return false;
  }
  return true;
}

function tripCircuit(): void {
  globalState.ecoDohmiSupabaseDownUntil = Date.now() + CIRCUIT_OPEN_MS;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SUPABASE_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function supabaseRest<T>(
  table: SupabaseTable,
  options: {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    query?: string;
    body?: unknown;
    prefer?: string;
  } = {}
): Promise<T | null> {
  const creds = getCredentials();
  if (!creds || !isSupabaseActive()) return null;

  const queryPart = options.query ? `?${options.query}` : "";
  const headers: Record<string, string> = {
    apikey: creds.key,
    Authorization: `Bearer ${creds.key}`,
    "Content-Type": "application/json",
  };
  if (options.prefer) headers["Prefer"] = options.prefer;

  try {
    const res = await fetchWithTimeout(
      `${creds.url}/rest/v1/${table}${queryPart}`,
      {
        method: options.method || "GET",
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        cache: "no-store",
      }
    );

    if (res.status >= 500) {
      tripCircuit();
      return null;
    }
    if (!res.ok) {
      return null;
    }
    if (res.status === 204) {
      return [] as unknown as T;
    }
    return (await res.json()) as T;
  } catch {
    tripCircuit();
    return null;
  }
}

function decodeDataUrl(dataUrl: string): {
  buffer: Buffer;
  contentType: string;
  ext: string;
} {
  const match = dataUrl
    .trim()
    .match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)$/);
  if (!match) {
    throw new Error("Formato de imagen no válido.");
  }
  const contentType = match[1].toLowerCase();
  const buffer = Buffer.from(match[2].replace(/\s+/g, ""), "base64");
  const ext = contentType.includes("webp")
    ? "webp"
    : contentType.includes("png")
    ? "png"
    : "jpg";
  return { buffer, contentType, ext };
}

export async function uploadImageToStorage(
  bucket: StorageBucket,
  dataUrl: string,
  ownerId: string
): Promise<{ path: string; publicUrl: string }> {
  const { buffer, contentType, ext } = decodeDataUrl(dataUrl);
  const safeOwner = ownerId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32) || "eco";
  const objectPath = `${safeOwner}-${Date.now()}.${ext}`;
  const creds = getCredentials();

  if (creds && isSupabaseActive()) {
    try {
      const res = await fetchWithTimeout(
        `${creds.url}/storage/v1/object/${bucket}/${objectPath}`,
        {
          method: "POST",
          headers: {
            apikey: creds.key,
            Authorization: `Bearer ${creds.key}`,
            "Content-Type": contentType,
            "x-upsert": "true",
          },
          body: new Uint8Array(buffer),
        }
      );
      if (res.ok) {
        const publicUrl = isPrivateBucket(bucket)
          ? `/api/storage?bucket=${encodeURIComponent(bucket)}&path=${encodeURIComponent(objectPath)}`
          : `${creds.url}/storage/v1/object/public/${bucket}/${objectPath}`;
        return { path: objectPath, publicUrl };
      }
    } catch {
      tripCircuit();
    }
  }

  getMemoryFiles().set(`${bucket}/${objectPath}`, { buffer, contentType });
  return {
    path: objectPath,
    publicUrl: `/api/storage?bucket=${encodeURIComponent(bucket)}&path=${encodeURIComponent(objectPath)}`,
  };
}

export async function getStoredObject(
  bucket: StorageBucket,
  objectPath: string
): Promise<{ buffer: Buffer; contentType: string } | null> {
  const cached = getMemoryFiles().get(`${bucket}/${objectPath}`);
  if (cached) return cached;

  const creds = getCredentials();
  if (!creds || !isSupabaseActive()) return null;

  try {
    const res = await fetchWithTimeout(
      `${creds.url}/storage/v1/object/${bucket}/${objectPath}`,
      {
        method: "GET",
        headers: {
          apikey: creds.key,
          Authorization: `Bearer ${creds.key}`,
        },
        cache: "no-store",
      }
    );
    if (!res.ok) return null;
    const arr = await res.arrayBuffer();
    return {
      buffer: Buffer.from(arr),
      contentType: res.headers.get("content-type") || "image/webp",
    };
  } catch {
    return null;
  }
}
