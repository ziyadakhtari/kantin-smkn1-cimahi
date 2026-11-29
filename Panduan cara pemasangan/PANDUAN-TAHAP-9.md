# Panduan Tahap 9: Pesanan Masuk dan Laporan Penjualan (dashboard penjual)

Tahap ini melengkapi dashboard penjual:

- **Pesanan Masuk**: pesanan dari pembeli muncul sendiri (realtime). Penjual memprosesnya lewat tombol.
- **Notifikasi suara dan banner**: kalau halaman sedang di-scroll ke bawah (misalnya di Kelola Menu), penjual tetap tahu ada pesanan baru tanpa harus scroll ke atas.
- **Laporan Penjualan**: hari ini, 7 hari, 30 hari, atau tanggal pilihan sendiri.

---

## Isi ZIP (hanya file baru atau berubah)

| File | Keterangan |
|---|---|
| `penjual.html` | Berubah. Bagian Pesanan Masuk dan Laporan sudah terisi |
| `css/halaman.css` | Berubah. Tambahan gaya kartu pesanan, banner, grafik batang |
| `js/penjual.js` | Berubah. Sedikit: memberi tahu bagian lain bahwa kantin sudah siap |
| `js/pesanan-penjual.js` | **Baru**. Pesanan masuk, suara, banner |
| `js/laporan.js` | **Baru**. Laporan penjualan |
| `sql/06-laporan.sql` | **Baru**. Fungsi laporan di database |
| `aset/bunyi-pesanan.mp3` | **Baru**. File suara dari kamu |

`js/supabase-client.js` **tidak ada** di ZIP, jadi file kuncimu aman dan tidak tertimpa.

---

## Langkah 1: Jalankan SQL di Supabase (wajib, sekali saja)

1. Buka Supabase, pilih proyekmu, lalu menu **SQL Editor**.
2. Klik **New query**.
3. Buka `sql/06-laporan.sql` dengan Notepad, salin **semua** isinya, tempel ke SQL Editor.
4. Klik **Run**. Hasil yang benar: tulisan **Success. No rows returned**.

Fungsi ini menghitung laporan di database, dan hanya penjual yang sudah login yang bisa memanggilnya. Penjual hanya bisa melihat laporan kantinnya sendiri. Pembeli yang mencoba memanggilnya akan ditolak.

Kalau kamu lupa menjalankan SQL ini, halaman Laporan menampilkan: *"Fitur laporan belum dipasang di database. Jalankan sql/06-laporan.sql di Supabase."*

## Langkah 2: Pasang file ke GitHub

1. Ekstrak ZIP di komputer.
2. Buka repository di GitHub, klik **Add file**, lalu **Upload files**.
3. Seret isi folder hasil ekstrak. Pertahankan struktur foldernya (`css`, `js`, `sql`, `aset`). Cara termudah: seret folder `css`, `js`, `sql`, `aset` dan file `penjual.html` sekaligus.
4. Tulis pesan commit, misalnya `Tahap 9: pesanan masuk dan laporan`, lalu klik **Commit changes**.
5. Tunggu 1 sampai 2 menit sampai GitHub Pages selesai. Lalu buka situsnya dan tekan **Ctrl + F5** supaya browser memuat file terbaru.

File `aset/bunyi-pesanan.mp3` ikut di ZIP. Cek di GitHub bahwa file itu ada di folder `aset`.

---

## Cara kerja suara (penting dibaca)

Browser (Chrome, Safari, dll.) **melarang suara otomatis** sebelum pengguna menyentuh halaman. Ini aturan browser, bukan kesalahan situs.

- Setelah penjual membuka dashboard, **ketuk atau klik di mana saja sekali**. Setelah itu suara aktif.
- Teks di bawah tombol "Suara" menunjukkan statusnya. Kalau masih tertulis *"Ketuk di mana saja pada halaman ini sekali..."*, suara belum aktif.
- Tombol **Coba suara** memutar bunyi sekarang, untuk mengecek volume HP atau komputer.
- Tombol **Suara: hidup / mati** mengatur suara. Pilihannya diingat di browser itu.
- Kalau halaman di-refresh, penjual perlu mengetuk sekali lagi.
- Tab yang sedang di latar belakang atau layar HP yang terkunci bisa dibatasi browser. Untuk kantin yang ramai, biarkan halaman terbuka di layar.

## Apa yang terjadi saat ada pesanan baru

| Keadaan penjual | Yang terjadi |
|---|---|
| Bagian Pesanan Masuk terlihat di layar | Kartu baru muncul, suara berbunyi |
| Sedang di Kelola Menu, Laporan, atau scroll ke bawah | Suara berbunyi, getar (di HP), dan **banner "Ada N pesanan baru" + tombol Lihat pesanan** muncul di bawah layar |
| Tab browser dibuka tapi di tab lain | Judul tab berubah, misalnya **(2 pesanan baru)**, dan menu "Pesanan Masuk" menampilkan angka |
| Suara dimatikan | Tidak ada bunyi, tetapi banner dan angka tetap muncul |

Banner hilang sendiri setelah bagian Pesanan Masuk terlihat. Klik **Lihat pesanan** untuk langsung ke sana.

**Aktifkan notifikasi layar** (tombol opsional): kalau penjual mengizinkan, browser menampilkan notifikasi saat tab sedang disembunyikan. Tombolnya hilang setelah izin diberikan.

**Cadangan:** selain realtime, halaman mengecek ulang pesanan tiap 30 detik. Jadi kalau koneksi sempat putus, pesanan tetap muncul.

## Alur status pesanan

`Diterima` → **Proses pesanan** → `Diproses` → **Tandai siap diambil** → `Siap diambil` → **Selesai: sudah diambil dan dibayar**

Tombol **Batalkan** bisa dipakai di setiap tahap sebelum selesai. Klik dua kali (klik pertama berubah jadi **Yakin?**). Kalau pesanan dibatalkan, stok menu dikembalikan otomatis. Perubahan status dilakukan oleh fungsi di database, jadi urutannya tidak bisa dilompati lewat trik di browser.

Pembeli yang membayar QRIS: kartu menampilkan pengingat untuk mengecek bukti bayar sebelum menyerahkan pesanan.

## Laporan Penjualan

- Pilihan: **Hari ini**, **7 hari terakhir**, **30 hari terakhir**, **Pilih tanggal** (paling lama 93 hari).
- Pendapatan dihitung **hanya dari pesanan berstatus Selesai**. Pesanan yang masih berjalan atau dibatalkan tidak masuk pendapatan, tapi jumlahnya ditampilkan di rincian.
- Isi laporan: pendapatan, jumlah pesanan selesai, rata-rata per pesanan, rincian Cash/QRIS/Dibatalkan/Masih berjalan, grafik penjualan per hari, dan 10 menu terlaris.
- Semua angka dihitung di database, bukan di browser.

---

## Daftar uji (lakukan berurutan)

Siapkan **dua browser atau satu browser biasa + satu jendela incognito**: satu login sebagai penjual (yang sudah disetujui dan punya menu), satu login sebagai pembeli.

**A. Pesanan Masuk**
1. Penjual: buka dashboard, buka tab **Pesanan Masuk**, ketuk halaman sekali, klik **Coba suara**. Suara harus terdengar.
2. Pembeli: pesan menu dari kantin penjual itu.
3. Penjual: kartu pesanan muncul sendiri di grup **Baru** tanpa refresh, suara berbunyi.
4. Penjual: klik **Proses pesanan**. Kartu pindah ke **Sedang diproses**. Cek di akun pembeli: statusnya ikut berubah di Pesanan Aktif.
5. Lanjutkan sampai **Selesai**. Kartu pindah ke daftar **Selesai atau dibatalkan hari ini**.
6. Pesan lagi sebagai pembeli, lalu penjual klik **Batalkan** dua kali. Stok menu kembali.

**B. Notifikasi saat di-scroll ke bawah (permintaan khususmu)**
7. Penjual: pindah ke tab **Profil Kantin** atau **Kelola Menu** (jangan di Pesanan Masuk).
8. Pembeli: buat pesanan baru.
9. Penjual harus mendengar suara, melihat banner **Ada 1 pesanan baru**, dan angka di menu Pesanan Masuk. Klik **Lihat pesanan**. Banner hilang.
10. Matikan suara dengan tombol **Suara: hidup**, ulangi langkah 7 sampai 9. Tidak ada bunyi, banner tetap muncul.
11. Pindah ke tab browser lain lalu buat pesanan: judul tab harus berubah jadi **(1 pesanan baru)**.

**C. Laporan**
12. Buka tab **Laporan Penjualan**. Cek **Hari ini**: pendapatan sama dengan jumlah total pesanan Selesai hari ini.
13. Coba **7 hari terakhir**, **30 hari terakhir**, dan **Pilih tanggal**. Coba tanggal mulai setelah tanggal akhir: harus ditolak dengan pesan jelas.
14. Cek bahwa pesanan yang dibatalkan tidak menambah pendapatan.

**D. Keamanan**
15. Login sebagai pembeli lalu coba buka `penjual.html`: harus dialihkan ke halaman pembeli.
16. Penjual A tidak boleh melihat pesanan atau laporan penjual B (cek jika ada dua akun penjual).

---

## Yang sudah dan belum bisa diuji di sini

Sudah diuji otomatis: fungsi SQL laporan di PostgreSQL lokal, tampilan dan logika Pesanan Masuk/Laporan (71 pengecekan), dan pengujian ulang tahap 6, 7, 8 supaya tidak ada yang rusak.

Belum bisa diuji di sini, jadi **mohon dicek langsung**:
- Suara asli dan getar di HP/browser sungguhan (aturan autoplay tiap browser agak berbeda, terutama Safari iPhone).
- Notifikasi layar saat tab disembunyikan.
- Animasi GSAP, Lenis, dan Motion (sandbox tidak bisa memuat CDN-nya).
- Realtime Supabase sungguhan (di sini memakai tiruan). Kalau pesanan baru tidak muncul otomatis, pastikan tabel `pesanan` ada di Realtime publication (sudah diatur di SQL tahap sebelumnya). Halaman tetap memperbarui diri tiap 30 detik sebagai cadangan.

## Kalau ada masalah

| Gejala | Penyebab dan solusi |
|---|---|
| Laporan: "belum dipasang di database" | Jalankan `sql/06-laporan.sql` (Langkah 1) |
| Tidak ada suara | Ketuk halaman sekali, cek tombol Suara tidak "mati", cek volume, klik **Coba suara** |
| Tampilan lama muncul | Tekan Ctrl + F5, atau tunggu GitHub Pages selesai deploy |
| Pesanan baru tidak muncul otomatis | Tunggu maksimal 30 detik. Kalau tetap tidak muncul, buka Console (F12) dan kirim pesan galatnya |

## Tahap berikutnya

**Tahap 10: poles dan publikasi.** Menghapus file uji, memasang logo, dan pengecekan akhir sebelum situs dipakai. Ketik **lanjut** kalau sudah siap.
