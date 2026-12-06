# Panduan: Lupa Password dengan Kode OTP

Fitur ini membuat pengguna yang lupa password bisa masuk memakai **kode 6 angka yang dikirim ke emailnya**. Setelah masuk, dashboard menawarkan ganti password, dan pengguna **tidak perlu mengetik password lama**.

Fitur ini butuh pengaturan di Supabase dan di Gmail, bukan hanya mengunggah file. Kerjakan **berurutan dari Langkah 1 sampai 7**.

---

## Cara kerjanya (dari sisi pengguna)

1. Di halaman Masuk, klik **Lupa password?**
2. Ketik email, klik **Kirim kode**. Selalu muncul pesan yang sama, baik emailnya terdaftar maupun tidak, supaya orang lain tidak bisa mengecek siapa yang punya akun.
3. Buka email, salin kode 6 angka, ketik di halaman. Kode berlaku **10 menit**.
4. Pengguna langsung masuk ke dashboard. Muncul banner **"Kamu masuk dengan kode. Atur password baru..."**
5. Klik **Atur password**, ketik password baru dua kali. Selesai. Kalau diabaikan (**Nanti saja**), menu **Keamanan** tetap ada di dashboard.

Aturan yang berlaku:
- **Pembeli dan penjual aktif** boleh masuk dengan kode.
- **Penjual yang belum disetujui** tidak bisa masuk walau kodenya benar (pesannya sama seperti login biasa).
- **Akun pengelola tidak boleh** masuk dengan kode. Ini dijaga di database (Langkah 5), bukan hanya di tampilan.
- Kode bisa dikirim ulang setelah 60 detik.

---

## Isi ZIP

| File | Keterangan |
|---|---|
| `lupa-password.html`, `js/lupa-password.js` | **Baru**. Halaman minta kode dan masuk |
| `js/ganti-password.js` | **Baru**. Form ganti password dan banner ajakan |
| `js/auth.js` | Berubah. Fungsi kirim kode, masuk dengan kode, ganti password |
| `login.html` | Berubah. Tautan "Lupa password?" |
| `pembeli.html`, `penjual.html`, `pengelola.html` | Berubah. Banner dan bagian **Keamanan** |
| `css/halaman.css` | Berubah. Gaya kolom kode dan banner |
| `sql/08-otp-pengelola.sql` | **Baru**. Menolak pengelola yang masuk lewat kode |
| `aset/logo-smkn1-cimahi.png` | **Baru**. Logo sekolah kirimanmu, tampil otomatis di semua halaman |
| `README.md`, `PANDUAN-TAHAP-10.md` | Berubah sedikit (bagian lupa password) |

`js/supabase-client.js` **tidak ada** di ZIP, jadi kuncimu aman.

---

## Langkah 1: Siapkan akun Gmail pengirim

Supabase tidak bisa dipakai mengirim kode ke siswa dengan email bawaannya (hanya sampai ke anggota tim proyek dan maksimal 2 email per jam). Karena itu email dikirim lewat Gmail.

1. **Buat akun Gmail baru khusus kantin**, misalnya `kantin.smkn1cimahi@gmail.com`. Jangan pakai email pribadimu. Pakai Gmail biasa, bukan akun sekolah (belajar.id), karena akun sekolah sering dibatasi admin dan Google hanya mengizinkan App Password untuk akun pribadi.
2. Masuk ke akun itu, buka **myaccount.google.com/security**, lalu aktifkan **Verifikasi 2 langkah** (butuh nomor HP).
3. Setelah aktif, buka **myaccount.google.com/apppasswords**. Kalau menunya tidak muncul, cari "App passwords" di kolom pencarian pengaturan akun Google.
4. Beri nama `Supabase`, klik **Create**. Google menampilkan **kode 16 huruf**. Salin dan simpan, karena hanya tampil sekali.

**Rahasia:** App Password ini setara password email. Masukkan **hanya** ke halaman SMTP Supabase (Langkah 2). **Jangan** ditulis di kode, GitHub, atau chat.

Batas Gmail biasa: sekitar **500 penerima per hari**. Satu kode = satu email, jadi cukup untuk pemakaian lupa password sehari-hari. Kalau suatu hari banyak siswa lupa password bersamaan dan batasnya habis, pindah ke layanan email seperti Brevo atau Resend (bisa saya bantu).

## Langkah 2: Hubungkan Gmail ke Supabase

1. Supabase, pilih proyek, menu **Authentication**, lalu **Emails**, tab **SMTP Settings**. (Namanya bisa sedikit berbeda; cari "SMTP".)
2. Nyalakan **Enable custom SMTP**, lalu isi:

| Isian | Nilai |
|---|---|
| Sender email address | alamat Gmail tadi, misalnya `kantin.smkn1cimahi@gmail.com` (harus sama dengan Username) |
| Sender name | `Kantin SMKN 1 Cimahi` |
| Host | `smtp.gmail.com` |
| Port number | `465` (kalau gagal, coba `587`) |
| Minimum interval per user | `60` (biarkan bawaan) |
| Username | alamat Gmail lengkap |
| Password | **App Password 16 huruf** dari Langkah 1 (tulis tanpa spasi). Bukan password login Gmail |

3. Klik **Save**.
4. Buka **Authentication > Rate Limits**. Setelah SMTP kustom aktif, batas email per jam biasanya 30. Biarkan atau naikkan sedikit (misalnya 60) sesuai kebutuhan.

## Langkah 3: Ubah isi email supaya menampilkan kode

Secara bawaan, email Supabase berisi **tautan**, bukan kode. Ubah supaya berisi kode.

1. **Authentication > Emails > Templates**, pilih **Magic link**. (Kode untuk akun yang sudah ada memakai template ini.)
2. **Subject:** `Kode masuk Kantin SMKN 1 Cimahi`
3. **Body:** hapus isi lama, tempel ini:

```html
<h2>Kode masuk Kantin SMKN 1 Cimahi</h2>
<p>Ketik kode ini di halaman Lupa password:</p>
<p style="font-size: 30px; font-weight: bold; letter-spacing: 6px;">{{ .Token }}</p>
<p>Kode berlaku 10 menit dan hanya bisa dipakai sekali. Jangan berikan kode ini kepada siapa pun, termasuk yang mengaku petugas sekolah.</p>
<p>Kalau kamu tidak meminta kode ini, abaikan email ini. Akunmu tetap aman.</p>
```

4. Klik **Save**. Jangan memakai `{{ .ConfirmationURL }}` (itu tautan) di template ini.

## Langkah 4: Atur masa berlaku kode dan password

1. **Authentication > Sign In / Providers > Email**:
   - **Email OTP Expiration**: isi **600** (detik = 10 menit). Bawaan Supabase 1 jam, sedangkan halaman kita menulis "berlaku 10 menit".
   - **Email OTP Length**: **6**.
   - **Require current password when updating** (kalau ada): **harus mati**. Kalau menyala, ganti password akan menuntut password lama dan fiturmu tidak berjalan.
   - **Secure password change** (kalau ada): boleh dibiarkan. Pengguna yang baru masuk dengan kode dianggap baru login, jadi bisa ganti password. Kalau pengguna sudah login lebih dari 24 jam, halaman menampilkan petunjuk untuk keluar dan masuk lagi.
2. Klik **Save**.

## Langkah 5: SQL pengaman pengelola dan aktifkan hook (wajib)

Bagian ini mencegah akun pengelola dibobol lewat email.

1. **SQL Editor > New query**, salin seluruh isi `sql/08-otp-pengelola.sql`, tempel, klik **Run**. Hasil yang benar: **Success. No rows returned**.
2. **Authentication > Hooks** (kadang berlabel "Auth Hooks" atau "(Beta)").
3. Di bagian **Custom Access Token**, klik tambah/aktifkan, pilih tipe **Postgres function**, lalu pilih:
   - Schema: `public`
   - Function: `blokir_masuk_tanpa_password_pengelola`
4. Klik **Create** atau **Save**. Pastikan hook berstatus aktif.

**Penting:** fungsi SQL saja belum menjaga apa-apa sebelum hook diaktifkan. Tanpa hook, tampilan web tetap menolak pengelola, tetapi orang yang pandai bisa melewati tampilan itu dan langsung memanggil Supabase. Jadi langkah ini wajib, lalu buktikan lewat uji nomor 8 di bawah.

Kalau suatu saat ada masalah login, matikan hook di halaman yang sama. Login dengan password tetap normal karena fungsinya hanya menolak cara masuk lewat email untuk pengelola.

## Langkah 6: Unggah ZIP ke GitHub

Seperti biasa: **Add file > Upload files**, seret isi ZIP dengan struktur folder utuh, commit, tunggu 1 sampai 2 menit, lalu buka situs dan tekan **Ctrl + F5**.

## Langkah 7: Uji

Siapkan satu akun pembeli dengan email yang benar-benar bisa kamu buka. Lakukan berurutan:

1. Halaman Masuk punya tautan **Lupa password?**.
2. Ketik email pembeli, **Kirim kode**. Email berisi kode 6 angka masuk (cek folder spam; di awal email dari Gmail baru kadang masuk spam, tandai **Bukan spam**).
3. Ketik kode, **Masuk**. Masuk ke dashboard pembeli dan muncul banner "Kamu masuk dengan kode".
4. Klik **Atur password**, simpan password baru dua kali (tanpa password lama). Muncul pesan berhasil dan banner hilang.
5. **Keluar**, lalu masuk dengan email dan password baru. Harus berhasil.
6. Kode salah: tampil pesan "Kode salah atau sudah kedaluwarsa". Kode yang sudah lebih dari 10 menit juga ditolak.
7. Email yang tidak terdaftar: pesan di layar sama persis dengan email terdaftar, dan tidak ada email yang terkirim.
8. **Akun pengelola:** coba Lupa password dengan email pengelola, lalu ketik kodenya. Harus ditolak dengan pesan *"Akun pengelola tidak bisa masuk lewat kode OTP"*, dan tidak pernah sampai ke dashboard. Pastikan pengelola **masih bisa masuk dengan password biasa**.
9. Penjual yang belum disetujui: kode benar tetap ditolak dengan pesan menunggu persetujuan.
10. Tombol **Kirim ulang** terkunci 60 detik, lalu aktif lagi.
11. Coba di HP.

---

## Kalau ada masalah

| Gejala | Penyebab dan solusi |
|---|---|
| "Email belum bisa dikirim sekarang" | SMTP belum benar. Cek Langkah 2: App Password (bukan password Gmail), tanpa spasi, port 465 atau 587, Sender email sama dengan Username |
| Email datang tetapi berisi tautan, bukan kode | Template **Magic link** belum diubah (Langkah 3) |
| Email tidak datang sama sekali | Cek folder spam. Cek **Logs** di Supabase (bagian Auth). Pastikan email itu memang terdaftar |
| "Tunggu sekitar satu menit" | Batas 60 detik per pengguna. Tunggu lalu coba lagi |
| "Terlalu sering mencoba" | Batas email per jam di Rate Limits (Langkah 2) atau batas harian Gmail tercapai |
| Kode ditolak padahal baru | Pakai **kode terbaru** (setiap kirim ulang membuat kode baru). Cek juga Email OTP Expiration |
| Ganti password: minta password lama | **Require current password when updating** masih menyala (Langkah 4) |
| Ganti password: "sesi terlalu lama" | Keluar, masuk lagi dengan kode, lalu ganti password |
| Pengelola masih bisa masuk lewat kode | Hook belum aktif (Langkah 5) |

---

## Hal yang perlu kamu tahu

- **Siapa yang menguasai email pengguna bisa masuk ke akunnya.** Ini sifat semua sistem lupa password lewat email. Karena itu kode berlaku singkat, hanya sekali pakai, dan emailnya mengingatkan agar kode tidak dibagikan.
- **Ganti password tanpa password lama** sesuai permintaanmu. Konsekuensinya: kalau seseorang memakai HP atau komputer yang masih login, ia bisa mengganti password pemiliknya. Untuk aplikasi kantin risikonya kecil, dan pengguna sebaiknya keluar dari perangkat umum. Kalau nanti ingin lebih ketat, ada opsi meminta kode ulang sebelum ganti password.
- **Gmail punya batas harian** (sekitar 500 penerima) dan bergantung pada satu akun. Pantau email "Sent" di akun itu sesekali.
- **Pengelola yang lupa password** tidak bisa memakai kode maupun tautan pemulihan email (keduanya sengaja diblokir untuk pengelola). Cara daruratnya: di **SQL Editor** Supabase, jalankan perintah ini dengan email pengelola dan password sementara yang kuat:

```sql
update auth.users
set encrypted_password = crypt('PASSWORD-SEMENTARA-YANG-KUAT', gen_salt('bf'))
where email = 'email-pengelola@contoh.com';
```

  Hasil yang benar: **Success. 1 row affected** (kalau 0 baris, email salah ketik). Masuk dengan password sementara itu, lalu segera ganti lewat menu **Keamanan**. Password sementara tertinggal di riwayat SQL Editor, jadi jangan dipakai terus.

## Yang belum bisa saya uji

Saya menguji logika halaman, alur kode, dan fungsi pemblokir pengelola di database lokal dengan Supabase tiruan. Yang **harus kamu cek langsung**: pengiriman email sungguhan lewat Gmail, tampilan email di HP, hook yang aktif di Supabase sungguhan (uji nomor 8), dan kecepatan email sampai.
