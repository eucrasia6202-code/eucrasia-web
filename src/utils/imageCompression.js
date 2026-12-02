import imageCompression from 'browser-image-compression';

/** Cache headers for Supabase storage uploads */
export const STORAGE_CACHE_HEADERS = {
  cacheControl: 'public, max-age=31536000, immutable',
};

/**
 * Quality-preserving image compression for admin uploads.
 * Converts to WebP when supported for smaller file size.
 * @param {File} file - Image file to compress
 * @returns {Promise<File>} Compressed file
 */
export async function compressImageForUpload(file) {
  const options = {
    maxSizeMB: 0.5,
    maxWidthOrHeight: 1920,
    useWebWorker: true,
    initialQuality: 0.92,
    preserveExif: false,
    fileType: 'image/webp', // WebP for ~25–35% smaller than JPEG
  };

  return imageCompression(file, options);
}

/**
 * Quality-preserving image compression for carousel uploads.
 * Compresses to < 50KB.
 * @param {File} file - Image file to compress
 * @returns {Promise<File>} Compressed file
 */
export async function compressCarouselImageForUpload(file) {
  const options = {
    maxSizeMB: 0.048, // ~50KB
    maxWidthOrHeight: 1024,
    useWebWorker: true,
    initialQuality: 0.8,
    preserveExif: false,
    fileType: 'image/webp',
  };

  return imageCompression(file, options);
}
