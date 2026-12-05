import { createClient } from "@supabase/supabase-js";

// Server only: uses the service key.
const url = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_KEY;

if (!url || !serviceKey) {
  throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_KEY");
}

export const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false },
});

export const media = supabase.storage.from("media");

export function mediaUrl(path: string | null): string | null {
  return path ? media.getPublicUrl(path).data.publicUrl : null;
}

export function isWorker(request: Request): boolean {
  const secret = process.env.WORKER_SECRET;
  return !!secret && request.headers.get("x-worker-secret") === secret;
}
