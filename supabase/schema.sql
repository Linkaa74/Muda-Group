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
  role text not null check (role in ('SUPER_ADMIN', 'SEKRETARIS', 'MANAJER_OPERASIONAL', 'GRAPHIC_DESIGN', 'CONTENT_CREATOR', 'LIVE', 'KOL', 'ADMIN_HANDLING', 'MARCOM', 'PIC', 'Client')),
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

-- Upgrade-safe constraint update for SEKRETARIS role
do $$
declare
  cname text;
begin
  for cname in
    select con.conname
    from pg_constraint con
    join pg_class rel on rel.oid = con.conrelid
    join pg_namespace nsp on nsp.oid = rel.relnamespace
    where nsp.nspname = 'public' and rel.relname = 'app_users' and con.contype = 'c'
      and pg_get_constraintdef(con.oid) ilike '%role%'
  loop
    execute format('alter table public.app_users drop constraint if exists %I', cname);
  end loop;
  alter table public.app_users add constraint app_users_role_check check (role in ('SUPER_ADMIN', 'SEKRETARIS', 'MANAJER_OPERASIONAL', 'GRAPHIC_DESIGN', 'CONTENT_CREATOR', 'LIVE', 'KOL', 'ADMIN_HANDLING', 'MARCOM', 'PIC', 'Client'));
exception when others then null;
end $$;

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
  platforms jsonb not null default '["Instagram"]'::jsonb,
  content_pillar text not null default 'Awareness',
  content_type text not null default 'Video',
  title text not null,
  concept text not null default '',
  concept_flow text not null default '',
  manager_reference text not null default '',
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
  has_signature boolean not null default false,
  signature_hash text not null default '',
  signature_signer text not null default '',
  signature_role text not null default '',
  signature_qr_payload text not null default '',
  signature_data_url text not null default '',
  signature_validated_at timestamptz,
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

-- 9. Finance & Payment History (Direktur & Sekretaris)
create table if not exists public.finance_records (
  id text primary key,
  record_type text not null default 'expense',
  brand text not null default 'Umum',
  category text not null default 'Operasional',
  title text not null,
  amount numeric not null default 0,
  date date not null default current_date,
  status text not null default 'Lunas',
  pic_email text not null default '',
  notes text not null default '',
  payload jsonb not null default '{}'::jsonb,
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_finance_records_date on public.finance_records (date desc, created_at desc);

-- 10. KOL Campaign Details (Manual & Excel/CSV Import)
create table if not exists public.kol_details (
  id text primary key,
  campaign_id text not null default '',
  brand text not null default 'Alto',
  kol_name text not null,
  platform text not null default 'Instagram',
  profile_link text not null default '',
  contact_number text not null default '',
  fee numeric not null default 0,
  status text not null default 'Aktif',
  pic_email text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_kol_details_brand on public.kol_details (lower(brand), created_at desc);

-- 11. Company Letterhead & Document Logo Settings
create table if not exists public.document_settings (
  id text primary key default 'default',
  company_name text not null default 'PT Muda Utama Teknologi (Muda Group)',
  letterhead_logo_url text not null default '',
  address text not null default 'Jl. Bandarasri No. 33 (Urspace), Ngoro, Kab. Mojokerto · Surabaya · Malang',
  contact_line text not null default 'Email: hallomuda@gmail.com · WhatsApp: 088991783835',
  updated_by text,
  updated_at timestamptz not null default now()
);

-- 12. Landing Page Portfolios Showcase (Editable by SUPER_ADMIN)
create table if not exists public.landing_portfolios (
  id text primary key,
  client_name text not null,
  category text not null default 'Digital Campaign',
  title text not null,
  summary text not null default '',
  image_url text not null default '',
  href text not null default '',
  external_url text not null default '',
  metrics_highlight text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 13. Real-time Workspace Room Chat
create table if not exists public.workspace_chats (
  id text primary key,
  room_id text not null default 'global',
  sender_email text not null,
  sender_name text not null,
  sender_role text not null default 'PIC',
  avatar_url text not null default '',
  message text not null,
  attachment_url text not null default '',
  mentions jsonb not null default '[]'::jsonb,
  is_edited boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_workspace_chats_room_created on public.workspace_chats (room_id, created_at desc);

-- 14. Digital Document Validations & Signature Stamps
create table if not exists public.document_validations (
  id text primary key,
  doc_id text not null default '',
  doc_type text not null default 'Surat Resmi',
  doc_title text not null,
  doc_number text not null default '',
  signer_name text not null,
  signer_role text not null default '',
  signer_email text not null default '',
  signature_data_url text not null,
  verification_hash text not null,
  status text not null default 'TERVALIDASI',
  note text not null default '',
  validated_at timestamptz not null default now()
);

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
alter table public.document_validations add column if not exists status text not null default 'TERVALIDASI';
alter table public.document_validations add column if not exists note text not null default '';
alter table public.content_calendar add column if not exists platform text not null default 'Instagram';
alter table public.content_calendar add column if not exists platforms jsonb not null default '["Instagram"]'::jsonb;
alter table public.content_calendar add column if not exists content_pillar text not null default 'Awareness';
alter table public.content_calendar add column if not exists content_type text not null default 'Video';
alter table public.content_calendar add column if not exists concept text not null default '';
alter table public.content_calendar add column if not exists concept_flow text not null default '';
alter table public.content_calendar add column if not exists manager_reference text not null default '';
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

alter table public.workspace_chats add column if not exists mentions jsonb not null default '[]'::jsonb;
alter table public.workspace_chats add column if not exists is_edited boolean not null default false;
alter table public.workspace_chats add column if not exists updated_at timestamptz not null default now();

alter table public.media_assets add column if not exists has_signature boolean not null default false;
alter table public.media_assets add column if not exists signature_hash text not null default '';
alter table public.media_assets add column if not exists signature_signer text not null default '';
alter table public.media_assets add column if not exists signature_role text not null default '';
alter table public.media_assets add column if not exists signature_qr_payload text not null default '';
alter table public.media_assets add column if not exists signature_data_url text not null default '';
alter table public.media_assets add column if not exists signature_validated_at timestamptz;

alter table public.landing_portfolios add column if not exists href text not null default '';
alter table public.landing_portfolios add column if not exists external_url text not null default '';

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
  ('sekretaris@upsociety.id', 'Sekretaris', 'Sekretaris Muda Group', 'MG-SEK-002', 'Sekretaris & Keuangan — mengelola administrasi pembayaran, kas operasional, dan validasi dokumen resmi.', 'SEKRETARIS', 'sekretaris', '', null, 'Sekretaris', true),
  ('okta@manajemen.id', 'Okta Wijaya', 'Okta Wijaya', 'MG-MOP-002', '', 'MANAJER_OPERASIONAL', 'manajer', '', null, 'Manajer Operasional', true),
  ('samudra@konten.id', 'Samudra Pratama', 'Samudra Pratama', 'MG-KNT-003', '', 'CONTENT_CREATOR', 'pic_konten', '', null, 'Content Creator', true),
  ('rizky@live.id', 'Rizky Ramadhan', 'Rizky Ramadhan', 'MG-LIV-004', '', 'LIVE', 'pic_live', '', null, 'Talent Live', true),
  ('dinda@talentvideo.id', 'Dinda Maharani', 'Dinda Maharani', 'MG-TVD-005', '', 'CONTENT_CREATOR', 'talent_video', '', null, 'Talent Video', true),
  ('arofi@desain.id', 'Arofi Nugroho', 'Arofi Nugroho', 'MG-DSN-006', '', 'GRAPHIC_DESIGN', 'pic_desain', '', null, 'Graphic Design', true),
  ('faiza@kol.id', 'Faiza Azzahra', 'Faiza Azzahra', 'MG-KOL-007', '', 'KOL', 'pic_kol', '', null, 'KOL Specialist', true),
  ('nadia@mc.id', 'Nadia Kusuma', 'Nadia Kusuma', 'MG-MKC-008', '', 'MARCOM', 'pic_mc', '', null, 'PIC Marketing Communication', true),
  ('bagas@admin.id', 'Bagas Pratama', 'Bagas Pratama', 'MG-ADM-009', '', 'ADMIN_HANDLING', 'admin_handling', '', null, 'Admin Handling', true),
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

-- Seed default Subsidiaries (Anak Perusahaan & Entitas; di #/peran Alto tetap disembunyikan dari link portal)
insert into public.subsidiaries (id, name, mark, logo_url, dark_badge, description, href, link_label, is_external, is_active, sort_order)
values
  ('upsociety', 'Upsociety', 'U', 'brand/logo-upsociety.png', false, 'Social media specialist: pengelolaan media sosial klien, perusahaan, dan kreator.', '#/upsociety', 'Lihat portofolio', false, true, 1),
  ('beerdy', 'Beerdy', 'B', '/public/assets/aistudio/20261130_011638_9df387d6.png', true, 'Digital management tools and ecosystem.', 'http://beerdy.my.id/', 'Kunjungi situs', true, true, 2),
  ('econ', 'Econ', 'E', 'logos/sub-econ-navy.png', false, '', 'http://miduconnect.rf.gd/', 'Kunjungi situs', true, true, 3),
  ('mipo', 'Mipo', 'M', 'logos/sub-mipo-navy.png', false, '', '', '', false, true, 4),
  ('alto-indonesia', 'Alto Indonesia', 'A', 'logos/alto.png', false, 'Distributor resmi produk Alto & pengelolaan official store.', '#/portofolio/alto', 'Lihat portofolio', false, true, 5)
on conflict (id) do nothing;

-- Normalize legacy Neabeauty name cleanly & sync client_id if empty
update public.clients set name = 'Nea Beauty' where lower(replace(name, ' ', '')) = 'neabeauty';
update public.app_users set brand = 'Nea Beauty' where lower(replace(coalesce(brand, ''), ' ', '')) = 'neabeauty';
update public.app_users set client_id = lower(regexp_replace(coalesce(brand, ''), '[^a-zA-Z0-9]+', '', 'g')) where role = 'Client' and coalesce(client_id, '') = '' and coalesce(brand, '') <> '';

-- Seed default Dynamic System Configs
insert into public.system_configs (key, value, updated_by)
values
  ('navOrder', '["ringkasan","konten","video","live","kol","kalender","visit","uploads","performa","risiko","riwayat","pantau","infoclient","dataklien","karyawan","bayar","pph","surat","validasi","chat","pengaturan","admin"]'::jsonb, 'ariqoh@direktur.id'),
  ('dashboardWidgets', '[{"id":"stats","label":"Kartu Ringkasan KPI","enabled":true},{"id":"planner_notice","label":"Informasi Tambahan & Batas Waktu","enabled":true},{"id":"alerts","label":"Peringatan & Tindak Lanjut","enabled":true},{"id":"charts","label":"Grafik Performa & Funnel","enabled":true},{"id":"role_extra","label":"Ringkasan Operasional Tambahan","enabled":true}]'::jsonb, 'ariqoh@direktur.id'),
  ('wa_payroll_template', '"Halo {nama} ({posisi}),\n\nBerikut rincian gaji Anda bulan ini:\n{rincian}\nTotal Gaji Diterima: {total}\n\nTerima kasih,\nMuda Group"'::jsonb, 'ariqoh@direktur.id')
on conflict (key) do nothing;

-- Seed default Editorial Landing Portfolios (Photography / Illustration only, zero logos)
insert into public.landing_portfolios (id, client_name, category, title, summary, image_url, href, external_url, metrics_highlight, sort_order, is_active)
values
  ('pf-milkypedia', 'Milkypedia', 'Konten & Kampanye F&B', 'Milkypedia Reels & Promo Launch', 'Pertumbuhan audiens organik serta aktivasi kreator kuliner.', '/src/assets/images/portfolio_fnb_campaign_1796360889341.jpg', '#/portofolio/milkypedia', '#/portofolio/milkypedia', '+140% Reach', 1, true),
  ('pf-neabeauty', 'Nea Beauty', 'Skincare Live & Konten', 'Nea Beauty Live Commerce', 'Edukasi bahan aktif skincare dan konversi sesi siaran harian.', '/src/assets/images/portfolio_beauty_campaign_1796360889667.jpg', '#/portofolio/neabeauty', '#/portofolio/neabeauty', '+88% Checkout', 2, true),
  ('pf-trily', 'Trily', 'Fashion & Short Video', 'Trily Daily Collection', 'Produksi video pendek gaya hidup dan katalog sosial.', '/src/assets/images/portfolio_trily_lifestyle_1797243070468.jpg', '#/portofolio/trily', '#/portofolio/trily', '3.2x Engagement', 3, true),
  ('pf-intowncell', 'Intowncell', 'Ritel & Performance', 'Intowncell Tech Showcase', 'Konten review gadget dan kampanye promo regional.', '/src/assets/images/portfolio_intowncell_tech_1797243071172.jpg', '#/portofolio/intowncell', '#/portofolio/intowncell', '+65% Leads', 4, true),
  ('pf-kominfo', 'Kominfo', 'Komunikasi Publik', 'Kampanye Informasi Digital', 'Produksi aset grafis dan distribusi konten edukasi publik.', '/src/assets/images/portfolio_kominfo_literacy_1797243071663.jpg', '#kontak', '#kontak', 'Publik Terjangkau', 5, true),
  ('pf-alto', 'Alto', 'Official Store Growth', 'Alto Footwear Digital Launch', 'Konten produk terstruktur dan katalog marketplace resmi.', '/src/assets/images/portfolio_alto_urban_1797243072043.jpg', '#/portofolio/alto', '#/portofolio/alto', '+110% Views', 6, true)
on conflict (id) do nothing;

insert into public.document_settings (id, company_name, letterhead_logo_url, address, contact_line, updated_by)
values (
  'default',
  'PT Muda Utama Teknologi (Muda Group)',
  '',
  'Jl. Bandarasri No. 33 (Urspace), Ngoro, Kab. Mojokerto · Surabaya · Malang',
  'Email: hallomuda@gmail.com · WhatsApp: 088991783835',
  'ariqoh@direktur.id'
)
on conflict (id) do nothing;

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

create or replace function public.is_super_admin_or_secretary()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.app_users
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      and role in ('SUPER_ADMIN', 'SEKRETARIS')
      and active = true
  );
$$;

-- Schema & Table Privileges (RLS policies below still enforce strict per-role access)
grant usage on schema public to anon, authenticated;
grant select on public.subsidiaries, public.document_settings, public.landing_portfolios to anon, authenticated;
grant select on public.system_configs to anon, authenticated;
grant insert, update, delete on public.subsidiaries, public.document_settings, public.landing_portfolios to authenticated;
grant select, insert, update, delete on public.app_users, public.clients, public.content_calendar, public.media_assets, public.portal_records, public.client_incidents, public.finance_records, public.kol_details, public.workspace_chats, public.document_validations to authenticated;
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
alter table public.finance_records enable row level security;
alter table public.kol_details enable row level security;
alter table public.document_settings enable row level security;
alter table public.landing_portfolios enable row level security;
alter table public.workspace_chats enable row level security;
alter table public.document_validations enable row level security;

-- Idempotent RLS Policies
drop policy if exists "app_users_read_self_or_admin" on public.app_users;
create policy "app_users_read_self_or_admin" on public.app_users
  for select using (
    public.is_super_admin()
    or lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    or (public.current_client_brand() is null and auth.role() = 'authenticated')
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
      and auth.role() = 'authenticated'
    )
  );

drop policy if exists "calendar_pic_or_admin_write" on public.content_calendar;
create policy "calendar_pic_or_admin_write" on public.content_calendar
  for all using (
    public.is_super_admin()
    or (
      public.current_client_brand() is null
      and auth.role() = 'authenticated'
    )
  )
  with check (
    public.is_super_admin()
    or (
      public.current_client_brand() is null
      and auth.role() = 'authenticated'
    )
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
      and auth.role() = 'authenticated'
    )
  );

drop policy if exists "client_incidents_write" on public.client_incidents;
create policy "client_incidents_write" on public.client_incidents
  for all using (
    public.is_super_admin()
    or (
      public.current_client_brand() is null
      and auth.role() = 'authenticated'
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
      and auth.role() = 'authenticated'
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

drop policy if exists "finance_records_dir_sec_all" on public.finance_records;
create policy "finance_records_dir_sec_all" on public.finance_records
  for all using (public.is_super_admin_or_secretary())
  with check (public.is_super_admin_or_secretary());

drop policy if exists "kol_details_read" on public.kol_details;
create policy "kol_details_read" on public.kol_details
  for select using (
    public.is_super_admin_or_secretary()
    or (public.current_client_brand() is not null and lower(brand) = lower(public.current_client_brand()))
    or (public.current_client_brand() is null and (pic_email = '' or lower(pic_email) = lower(coalesce(auth.jwt() ->> 'email', ''))))
  );

drop policy if exists "kol_details_write" on public.kol_details;
create policy "kol_details_write" on public.kol_details
  for all using (
    public.is_super_admin()
    or (public.current_client_brand() is null and auth.role() = 'authenticated')
  )
  with check (
    public.is_super_admin()
    or (public.current_client_brand() is null and auth.role() = 'authenticated')
  );

drop policy if exists "document_settings_public_read" on public.document_settings;
create policy "document_settings_public_read" on public.document_settings
  for select using (true);

drop policy if exists "document_settings_admin_write" on public.document_settings;
create policy "document_settings_admin_write" on public.document_settings
  for all using (public.is_super_admin())
  with check (public.is_super_admin());

drop policy if exists "landing_portfolios_public_read" on public.landing_portfolios;
create policy "landing_portfolios_public_read" on public.landing_portfolios
  for select using (true);

drop policy if exists "landing_portfolios_admin_write" on public.landing_portfolios;
create policy "landing_portfolios_admin_write" on public.landing_portfolios
  for all using (public.is_super_admin())
  with check (public.is_super_admin());

drop policy if exists "workspace_chats_auth_all" on public.workspace_chats;
create policy "workspace_chats_auth_all" on public.workspace_chats
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "document_validations_auth_read" on public.document_validations;
create policy "document_validations_auth_read" on public.document_validations
  for select using (auth.role() = 'authenticated');

drop policy if exists "document_validations_staff_write" on public.document_validations;
create policy "document_validations_staff_write" on public.document_validations
  for all using (public.is_super_admin_or_secretary() or (public.current_client_brand() is null and auth.role() = 'authenticated'))
  with check (public.is_super_admin_or_secretary() or (public.current_client_brand() is null and auth.role() = 'authenticated'));

-- 16. Informasi Client: Rekomendasi & Monitoring per Klien
create table if not exists public.client_recommendations (
  id text primary key,
  client_id text not null default '',
  brand text not null,
  recommendation text not null,
  rec_date date not null default current_date,
  source text not null default 'Manual',
  pic_email text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_client_recommendations_brand on public.client_recommendations (lower(brand), rec_date desc);

create table if not exists public.client_monitoring (
  id text primary key,
  client_id text not null default '',
  brand text not null,
  metric_name text not null,
  metric_value text not null default '',
  mon_date date not null default current_date,
  source text not null default 'Manual',
  pic_email text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_client_monitoring_brand on public.client_monitoring (lower(brand), mon_date desc);

grant select, insert, update, delete on public.client_recommendations, public.client_monitoring to authenticated;
alter table public.client_recommendations enable row level security;
alter table public.client_monitoring enable row level security;

drop policy if exists "client_recommendations_read" on public.client_recommendations;
create policy "client_recommendations_read" on public.client_recommendations
  for select using (
    public.is_super_admin_or_secretary()
    or (public.current_client_brand() is not null and lower(brand) = lower(public.current_client_brand()))
    or (public.current_client_brand() is null and auth.role() = 'authenticated')
  );

drop policy if exists "client_recommendations_write" on public.client_recommendations;
create policy "client_recommendations_write" on public.client_recommendations
  for all using (
    public.is_super_admin()
    or (public.current_client_brand() is null and auth.role() = 'authenticated')
  )
  with check (
    public.is_super_admin()
    or (public.current_client_brand() is null and auth.role() = 'authenticated')
  );

drop policy if exists "client_monitoring_read" on public.client_monitoring;
create policy "client_monitoring_read" on public.client_monitoring
  for select using (
    public.is_super_admin_or_secretary()
    or (public.current_client_brand() is not null and lower(brand) = lower(public.current_client_brand()))
    or (public.current_client_brand() is null and auth.role() = 'authenticated')
  );

drop policy if exists "client_monitoring_write" on public.client_monitoring;
create policy "client_monitoring_write" on public.client_monitoring
  for all using (
    public.is_super_admin()
    or (public.current_client_brand() is null and auth.role() = 'authenticated')
  )
  with check (
    public.is_super_admin()
    or (public.current_client_brand() is null and auth.role() = 'authenticated')
  );

-- 17. Kalender Visit Lokasi (Terintegrasi dengan Kalender PIC & Klien)
create table if not exists public.visit_schedules (
  id text primary key,
  visit_date date not null,
  visit_time text not null default '10:00',
  brand text not null,
  client_id text not null default '',
  location text not null default '',
  pic_name text not null default '',
  pic_email text not null default '',
  purpose text not null default '',
  status text not null default 'YELLOW',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_visit_schedules_date on public.visit_schedules (visit_date, brand);
grant select, insert, update, delete on public.visit_schedules to authenticated;
alter table public.visit_schedules enable row level security;

drop policy if exists "visit_schedules_read" on public.visit_schedules;
create policy "visit_schedules_read" on public.visit_schedules
  for select using (
    public.is_super_admin()
    or (public.current_client_brand() is not null and lower(brand) = lower(public.current_client_brand()))
    or (public.current_client_brand() is null and auth.role() = 'authenticated')
  );

drop policy if exists "visit_schedules_write" on public.visit_schedules;
create policy "visit_schedules_write" on public.visit_schedules
  for all using (
    public.is_super_admin()
    or (public.current_client_brand() is null and auth.role() = 'authenticated')
  )
  with check (
    public.is_super_admin()
    or (public.current_client_brand() is null and auth.role() = 'authenticated')
  );

-- 18. Koleksi Tanda Tangan Digital per Akun (Dapat Ditambah, Dihapus, & Diterapkan ke Laporan/Surat)
create table if not exists public.user_signatures (
  id text primary key,
  owner_email text not null,
  label text not null default 'TTD Utama',
  signer_name text not null default '',
  signer_role text not null default '',
  signature_data_url text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_user_signatures_owner on public.user_signatures (lower(owner_email), is_default desc, updated_at desc);
grant select, insert, update, delete on public.user_signatures to authenticated;
alter table public.user_signatures enable row level security;

drop policy if exists "user_signatures_read" on public.user_signatures;
create policy "user_signatures_read" on public.user_signatures
  for select using (
    public.is_super_admin()
    or lower(owner_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    or auth.role() = 'authenticated'
  );

drop policy if exists "user_signatures_write" on public.user_signatures;
create policy "user_signatures_write" on public.user_signatures
  for all using (
    public.is_super_admin()
    or lower(owner_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  )
  with check (
    public.is_super_admin()
    or lower(owner_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

-- 19. Kontrol Sesi Multi-Device (Maksimal 3 Perangkat/Orang Aktif Bersamaan per Akun PIC/Internal)
create table if not exists public.portal_sessions (
  id text primary key,
  user_email text not null,
  device_id text not null,
  role text not null default 'PIC',
  user_agent text not null default '',
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create unique index if not exists idx_portal_sessions_user_device on public.portal_sessions (lower(user_email), device_id);
create index if not exists idx_portal_sessions_last_seen on public.portal_sessions (lower(user_email), last_seen_at desc);
grant select, insert, update, delete on public.portal_sessions to authenticated;
alter table public.portal_sessions enable row level security;

drop policy if exists "portal_sessions_self_or_admin" on public.portal_sessions;
create policy "portal_sessions_self_or_admin" on public.portal_sessions
  for all using (
    public.is_super_admin()
    or lower(user_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  )
  with check (
    public.is_super_admin()
    or lower(user_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

-- Enable Supabase Realtime Sync (Full Replica Identity + All Workspace Tables)
alter table public.app_users replica identity full;
alter table public.clients replica identity full;
alter table public.system_configs replica identity full;
alter table public.content_calendar replica identity full;
alter table public.visit_schedules replica identity full;
alter table public.media_assets replica identity full;
alter table public.portal_records replica identity full;
alter table public.subsidiaries replica identity full;
alter table public.client_incidents replica identity full;
alter table public.finance_records replica identity full;
alter table public.kol_details replica identity full;
alter table public.document_settings replica identity full;
alter table public.landing_portfolios replica identity full;
alter table public.workspace_chats replica identity full;
alter table public.document_validations replica identity full;
alter table public.client_recommendations replica identity full;
alter table public.client_monitoring replica identity full;
alter table public.user_signatures replica identity full;
alter table public.portal_sessions replica identity full;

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




