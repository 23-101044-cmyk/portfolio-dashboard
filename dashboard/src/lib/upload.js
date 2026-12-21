import { supabase, BUCKET } from "../supabase";

export const MAX_MB = 10;
export const OK_TYPES = /^(image\/(jpeg|png|webp|gif|avif|svg\+xml)|video\/(mp4|webm))$/;

// checks a picked file before it goes anywhere
export function checkFile(file) {
  if (!file) return null;
  if (!OK_TYPES.test(file.type)) return `“${file.name}” isn't a supported file. Use JPG, PNG, WEBP, GIF, SVG or an MP4 video.`;
  if (file.size > MAX_MB * 1024 * 1024) return `“${file.name}” is ${(file.size / 1048576).toFixed(1)} MB. Keep files under ${MAX_MB} MB.`;
  return null;
}

function cleanName(name) {
  const dot = name.lastIndexOf(".");
  const base = (dot > 0 ? name.slice(0, dot) : name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50) || "file";
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "") : "bin";
  return `${base}.${ext}`;
}

function imageSize(file) {
  return new Promise((resolve) => {
    if (!/^image\//.test(file.type) || /svg/.test(file.type)) return resolve(null);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { resolve({ width_px: img.naturalWidth, height_px: img.naturalHeight }); URL.revokeObjectURL(url); };
    img.onerror = () => { resolve(null); URL.revokeObjectURL(url); };
    img.src = url;
  });
}

// uploads into the portfolio-media bucket. A database trigger makes the media row,
// then we read it back and add the alt text and size. Returns the media row.
export async function uploadMedia(file, folder, alt) {
  const path = `${folder}/${Date.now().toString(36)}-${cleanName(file.name)}`;
  const up = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
  if (up.error) throw new Error("Upload failed: " + up.error.message);
  const size = await imageSize(file);
  const { data, error } = await supabase.from("media")
    .update({ alt_text: alt || null, mime_type: file.type, ...(size || {}) })
    .eq("bucket_id", BUCKET).eq("storage_path", path)
    .select("id,bucket_id,storage_path,mime_type,alt_text").single();
  if (error) throw new Error("The file uploaded but couldn't be saved: " + error.message);
  return data;
}

// removes files from the bucket; their media rows go with them (trigger)
export async function removeMedia(list) {
  const paths = list.filter((m) => m && m.bucket_id === BUCKET).map((m) => m.storage_path);
  if (!paths.length) return null;
  const { error } = await supabase.storage.from(BUCKET).remove(paths);
  return error;
}
