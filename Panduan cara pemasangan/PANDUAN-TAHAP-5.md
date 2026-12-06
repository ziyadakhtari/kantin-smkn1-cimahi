# Tahap 5: Dashboard Pengelola

## Isi paket ini
```
sql/05-pengelola.sql      (BARU)      dijalankan di Supabase
pengelola.html            (DIGANTI)   dashboard pengelola lengkap
pembeli.html              (DIGANTI)   menambah strip pengumuman
css/halaman.css           (DIPERBARUI)
js/pengelola.js           (BARU)
js/pengumuman.js          (BARU)
```
`index.html` dan `js/supabase-client.js` **tidak ada** di paket ini supaya logo dan kunci kamu tidak tertimpa. Untuk `index.html` ada 1 perubahan kecil (Langkah 3).

---

## Langkah 1. Jalankan SQL di Supabase
1. Buka Supabase > **SQL Editor > New query**.
2. Buka `sql/05-pengelola.sql` dengan Notepad, salin semua isinya, tempel, lalu klik **Run**.
3. Harus muncul "Success. No rows returned".

File ini membuat dua fungsi yang hanya bisa dipakai pengelola: `ringkasan_pengelola()` dan `daftar_akun()`. Fungsi kedua ada karena email pengguna tersimpan di bagian yang tidak bisa dibaca langsung dari browser.

## Langkah 2. Upload file ke GitHub
1. Ekstrak `kantin-tahap-5.zip`.
2. Di repo GitHub: **Add file > Upload files**.
3. Tarik isi folder hasil ekstrak (`pengelola.html`, `pembeli.html`, folder `css`, folder `js`, folder `sql`, dan panduan ini).
4. Klik **Commit changes**.

File lama dengan nama sama otomatis tergantikan, dan file lain tidak terhapus.

## Langkah 3. Edit `index.html` (supaya pengumuman muncul di beranda)
1. Di repo GitHub, klik `index.html`, lalu klik ikon **pensil** (Edit this file).
2. Cari baris paling bawah yang berbunyi:
   ```html
   <script src="js/animasi.js"></script>
   ```
3. Tepat **di atas** baris itu, tambahkan 3 baris ini:
   ```html
   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
   <script src="js/supabase-client.js"></script>
   <script src="js/pengumuman.js"></script>
   ```
4. Klik **Commit changes**.

Tunggu 1 sampai 3 menit, lalu buka situs dan tekan **Ctrl+F5**.

---

## Cara menguji
Masuk dengan **akun pengelola** (yang dibuat di Tahap 2). Kamu akan masuk ke Dashboard pengelola.

**1. Ringkasan**
- [ ] Tampil tiga angka: pesanan hari ini, kantin yang sedang buka, dan pendaftaran menunggu. Di awal semuanya `0` atau `0 dari 0`, dan itu wajar.
- [ ] Bagian "Kantin hari ini" kosong sampai ada penjual yang disetujui.

**2. Persetujuan penjual**
- [ ] Daftarkan 1 akun penjual baru lewat halaman daftar penjual (pakai email lain), lalu kembali ke dashboard pengelola dan klik **Muat ulang**.
- [ ] Kartu pendaftar muncul dengan nama kantin, pemilik, email, dan nomor HP. Tab **Persetujuan Penjual** menampilkan angka oranye.
- [ ] Klik **Tolak**: tombol berubah menjadi "Yakin tolak?" (4 detik). Biarkan, tombolnya kembali normal. Klik dua kali untuk benar-benar menolak.
- [ ] Coba masuk dengan akun penjual yang ditolak. Muncul pesan penolakan yang jelas.
- [ ] Di bagian "Pernah ditolak", klik **Setujui** untuk membatalkan penolakan.
- [ ] Masuk dengan akun penjual yang sudah disetujui. Kamu masuk ke Dashboard penjual.

**3. Kelola akun**
- [ ] Filter **Penjual** dan **Pembeli** bekerja. Kolom cari menyaring berdasarkan nama, email, atau nama kantin.
- [ ] **Nonaktifkan** satu pembeli (klik dua kali). Coba masuk dengan akun itu: muncul pesan "akun dinonaktifkan". Lalu **Aktifkan** kembali.
- [ ] Menonaktifkan penjual juga otomatis menutup kantinnya.

**4. Pengumuman**
- [ ] Tulis pengumuman, lalu klik **Terbitkan**. Pengumuman muncul di daftar dengan label Tampil.
- [ ] Buka beranda dan dashboard pembeli: strip oranye dengan isi pengumuman tampil di atas.
- [ ] Klik **Sembunyikan**: strip hilang dari beranda setelah dimuat ulang. Klik **Hapus** (2 langkah) untuk menghapus.

**5. Uji keamanan (opsional, tetapi penting)**
Masuk sebagai **pembeli**, tekan **F12 > Console**, lalu tempel satu per satu:
```js
await db.rpc('daftar_akun')
```
Hasil yang benar: ada `error` dengan pesan `Hanya pengelola yang boleh melihat daftar akun.`
```js
await db.from('pengumuman').insert({ isi: 'coba' })
```
Hasil yang benar: `error` berisi `violates row-level security policy`.

---

## Jika ada masalah
| Gejala | Penyebab dan solusi |
|---|---|
| Ringkasan atau daftar akun menampilkan pesan galat `Could not find the function ...` | SQL 05 belum dijalankan, atau Supabase belum memuat ulang daftar fungsi. Jalankan `05-pengelola.sql`, lalu di SQL Editor jalankan `notify pgrst, 'reload schema';` dan tunggu satu menit. |
| Pesan `Aksi ini hanya untuk pengelola` | Akun yang dipakai bukan pengelola. Cek tabel `profil`: peran harus `pengelola` dan status `aktif`. |
| Pengumuman tidak muncul di beranda | Pastikan 3 baris script di Langkah 3 sudah ditambahkan, dan pengumuman berstatus Tampil. Tekan Ctrl+F5. |
| Setelah upload, tampilan lama masih muncul | Tunggu 1 sampai 3 menit sampai tab **Actions** di repo bercentang hijau, lalu Ctrl+F5. |

## Catatan keamanan
- Semua aksi pengelola (setujui, tolak, nonaktifkan, pengumuman) dicek ulang oleh database. Tombol yang terlihat di layar tidak memberi hak apa pun kepada selain pengelola.
- Email pengguna hanya bisa dibaca pengelola lewat fungsi `daftar_akun()`.
