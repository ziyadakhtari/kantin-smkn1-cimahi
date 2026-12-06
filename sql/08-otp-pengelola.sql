-- ============================================================
-- 08-otp-pengelola.sql  |  Akun pengelola tidak boleh masuk tanpa password
--
-- Pembeli dan penjual boleh masuk dengan kode OTP dari email (fitur lupa password).
-- Akun pengelola dikecualikan: kalau email pengelola dibobol, penyerang tidak boleh
-- otomatis menguasai dashboard pengelola.
--
-- Cara kerjanya: Supabase memanggil fungsi ini setiap kali akan menerbitkan token login
-- ("Custom Access Token Hook"). Kalau cara masuknya lewat email tanpa password dan akunnya
-- pengelola, fungsi ini menolak. Penolakan terjadi di server, jadi tidak bisa dilewati
-- dengan mengutak-atik halaman di browser.
--
-- Cara masuk yang ditolak untuk pengelola:
--   otp        kode OTP dari email
--   magiclink  tautan masuk dari email
--   recovery   tautan "reset password" bawaan Supabase
-- Cara lain (password, token_refresh, dan seterusnya) tidak disentuh.
--
-- SETELAH MENJALANKAN SQL INI, hook harus DIAKTIFKAN di dashboard Supabase:
--   Authentication > Hooks > Custom Access Token > pilih fungsi
--   public.blokir_masuk_tanpa_password_pengelola
-- Tanpa langkah itu, fungsi ini hanya tersimpan dan belum berjalan. Lihat PANDUAN-LUPA-PASSWORD.md.
--
-- Aman dijalankan berulang kali.
-- ============================================================

create or replace function public.blokir_masuk_tanpa_password_pengelola(event jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  cara   text := coalesce(event->>'authentication_method', '');
  tolak  jsonb := jsonb_build_object(
           'error', jsonb_build_object(
             'http_code', 403,
             'message', 'Akun pengelola tidak bisa masuk lewat kode OTP atau tautan email. Masuk dengan password.'));
begin
  if cara in ('otp', 'magiclink', 'recovery') then
    if exists (
      select 1 from public.profil p
      where p.id = (event->>'user_id')::uuid and p.peran = 'pengelola'
    ) then
      return tolak;
    end if;
  end if;
  return jsonb_build_object('claims', event->'claims');

exception when others then
  -- Kalau pemeriksaan gagal karena kesalahan tak terduga:
  --  * cara masuk lewat email -> tolak (lebih baik menolak daripada membuka pintu pengelola)
  --  * cara lain (terutama password) -> tetap izinkan, supaya login biasa tidak ikut mati
  if cara in ('otp', 'magiclink', 'recovery') then
    return tolak;
  end if;
  return jsonb_build_object('claims', event->'claims');
end;
$$;

-- Hanya sistem login Supabase yang boleh memanggilnya, bukan pengguna lewat API.
grant usage on schema public to supabase_auth_admin;
grant execute on function public.blokir_masuk_tanpa_password_pengelola(jsonb) to supabase_auth_admin;
revoke execute on function public.blokir_masuk_tanpa_password_pengelola(jsonb) from authenticated, anon, public;
