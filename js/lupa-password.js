/* ============================================================
   lupa-password.js  |  Halaman lupa-password.html
   Dua langkah: (1) minta kode OTP ke email, (2) ketik kode lalu masuk.
   Sesudah masuk, dashboard menawarkan ganti password.
   ============================================================ */
(function () {
  'use strict';

  var formEmail = document.getElementById('form-email');
  var formKode = document.getElementById('form-kode');
  if (!formEmail || !formKode) return;

  var kotakPesan = document.getElementById('pesan');
  var pengantar = document.getElementById('pengantar');
  var infoKode = document.getElementById('kode-info');
  var tombolEmail = formEmail.querySelector('[type="submit"]');
  var tombolKode = formKode.querySelector('[type="submit"]');
  var tombolUlang = document.getElementById('kirim-ulang');
  var tombolGanti = document.getElementById('ganti-email');
  var JEDA_DETIK = 60;         // jarak minimal antar permintaan kode (Supabase juga membatasi 60 detik)
  var emailTujuan = '';
  var penghitung = null;

  Auth.alihkanJikaSudahMasuk();

  function tampilkanPesan(teks, jenis) {
    kotakPesan.textContent = teks;
    kotakPesan.className = 'pesan pesan-' + (jenis || 'galat');
    kotakPesan.hidden = false;
  }
  function sembunyikanPesan() { kotakPesan.hidden = true; }

  /* ---------- Jeda kirim ulang ---------- */
  function mulaiJeda() {
    var sisa = JEDA_DETIK;
    clearInterval(penghitung);
    tombolUlang.disabled = true;
    function gambar() {
      tombolUlang.textContent = sisa > 0 ? 'Kirim ulang dalam ' + sisa + ' dtk' : 'Kirim ulang kode';
      tombolUlang.disabled = sisa > 0;
    }
    gambar();
    penghitung = setInterval(function () {
      sisa -= 1;
      gambar();
      if (sisa <= 0) clearInterval(penghitung);
    }, 1000);
  }

  function keLangkahKode() {
    formEmail.hidden = true;
    formKode.hidden = false;
    pengantar.textContent = 'Ketik kode 6 angka yang kami kirim ke emailmu.';
    // Pesan sengaja sama untuk email terdaftar maupun tidak
    infoKode.textContent = 'Jika ' + emailTujuan + ' terdaftar, kode sudah dikirim ke sana.';
    document.getElementById('kode').value = '';
    document.getElementById('kode').focus();
    mulaiJeda();
  }

  function keLangkahEmail() {
    clearInterval(penghitung);
    formKode.hidden = true;
    formEmail.hidden = false;
    pengantar.textContent = 'Masukkan email akunmu. Kami kirim kode 6 angka supaya kamu bisa masuk tanpa password.';
    sembunyikanPesan();
    document.getElementById('email').focus();
  }

  /* ---------- Langkah 1: kirim kode ---------- */
  formEmail.addEventListener('submit', function (e) {
    e.preventDefault();
    sembunyikanPesan();
    var email = String(formEmail.elements.email.value).trim().toLowerCase();
    if (!email || email.indexOf('@') < 1) { tampilkanPesan('Isi emailmu dengan benar dulu.'); return; }

    tombolEmail.disabled = true;
    tombolEmail.textContent = 'Mengirim...';
    Auth.kirimKode(email).then(function (hasil) {
      tombolEmail.disabled = false;
      tombolEmail.textContent = 'Kirim kode';
      if (hasil.galat) { tampilkanPesan(hasil.galat); return; }
      emailTujuan = email;
      keLangkahKode();
    });
  });

  /* ---------- Kirim ulang ---------- */
  tombolUlang.addEventListener('click', function () {
    sembunyikanPesan();
    tombolUlang.disabled = true;
    tombolUlang.textContent = 'Mengirim...';
    Auth.kirimKode(emailTujuan).then(function (hasil) {
      if (hasil.galat) {
        tampilkanPesan(hasil.galat);
        tombolUlang.disabled = false;
        tombolUlang.textContent = 'Kirim ulang kode';
        return;
      }
      tampilkanPesan('Kode baru sudah dikirim. Pakai kode yang terakhir.', 'sukses');
      mulaiJeda();
    });
  });

  tombolGanti.addEventListener('click', keLangkahEmail);

  /* ---------- Langkah 2: masuk dengan kode ---------- */
  // Hanya angka yang diterima, termasuk saat kode ditempel dari email
  document.getElementById('kode').addEventListener('input', function (e) {
    e.target.value = e.target.value.replace(/\D/g, '');
  });

  formKode.addEventListener('submit', function (e) {
    e.preventDefault();
    sembunyikanPesan();
    var kode = String(formKode.elements.kode.value).replace(/\D/g, '');
    if (kode.length < 6) { tampilkanPesan('Kodenya 6 angka. Cek lagi di emailmu.'); return; }

    tombolKode.disabled = true;
    tombolKode.textContent = 'Memeriksa...';
    Auth.masukDenganKode(emailTujuan, kode).then(function (hasil) {
      if (hasil.berhasil) return;                 // halaman sedang dialihkan ke dashboard
      tombolKode.disabled = false;
      tombolKode.textContent = 'Masuk';
      tampilkanPesan(hasil.galat, hasil.jenis || 'galat');
      document.getElementById('kode').focus();
    });
  });
})();
