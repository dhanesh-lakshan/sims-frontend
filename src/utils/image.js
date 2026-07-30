import { UPLOADS_BASE_URL } from './constants';

export function resolveProductImageUrl(value) {
  if (!value) return null;
  if (typeof value === 'object') {
    value = value.url || value.imageUrl || value.filename || '';
  }
  if (!value) return null;
  if (value.startsWith('http://') || value.startsWith('https://')) return value;
  const filename = value.split('/').pop();
  return `${UPLOADS_BASE_URL}/${filename}`;
}
