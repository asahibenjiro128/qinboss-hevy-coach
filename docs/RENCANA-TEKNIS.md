# Rencana teknis singkat

## Masalah & pembeda
Chatbot fitness biasa langsung mengubah program tanpa bukti. QinBoss Hevy Coach:
1. Baca workout + routine via OAuth (`read-workout`, `read-routine`, `read-exercise`).
2. Deteksi plateau per exercise: estimasi 1RM (Epley) 4 sesi terakhir bergerak <=1,5% di beban puncak sama, RPE tinggi sebagai penguat.
3. Buat proposal: before/after set, evidence sesi, reasoning bahasa manusia, confidence, risiko.
4. User Approve/Reject. Reject = terkunci, tidak diterapkan.
5. Approve = baru `PUT /v1/routines/{id}` dengan scope `modify-routine`, lalu audit log (siapa, kapan, alasan, before/after).
Ini persis kriteria Best AI & Agents: berguna, reasoning terlihat, user pegang kendali tiap perubahan akun.

## Arsitektur produksi (sesudah skeleton ini)
- Web app server-side (Node) + Postgres: tabel `users`, `oauth_tokens` (terenkripsi), `proposals`, `audit_log`.
- Webhook `workout.created` (HMAC diverifikasi, idempotent per workoutId, balas 200 <5 detik, proses async) memicu analisis baru.
- Analisis inti deterministik; LLM opsional hanya memoles penjelasan dari evidence terstruktur, tanpa data mentah berlebih, tanpa training dari data user.
- Deploy HTTPS publik agar juri bisa tes dengan akun Hevy mereka sendiri.

## Batas jujur skeleton sekarang
Demo memakai data contoh lokal. OAuth callback, penyimpanan token persisten, dan PUT routine nyata belum diaktifkan karena app OAuth belum dibuat dan Hevy Pro belum dibayar (keputusan boss).

## Milestone menuju 17 Jan 2027 14.59 WIB
1. Skeleton + demo + docs (17 Des 2026) ✅
2. Boss setujui modal Hevy Pro ±Rp45rb/bln -> buat OAuth app (1 app per developer account), scope minimal di atas.
3. Sambungkan callback + token vault + baca workout/routine nyata, tes maks 10 akun.
4. Apply-after-approve nyata + audit log persisten + privacy notice final.
5. Video demo, ajukan integration review di Developer Portal, isi form submission resmi.
