-- Muda Group Portal — Idempotent Supabase PostgreSQL Schema, Seeds & Storage RLS
-- Project URL: https://xgvdmiirghasqkpbvwmk.supabase.co

create extension if not exists "pgcrypto";

-- 1. RBAC Whitelist & User Profiles
create table if not exists public.app_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  full_name text not null default '',
  avatar_url text not null default '',
  employee_id text not null default '',
  bio text not null default '',
  role text not null check (role in ('SUPER_ADMIN', 'PIC', 'Client')),
  portal_role_id text not null default 'pic_konten',
  client_id text not null default '',
  brand text,
  position_title text,
  wa_number text not null default '',
  allowed_submenus jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_app_users_lower_email on public.app_users (lower(email));

-- 2. Detailed Client Records & Director Payroll Allocation
create table if not exists public.clients (
  id text primary key,
  name text not null,
  email text not null default '',
  phone text not null default '',
  wa_number text not null default '',
  status text not null default 'ACTIVE' check (status in ('ACTIVE', 'PROSPECT')),
  service_scopes jsonb not null default '["Integrasi Penuh"]'::jsonb,
  address text not null default '',
  pic_contact text not null default '',
  brand_notes text not null default '',
  operational_details text not null default '',
  payroll_budget numeric not null default 0,
  payroll_acc_status boolean not null default false,
  payroll_acc_by text,
  payroll_acc_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Dynamic Navigation & Dashboard Configs
create table if not exists public.system_configs (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_by text,
  updated_at timestamptz not null default now()
);

-- 4. Unified Content Calendar (Visible to PIC, Client, SUPER_ADMIN)
create table if not exists public.content_calendar (
  id text primary key,
  brand text not null,
  date date not null,
  deadline date,
  time text not null default '12:00',
  platform text not null default 'Instagram',
  content_pillar text not null default 'Awareness',
  content_type text not null default 'Video',
  title text not null,
  concept text not null default '',
  status text not null default 'YELLOW' check (status in ('GREEN', 'YELLOW', 'RED')),
  caption text not null default '',
  hashtags text not null default '',
  reference_link text not null default '',
  reference_media_url text not null default '',
  pic_email text not null,
  owner_id text,
  thumbnail_url text,
  hd_file_url text,
  client_feedback_email text,
  client_feedback_brand text,
  client_revision_note text,
  client_feedback_note text,
  client_feedback_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_content_calendar_brand_date on public.content_calendar (brand, date);

-- 5. PIC Workspace Records & Media Assets (Strict pic_email Isolation)
create table if not exists public.media_assets (
  id text primary key,
  collection text not null default 'uploads',
  brand text not null,
  title text not null,
  kind text not null default 'image',
  pic_email text not null,
  owner_id text,
  thumbnail_url text,
  hd_file_url text,
  storage_path text,
  size_bytes bigint not null default 0,
  annual_refresh_acc boolean not null default false,
  annual_refresh_acc_by text,
  annual_refresh_acc_at timestamptz,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_media_assets_pic_created on public.media_assets (lower(pic_email), created_at);

-- 6. Shared Workspace Snapshot & Public Contact Inquiries
create table if not exists public.portal_records (
  id text primary key,
  scope text not null,
  pic_email text,
  brand text,
  payload jsonb not null default '{}'::jsonb,
  updated_by text,
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  service text,
  message text not null,
  created_at timestamptz not null default now()
);

-- 7. Subsidiaries (Anak Perusahaan — CRUD oleh SUPER_ADMIN, tampil di Landing & Portal)
create table if not exists public.subsidiaries (
  id text primary key,
  name text not null,
  mark text not null default '',
  logo_url text not null default '',
  dark_badge boolean not null default false,
  description text not null default '',
  href text not null default '',
  link_label text not null default '',
  is_external boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. Client Incidents & Risk Logs (Difilter per Klien)
create table if not exists public.client_incidents (
  id text primary key,
  client_id text not null default '',
  brand text not null,
  pic_email text not null default '',
  session_id text not null default '',
  category text not null default 'human_error',
  platform text not null default '',
  session_date date,
  analysis text not null default '',
  evidence_url text not null default '',
  severity text not null default 'medium',
  status text not null default 'open',
  handover_requested boolean not null default false,
  handover_approved_by_client boolean not null default false,
  client_handover_feedback text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_client_incidents_brand on public.client_incidents (lower(brand), created_at desc);

-- Upgrade-safe column checks for pre-existing tables
alter table public.app_users add column if not exists full_name text not null default '';
alter table public.app_users add column if not exists avatar_url text not null default '';
alter table public.app_users add column if not exists employee_id text not null default '';
alter table public.app_users add column if not exists bio text not null default '';
alter table public.app_users add column if not exists portal_role_id text not null default 'pic_konten';
alter table public.app_users add column if not exists client_id text not null default '';
alter table public.app_users add column if not exists brand text;
alter table public.app_users add column if not exists position_title text;
alter table public.app_users add column if not exists wa_number text not null default '';
alter table public.app_users add column if not exists allowed_submenus jsonb not null default '[]'::jsonb;
alter table public.app_users add column if not exists active boolean not null default true;
alter table public.app_users add column if not exists created_at timestamptz not null default now();
alter table public.app_users add column if not exists updated_at timestamptz not null default now();

alter table public.clients add column if not exists email text not null default '';
alter table public.clients add column if not exists phone text not null default '';
alter table public.clients add column if not exists wa_number text not null default '';
alter table public.clients add column if not exists status text not null default 'ACTIVE';
alter table public.clients add column if not exists service_scopes jsonb not null default '["Integrasi Penuh"]'::jsonb;
alter table public.clients add column if not exists address text not null default '';
alter table public.clients add column if not exists pic_contact text not null default '';
alter table public.clients add column if not exists brand_notes text not null default '';
alter table public.clients add column if not exists operational_details text not null default '';
alter table public.clients add column if not exists payroll_budget numeric not null default 0;
alter table public.clients add column if not exists payroll_acc_status boolean not null default false;
alter table public.clients add column if not exists payroll_acc_by text;
alter table public.clients add column if not exists payroll_acc_at timestamptz;
alter table public.clients add column if not exists created_at timestamptz not null default now();
alter table public.clients add column if not exists updated_at timestamptz not null default now();

alter table public.content_calendar add column if not exists deadline date;
alter table public.content_calendar add column if not exists time text not null default '12:00';
alter table public.content_calendar add column if not exists platform text not null default 'Instagram';
alter table public.content_calendar add column if not exists content_pillar text not null default 'Awareness';
alter table public.content_calendar add column if not exists content_type text not null default 'Video';
alter table public.content_calendar add column if not exists concept text not null default '';
alter table public.content_calendar add column if not exists caption text not null default '';
alter table public.content_calendar add column if not exists hashtags text not null default '';
alter table public.content_calendar add column if not exists reference_link text not null default '';
alter table public.content_calendar add column if not exists reference_media_url text not null default '';
alter table public.content_calendar add column if not exists owner_id text;
alter table public.content_calendar add column if not exists thumbnail_url text;
alter table public.content_calendar add column if not exists hd_file_url text;
alter table public.content_calendar add column if not exists client_feedback_email text;
alter table public.content_calendar add column if not exists client_feedback_brand text;
alter table public.content_calendar add column if not exists client_revision_note text;
alter table public.content_calendar add column if not exists client_feedback_note text;
alter table public.content_calendar add column if not exists client_feedback_at timestamptz;
alter table public.content_calendar add column if not exists created_at timestamptz not null default now();
alter table public.content_calendar add column if not exists updated_at timestamptz not null default now();

do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'system_configs' and column_name = 'key'
  ) then
    if exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'system_configs' and column_name = 'config_key'
    ) then
      alter table public.system_configs rename column config_key to key;
    elsif exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'system_configs' and column_name = 'id'
    ) then
      alter table public.system_configs rename column id to key;
    else
      alter table public.system_configs add column key text;
    end if;
  end if;
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'system_configs' and column_name = 'value'
  ) then
    alter table public.system_configs add column value jsonb not null default '{}'::jsonb;
  end if;
  if not exists (
    select 1 from pg_indexes
    where schemaname = 'public' and tablename = 'system_configs' and indexdef ilike '%(key)%'
  ) then
    create unique index if not exists idx_system_configs_key_unique on public.system_configs (key);
  end if;
end $$;

alter table public.system_configs add column if not exists updated_by text;
alter table public.system_configs add column if not exists updated_at timestamptz not null default now();

-- Seed default Director (SUPER_ADMIN) & starter accounts
insert into public.app_users (email, name, full_name, employee_id, bio, role, portal_role_id, client_id, brand, position_title, active)
values
  ('ariqoh@direktur.id', 'Ariqoh', 'Ariqoh Salma', 'MG-DIR-001', 'Direktur Utama Muda Group — memimpin strategi agensi, pengawasan operasional lintas klien, dan persetujuan akhir.', 'SUPER_ADMIN', 'direktur', '', null, 'Direktur Utama', true),
  ('okta@manajemen.id', 'Okta Wijaya', 'Okta Wijaya', 'MG-MOP-002', '', 'PIC', 'manajer', '', null, 'Manajer Operasional', true),
  ('samudra@konten.id', 'Samudra Pratama', 'Samudra Pratama', 'MG-KNT-003', '', 'PIC', 'pic_konten', '', null, 'Content Creator', true),
  ('rizky@live.id', 'Rizky Ramadhan', 'Rizky Ramadhan', 'MG-LIV-004', '', 'PIC', 'pic_live', '', null, 'Talent Live', true),
  ('dinda@talentvideo.id', 'Dinda Maharani', 'Dinda Maharani', 'MG-TVD-005', '', 'PIC', 'talent_video', '', null, 'Talent Video', true),
  ('arofi@desain.id', 'Arofi Nugroho', 'Arofi Nugroho', 'MG-DSN-006', '', 'PIC', 'pic_desain', '', null, 'Graphic Design', true),
  ('faiza@kol.id', 'Faiza Azzahra', 'Faiza Azzahra', 'MG-KOL-007', '', 'PIC', 'pic_kol', '', null, 'KOL Specialist', true),
  ('nadia@mc.id', 'Nadia Kusuma', 'Nadia Kusuma', 'MG-MKC-008', '', 'PIC', 'pic_mc', '', null, 'PIC Marketing Communication', true),
  ('klien.alto@demo.test', 'Tim Klien Alto', 'Tim Klien Alto', '', '', 'Client', 'klien', 'alto', 'Alto', 'Klien Partner Alto', true),
  ('klien.neabeauty@demo.test', 'Tim Klien Nea Beauty', 'Tim Klien Nea Beauty', '', '', 'Client', 'klien', 'neabeauty', 'Nea Beauty', 'Klien Partner Nea Beauty', true),
  ('klien.milkypedia@demo.test', 'Tim Klien Milkypedia', 'Tim Klien Milkypedia', '', '', 'Client', 'klien', 'milkypedia', 'Milkypedia', 'Klien Partner Milkypedia', true),
  ('klien.trily@demo.test', 'Tim Klien Trily', 'Tim Klien Trily', '', '', 'Client', 'klien', 'trily', 'Trily', 'Klien Partner Trily', true)
on conflict (email) do nothing;

-- Seed default Clients & Service Scopes
insert into public.clients (id, name, status, service_scopes, address, pic_contact, brand_notes, operational_details, payroll_budget, payroll_acc_status)
values
  ('alto', 'Alto', 'ACTIVE', '["Integrasi Penuh"]'::jsonb, '', '', 'Fokus kampanye produk footwear & official store.', 'Paket Auto Pilot · Integrasi Penuh', 0, false),
  ('neabeauty', 'Nea Beauty', 'ACTIVE', '["Integrasi Penuh"]'::jsonb, '', '', 'Fokus konten edukasi skincare, live commerce, dan mitigasi risiko akun.', 'Paket Exclusive · Integrasi Penuh', 0, false),
  ('milkypedia', 'Milkypedia', 'ACTIVE', '["Integrasi Penuh"]'::jsonb, '', '', 'Konten F&B ceria, reels resep, dan KOL lokal.', 'Paket Starting · Integrasi Penuh', 0, false),
  ('trily', 'Trily', 'ACTIVE', '["Integrasi Penuh"]'::jsonb, '', '', 'Fokus fashion harian dan sesi live shopping.', 'Paket Auto Pilot · Integrasi Penuh', 0, false)
on conflict (id) do nothing;

-- Seed default Subsidiaries (Anak Perusahaan)
insert into public.subsidiaries (id, name, mark, logo_url, dark_badge, description, href, link_label, is_external, is_active, sort_order)
values
  ('upsociety', 'Upsociety', 'U', 'brand/logo-upsociety.png', false, 'Social media specialist: pengelolaan media sosial klien, perusahaan, dan kreator.', '#/upsociety', 'Lihat portofolio', false, true, 1),
  ('beerdy', 'Beerdy', 'B', '/public/assets/aistudio/20261130_011638_9df387d6.png', true, 'Digital management tools and ecosystem.', 'http://beerdy.my.id/', 'Kunjungi situs', true, true, 2),
  ('alto-indonesia', 'Alto Indonesia', 'A', 'logos/alto.png', false, 'Distributor resmi produk Alto Indonesia.', 'https://shopee.co.id/altoofficialstore', 'Kunjungi Shopee Store', true, true, 3),
  ('econ', 'Econ', 'E', 'logos/sub-econ-navy.png', false, '', 'http://miduconnect.rf.gd/', 'Kunjungi situs', true, true, 4),
  ('mipo', 'Mipo', 'M', 'logos/sub-mipo-navy.png', false, '', '', '', false, true, 5)
on conflict (id) do nothing;

-- Normalize legacy Neabeauty name cleanly & sync client_id if empty
update public.clients set name = 'Nea Beauty' where lower(replace(name, ' ', '')) = 'neabeauty';
update public.app_users set brand = 'Nea Beauty' where lower(replace(coalesce(brand, ''), ' ', '')) = 'neabeauty';
update public.app_users set client_id = lower(regexp_replace(coalesce(brand, ''), '[^a-zA-Z0-9]+', '', 'g')) where role = 'Client' and coalesce(client_id, '') = '' and coalesce(brand, '') <> '';

-- Seed default Dynamic System Configs
insert into public.system_configs (key, value, updated_by)
values
  ('navOrder', '["ringkasan","konten","video","live","kol","kalender","uploads","performa","risiko","riwayat","dataklien","karyawan","admin","pengaturan"]'::jsonb, 'ariqoh@direktur.id'),
  ('dashboardWidgets', '[{"id":"stats","label":"Kartu Ringkasan KPI","enabled":true},{"id":"planner_notice","label":"Informasi Tambahan & Batas Waktu","enabled":true},{"id":"alerts","label":"Peringatan & Tindak Lanjut","enabled":true},{"id":"charts","label":"Grafik Performa & Funnel","enabled":true},{"id":"role_extra","label":"Ringkasan Operasional Tambahan","enabled":true}]'::jsonb, 'ariqoh@direktur.id'),
  ('wa_payroll_template', '"Halo {nama} ({posisi}),\n\nBerikut rincian gaji Anda bulan ini:\n{rincian}\nTotal Gaji Diterima: {total}\n\nTerima kasih,\nMuda Group"'::jsonb, 'ariqoh@direktur.id')
on conflict (key) do nothing;

-- Helper RBAC Functions
create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.app_users
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      and role = 'SUPER_ADMIN'
      and active = true
  );
$$;

create or replace function public.current_client_brand()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select brand from public.app_users
  where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    and role = 'Client'
    and active = true
  limit 1;
$$;

create or replace function public.current_client_id()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select nullif(client_id, '') from public.app_users
  where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    and role = 'Client'
    and active = true
  limit 1;
$$;

-- Schema & Table Privileges (RLS policies below still enforce strict per-role access)
grant usage on schema public to anon, authenticated;
grant select on public.subsidiaries to anon, authenticated;
grant select on public.system_configs to anon, authenticated;
grant insert, update, delete on public.subsidiaries to authenticated;
grant select, insert, update, delete on public.app_users, public.clients, public.content_calendar, public.media_assets, public.portal_records, public.client_incidents to authenticated;
grant insert, update, delete on public.system_configs to authenticated;
grant insert on public.contact_inquiries to anon, authenticated;
grant select on public.contact_inquiries to authenticated;

-- Enable Row Level Security
alter table public.app_users enable row level security;
alter table public.clients enable row level security;
alter table public.system_configs enable row level security;
alter table public.content_calendar enable row level security;
alter table public.media_assets enable row level security;
alter table public.portal_records enable row level security;
alter table public.contact_inquiries enable row level security;
alter table public.subsidiaries enable row level security;
alter table public.client_incidents enable row level security;

-- Idempotent RLS Policies
drop policy if exists "app_users_read_self_or_admin" on public.app_users;
create policy "app_users_read_self_or_admin" on public.app_users
  for select using (
    public.is_super_admin()
    or lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

drop policy if exists "app_users_admin_write" on public.app_users;
create policy "app_users_admin_write" on public.app_users
  for all using (public.is_super_admin())
  with check (public.is_super_admin());

drop policy if exists "clients_admin_all" on public.clients;
create policy "clients_admin_all" on public.clients
  for all using (public.is_super_admin())
  with check (public.is_super_admin());

drop policy if exists "clients_staff_read_basic" on public.clients;
create policy "clients_staff_read_basic" on public.clients
  for select using (
    auth.role() = 'authenticated'
    and (
      public.is_super_admin()
      or public.current_client_brand() is null
      or lower(name) = lower(public.current_client_brand())
    )
  );

drop policy if exists "system_configs_public_front" on public.system_configs;
create policy "system_configs_public_front" on public.system_configs
  for select using (key = 'front_dashboard');

drop policy if exists "system_configs_read_all" on public.system_configs;
create policy "system_configs_read_all" on public.system_configs
  for select using (auth.role() = 'authenticated');

drop policy if exists "system_configs_admin_write" on public.system_configs;
create policy "system_configs_admin_write" on public.system_configs
  for all using (public.is_super_admin())
  with check (public.is_super_admin());

drop policy if exists "calendar_universal_read" on public.content_calendar;
create policy "calendar_universal_read" on public.content_calendar
  for select using (
    public.is_super_admin()
    or (
      public.current_client_brand() is not null
      and (
        lower(brand) = lower(public.current_client_brand())
        or (public.current_client_id() is not null and lower(regexp_replace(brand, '[^a-zA-Z0-9]+', '', 'g')) = lower(public.current_client_id()))
      )
    )
    or (
      public.current_client_brand() is null
      and lower(pic_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  );

drop policy if exists "calendar_pic_or_admin_write" on public.content_calendar;
create policy "calendar_pic_or_admin_write" on public.content_calendar
  for all using (
    public.is_super_admin()
    or (
      public.current_client_brand() is null
      and lower(pic_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  )
  with check (
    public.is_super_admin()
    or (
      public.current_client_brand() is null
      and lower(pic_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  );

drop policy if exists "media_assets_isolation" on public.media_assets;
create policy "media_assets_isolation" on public.media_assets
  for select using (
    public.is_super_admin()
    or lower(pic_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    or (public.current_client_brand() is not null and lower(brand) = lower(public.current_client_brand()))
  );

drop policy if exists "media_assets_pic_or_admin_write" on public.media_assets;
create policy "media_assets_pic_or_admin_write" on public.media_assets
  for all using (
    public.is_super_admin()
    or lower(pic_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  )
  with check (
    public.is_super_admin()
    or lower(pic_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

drop policy if exists "portal_records_read_write" on public.portal_records;
create policy "portal_records_read_write" on public.portal_records
  for all using (
    public.is_super_admin()
    or (
      auth.role() = 'authenticated'
      and (pic_email is null or lower(pic_email) = lower(coalesce(auth.jwt() ->> 'email', '')))
    )
  )
  with check (
    public.is_super_admin()
    or (
      auth.role() = 'authenticated'
      and (pic_email is null or lower(pic_email) = lower(coalesce(auth.jwt() ->> 'email', '')))
    )
  );

drop policy if exists "subsidiaries_public_read" on public.subsidiaries;
create policy "subsidiaries_public_read" on public.subsidiaries
  for select using (true);

drop policy if exists "subsidiaries_admin_write" on public.subsidiaries;
create policy "subsidiaries_admin_write" on public.subsidiaries
  for all using (public.is_super_admin())
  with check (public.is_super_admin());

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
    or (
      public.current_client_brand() is null
      and lower(pic_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  );

drop policy if exists "client_incidents_write" on public.client_incidents;
create policy "client_incidents_write" on public.client_incidents
  for all using (
    public.is_super_admin()
    or (
      public.current_client_brand() is null
      and lower(pic_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
    or (
      public.current_client_brand() is not null
      and lower(brand) = lower(public.current_client_brand())
    )
  )
  with check (
    public.is_super_admin()
    or (
      public.current_client_brand() is null
      and lower(pic_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
    or (
      public.current_client_brand() is not null
      and lower(brand) = lower(public.current_client_brand())
    )
  );

drop policy if exists "contact_inquiries_insert_any" on public.contact_inquiries;
create policy "contact_inquiries_insert_any" on public.contact_inquiries
  for insert with check (true);

drop policy if exists "contact_inquiries_admin_read" on public.contact_inquiries;
create policy "contact_inquiries_admin_read" on public.contact_inquiries
  for select using (public.is_super_admin());

-- Storage Bucket for Media Uploads (content-media)
insert into storage.buckets (id, name, public)
values ('content-media', 'content-media', true)
on conflict (id) do nothing;

drop policy if exists "content_media_public_read" on storage.objects;
create policy "content_media_public_read" on storage.objects
  for select using (bucket_id = 'content-media');

drop policy if exists "content_media_pic_upload" on storage.objects;
drop policy if exists "content_media_staff_upload" on storage.objects;
create policy "content_media_staff_upload" on storage.objects
  for insert with check (
    bucket_id = 'content-media'
    and auth.role() = 'authenticated'
    and public.current_client_brand() is null
  );

drop policy if exists "content_media_admin_delete" on storage.objects;
create policy "content_media_admin_delete" on storage.objects
  for delete using (
    bucket_id = 'content-media'
    and (
      public.is_super_admin()
      or (auth.uid() = owner)
    )
  );

-- Enable Supabase Realtime Sync across core workspace tables
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin alter publication supabase_realtime add table public.content_calendar; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.app_users; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.clients; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.subsidiaries; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.client_incidents; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.system_configs; exception when duplicate_object then null; end;
  end if;
end $$;

