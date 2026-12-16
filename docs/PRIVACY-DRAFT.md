# Privacy & data-retention draft (belum final, untuk review)

## Data yang diakses (dengan izin OAuth user)
Workout, routine, exercise template yang diperlukan untuk deteksi plateau dan proposal.
Username/profile pic yang Hevy sertakan di respons token. Tidak mengakses body measurement.

## Tujuan
Hanya: analisis plateau, proposal perubahan routine, penerapan sesudah approval user, audit log keputusan.

## Yang tidak dilakukan
- Tidak menjual data user.
- Tidak memakai data user untuk melatih model AI.
- Tidak mengubah routine/workout tanpa approval eksplisit per proposal.
- Tidak membagikan data ke pihak ketiga selain penyedia hosting/database yang menjalankan app.

## Retensi (usulan, konfirmasi sebelum submit)
- Token OAuth: selama user terhubung; dihapus saat disconnect.
- Proposal + audit log: selama akun aktif, agar user bisa melihat alasan tiap perubahan; hapus atas permintaan.
- Cache workout: seminimal mungkin, target <=30 hari, lalu ambil ulang dari Hevy bila perlu.
- Log server tanpa token/secret: <=30 hari.

## Hak user
Disconnect kapan saja, minta ekspor proposal/audit miliknya, minta penghapusan data.
Kontak: isi email resmi QinBoss sebelum submission.

## Keamanan
HTTPS, token terenkripsi saat disimpan, secret hanya di server, scope OAuth minimal,
webhook diverifikasi HMAC, akses database terbatas.

Catatan: draft ini bukan nasihat hukum. Sesuaikan dengan Hevy API Developer Terms dan hukum yang berlaku sebelum review/submit.
