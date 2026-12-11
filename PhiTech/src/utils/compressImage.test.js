import { afterEach, describe, expect, it, vi } from 'vitest';
import { compressImage, formatBytes } from './compressImage';

const KB = 1024;
const MB = 1024 * KB;
const fileOf = (bytes, type = 'image/jpeg', name = 'IMG_1234.JPG') => new File([new Uint8Array(bytes)], name, { type });

// Fake decoder + canvas: the photo "decodes" to width x height, and each JPEG encode
// returns the next size from `encodeSizes` so we can test the quality steps.
let canvas;
let encodeSizes;
let qualitiesUsed;
function fakeBrowser({ width = 4000, height = 3000, sizes = [300 * KB], decodeFails = false } = {}) {
  encodeSizes = [...sizes];
  qualitiesUsed = [];
  globalThis.createImageBitmap = vi.fn(async () => {
    if (decodeFails) throw new Error('cannot decode');
    return { width, height, close: vi.fn() };
  });
  canvas = {
    width: 0,
    height: 0,
    getContext: () => ({ fillRect: vi.fn(), drawImage: vi.fn(), fillStyle: '', imageSmoothingQuality: '' }),
    toBlob: (cb, type, quality) => {
      qualitiesUsed.push(quality);
      cb(new Blob([new Uint8Array(encodeSizes.shift() ?? 300 * KB)], { type }));
    },
  };
  const realCreate = document.createElement.bind(document);
  vi.spyOn(document, 'createElement').mockImplementation((tag) => (tag === 'canvas' ? canvas : realCreate(tag)));
}

afterEach(() => {
  delete globalThis.createImageBitmap;
});

describe('compressImage', () => {
  it('shrinks a large camera photo to a 1600px JPEG under the target size', async () => {
    fakeBrowser({ width: 4000, height: 3000, sizes: [450 * KB] });
    const result = await compressImage(fileOf(6 * MB));

    expect(result.compressed).toBe(true);
    expect(result.originalBytes).toBe(6 * MB);
    expect(result.file.size).toBe(450 * KB);
    expect(result.file.type).toBe('image/jpeg');
    expect(result.file.name).toBe('IMG_1234.jpg');
    expect(qualitiesUsed).toEqual([0.82]);
  });

  it('scales by the longest side, keeping the shape (portrait photos too)', async () => {
    fakeBrowser({ width: 3000, height: 4000 });
    let seen;
    const realToBlob = canvas.toBlob;
    canvas.toBlob = (cb, type, q) => {
      seen = `${canvas.width}x${canvas.height}`;
      realToBlob(cb, type, q);
    };
    await compressImage(fileOf(5 * MB));
    expect(seen).toBe('1200x1600');
  });

  it('never enlarges a photo that is already small in pixels', async () => {
    fakeBrowser({ width: 1200, height: 900 });
    let seen;
    const realToBlob = canvas.toBlob;
    canvas.toBlob = (cb, type, q) => {
      seen = `${canvas.width}x${canvas.height}`;
      realToBlob(cb, type, q);
    };
    await compressImage(fileOf(2 * MB));
    expect(seen).toBe('1200x900');
  });

  it('lowers the quality step by step until the photo is small enough', async () => {
    fakeBrowser({ sizes: [900 * KB, 700 * KB, 480 * KB] });
    const result = await compressImage(fileOf(8 * MB));
    expect(qualitiesUsed).toEqual([0.82, 0.72, 0.62]);
    expect(result.file.size).toBe(480 * KB);
  });

  it('uses the smallest attempt if even the lowest quality is above target', async () => {
    fakeBrowser({ sizes: [2 * MB, 1.5 * MB, 1.2 * MB, 900 * KB] });
    const result = await compressImage(fileOf(8 * MB));
    expect(qualitiesUsed).toEqual([0.82, 0.72, 0.62, 0.52]);
    expect(result.compressed).toBe(true);
    expect(result.file.size).toBe(900 * KB);
  });

  it('keeps the original when compressing would not make it smaller', async () => {
    fakeBrowser({ sizes: [700 * KB, 700 * KB, 700 * KB, 700 * KB] });
    const original = fileOf(600 * KB);
    const result = await compressImage(original);
    expect(result.compressed).toBe(false);
    expect(result.file).toBe(original);
  });

  it('leaves photos under 400 KB untouched', async () => {
    fakeBrowser();
    const original = fileOf(390 * KB);
    const result = await compressImage(original);
    expect(result).toEqual({ file: original, originalBytes: 390 * KB, compressed: false });
    expect(globalThis.createImageBitmap).not.toHaveBeenCalled();
  });

  it('leaves non-images, GIFs and SVGs untouched', async () => {
    fakeBrowser();
    for (const type of ['text/plain', 'application/pdf', 'image/gif', 'image/svg+xml']) {
      const original = fileOf(2 * MB, type, 'file');
      expect((await compressImage(original)).file).toBe(original);
    }
    expect(globalThis.createImageBitmap).not.toHaveBeenCalled();
  });

  it('sends the original when the browser cannot read the photo (e.g. HEIC)', async () => {
    fakeBrowser({ decodeFails: true });
    const original = fileOf(3 * MB, 'image/heic', 'IMG_1.HEIC');
    const result = await compressImage(original);
    expect(result.compressed).toBe(false);
    expect(result.file).toBe(original);
  });

  it('handles a missing file', async () => {
    expect(await compressImage(null)).toEqual({ file: null, originalBytes: 0, compressed: false });
  });
});

describe('formatBytes', () => {
  it('shows KB under 1 MB and MB with one decimal above', () => {
    expect(formatBytes(278 * KB)).toBe('278 KB');
    expect(formatBytes(1.8 * MB)).toBe('1.8 MB');
    expect(formatBytes(10.7 * MB)).toBe('10.7 MB');
  });

  it('never shows 0 KB for a real file, and is safe on bad input', () => {
    expect(formatBytes(100)).toBe('1 KB');
    expect(formatBytes(0)).toBe('0 KB');
    expect(formatBytes(undefined)).toBe('0 KB');
  });
});
