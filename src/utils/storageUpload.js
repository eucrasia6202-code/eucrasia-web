import { supabase } from "../supabaseClient";

const BUCKET = "product-images";
const CACHE_HEADERS = { cacheControl: "public, max-age=31536000, immutable", upsert: false };

/**
 * Generate SHA-256 hash of file for deduplication.
 * @param {File} file
 * @returns {Promise<string>} Hex hash
 */
export async function hashFile(file) {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

/**
 * Extract filename from Supabase storage URL.
 * @param {string} url
 * @returns {string|null}
 */
export function getFileNameFromUrl(url) {
  if (!url || typeof url !== "string") return null;
  try {
    return decodeURIComponent(url.split("/").pop());
  } catch {
    return null;
  }
}

/**
 * Upload file with hash-based filename. Skips upload if already exists.
 * @param {File} file - Compressed image file
 * @param {string} prefix - "blog" or "product"
 * @returns {Promise<{ url: string, fileName: string, skipped: boolean }>}
 */
export async function uploadWithHash(file, prefix) {
  const ext = file.name?.split(".").pop() || "webp";
  const hash = await hashFile(file);
  const fileName = `${prefix}-${hash}.${ext}`;

  const { error } = await supabase.storage.from(BUCKET).upload(fileName, file, CACHE_HEADERS);

  if (error) {
    const msg = (error.message || "").toLowerCase();
    if (msg.includes("already exists") || msg.includes("duplicate") || msg.includes("conflict")) {
      const { data: { publicUrl } } = supabase.storage.from(BUCKET).getPublicUrl(fileName);
      return { url: publicUrl, fileName, skipped: true };
    }
    throw error;
  }

  const { data: { publicUrl } } = supabase.storage.from(BUCKET).getPublicUrl(fileName);
  return { url: publicUrl, fileName, skipped: false };
}

/**
 * Delete file from storage by URL.
 * @param {string} url - Full storage URL
 */
export async function deleteFromStorageByUrl(url) {
  const fileName = getFileNameFromUrl(url);
  if (!fileName) return;
  await supabase.storage.from(BUCKET).remove([fileName]);
}
