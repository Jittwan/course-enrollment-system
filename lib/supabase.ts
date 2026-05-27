import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { SIGNED_URL_TTL, storageBucket } from "@/lib/config";

/**
 * Server-only Supabase Storage helpers. All uploads go into a single PRIVATE
 * bucket; files are served to users via short-lived signed URLs. Uses the
 * service-role key, so this module must never be imported by client code.
 */

let cached: SupabaseClient | null = null;

function adminClient(): SupabaseClient {
  if (cached) return cached;
  // Fall back to SUPABASE_URL, which the Supabase Vercel integration injects.
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Supabase URL / SUPABASE_SERVICE_ROLE_KEY are not configured",
    );
  }
  cached = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cached;
}

let bucketReady: Promise<void> | null = null;

async function createBucketIfMissing(): Promise<void> {
  const bucket = storageBucket();
  const { error } = await adminClient().storage.createBucket(bucket, {
    public: false,
  });
  // Ignore "already exists"; surface anything else.
  if (error && !/exist/i.test(error.message)) {
    throw error;
  }
}

/**
 * Idempotently make sure the private bucket exists. The in-flight promise is
 * cached so concurrent uploads (Promise.all) trigger a single createBucket
 * call; a failure clears the cache so the next call retries.
 */
export function ensureBucket(): Promise<void> {
  if (!bucketReady) {
    bucketReady = createBucketIfMissing().catch((err) => {
      bucketReady = null;
      throw err;
    });
  }
  return bucketReady;
}

export async function uploadObject(
  path: string,
  body: Buffer | Uint8Array | ArrayBuffer,
  contentType: string,
): Promise<string> {
  await ensureBucket();
  const { error } = await adminClient()
    .storage.from(storageBucket())
    .upload(path, body, { contentType, upsert: true });
  if (error) throw error;
  return path;
}

export async function createSignedUrl(
  path: string,
  expiresIn: number = SIGNED_URL_TTL,
): Promise<string> {
  const { data, error } = await adminClient()
    .storage.from(storageBucket())
    .createSignedUrl(path, expiresIn);
  if (error || !data) {
    throw error ?? new Error("Could not create signed URL");
  }
  return data.signedUrl;
}

/** Signed URL that forces a download (used for documents in the admin view). */
export async function createSignedDownloadUrl(
  path: string,
  fileName: string,
  expiresIn: number = SIGNED_URL_TTL,
): Promise<string> {
  const { data, error } = await adminClient()
    .storage.from(storageBucket())
    .createSignedUrl(path, expiresIn, { download: fileName });
  if (error || !data) {
    throw error ?? new Error("Could not create signed URL");
  }
  return data.signedUrl;
}

export async function downloadObject(path: string): Promise<Buffer> {
  const { data, error } = await adminClient()
    .storage.from(storageBucket())
    .download(path);
  if (error || !data) {
    throw error ?? new Error("Could not download file");
  }
  return Buffer.from(await data.arrayBuffer());
}

export async function removeObjects(paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  const { error } = await adminClient()
    .storage.from(storageBucket())
    .remove(paths);
  if (error) throw error;
}
