import test from 'node:test'; import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { proposeRoutineChange, detectPlateau, exerciseSessions } from '../src/coach.js';
import { ProposalStore } from '../src/store.js';
import { authorizeUrl, encryptJson, decryptJson, verifyWebhook } from '../src/hevy-client.js';
import { createHmac, randomBytes } from 'node:crypto';
const sample = JSON.parse(readFileSync(new URL('../data/sample.json', import.meta.url)));

test('deteksi plateau bench dari data contoh', () => {
  const check = detectPlateau(exerciseSessions(sample.workouts, 'bench-press'));
  assert.equal(check.plateau, true); assert.ok(check.spreadPct <= 1.5);
});
test('proposal pending, routine tidak berubah sebelum approve', () => {
  const [p] = proposeRoutineChange(sample); assert.equal(p.status, 'pending');
  assert.deepEqual(sample.routine.exercises[0].sets, p.before);
  assert.ok(p.after[1].weight_kg < p.before[1].weight_kg);
});
test('apply ditolak sebelum approval, berhasil sesudah approve, audit tercatat', () => {
  const store = new ProposalStore(proposeRoutineChange(sample)); const p = store.list()[0];
  assert.throws(() => store.apply(p.id, sample.routine), /belum approved/);
  store.decide(p.id, 'approved'); const next = store.apply(p.id, sample.routine);
  assert.equal(next.exercises[0].sets[1].weight_kg, 72.5);
  assert.deepEqual(store.audit.map(a => a.event), ['approved', 'applied']);
});
test('reject mengunci proposal', () => {
  const store = new ProposalStore(proposeRoutineChange(sample)); const p = store.list()[0];
  store.decide(p.id, 'rejected'); assert.throws(() => store.apply(p.id, sample.routine), /belum approved/);
  assert.throws(() => store.decide(p.id, 'approved'), /sudah rejected/);
});
test('OAuth authorize URL + token vault + webhook signature', () => {
  const u = new URL(authorizeUrl({ clientId: 'cid', redirectUri: 'https://example.com/oauth/callback', state: 'xyz' }));
  assert.equal(u.searchParams.get('state'), 'xyz');
  const key = randomBytes(32).toString('base64');
  assert.deepEqual(decryptJson(encryptJson({ refresh_token: 'secret-demo' }, key), key), { refresh_token: 'secret-demo' });
  const raw = Buffer.from('{"type":"workout.created"}');
  const sig = 'sha256=' + createHmac('sha256', 'client-secret-demo').update(raw).digest('hex');
  assert.equal(verifyWebhook(raw, sig, 'client-secret-demo'), true);
  assert.equal(verifyWebhook(raw, sig, 'salah'), false);
});
