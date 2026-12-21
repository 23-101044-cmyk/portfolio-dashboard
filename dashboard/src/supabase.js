import { createClient } from "@supabase/supabase-js";

// same project as the portfolio site, public key only (the service role key never goes in the frontend)
const url = process.env.REACT_APP_SUPABASE_URL;
const key = process.env.REACT_APP_SUPABASE_KEY;

export const supabase = createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, storageKey: "fayrouz-dashboard-auth" },
});

export const BUCKET = "portfolio-media";
export const SITE = process.env.REACT_APP_SITE_URL || "https://fayrouzelsaadi.com";

// address of a file from the media table: "site" files live in the portfolio's public folder
export function mediaUrl(m) {
  if (!m || !m.storage_path) return "";
  if (m.bucket_id === "site") return SITE + "/" + m.storage_path;
  return supabase.storage.from(m.bucket_id).getPublicUrl(m.storage_path).data.publicUrl;
}
