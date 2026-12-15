-- Muda Group Portal & Website — Idempotent SQL Migration (2026-12-14)
-- Jalankan di Supabase SQL Editor untuk menyelaraskan database produksi dengan pembaruan terbaru.

-- 1. Pastikan kolom href & external_url tersedia di landing_portfolios
alter table if exists public.landing_portfolios add column if not exists href text not null default '';
alter table if exists public.landing_portfolios add column if not exists external_url text not null default '';

-- 2. Kembalikan Alto Indonesia hanya di Anak Perusahaan (tautan portal #/peran tetap mengecualikan Alto) & sinkronkan entitas aktif
insert into public.subsidiaries (id, name, mark, logo_url, dark_badge, description, href, link_label, is_external, is_active, sort_order)
values
  ('upsociety', 'Upsociety', 'U', 'brand/logo-upsociety.png', false, 'Social media specialist: pengelolaan media sosial klien, perusahaan, dan kreator.', '#/upsociety', 'Lihat portofolio', false, true, 1),
  ('beerdy', 'Beerdy', 'B', '/public/assets/aistudio/20261130_011638_9df387d6.png', true, 'Digital management tools and ecosystem.', 'http://beerdy.my.id/', 'Kunjungi situs', true, true, 2),
  ('econ', 'Econ', 'E', 'logos/sub-econ-navy.png', false, '', 'http://miduconnect.rf.gd/', 'Kunjungi situs', true, true, 3),
  ('mipo', 'Mipo', 'M', 'logos/sub-mipo-navy.png', false, '', '', '', false, true, 4),
  ('alto-indonesia', 'Alto Indonesia', 'A', 'logos/alto.png', false, 'Distributor resmi produk Alto & pengelolaan official store.', '#/portofolio/alto', 'Lihat portofolio', false, true, 5)
on conflict (id) do nothing;

-- 3. Seed & perbarui gambar Portofolio Karya Pilihan (gunakan foto/ilustrasi editorial, bukan logo klien)
insert into public.landing_portfolios (id, client_name, category, title, summary, image_url, href, external_url, metrics_highlight, sort_order, is_active)
values
  ('pf-milkypedia', 'Milkypedia', 'Konten & Kampanye F&B', 'Milkypedia Reels & Promo Launch', 'Pertumbuhan audiens organik serta aktivasi kreator kuliner.', '/src/assets/images/portfolio_fnb_campaign_1796360889341.jpg', '#/portofolio/milkypedia', '#/portofolio/milkypedia', '+140% Reach', 1, true),
  ('pf-neabeauty', 'Nea Beauty', 'Skincare Live & Konten', 'Nea Beauty Live Commerce', 'Edukasi bahan aktif skincare dan konversi sesi siaran harian.', '/src/assets/images/portfolio_beauty_campaign_1796360889667.jpg', '#/portofolio/neabeauty', '#/portofolio/neabeauty', '+88% Checkout', 2, true),
  ('pf-trily', 'Trily', 'Fashion & Short Video', 'Trily Daily Collection', 'Produksi video pendek gaya hidup dan katalog sosial.', '/src/assets/images/portfolio_trily_lifestyle_1797243070468.jpg', '#/portofolio/trily', '#/portofolio/trily', '3.2x Engagement', 3, true),
  ('pf-intowncell', 'Intowncell', 'Ritel & Performance', 'Intowncell Tech Showcase', 'Konten review gadget dan kampanye promo regional.', '/src/assets/images/portfolio_intowncell_tech_1797243071172.jpg', '#/portofolio/intowncell', '#/portofolio/intowncell', '+65% Leads', 4, true),
  ('pf-kominfo', 'Kominfo', 'Komunikasi Publik', 'Kampanye Informasi Digital', 'Produksi aset grafis dan distribusi konten edukasi publik.', '/src/assets/images/portfolio_kominfo_literacy_1797243071663.jpg', '#kontak', '#kontak', 'Publik Terjangkau', 5, true),
  ('pf-alto', 'Alto', 'Official Store Growth', 'Alto Footwear Digital Launch', 'Konten produk terstruktur dan katalog marketplace resmi.', '/src/assets/images/portfolio_alto_urban_1797243072043.jpg', '#/portofolio/alto', '#/portofolio/alto', '+110% Views', 6, true)
on conflict (id) do nothing;

update public.landing_portfolios set
  image_url = case id
    when 'pf-milkypedia' then '/src/assets/images/portfolio_fnb_campaign_1796360889341.jpg'
    when 'pf-neabeauty' then '/src/assets/images/portfolio_beauty_campaign_1796360889667.jpg'
    when 'pf-trily' then '/src/assets/images/portfolio_trily_lifestyle_1797243070468.jpg'
    when 'pf-intowncell' then '/src/assets/images/portfolio_intowncell_tech_1797243071172.jpg'
    when 'pf-kominfo' then '/src/assets/images/portfolio_kominfo_literacy_1797243071663.jpg'
    when 'pf-alto' then '/src/assets/images/portfolio_alto_urban_1797243072043.jpg'
    else '/src/assets/images/portfolio_studio_production_1796360890934.jpg'
  end,
  updated_at = now()
where image_url = '' or image_url ilike 'logos/%' or image_url ilike '%/logos/%';

-- 4. Pastikan akun admin_handling & canonical RBAC roles tersinkron di app_users
insert into public.app_users (email, name, full_name, employee_id, bio, role, portal_role_id, client_id, brand, position_title, active)
values
  ('bagas@admin.id', 'Bagas Pratama', 'Bagas Pratama', 'MG-ADM-009', '', 'ADMIN_HANDLING', 'admin_handling', '', null, 'Admin Handling', true)
on conflict (email) do nothing;

update public.app_users
set role = case portal_role_id
  when 'direktur' then 'SUPER_ADMIN'
  when 'sekretaris' then 'SEKRETARIS'
  when 'manajer' then 'MANAJER_OPERASIONAL'
  when 'pic_konten' then 'CONTENT_CREATOR'
  when 'talent_video' then 'CONTENT_CREATOR'
  when 'pic_live' then 'LIVE'
  when 'pic_desain' then 'GRAPHIC_DESIGN'
  when 'pic_kol' then 'KOL'
  when 'pic_mc' then 'MARCOM'
  when 'admin_handling' then 'ADMIN_HANDLING'
  else role
end
where role = 'PIC'
  and portal_role_id in ('direktur','sekretaris','manajer','pic_konten','talent_video','pic_live','pic_desain','pic_kol','pic_mc','admin_handling');

-- 5. Pastikan navOrder menyertakan menu 'visit' (Kalender Visit)
insert into public.system_configs (key, value, updated_by)
values (
  'navOrder',
  '["ringkasan","konten","video","live","kol","kalender","visit","uploads","performa","risiko","riwayat","pantau","infoclient","dataklien","karyawan","bayar","pph","surat","validasi","chat","pengaturan","admin"]'::jsonb,
  'ariqoh@direktur.id'
)
on conflict (key) do nothing;

update public.system_configs
set value = (
  select jsonb_agg(elem)
  from (
    select value as elem, ordinality as ord
    from jsonb_array_elements(public.system_configs.value) with ordinality
    union all
    select '"visit"'::jsonb as elem, 6.5 as ord
  ) sub
),
updated_at = now()
where key = 'navOrder'
  and jsonb_typeof(value) = 'array'
  and not (value @> '["visit"]'::jsonb);

-- 6. Lengkapi GRANT & kebijakan RLS untuk sinkronisasi kolaborasi multi-PIC & multi-device
grant usage on schema public to anon, authenticated;
grant select on public.subsidiaries, public.document_settings, public.landing_portfolios, public.system_configs to anon, authenticated;
grant select, insert, update, delete on
  public.app_users,
  public.clients,
  public.content_calendar,
  public.visit_schedules,
  public.media_assets,
  public.portal_records,
  public.client_incidents,
  public.finance_records,
  public.kol_details,
  public.workspace_chats,
  public.document_validations,
  public.client_recommendations,
  public.client_monitoring,
  public.user_signatures,
  public.portal_sessions
to authenticated;
grant insert, update, delete on public.subsidiaries, public.document_settings, public.landing_portfolios, public.system_configs to authenticated;

drop policy if exists "app_users_read_self_or_admin" on public.app_users;
create policy "app_users_read_self_or_admin" on public.app_users
  for select using (
    public.is_super_admin()
    or lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    or (public.current_client_brand() is null and auth.role() = 'authenticated')
  );

drop policy if exists "calendar_pic_or_admin_write" on public.content_calendar;
create policy "calendar_pic_or_admin_write" on public.content_calendar
  for all using (
    public.is_super_admin()
    or (public.current_client_brand() is null and auth.role() = 'authenticated')
  )
  with check (
    public.is_super_admin()
    or (public.current_client_brand() is null and auth.role() = 'authenticated')
  );

drop policy if exists "calendar_client_feedback_update" on public.content_calendar;
create policy "calendar_client_feedback_update" on public.content_calendar
  for update using (
    public.current_client_brand() is not null
    and (
      lower(brand) = lower(public.current_client_brand())
      or (public.current_client_id() is not null and lower(regexp_replace(brand, '[^a-zA-Z0-9]+', '', 'g')) = lower(public.current_client_id()))
    )
  )
  with check (
    public.current_client_brand() is not null
    and (
      lower(brand) = lower(public.current_client_brand())
      or (public.current_client_id() is not null and lower(regexp_replace(brand, '[^a-zA-Z0-9]+', '', 'g')) = lower(public.current_client_id()))
    )
  );

drop policy if exists "client_incidents_read" on public.client_incidents;
create policy "client_incidents_read" on public.client_incidents
  for select using (
    public.is_super_admin()
    or (
      public.current_client_brand() is not null
      and (
        lower(brand) = lower(public.current_client_brand())
        or (public.current_client_id() is not null and lower(client_id) = lower(public.current_client_id()))
      )
    )
    or (public.current_client_brand() is null and auth.role() = 'authenticated')
  );

drop policy if exists "client_incidents_write" on public.client_incidents;
create policy "client_incidents_write" on public.client_incidents
  for all using (
    public.is_super_admin()
    or (public.current_client_brand() is null and auth.role() = 'authenticated')
    or (public.current_client_brand() is not null and lower(brand) = lower(public.current_client_brand()))
  )
  with check (
    public.is_super_admin()
    or (public.current_client_brand() is null and auth.role() = 'authenticated')
    or (public.current_client_brand() is not null and lower(brand) = lower(public.current_client_brand()))
  );

-- 7. Replica Identity Full & Publikasi Supabase Realtime untuk semua tabel workspace
alter table if exists public.app_users replica identity full;
alter table if exists public.clients replica identity full;
alter table if exists public.system_configs replica identity full;
alter table if exists public.content_calendar replica identity full;
alter table if exists public.visit_schedules replica identity full;
alter table if exists public.media_assets replica identity full;
alter table if exists public.portal_records replica identity full;
alter table if exists public.subsidiaries replica identity full;
alter table if exists public.client_incidents replica identity full;
alter table if exists public.finance_records replica identity full;
alter table if exists public.kol_details replica identity full;
alter table if exists public.document_settings replica identity full;
alter table if exists public.landing_portfolios replica identity full;
alter table if exists public.workspace_chats replica identity full;
alter table if exists public.document_validations replica identity full;
alter table if exists public.client_recommendations replica identity full;
alter table if exists public.client_monitoring replica identity full;
alter table if exists public.user_signatures replica identity full;
alter table if exists public.portal_sessions replica identity full;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin alter publication supabase_realtime add table public.content_calendar; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.visit_schedules; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.media_assets; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.portal_records; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.app_users; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.clients; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.subsidiaries; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.client_incidents; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.system_configs; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.finance_records; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.kol_details; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.document_settings; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.landing_portfolios; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.workspace_chats; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.document_validations; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.client_recommendations; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.client_monitoring; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.user_signatures; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.portal_sessions; exception when duplicate_object then null; end;
  end if;
end $$;
