// Shrinks a camera photo in the browser before upload, so it sends quickly on mobile data.
// No library: decodes with the browser, redraws on a canvas, re-encodes as JPEG.
// If anything is unsupported or fails, the original file is returned unchanged.

const DEFAULTS = {
  maxSide: 1600, // px on the longest edge: meter digits stay sharp
  targetBytes: 500 * 1024, // aim for about 500 KB or less
  skipBelowBytes: 400 * 1024, // already small: leave it alone
  qualities: [0.82, 0.72, 0.62, 0.52],
};

// Decode with EXIF rotation applied, so portrait photos do not end up sideways.
async function decode(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch {
      // Older Safari rejects the options object; fall through to <img>.
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function toBlob(canvas, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
}

function jpegName(name) {
  const base = (name || 'photo').replace(/\.[^.]+$/, '') || 'photo';
  return `${base}.jpg`;
}

/**
 * @param {File} file image picked from the camera or gallery
 * @returns {Promise<{ file: File, originalBytes: number, compressed: boolean }>}
 */
export async function compressImage(file, options = {}) {
  const opts = { ...DEFAULTS, ...options };
  const originalBytes = file?.size ?? 0;
  const keep = { file, originalBytes, compressed: false };

  if (!file || !file.type?.startsWith('image/')) return keep;
  if (file.type === 'image/gif' || file.type === 'image/svg+xml') return keep;
  if (originalBytes <= opts.skipBelowBytes) return keep;

  let source;
  try {
    source = await decode(file);
  } catch {
    return keep; // e.g. HEIC on a browser that cannot read it: send the original
  }

  try {
    const width = source.width;
    const height = source.height;
    if (!width || !height) return keep;

    const scale = Math.min(1, opts.maxSide / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);

    const ctx = canvas.getContext('2d');
    if (!ctx) return keep;
    ctx.fillStyle = '#ffffff'; // JPEG has no transparency
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);

    let best = null;
    for (const q of opts.qualities) {
      const blob = await toBlob(canvas, q);
      if (!blob) break;
      best = blob;
      if (blob.size <= opts.targetBytes) break;
    }

    // Free the canvas memory straight away (matters on low-end phones).
    canvas.width = 0;
    canvas.height = 0;

    if (!best || best.size >= originalBytes) return keep;
    return {
      file: new File([best], jpegName(file.name), { type: 'image/jpeg', lastModified: Date.now() }),
      originalBytes,
      compressed: true,
    };
  } catch {
    return keep;
  } finally {
    source.close?.();
  }
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
