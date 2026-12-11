export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '',
};

export function assetUrl(path) {
  if (!path) return null;
  if (/^(https?:|data:)/.test(path)) return path;
  return `${env.apiBaseUrl.replace(/\/$/, '')}/${String(path).replace(/^\//, '')}`;
}
