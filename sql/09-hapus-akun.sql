-- ============================================================
-- 09 - AGAR AKUN BISA DIHAPUS (dan emailnya bisa daftar lagi)
-- Jalankan sekali di Supabase > SQL Editor. Aman dijalankan ulang.
--
-- Masalah sebelumnya: tabel pesanan menunjuk ke profil dan kantin
-- tanpa aturan hapus, sehingga akun yang pernah memesan (atau
-- penjual yang kantinnya punya pesanan) ditolak saat dihapus
-- ("Database error deleting user").
--
-- Aturan baru:
--  - Pembeli dihapus  -> pesanannya TETAP ada untuk penjual,
--                        nama pembeli tampil sebagai "Pembeli".
--  - Penjual dihapus  -> kantin, menu, dan semua pesanan kantin itu
--                        ikut terhapus.
-- ============================================================

-- 1. pembeli_id boleh kosong (diisi NULL saat akun pembeli dihapus)
alter table public.pesanan alter column pembeli_id drop not null;

-- 2. Ganti aturan foreign key (nama aturan dicari otomatis)
do $$
declare r record;
begin
  for r in
    select c.conname
      from pg_constraint c
     where c.conrelid = 'public.pesanan'::regclass
       and c.contype = 'f'
       and c.confrelid in ('public.profil'::regclass, 'public.kantin'::regclass)
  loop
    execute format('alter table public.pesanan drop constraint %I', r.conname);
  end loop;
end $$;

alter table public.pesanan
  add constraint pesanan_pembeli_id_fkey
  foreign key (pembeli_id) references public.profil(id) on delete set null;

alter table public.pesanan
  add constraint pesanan_kantin_id_fkey
  foreign key (kantin_id) references public.kantin(id) on delete cascade;

-- ============================================================
-- 3. FUNGSI hapus_akun: pengelola menghapus akun dari dashboard
--    (tanpa harus membuka Supabase > Authentication > Users).
--    - Hanya pengelola aktif yang bisa memanggilnya.
--    - Akun pengelola tidak bisa dihapus lewat fungsi ini.
--    - Setelah dihapus, email yang sama bisa mendaftar lagi.
-- ============================================================
create or replace function public.hapus_akun(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_target public.profil%rowtype;
begin
  if not public.adalah_pengelola() then
    raise exception 'Hanya pengelola yang boleh menghapus akun.';
  end if;

  select * into v_target from public.profil where id = p_user_id;
  if not found then
    raise exception 'Akun tidak ditemukan.';
  end if;
  if v_target.peran = 'pengelola' then
    raise exception 'Akun pengelola tidak bisa dihapus dari sini.';
  end if;

  -- Menghapus baris di auth.users: profil, kantin, menu, dan pesanan
  -- ikut diatur otomatis oleh aturan ON DELETE di atas.
  delete from auth.users where id = p_user_id;
end;
$$;

revoke all on function public.hapus_akun(uuid) from public, anon;
grant execute on function public.hapus_akun(uuid) to authenticated;
