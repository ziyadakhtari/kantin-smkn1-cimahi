# Panduan Tahap 8: Pesanan Aktif dan Riwayat (Pembeli)

Tahap ini mengisi dua bagian terakhir di `pembeli.html`:

- **Pesanan Aktif**: tiket nomor antrean, alur status (Diterima, Diproses, Siap diambil, Selesai) yang berubah sendiri, rincian pesanan, dan tombol **Batalkan pesanan**.
- **Riwayat**: pesanan yang sudah selesai atau dibatalkan, dengan rincian dan tombol "Muat lebih banyak".

## Tidak perlu SQL baru

Fungsi `batalkan_pesanan` dan aturan baca pesanan sudah dibuat di Tahap 2. Yang perlu dipastikan hanya satu hal: **Realtime untuk tabel `pesanan` aktif** (ini sudah ada di `sql/04-storage-realtime.sql`). Kalau status tidak berubah sendiri saat pengujian, buka **SQL Editor** dan jalankan:

```sql
alter publication supabase_realtime add table public.pesanan;
```

Kalau muncul tulisan "already member of publication", artinya sudah aktif, abaikan saja.

## Isi ZIP

| Berkas | Keterangan |
|---|---|
| `pembeli.html` | **Menggantikan** yang lama |
| `css/halaman.css` | **Menggantikan** yang lama (gaya Tahap 8 di bagian bawah) |
| `js/pembeli.js` | **Menggantikan** (hanya satu baris ditambah: memberi tahu bagian Pesanan Aktif saat pesanan baru dibuat) |
| `js/pesanan-pembeli.js` | **Baru** |
| `PANDUAN-TAHAP-8.md` | Panduan ini |

`js/alat.js` dari Tahap 6 dipakai juga di sini dan sudah ada di repositorimu. `js/supabase-client.js` tidak ada di ZIP, jadi kuncimu aman.

## Cara memasang

1. Ekstrak ZIP.
2. Di GitHub: **Add file > Upload files**, seret isi ZIP (folder `css` dan `js` ikut). File bernama sama diganti, file lain tidak dihapus.
3. Commit, misalnya `Tahap 8: pesanan aktif dan riwayat`.
4. Tunggu 1 sampai 2 menit, buka situs, tekan **Ctrl+F5**.

## Cara menguji

Dashboard penjual untuk memproses pesanan baru dibuat di Tahap 9. Jadi untuk mencoba perubahan status sekarang, kamu berperan sebagai penjual lewat **Table Editor** Supabase.

### Siapkan pesanan
1. Masuk sebagai pembeli, pesan 1 atau 2 menu (cara bayar bebas).
2. Buka bagian **Pesanan Aktif**.

### Uji pesanan aktif
- [ ] Pesananmu muncul sebagai tiket dengan nomor antrean besar, nama kantin, waktu, dan status **Diterima**.
- [ ] Alur 1 sampai 4 menyala di langkah **Diterima**.
- [ ] Rincian item dan total benar. Catatan tampil kalau kamu mengisinya.
- [ ] Angka kecil di tab **Pesanan Aktif** menunjukkan jumlah pesanan aktif.
- [ ] Pesanan QRIS punya tombol **Tampilkan QRIS**.

### Uji status berubah sendiri (realtime)
Biarkan halaman pembeli terbuka. Di tab browser lain, buka Supabase > **Table Editor** > tabel `pesanan`, lalu ubah kolom `status` pada pesananmu satu per satu:
- [ ] `diproses`: alur maju, muncul pemberitahuan "sedang diproses", tanpa memuat ulang halaman.
- [ ] `siap_diambil`: panel jadi beroret oranye, ada pemberitahuan "sudah siap diambil", dan judul tab browser berubah menjadi `(1 siap diambil) ...`.
- [ ] `selesai`: pesanan hilang dari Pesanan Aktif, muncul pemberitahuan terima kasih, dan pindah ke **Riwayat**.

(Nilai status yang sah: `diterima`, `diproses`, `siap_diambil`, `selesai`, `dibatalkan`.)

### Uji batalkan
Buat pesanan baru, lalu:
- [ ] Tombol **Batalkan pesanan** hanya ada selama status **Diterima**.
- [ ] Klik pertama berubah menjadi "Yakin batalkan?", klik kedua membatalkan.
- [ ] Pesanan pindah ke Riwayat berstatus **Dibatalkan**.
- [ ] Stok menu kembali bertambah (cek di dashboard penjual atau tabel `menu`).
- [ ] Pesanan yang sudah **Diproses** tidak punya tombol batalkan. (Kalau kamu klik batalkan lalu cepat-cepat mengubah status di Supabase, muncul pesan "sudah diproses, tidak bisa dibatalkan".)

### Uji riwayat
- [ ] Pesanan selesai dan dibatalkan tampil dengan yang terbaru di atas.
- [ ] **Lihat rincian** membuka dan menutup daftar item.
- [ ] Kalau riwayat lebih dari 10, tombol **Muat lebih banyak** muncul dan memuat sisanya.
- [ ] Akun pembeli lain tidak bisa melihat pesananmu (coba masuk dengan akun pembeli kedua).

## Cara kerjanya (singkat)

- **Pembeli hanya bisa membaca pesanannya sendiri.** Itu dijaga RLS di database, termasuk untuk kiriman realtime. Pembeli tidak bisa mengubah status pesanan secara langsung.
- **Pembatalan lewat fungsi database** (`batalkan_pesanan`), yang memeriksa ulang bahwa pesanan milikmu dan status masih "diterima", lalu mengembalikan stok. Browser tidak bisa menembus aturan ini.
- **Realtime:** halaman berlangganan perubahan pesananmu sendiri. Kalau koneksi realtime putus, pesanan baru tetap muncul setelah dikirim dan status akan benar saat halaman dimuat ulang.
- **Pemberitahuan di luar halaman:** angka di tab dan judul tab browser. Belum ada suara untuk pembeli.
- Semua teks (nama menu, catatan) ditampilkan sebagai teks biasa, jadi tidak ada kode berbahaya yang dijalankan.

## Asumsi yang saya ambil

- **Pesanan Aktif** = status Diterima, Diproses, atau Siap diambil. **Riwayat** = Selesai atau Dibatalkan, 10 baris per halaman.
- Pembeli hanya boleh membatalkan saat status **Diterima** (sesuai rancangan). Setelah penjual memproses, pembatalan lewat penjual.
- Pesanan yang dibatalkan penjual memunculkan pemberitahuan "dibatalkan oleh penjual".

## Yang sudah diuji dan yang belum

Sudah diuji otomatis (44 pengecekan lulus, ditambah pengujian ulang Tahap 6 dan 7) dengan Supabase tiruan: alur status, batalkan (termasuk terlambat), pemberitahuan realtime, riwayat dan paginasi, pesanan orang lain tidak tampil, tampilan kosong, dan tampilan HP.

**Belum bisa saya uji**: Supabase asli milikmu dan realtime sungguhan. Kalau ada langkah yang gagal, kirim tangkapan layar pesan galatnya (F12 lalu tab Console).

## Berikutnya

Tahap 9: dashboard penjual bagian 2, yaitu **Pesanan Masuk** (realtime) dan **Laporan Penjualan**. Di tahap itu saya akan mengingatkanmu soal file suara untuk notifikasi saat penjual sedang scroll ke bawah.
