# Checklist review & submission Hevy Labs

Deadline: 16 Jan 2027 23.59 PST = 17 Jan 2027 14.59 WIB. Pemenang diumumkan 20 Jan 2027.
Kategori utama: Best AI & Agents (€1.000). Staff Favorite (€2.500) otomatis dipertimbangkan.
Satu project = satu kategori utama; portal saat ini satu app per developer account.

## Sudah beres (17 Des 2026)
- [x] Rules resmi + docs OAuth dibaca
- [x] Skeleton Node nol dependency, demo data contoh, UI Approve/Reject
- [x] Test lokal 5/5 (plateau, approval gate, reject lock, OAuth URL, token vault, webhook HMAC)
- [x] Desain OAuth server-side + privacy draft

## Menunggu keputusan boss
- [ ] Setujui modal Hevy Pro ±Rp45rb/bulan (integrasi wajib) — jangan bayar sebelum boss bilang gas
- [ ] Akun Hevy boss siap dipakai buat developer portal

## Berikutnya (sesudah modal disetujui)
- [ ] Buat OAuth app di developers.hevy.com, scope: read-workout, read-routine, read-exercise, modify-routine
- [ ] Deploy HTTPS, isi redirect URI persis, env secret server-side
- [ ] Callback + token vault persisten + refresh rotation lock
- [ ] Baca workout/routine nyata, proposal dari data asli, tes <=10 akun
- [ ] PUT routine hanya sesudah Approve + audit log persisten
- [ ] Privacy notice final + halaman disconnect/hapus data
- [ ] Video demo singkat + instruksi testing untuk juri (juri tes pakai akun Hevy sendiri)
- [ ] Ajukan integration review di Developer Portal
- [ ] Isi form submission resmi; jangan pernah masukkan API key/OAuth secret/token/kredensial
- [ ] Payout bila menang: euro transfer bank internasional, pajak tanggung pemenang
