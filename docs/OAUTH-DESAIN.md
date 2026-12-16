# Desain OAuth server-side aman

Berdasarkan docs resmi developers.hevy.com/authentication (dibaca 17 Des 2026):
- Personal API key butuh Hevy Pro dan bertindak sebagai akun pemilik; untuk app publik pakai OAuth app.
- OAuth app awal bisa connect sampai 10 akun untuk testing; dibuka ke semua user sesudah review Hevy.
- Authorize: `https://hevy.com/oauth/authorize?client_id=...&redirect_uri=...&state=RANDOM`
  redirect_uri harus persis terdaftar; `state` acak disimpan di session server dan dicek persis saat callback (anti-CSRF).
- Callback menerima `code` (sekali pakai, kedaluwarsa 10 menit) atau `error=access_denied`.
- Tukar code di server saja: `POST https://hevy.com/api/token` grant_type=authorization_code + client_id + client_secret.
  Client secret tidak pernah ke browser, repo, panel, chat, atau submission form.
- Access token Bearer berlaku 1 jam. Refresh token sekali pakai dan berotasi: simpan yang baru sebelum memakai access token baru, jangan refresh paralel dari dua proses (pakai lock per user).
- Simpan `user_id` bersama token (webhook mengidentifikasi user dari situ). Username/profile pic ikut di respons awal.
- Token disimpan terenkripsi AES-256-GCM (`src/hevy-client.js`), kunci dari secret manager/env server, rotasi kunci berkala.
- Scope minimal: `read-workout`, `read-routine`, `read-exercise`, `modify-routine`.
  Tidak minta modify-workout/body-measurement/profile karena tidak dibutuhkan.
- Webhook: verifikasi `Hevy-Signature` HMAC-SHA256 atas raw body dengan client secret, timing-safe compare, balas 200 <5 detik, dedupe workoutId (retry 1/5/15 menit).
- Log tidak pernah memuat token/secret/code. Error token/API hanya status HTTP.
- Disconnect user: hapus token + data turunan sesuai privacy draft, berhenti memanggil API.
