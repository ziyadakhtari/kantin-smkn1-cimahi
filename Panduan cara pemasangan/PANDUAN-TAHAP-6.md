# Panduan Tahap 6: Dashboard Penjual (Profil Kantin dan Kelola Menu)

Tahap ini mengisi dua bagian di `penjual.html`:

- **Profil Kantin**: tombol buka/tutup, nama, deskripsi, dan unggah gambar QRIS.
- **Kelola Menu**: tambah, ubah, hapus menu, foto, harga, kategori, stok, dan tombol "Tandai habis".

Bagian **Pesanan Masuk** dan **Laporan Penjualan** masih "Segera hadir" (Tahap 9).

## Tidak perlu SQL baru

Aturan keamanan (RLS) dan penyimpanan (bucket `foto-menu` dan `qris`) sudah dibuat di Tahap 2.
Kamu tidak perlu menjalankan apa pun di SQL Editor kali ini.

## Isi ZIP

| Berkas | Keterangan |
|---|---|
| `penjual.html` | **Menggantikan** yang lama |
| `css/halaman.css` | **Menggantikan** yang lama (ditambah gaya Tahap 6 di bagian bawah) |
| `js/alat.js` | **Baru**: alat bersama (kecilkan gambar, tombol "Yakin?", dll.) |
| `js/penjual.js` | **Baru**: logika dashboard penjual |
| `PANDUAN-TAHAP-6.md` | Panduan ini |

`js/supabase-client.js` sengaja **tidak** ada di ZIP supaya kunci Supabase-mu tidak tertimpa.
`index.html` tidak berubah.

## Cara memasang

1. Ekstrak ZIP di komputermu.
2. Buka repositori GitHub-mu, lalu **Add file > Upload files**.
3. Seret isi ZIP (folder `css` dan `js` ikut). File dengan nama sama akan diganti, file baru ditambahkan. File lain tidak dihapus.
4. Tulis pesan commit, misalnya `Tahap 6: dashboard penjual`, lalu **Commit changes**.
5. Tunggu 1 sampai 2 menit sampai GitHub Pages selesai, lalu buka situsmu dan tekan **Ctrl+F5** (HP: tutup lalu buka lagi tab-nya).

## Cara menguji

Masuk memakai akun **penjual yang sudah disetujui**. Kalau belum punya: daftar lewat `daftar-penjual.html`, lalu setujui dari dashboard pengelola.

### Profil Kantin
- [ ] Nama dan deskripsi kantin muncul di formulir.
- [ ] Klik **Buka kantin**: tulisan berubah jadi "Kantin sedang buka", lencana di header ikut berubah.
- [ ] Klik **Tutup kantin**: kembali ke tutup.
- [ ] Kosongkan nama lalu simpan: muncul pesan "Nama kantin tidak boleh kosong".
- [ ] Ubah nama dan deskripsi, klik **Simpan profil**, lalu muat ulang halaman: perubahan tetap ada.
- [ ] Unggah gambar QRIS (JPG/PNG/WebP): gambar tampil di bawahnya.
- [ ] Unggah QRIS lain: gambar berganti. (Di Supabase > Storage > `qris`, berkas lama ikut hilang.)
- [ ] **Hapus QRIS** butuh dua klik ("Yakin hapus QRIS?").
- [ ] Pilih file yang bukan gambar (misalnya `.pdf`): muncul pesan penolakan.

### Kelola Menu
- [ ] **Tambah menu**: isi nama, harga, kategori, stok, foto. Setelah disimpan, kartu muncul di daftar.
- [ ] Kosongkan stok: kartu menampilkan "Stok tidak dibatasi".
- [ ] Harga kosong, negatif, atau desimal: ditolak dengan pesan jelas.
- [ ] Foto besar (misalnya 4 MB dari kamera HP) tetap bisa diunggah karena otomatis dikecilkan.
- [ ] **Ubah** menu: formulir terisi data lama, simpan, kartu ikut berubah.
- [ ] Ubah stok jadi **0**: menu otomatis berlabel **Habis**.
- [ ] Isi stok lagi (misalnya 5): menu otomatis **tersedia lagi**.
- [ ] **Tandai habis** lalu **Tersedia lagi** bekerja pada menu yang stoknya tidak dibatasi.
- [ ] Menu yang stoknya 0, klik **Tersedia lagi**: muncul petunjuk untuk mengisi stok dulu.
- [ ] Tombol kategori (Semua, Makanan berat, Jajanan, Minuman) menyaring daftar.
- [ ] **Hapus** butuh dua klik ("Yakin hapus?").
- [ ] Buka dashboard di dua tab. Ubah menu di tab pertama: tab kedua ikut berubah sendiri (realtime).

### Keamanan (opsional, untuk yang penasaran)
- [ ] Masuk sebagai pembeli lalu buka `penjual.html`: kamu dialihkan ke `pembeli.html`.
- [ ] Di Supabase > Storage, foto menu tersimpan di folder bernama id kantinmu (`foto-menu/<id-kantin>/...`).

## Cara kerjanya (singkat)

- **Foto dikecilkan di browser** sebelum diunggah (menu maksimal 1000 px, QRIS 1200 px dengan kualitas lebih tinggi supaya kode QR tetap tajam) lalu disimpan sebagai WebP. Hasilnya jauh di bawah batas 2 MB dan hemat kuota.
- **Stok dan status habis diatur database**, bukan browser. Browser tidak pernah mengirim kolom `habis` saat kamu mengubah menu, jadi stok 0 pasti berarti habis.
- **Penjual hanya bisa mengubah kantin dan menu miliknya sendiri.** Itu dijaga RLS di database. Bahkan kalau seseorang mengutak-atik kode di browser, database tetap menolak.
- **Peran tidak bisa diubah sendiri**: penjual tidak punya izin mengubah kolom `pemilik_id`, `peran`, atau `status_akun`.
- **Semua teks (nama menu, deskripsi) ditampilkan sebagai teks biasa**, jadi tulisan seperti `<b>` atau `<script>` tidak dijalankan.
- File foto lama otomatis dihapus saat diganti atau menunya dihapus, supaya penyimpanan tidak penuh.

## Yang sudah diuji dan yang belum

Sudah diuji otomatis (70 pengecekan lulus) memakai Supabase tiruan: alur profil, QRIS, tambah/ubah/hapus menu, validasi, stok otomatis, filter, foto dikecilkan, pembersihan foto saat gagal simpan, dan tampilan HP.

**Belum bisa saya uji**: Supabase asli milikmu (RLS dan Storage sesungguhnya) dan animasi dari CDN. Karena itu daftar centang di atas penting. Kalau ada yang gagal, kirim tangkapan layar pesan galatnya (di browser: F12 lalu tab Console).

## Berikutnya

Tahap 7: dashboard pembeli (katalog menu, keranjang, checkout).
