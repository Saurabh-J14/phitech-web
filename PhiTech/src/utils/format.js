import { pick } from '@/core/api/normalize';

export function labelOf(item, ...keys) {
  if (item === null || item === undefined) return '';
  if (typeof item !== 'object') return String(item);
  const value = pick(item, ...keys);
  if (value !== undefined) return String(value);
  const first = Object.values(item).find((v) => typeof v === 'string' || typeof v === 'number');
  return first !== undefined ? String(first) : '';
}

export function humanize(key) {
  return String(key)
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^./, (c) => c.toUpperCase());
}

export const formatNumber = (n) => new Intl.NumberFormat('en-IN').format(n ?? 0);

export const isImageValue = (key, value) =>
  typeof value === 'string' &&
  (/image|photo|img/i.test(key) || /^data:image\//.test(value)) &&
  (/^(https?:|data:image|\/)/.test(value));
