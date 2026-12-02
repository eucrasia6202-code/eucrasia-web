const MAX_FILE_SIZE_BEFORE_COMPRESSION = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];

/**
 * Validate image file before upload.
 * Rejects non-images and files > 10MB. Compressed output target: < 500KB.
 * @param {File} file
 * @returns {{ valid: boolean, error?: string }}
 */
export function validateImageFile(file) {
  if (!file || !(file instanceof File)) {
    return { valid: false, error: "No file selected" };
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return { valid: false, error: "Invalid file type. Use JPEG, PNG, WebP, or GIF." };
  }

  if (file.size > MAX_FILE_SIZE_BEFORE_COMPRESSION) {
    return { valid: false, error: "File too large. Maximum 10MB before compression." };
  }

  return { valid: true };
}
