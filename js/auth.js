/* ============================================================
   auth.js  |  Login, pendaftaran, dan penjaga halaman per peran
   Membutuhkan: supabase-js (CDN) dan js/supabase-client.js (variabel "db").

   PENTING: penjaga halaman di sini hanya untuk kenyamanan tampilan
   (mengarahkan orang ke dashboard yang benar). Keamanan sebenarnya ada
   di aturan RLS di database. Peran selalu dibaca dari tabel "profil",
   TIDAK PERNAH dari data yang dikirim browser.
   ============================================================ */
var Auth = (function () {
  'use strict';

  var HALAMAN_PERAN = {
    pengelola: 'pengelola.html',
    penjual:   'penjual.html',
    pembeli:   'pembeli.html'
  };

  var PESAN_STATUS = {
    menunggu: 'Pendaftaranmu sedang menunggu persetujuan pengelola kantin. Coba masuk lagi nanti.',
    ditolak:  'Maaf, pendaftaran penjual ditolak oleh pengelola kantin. Hubungi pengelola kantin jika ada pertanyaan.',
    nonaktif: 'Akunmu sedang dinonaktifkan. Hubungi pengelola kantin untuk mengaktifkannya kembali.'
  };

  /* ---------- Pesan galat ramah ---------- */
  function terjemahGalat(galat) {
    var teks = ((galat && galat.message) || '').toLowerCase();
    if (teks.indexOf('invalid login credentials') > -1) return 'Email atau password salah.';
    if (teks.indexOf('already registered') > -1 || teks.indexOf('already been registered') > -1) return 'Email ini sudah terdaftar. Silakan masuk.';
    if (teks.indexOf('password should be at least') > -1) return 'Password minimal 8 karakter.';
    if (teks.indexOf('unable to validate email') > -1 || teks.indexOf('invalid email') > -1) return 'Format email belum benar.';
    if (teks.indexOf('different from the old password') > -1) return 'Password baru harus berbeda dari password lama.';
    if (teks.indexOf('reauthentication') > -1) return 'Sesi masukmu sudah terlalu lama untuk mengganti password. Keluar, masuk lagi (boleh dengan kode OTP), lalu ganti passwordnya.';
    if (teks.indexOf('session missing') > -1 || teks.indexOf('session_not_found') > -1 || teks.indexOf('jwt expired') > -1) return 'Sesi masukmu sudah berakhir. Silakan masuk lagi.';
    if (teks.indexOf('expired or is invalid') > -1 || teks.indexOf('otp_expired') > -1 || teks.indexOf('invalid or has expired') > -1) return 'Kode salah atau sudah kedaluwarsa. Periksa kodenya, atau minta kode baru.';
    if (teks.indexOf('for security purposes') > -1 || teks.indexOf('after') > -1 && teks.indexOf('seconds') > -1) return 'Tunggu sekitar satu menit sebelum meminta kode lagi.';
    if (teks.indexOf('pengelola') > -1) return galat.message;   // pesan dari aturan di database: akun pengelola tidak boleh masuk lewat kode
    if (teks.indexOf('error sending') > -1 || teks.indexOf('not authorized') > -1) return 'Email belum bisa dikirim sekarang. Coba lagi nanti atau hubungi pengelola kantin.';
    if (teks.indexOf('weak') > -1) return 'Password terlalu mudah ditebak. Pakai gabungan huruf dan angka.';
    if (teks.indexOf('rate limit') > -1 || teks.indexOf('too many') > -1) return 'Terlalu sering mencoba. Tunggu beberapa menit lalu coba lagi.';
    if (teks.indexOf('failed to fetch') > -1 || teks.indexOf('network') > -1) return 'Tidak bisa terhubung ke server. Periksa koneksi internetmu.';
    if (teks.indexOf('email not confirmed') > -1) return 'Email belum dikonfirmasi. Cek kotak masuk emailmu.';
    return 'Terjadi masalah. Coba lagi sebentar lagi.';
  }

  /* ---------- Data pengguna ---------- */
  function ambilPengguna() {
    return db.auth.getSession().then(function (hasil) {
      var sesi = hasil && hasil.data && hasil.data.session;
      return sesi ? sesi.user : null;
    });
  }

  function ambilProfil(idPengguna) {
    return db.from('profil')
      .select('id, nama, peran, status_akun, jenis_pembeli, kelas_jurusan')
      .eq('id', idPengguna)
      .maybeSingle()
      .then(function (hasil) {
        if (hasil.error) throw hasil.error;
        return hasil.data;
      });
  }

  function alihkanKeDashboard(profil) {
    window.location.replace(HALAMAN_PERAN[profil.peran] || 'index.html');
  }

  /* ---------- Masuk ---------- */
  // Mengembalikan { galat: 'teks' } jika gagal. Jika berhasil, halaman dialihkan.
  function masuk(email, password) {
    return db.auth.signInWithPassword({ email: email, password: password })
      .then(function (hasil) {
        if (hasil.error) return { galat: terjemahGalat(hasil.error) };
        return ambilProfil(hasil.data.user.id).then(function (profil) {
          if (!profil) {
            return db.auth.signOut().then(function () {
              return { galat: 'Profil akunmu tidak ditemukan. Hubungi pengelola kantin.' };
            });
          }
          if (profil.status_akun !== 'aktif') {
            return db.auth.signOut().then(function () {
              return { galat: PESAN_STATUS[profil.status_akun] || 'Akunmu belum bisa dipakai.', jenis: profil.status_akun === 'menunggu' ? 'info' : 'galat' };
            });
          }
          hentikanAjakan();                 // masuk dengan password: tidak perlu ajakan ganti password
          alihkanKeDashboard(profil);
          return { berhasil: true };
        });
      })
      .catch(function (galat) { return { galat: terjemahGalat(galat) }; });
  }

  /* ---------- Daftar pembeli ---------- */
  function daftarPembeli(d) {
    return db.auth.signUp({
      email: d.email,
      password: d.password,
      options: { data: {
        peran: 'pembeli',
        nama: d.nama,
        jenis_pembeli: d.jenis,
        kelas_jurusan: d.jenis === 'siswa' ? d.kelas : ''
      } }
    }).then(function (hasil) {
      if (hasil.error) return { galat: terjemahGalat(hasil.error) };
      if (!hasil.data.session) {
        // Konfirmasi email masih menyala di Supabase
        return { info: 'Pendaftaran berhasil. Buka emailmu dan klik tautan konfirmasi, lalu masuk.' };
      }
      window.location.replace(HALAMAN_PERAN.pembeli);   // langsung aktif
      return { berhasil: true };
    }).catch(function (galat) { return { galat: terjemahGalat(galat) }; });
  }

  /* ---------- Daftar penjual (menunggu persetujuan) ---------- */
  function daftarPenjual(d) {
    return db.auth.signUp({
      email: d.email,
      password: d.password,
      options: { data: {
        peran: 'penjual',
        nama: d.nama,
        nama_kantin: d.namaKantin,
        no_hp: d.noHp
      } }
    }).then(function (hasil) {
      if (hasil.error) return { galat: terjemahGalat(hasil.error) };
      // Penjual belum boleh masuk sebelum disetujui: keluarkan sesi yang baru terbentuk.
      return db.auth.signOut().then(function () { return { berhasil: true }; });
    }).catch(function (galat) { return { galat: terjemahGalat(galat) }; });
  }

  /* ---------- Lupa password: masuk dengan kode OTP ---------- */
  // Alurnya: (1) minta kode 6 angka ke email, (2) ketik kode itu, lalu pengguna langsung masuk tanpa password.
  // Sesudah masuk, dashboard menawarkan ganti password (tanpa perlu password lama).
  var KUNCI_AJAK = 'kantin-ajak-password';

  // Hasilnya SENGAJA sama untuk email yang terdaftar maupun tidak, supaya orang lain
  // tidak bisa menebak email siapa saja yang punya akun di sini.
  function kirimKode(email) {
    return db.auth.signInWithOtp({ email: email, options: { shouldCreateUser: false } })
      .then(function (hasil) {
        if (hasil.error) {
          var teks = ((hasil.error.message || '') + ' ' + (hasil.error.code || '')).toLowerCase();
          // Email tidak terdaftar: Supabase menolak membuat akun baru. Tampilkan seolah berhasil.
          if (teks.indexOf('signups not allowed') > -1 || teks.indexOf('otp_disabled') > -1 || teks.indexOf('user not found') > -1) return { berhasil: true };
          return { galat: terjemahGalat(hasil.error) };
        }
        return { berhasil: true };
      })
      .catch(function (galat) { return { galat: terjemahGalat(galat) }; });
  }

  // Mengembalikan { galat: 'teks' } jika gagal. Jika berhasil, halaman dialihkan ke dashboard.
  function masukDenganKode(email, kode) {
    return db.auth.verifyOtp({ email: email, token: kode, type: 'email' })
      .then(function (hasil) {
        if (hasil.error) return { galat: terjemahGalat(hasil.error) };
        var pengguna = hasil.data && hasil.data.user;
        if (!pengguna) return { galat: 'Kode salah atau sudah kedaluwarsa. Periksa kodenya, atau minta kode baru.' };
        return ambilProfil(pengguna.id).then(function (profil) {
          function tolak(pesan, jenis) {
            return db.auth.signOut().then(function () { return { galat: pesan, jenis: jenis }; });
          }
          if (!profil) return tolak('Profil akunmu tidak ditemukan. Hubungi pengelola kantin.');
          // Lapis kedua. Penjaga utamanya ada di database (sql/08-otp-pengelola.sql) dan sudah menolak sebelum sampai sini.
          if (profil.peran === 'pengelola') return tolak('Akun pengelola tidak bisa masuk lewat kode OTP. Masuk dengan password.');
          if (profil.status_akun !== 'aktif') return tolak(PESAN_STATUS[profil.status_akun] || 'Akunmu belum bisa dipakai.', profil.status_akun === 'menunggu' ? 'info' : 'galat');
          try { window.localStorage.setItem(KUNCI_AJAK, pengguna.id); } catch (e) { /* penyimpanan dimatikan: banner ajakan saja yang tidak muncul */ }
          alihkanKeDashboard(profil);
          return { berhasil: true };
        });
      })
      .catch(function (galat) { return { galat: terjemahGalat(galat) }; });
  }

  // Ganti password dari dalam dashboard. Tidak meminta password lama (sesi yang sedang masuk sudah cukup).
  function gantiPassword(passwordBaru) {
    return db.auth.updateUser({ password: passwordBaru })
      .then(function (hasil) {
        if (hasil.error) return { galat: terjemahGalat(hasil.error) };
        hentikanAjakan();
        return { berhasil: true };
      })
      .catch(function (galat) { return { galat: terjemahGalat(galat) }; });
  }

  // Penanda "baru masuk lewat kode, tawarkan ganti password". Disimpan per pengguna di browser ini.
  function ajakanGantiPasswordAktif(idPengguna) {
    try { return !!idPengguna && window.localStorage.getItem(KUNCI_AJAK) === idPengguna; } catch (e) { return false; }
  }
  function hentikanAjakan() {
    try { window.localStorage.removeItem(KUNCI_AJAK); } catch (e) { /* abaikan */ }
  }

  /* ---------- Penjaga halaman dashboard ---------- */
  // Panggil di dashboard: Auth.jagaHalaman('pembeli').then(function (profil) { ... })
  function jagaHalaman(peranDiizinkan) {
    return ambilPengguna().then(function (pengguna) {
      if (!pengguna) {
        window.location.replace('login.html');
        return new Promise(function () {});
      }
      return ambilProfil(pengguna.id).then(function (profil) {
        if (!profil || profil.status_akun !== 'aktif') {
          return db.auth.signOut().then(function () {
            window.location.replace('login.html?status=' + encodeURIComponent(profil ? profil.status_akun : 'tanpa-profil'));
            return new Promise(function () {});
          });
        }
        if (profil.peran !== peranDiizinkan) {      // blokir dashboard peran lain
          alihkanKeDashboard(profil);
          return new Promise(function () {});
        }
        document.body.classList.remove('memeriksa');
        return profil;
      });
    }).catch(function () {
      window.location.replace('login.html');
      return new Promise(function () {});
    });
  }

  // Dipakai di halaman login/daftar: jika sudah masuk, langsung ke dashboard.
  function alihkanJikaSudahMasuk() {
    return ambilPengguna().then(function (pengguna) {
      if (!pengguna) return;
      return ambilProfil(pengguna.id).then(function (profil) {
        if (profil && profil.status_akun === 'aktif') alihkanKeDashboard(profil);
      });
    }).catch(function () {});
  }

  function keluar() {
    hentikanAjakan();
    return db.auth.signOut().then(function () { window.location.replace('index.html'); });
  }

  return {
    masuk: masuk,
    daftarPembeli: daftarPembeli,
    daftarPenjual: daftarPenjual,
    kirimKode: kirimKode,
    masukDenganKode: masukDenganKode,
    gantiPassword: gantiPassword,
    ajakanGantiPasswordAktif: ajakanGantiPasswordAktif,
    hentikanAjakan: hentikanAjakan,
    jagaHalaman: jagaHalaman,
    alihkanJikaSudahMasuk: alihkanJikaSudahMasuk,
    keluar: keluar,
    pesanStatus: PESAN_STATUS
  };
})();
