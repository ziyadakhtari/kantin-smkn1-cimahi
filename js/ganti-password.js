/* ============================================================
   ganti-password.js  |  Dipakai ketiga dashboard (pembeli, penjual, pengelola)
   1) Form "Ganti password" di bagian Keamanan. Tanpa password lama:
      sesi yang sedang masuk sudah cukup sebagai bukti.
   2) Banner ajakan, muncul sekali setelah pengguna masuk lewat kode OTP.
   Membutuhkan: auth.js (objek Auth) dan dashboard-umum.js (peristiwa "profil-siap").
   ============================================================ */
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }

  var form = $('form-ganti-password');
  if (!form) return;

  var kotakPesan = $('pesan-keamanan');
  var tombol = form.querySelector('[type="submit"]');
  var teksTombol = tombol.textContent;
  var banner = $('banner-password');

  function tampilkanPesan(teks, jenis) {
    kotakPesan.textContent = teks;
    kotakPesan.className = 'pesan pesan-' + (jenis || 'galat');
    kotakPesan.hidden = false;
  }

  /* ---------- Tampilkan/sembunyikan password ---------- */
  form.querySelectorAll('[data-lihat-password]').forEach(function (t) {
    t.addEventListener('click', function () {
      var isian = $(t.getAttribute('data-lihat-password'));
      var tampil = isian.type === 'password';
      isian.type = tampil ? 'text' : 'password';
      t.textContent = tampil ? 'Sembunyikan' : 'Tampilkan';
      t.setAttribute('aria-pressed', tampil ? 'true' : 'false');
    });
  });

  /* ---------- Simpan password baru ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    kotakPesan.hidden = true;
    var baru = $('pw-baru').value;
    var ulang = $('pw-ulang').value;
    if (baru.length < 8) { tampilkanPesan('Password minimal 8 karakter.'); $('pw-baru').focus(); return; }
    if (baru !== ulang) { tampilkanPesan('Kedua password belum sama.'); $('pw-ulang').focus(); return; }

    tombol.disabled = true;
    tombol.textContent = 'Menyimpan...';
    Auth.gantiPassword(baru).then(function (hasil) {
      tombol.disabled = false;
      tombol.textContent = teksTombol;
      if (hasil.galat) { tampilkanPesan(hasil.galat); return; }
      form.reset();
      // kembalikan kolom password ke bentuk tersembunyi
      form.querySelectorAll('[data-lihat-password]').forEach(function (t) {
        $(t.getAttribute('data-lihat-password')).type = 'password';
        t.textContent = 'Tampilkan';
        t.setAttribute('aria-pressed', 'false');
      });
      if (banner) banner.hidden = true;
      tampilkanPesan('Password berhasil diganti. Mulai sekarang kamu bisa masuk dengan password baru.', 'sukses');
    });
  });

  /* ---------- Banner ajakan ---------- */
  function siapkanBanner(profil) {
    if (!banner || !profil || !Auth.ajakanGantiPasswordAktif(profil.id)) return;
    banner.hidden = false;

    $('banner-atur').addEventListener('click', function (e) {
      e.preventDefault();
      $('keamanan').scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(function () { $('pw-baru').focus({ preventScroll: true }); }, 450);
    });
    $('banner-nanti').addEventListener('click', function () {
      Auth.hentikanAjakan();
      banner.hidden = true;
    });
  }

  if (window.profilSaya) siapkanBanner(window.profilSaya);
  else document.addEventListener('profil-siap', function (e) { siapkanBanner(e.detail); });
})();
