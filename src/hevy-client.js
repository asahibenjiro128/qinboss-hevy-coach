import { createCipheriv, createDecipheriv, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
// Server-side only. Client secret and tokens must never reach browser code or logs.
export const SCOPES = ['read-workout', 'read-routine', 'modify-routine', 'read-exercise'];
export function authorizeUrl({ clientId, redirectUri, state }) {
  const u = new URL('https://hevy.com/oauth/authorize');
  u.searchParams.set('client_id', clientId); u.searchParams.set('redirect_uri', redirectUri); u.searchParams.set('state', state);
  return u.toString();
}
export const newState = () => randomBytes(24).toString('base64url');
export function verifyWebhook(rawBody, signature, clientSecret) {
  if (!signature || !clientSecret) return false;
  const expected = 'sha256=' + createHmac('sha256', clientSecret).update(rawBody).digest('hex');
  return signature.length === expected.length && timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}
// AES-256-GCM token vault; key from secret manager/env (32 bytes base64), never in repo.
export function encryptJson(value, keyB64) {
  const key = Buffer.from(keyB64, 'base64'); if (key.length !== 32) throw new Error('TOKEN_ENCRYPTION_KEY harus 32 byte base64');
  const iv = randomBytes(12), cipher = createCipheriv('aes-256-gcm', key, iv);
  const data = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()]);
  return { iv: iv.toString('base64'), tag: cipher.getAuthTag().toString('base64'), data: data.toString('base64') };
}
export function decryptJson(box, keyB64) {
  const key = Buffer.from(keyB64, 'base64');
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(box.iv, 'base64'));
  decipher.setAuthTag(Buffer.from(box.tag, 'base64'));
  return JSON.parse(Buffer.concat([decipher.update(Buffer.from(box.data, 'base64')), decipher.final()]).toString('utf8'));
}
export class HevyClient {
  constructor({ clientId, clientSecret, fetchImpl = fetch }) { Object.assign(this, { clientId, clientSecret, fetchImpl }); }
  async token(params) {
    const r = await this.fetchImpl('https://hevy.com/api/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ ...params, client_id: this.clientId, client_secret: this.clientSecret }) });
    if (!r.ok) throw new Error(`Token exchange gagal: HTTP ${r.status}`); // never log body: may contain tokens
    return r.json(); // access_token 1 jam, refresh_token sekali pakai/rotasi
  }
  exchangeCode(code) { return this.token({ grant_type: 'authorization_code', code }); }
  refresh(refreshToken) { return this.token({ grant_type: 'refresh_token', refresh_token: refreshToken }); }
  async api(path, accessToken, init = {}) {
    const r = await this.fetchImpl(`https://api.hevyapp.com${path}`, { ...init, headers: { authorization: `Bearer ${accessToken}`, 'content-type': 'application/json', ...(init.headers || {}) } });
    if (!r.ok) throw new Error(`Hevy API ${path} gagal: HTTP ${r.status}`);
    return r.json();
  }
  workouts(token, page = 1) { return this.api(`/v1/workouts?page=${page}&pageSize=10`, token); }
  routines(token, page = 1) { return this.api(`/v1/routines?page=${page}&pageSize=10`, token); }
  // Call ONLY from ProposalStore.apply path after explicit user approval.
  updateRoutine(token, routine) { return this.api(`/v1/routines/${routine.id}`, token, { method: 'PUT', body: JSON.stringify({ routine }) }); }
}
