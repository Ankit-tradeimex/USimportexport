// The CMS stores pictures as "/uploads/..." (a path on the CMS). The public site needs the full address.
// While developing, the CMS runs on localhost:3001. Later this becomes the cloud storage address.
const BASE = (process.env.CMS_MEDIA_BASE_URL ?? '').replace(/\/$/, '');

export function mediaUrl(url) {
  if (!url) return null;
  return /^https?:\/\//i.test(url) ? url : `${BASE}${url}`;
}
