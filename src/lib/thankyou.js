import { createHmac, timingSafeEqual } from 'node:crypto';

export const PASS_COOKIE = 'usi_contact_pass';
const WINDOW_MS = 10 * 60 * 1000; // the pass works for 10 minutes

export function thankyouSecretReady() {
  const s = process.env.THANKYOU_SECRET;
  return Boolean(s && s.length >= 32);
}

function sign(payload) {
  return createHmac('sha256', process.env.THANKYOU_SECRET).update(payload).digest('hex');
}

// the pass = "<submission id>.<timestamp>.<signature>"
export function createThankyouPass(id) {
  const ts = Date.now();
  return `${id}.${ts}.${sign(`${id}.${ts}`)}`;
}

// returns the submission id when the pass is genuine and recent, otherwise null
export function readThankyouPass(pass) {
  try {
    if (!thankyouSecretReady() || typeof pass !== 'string') return null;
    const [id, ts, sig] = pass.split('.');
    if (!/^\d+$/.test(id ?? '') || !/^\d+$/.test(ts ?? '') || !sig) return null;

    const age = Date.now() - Number(ts);
    if (age < 0 || age > WINDOW_MS) return null;

    const expected = Buffer.from(sign(`${id}.${ts}`));
    const given = Buffer.from(sig);
    if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
    return id;
  } catch {
    return null;
  }
}
