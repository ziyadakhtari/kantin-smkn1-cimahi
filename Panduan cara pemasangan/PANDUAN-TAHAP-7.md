# Panduan Tahap 7: Dashboard Pembeli (Katalog, Keranjang, Checkout, Profil)

Tahap ini mengisi tiga bagian di `pembeli.html`:

- **Kantin dan Menu**: pilih kantin, lihat menu, saring per kategori, tambah ke keranjang.
- **Keranjang**: atur jumlah, pilih cara bayar (Cash atau QRIS), tulis catatan, kirim pesanan, dapat nomor antrean.
- **Profil**: ubah nama, nomor HP, jenis pengguna (siswa/guru/pegawai), dan kelas.

Bagian **Pesanan Aktif** dan **Riwayat** masih "Segera hadir" (Tahap 8).

## Tidak perlu SQL baru

Fungsi `buat_pesanan` dan aturan keamanannya sudah dibuat di Tahap 2. Kamu tidak perlu menjalankan apa pun di SQL Editor.

## Isi ZIP

| Berkas | Keterangan |
|---|---|
| `pembeli.html` | **Menggantikan** yang lama |
| `css/halaman.css` | **Menggantikan** yang lama (gaya Tahap 7 ada di bagian bawah) |
| `js/pembeli.js` | **Baru** |
| `js/alat.js` | Sudah ada dari Tahap 6, ikut disertakan supaya pasti ada. Isinya tidak berubah |
| `PANDUAN-TAHAP-7.md` | Panduan ini |

`js/supabase-client.js` tidak ada di ZIP, jadi kuncimu aman.

## Cara memasang

1. Ekstrak ZIP.
2. Di repositori GitHub: **Add file > Upload files**, seret isi ZIP (folder `css` dan `js` ikut). File bernama sama diganti, file lain tidak dihapus.
3. Commit, misalnya `Tahap 7: dashboard pembeli`.
4. Tunggu 1 sampai 2 menit, buka situs, tekan **Ctrl+F5**.

## Persiapan sebelum menguji

Kamu butuh minimal **satu kantin yang buka** dan punya menu:

1. Masuk sebagai penjual yang sudah disetujui, buka `penjual.html`.
2. Di **Profil Kantin**, klik **Buka kantin**.
3. Di **Kelola Menu**, tambah beberapa menu (satu dengan stok kecil, misalnya 3, untuk menguji batas stok).
4. (Opsional) unggah QRIS supaya pilihan bayar QRIS aktif.

Lalu keluar dan masuk sebagai **pembeli**.

## Daftar uji

### Kantin dan Menu
- [ ] Muncul kartu kantin dengan lencana **Buka** atau **Tutup**. Kantin penjual yang belum disetujui tidak muncul.
- [ ] Kantin pertama yang buka terpilih otomatis, menunya tampil.
- [ ] Menu habis berlabel **Habis** dan tombolnya nonaktif.
- [ ] Menu dengan stok 5 atau kurang menampilkan "Sisa N".
- [ ] Tombol kategori menyaring menu.
- [ ] Pilih kantin yang tutup: ada keterangan tutup dan tombol menu menjadi **Tutup**.

### Keranjang
- [ ] Tekan **Tambah**: tombol berubah menjadi `-  1  +`, angka kecil oranye muncul di tab Keranjang.
- [ ] Tombol `+` berhenti di batas stok.
- [ ] Di bagian Keranjang ada daftar menu, subtotal, dan total.
- [ ] Ubah jumlah atau **Hapus** dari keranjang: kartu menu ikut berubah.
- [ ] Muat ulang halaman: isi keranjang masih ada.
- [ ] Tambah menu dari kantin lain: muncul peringatan, bisa **Batal** atau **Kosongkan keranjang dan pesan di sini**.

### Checkout
- [ ] Kantin tanpa QRIS: pilihan QRIS nonaktif, Cash terpilih.
- [ ] Kantin dengan QRIS: pilihan QRIS aktif.
- [ ] Isi catatan (ada penghitung huruf), tekan **Kirim pesanan**.
- [ ] Muncul **tiket** dengan nomor antrean besar, nama kantin, total, dan cara bayar. Keranjang kosong lagi.
- [ ] Pesan QRIS: gambar QRIS ikut tampil di tiket.
- [ ] Pesan lagi di kantin yang sama: nomor antrean naik (2, 3, ...).
- [ ] Stok menu berkurang sesuai jumlah yang dipesan.
- [ ] Cek di Supabase > Table Editor > `pesanan` dan `item_pesanan`: datanya ada, `harga_satuan` sesuai harga di tabel `menu`.
- [ ] Klik **Kirim pesanan** dua kali cepat: hanya satu pesanan yang tercipta.

### Kasus khusus (butuh dua tab atau dua akun)
- [ ] Penjual menandai menu habis saat menu itu ada di keranjangmu: menu ditandai habis dan tombol kirim nonaktif sampai kamu menghapusnya.
- [ ] Penjual menutup kantin: tombol kirim nonaktif dengan keterangan "Kantin sedang tutup".
- [ ] Penjual menghapus menu: menu keluar dari keranjang dengan pemberitahuan.

### Profil
- [ ] Data profilmu terisi.
- [ ] Pilih **Guru**: kolom kelas hilang. Pilih **Siswa**: kolom kelas muncul dan wajib diisi.
- [ ] Nomor HP berisi huruf ditolak.
- [ ] Simpan: muncul pesan sukses dan nama di pojok atas ikut berubah.

## Cara kerjanya (singkat)

- **Harga dan total tidak dikirim dari browser.** Browser hanya mengirim "menu apa, berapa banyak". Harga, total, stok, dan nomor antrean dihitung di database oleh fungsi `buat_pesanan`. Kalau seseorang mengutak-atik kode di browser, hasilnya tetap dihitung ulang.
- **Total di keranjang hanya perkiraan.** Kalau harga berubah saat kamu belanja, total akhir mengikuti harga terbaru di database.
- **Satu pesanan = satu kantin**, karena nomor antrean dibuat per kantin.
- **Keranjang disimpan di browser** (per akun), bukan di database. Jadi keranjang di HP dan di laptop terpisah.
- **Realtime:** stok, menu, dan status buka/tutup berubah sendiri tanpa memuat ulang halaman.
- **Pesan galat dari database** (misalnya "stok kurang") ditampilkan apa adanya karena memang ditulis untuk pembeli. Galat teknis lain diganti pesan umum.
- **Semua teks** (nama menu, catatan) ditampilkan sebagai teks biasa, jadi tidak ada kode berbahaya yang dijalankan.

## Asumsi yang saya ambil

- Pembeli melihat **semua kantin milik penjual yang sudah disetujui**, termasuk yang sedang tutup (menunya tetap bisa dilihat, tapi belum bisa dipesan).
- Pembayaran dilakukan **di kantin** saat mengambil pesanan, sesuai rancangan. QRIS hanya ditampilkan sebagai gambar, belum ada pembayaran otomatis.
- Maksimal 99 porsi per menu dalam satu pesanan.

Kalau ada yang ingin diubah, bilang saja.

## Yang sudah diuji dan yang belum

Sudah diuji otomatis (62 pengecekan lulus) dengan Supabase tiruan: katalog, keranjang, ganti kantin, batas stok, checkout Cash dan QRIS, nomor antrean, klik ganda, galat database, perubahan realtime, profil, dan tampilan HP.

**Belum bisa saya uji**: Supabase asli milikmu dan animasi dari CDN. Kalau ada langkah yang gagal, kirim tangkapan layar pesan galatnya (F12 lalu tab Console).

## Berikutnya

Tahap 8: Pesanan Aktif dan Riwayat untuk pembeli (status realtime, batalkan pesanan).
