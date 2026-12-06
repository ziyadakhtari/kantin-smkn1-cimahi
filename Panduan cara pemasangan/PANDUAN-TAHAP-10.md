# Panduan Tahap 10: Poles dan Publikasi

Ini tahap terakhir. Isinya perapian, pemeriksaan keamanan akhir, dan daftar yang harus dicek sebelum website dipakai siswa.

---

## Yang berubah di tahap ini

| File | Keterangan |
|---|---|
| `index.html`, `login.html`, `daftar-pembeli.html`, `daftar-penjual.html`, `pembeli.html`, `penjual.html`, `pengelola.html` | Berubah. Logo otomatis, favicon, tautan "Lewati ke isi halaman", halaman dashboard tidak diindeks mesin pencari |
| `css/halaman.css` | Berubah. Gaya logo dan tautan lewati |
| `aset/favicon.svg` | **Baru**. Ikon kecil di tab browser |
| `404.html` | **Baru**. Halaman "tidak ditemukan" yang rapi |
| `sql/07-rapikan-hak.sql` | **Baru**. Perapian hak akses database |
| `README.md` | **Baru**. Penjelasan singkat proyek untuk halaman GitHub |
| `PANDUAN.md` | Berubah. Bagian logo dan file uji disesuaikan |
| `PANDUAN-TAHAP-10.md` | Panduan ini |

`js/supabase-client.js` **tidak ada** di ZIP, jadi kuncimu tidak tertimpa.

Catatan tentang `index.html`: file ini ikut di ZIP. Kalau kamu sebelumnya sudah memasang logo sendiri langsung di `index.html`, cara itu tidak diperlukan lagi. Sekarang cukup simpan logo sebagai `aset/logo-smkn1-cimahi.png` (nama yang sama seperti panduan lama) dan logo tampil di **semua** halaman. Kalau logomu memakai nama file lain, ganti namanya.

---

## Langkah 1: Jalankan SQL (sekali saja)

1. Supabase, **SQL Editor**, **New query**.
2. Salin seluruh isi `sql/07-rapikan-hak.sql`, tempel, klik **Run**. Hasil yang benar: **Success. No rows returned**.

Isinya hanya mencabut hak akses dari dua fungsi internal yang memang tidak perlu terbuka. Tidak ada tabel atau data yang berubah. Aman dijalankan berulang.

## Langkah 2: Pasang file ke GitHub

1. Ekstrak ZIP, lalu unggah seperti biasa (**Add file**, **Upload files**). Pertahankan struktur folder.
2. Commit, tunggu 1 sampai 2 menit, lalu buka situs dan tekan **Ctrl + F5**.

## Langkah 3: Hapus file uji dari GitHub

File `uji-tampilan.html` masih ada di repository-mu dan tidak boleh dipakai di situs sungguhan. ZIP tidak bisa menghapus file, jadi lakukan manual:

1. Di repo GitHub, klik file `uji-tampilan.html`.
2. Klik ikon **tiga titik** di kanan atas file, lalu **Delete file**.
3. Klik **Commit changes**.

## Langkah 4: Pasang logo sekolah

1. Siapkan logo berbentuk persegi atau hampir persegi, format PNG, latar transparan lebih baik. Ukuran 200 sampai 400 piksel sudah cukup, dan usahakan di bawah 100 KB.
2. Beri nama persis `logo-smkn1-cimahi.png`, lalu unggah ke folder `aset` di GitHub.
3. Tekan Ctrl + F5. Logo muncul di pojok kiri atas semua halaman. Kalau file belum ada, yang tampil adalah lingkaran pengganti. Tidak ada tampilan yang rusak.

Pastikan kamu memang berhak memakai logo dan foto latar (terutama foto yang berasal dari situs stok).

---

## Langkah 5: Pengaturan Supabase sebelum dipakai

Cek satu per satu di dashboard Supabase.

**Authentication**
- [ ] **Authentication > URL Configuration**: **Site URL** berisi alamat GitHub Pages yang sebenarnya, misalnya `https://USERNAME.github.io/kantin-smkn1-cimahi/`. Tambahkan alamat yang sama di **Redirect URLs**.
- [ ] **Authentication > Sign In / Providers > Email**: sesuai pilihan awal, **Confirm email** mati (pembeli langsung aktif).
- [ ] Panjang password minimum: formulir sudah meminta 8 karakter. Kalau ada pengaturan **Minimum password length** di Supabase, samakan jadi 8.
- [ ] **Authentication > Rate Limits**: biarkan bawaan. Ini membatasi percobaan login dan pendaftaran berulang.

**Keamanan data**
- [ ] Buka **SQL Editor**, jalankan kueri ini. Hasil yang benar: **tidak ada baris** (artinya semua tabel sudah memakai RLS).

```sql
select c.relname as tabel_tanpa_rls
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity;
```

- [ ] **Project Settings > API**: pastikan di `js/supabase-client.js` hanya ada **Project URL** dan kunci **anon/publishable**. Kunci `service_role` / `secret` dan password database tidak boleh ada di GitHub. Kalau pernah tersalin ke sana, buat ulang kuncinya di Supabase.
- [ ] Akun pengelola: gunakan password yang kuat dan unik. Jangan menuliskan email atau password pengelola di file mana pun di repository.

**Penyimpanan (Storage)**
- Foto menu dan gambar QRIS berada di bucket yang dapat dibaca publik, karena pembeli harus bisa melihatnya. Artinya siapa pun yang punya alamat gambar bisa melihatnya. Ini memang disengaja. Jangan mengunggah foto yang bersifat pribadi.

## Hal penting tentang paket gratis Supabase

- **Proyek bisa berhenti otomatis.** Di paket gratis, proyek yang hampir tidak ada aktivitas selama sekitar satu minggu akan dijeda. Saat liburan sekolah, kantin sepi dan ini bisa terjadi. Kalau situs tiba-tiba gagal memuat data setelah libur, buka dashboard Supabase lalu klik **Resume project**. Proyek yang dijeda bisa dipulihkan sampai 1 tahun setelah dijeda. Supaya tidak terjeda, paket berbayar tidak pernah dijeda.
- **Tidak ada cadangan otomatis** di paket gratis. Kalau data penting (misalnya laporan penjualan), ekspor secara berkala. Caranya: **Table Editor**, pilih tabel `pesanan`, ekspor ke CSV. Ini bisa kamu lakukan tiap akhir bulan.
- Batas bawaan paket gratis (cek halaman harga Supabase untuk angka terbaru): penyimpanan file 1 GB dan lalu lintas data 5 GB per bulan. Foto menu sudah dikecilkan otomatis sebelum diunggah, jadi ini cukup untuk satu sekolah.

---

## Daftar uji akhir (dari awal sampai akhir)

Pakai **HP asli** untuk setidaknya satu peran, karena pengalaman di HP yang paling penting untuk siswa.

**Akun dan persetujuan**
1. Buka situs sebagai tamu: beranda tampil, tombol Masuk dan Daftar berfungsi, ikon muncul di tab.
2. Daftar sebagai pembeli: langsung masuk ke dashboard pembeli.
3. Daftar sebagai penjual: muncul pesan menunggu persetujuan. Mencoba login sebelum disetujui tidak membuka dashboard penjual.
4. Login sebagai pengelola: setujui penjual tadi. Setelah itu penjual bisa login.

**Alur pesanan**
5. Penjual: isi profil kantin, unggah QRIS, tambah beberapa menu dengan foto, buka kantin.
6. Pembeli: pilih menu, masukkan keranjang, checkout dengan Cash, lalu QRIS.
7. Penjual: pesanan muncul sendiri dengan suara, banner saat halaman di-scroll ke bawah, dan angka di tab. Proses sampai Selesai.
8. Pembeli: status berubah sendiri di Pesanan Aktif, lalu pesanan masuk Riwayat.
9. Penjual: tab Laporan Penjualan menampilkan pendapatan yang sesuai.
10. Pembatalan: pembeli membatalkan pesanan berstatus Diterima, stok menu kembali.

**Keamanan (coba sengaja salah)**
11. Login sebagai pembeli, lalu ketik alamat `penjual.html` dan `pengelola.html` secara manual: harus dialihkan.
12. Kalau ada dua penjual: penjual A tidak melihat pesanan atau laporan penjual B.
13. Buka alamat yang salah, misalnya `.../halaman-ngawur`: tampil halaman "Halaman tidak ditemukan".

**Kenyamanan**
14. Tekan **Tab** di keyboard saat halaman baru dibuka: muncul tautan "Lewati ke isi halaman".
15. Putar HP (mode lanskap) dan perkecil jendela: tidak ada geser samping.

---

## Yang tidak bisa saya uji

Saya menguji logika, tampilan, dan database di komputer sandbox dengan Supabase tiruan. Hal berikut harus kamu cek langsung di situs sungguhan:
- Animasi GSAP, Lenis, dan Motion (library CDN tidak bisa dimuat di sandbox).
- Suara, getar, dan notifikasi layar di HP asli (terutama Safari iPhone).
- Realtime Supabase sungguhan dan unggah foto ke Storage sungguhan.
- Kecepatan memuat di jaringan sekolah.

Kalau ada yang tidak berjalan, catat langkahnya dan salin pesan galat dari Console (F12), lalu kirim ke saya.

## Setelah dipakai

- **Lupa password:** pembeli dan penjual masuk dengan kode OTP dari email, lalu bisa ganti password. Pemasangannya ada di `PANDUAN-LUPA-PASSWORD.md` (perlu pengaturan Gmail dan Supabase).
- Penjual berhenti jualan atau menyalahgunakan akun: nonaktifkan lewat dashboard pengelola. Tidak perlu menghapus data.
- Ide lanjutan kalau suatu saat dibutuhkan: pengingat suara berulang untuk pesanan yang belum diproses, ekspor laporan ke CSV, dan jam buka otomatis.

Selesai. Semua tahap (1 sampai 10) sudah lengkap.
