import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { proposeRoutineChange } from './coach.js';
import { ProposalStore } from './store.js';
import { authorizeUrl, newState, verifyWebhook } from './hevy-client.js';

const sample = JSON.parse(readFileSync(new URL('../data/sample.json', import.meta.url)));
const store = new ProposalStore(proposeRoutineChange(sample));
let routine = structuredClone(sample.routine);
const json = (res, code, body) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(body, null, 2)); };
const readBody = req => new Promise(resolve => { const chunks = []; req.on('data', c => chunks.push(c)); req.on('end', () => resolve(Buffer.concat(chunks))); });

const page = `<!doctype html><meta charset="utf-8"><title>QinBoss Hevy Coach</title>
<style>body{font-family:system-ui;max-width:820px;margin:40px auto;padding:0 20px;background:#101418;color:#eef2f5}.card{background:#1a2129;border:1px solid #2c3844;border-radius:16px;padding:20px}button{padding:10px 18px;border:0;border-radius:10px;cursor:pointer}.ok{background:#35c759}.no{background:#3a4653;color:#fff}pre{white-space:pre-wrap;background:#0b0f13;padding:14px;border-radius:10px}</style>
<h1>🏋️ QinBoss Hevy Coach</h1><p>AI coach <b>approval-first</b>: agent membaca workout, mendeteksi plateau, mengusulkan perubahan routine. Tidak ada yang berubah sebelum kamu Approve.</p>
<div id="app">Memuat proposal demo…</div>
<script>
async function load(){const d=await (await fetch('/api/demo')).json();const p=d.proposals[0];
document.getElementById('app').innerHTML=p?'<div class="card"><h2>'+p.title+'</h2><p>Status: <b>'+p.status+'</b> · Confidence '+Math.round(p.confidence*100)+'%</p><h3>Kenapa?</h3><ul>'+p.reasoning.map(r=>'<li>'+r+'</li>').join('')+'</ul><h3>Sebelum → Sesudah</h3><pre>'+JSON.stringify({before:p.before,after:p.after},null,2)+'</pre><button class="ok" onclick="decide(\\'approved\\')">Approve</button> <button class="no" onclick="decide(\\'rejected\\')">Reject</button><h3>Audit log</h3><pre>'+JSON.stringify(d.audit,null,2)+'</pre></div>':'Tidak ada plateau terdeteksi.'}
async function decide(v){const d=await (await fetch('/api/demo')).json();await fetch('/api/proposals/'+d.proposals[0].id+'/'+v,{method:'POST'});load()}
load();
</script>`;

export const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (req.method === 'GET' && url.pathname === '/') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return res.end(page); }
    if (req.method === 'GET' && url.pathname === '/api/demo') return json(res, 200, { routine, proposals: store.list(), audit: store.audit });
    const m = url.pathname.match(/^\/api\/proposals\/([^/]+)\/(approved|rejected)$/);
    if (req.method === 'POST' && m) {
      const p = store.decide(decodeURIComponent(m[1]), m[2]);
      if (m[2] === 'approved') routine = store.apply(p.id, routine); // demo apply lokal; produksi PUT Hevy sesudah approval
      return json(res, 200, { proposal: p, routine, audit: store.audit });
    }
    if (req.method === 'GET' && url.pathname === '/oauth/start') {
      const { HEVY_CLIENT_ID, HEVY_REDIRECT_URI } = process.env;
      if (!HEVY_CLIENT_ID || !HEVY_REDIRECT_URI) return json(res, 501, { error: 'OAuth belum dikonfigurasi. Buat app di Developer Portal dulu, isi env server-side.' });
      const state = newState(); // produksi: simpan state di session server, cek persis di callback
      res.writeHead(302, { location: authorizeUrl({ clientId: HEVY_CLIENT_ID, redirectUri: HEVY_REDIRECT_URI, state }) }); return res.end();
    }
    if (req.method === 'GET' && url.pathname === '/oauth/callback') return json(res, 501, { error: 'Callback skeleton: verifikasi state, tukar code server-side, simpan token terenkripsi. Belum diaktifkan tanpa app OAuth nyata.' });
    if (req.method === 'POST' && url.pathname === '/hevy-webhook') {
      const raw = await readBody(req);
      if (!verifyWebhook(raw, req.headers['hevy-signature'], process.env.HEVY_CLIENT_SECRET)) return json(res, 401, { error: 'signature invalid' });
      return json(res, 200, { ok: true }); // produksi: antrekan fetch workout, idempotent per workoutId
    }
    return json(res, 404, { error: 'not found' });
  } catch (e) { return json(res, 400, { error: e.message }); }
});
if (import.meta.url === `file://${process.argv[1]}`) server.listen(process.env.PORT || 3000, () => console.log(`Demo: http://localhost:${process.env.PORT || 3000}`));
