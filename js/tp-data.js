/* =========================================================
   PORTAL TRANSPARANSI v3 — Data awal, peran, dan penyimpanan
   Front-end prototipe: login dan sesi di browser (localStorage).
   Jabatan PIC: PIC_ASSIGN. Brand klien: CLIENT_BRANDS (js/data.js).
   ========================================================= */

const TP_KEY = 'muda_tp_v5'
const TP_BRANDS = ['Alto', 'Nea Beauty', 'Milkypedia', 'Trily']
const TP_PRODUCTS = {
  Alto: ['Alto Urban Backpack'],
  'Nea Beauty': ['Barrier Repair Serum', 'Daily Sunscreen SPF 50'],
  Milkypedia: ['Milkypedia Original 250 ml'],
  Trily: ['Trily Teh Daun Kelor'],
}
function tpNormClientName(v) {
  if (typeof PortalSchema !== 'undefined' && typeof PortalSchema.normalizeClientName === 'function') {
    return PortalSchema.normalizeClientName(v)
  }
  const s = String(v || '').trim()
  return /^nea\s*beauty$/i.test(s) ? 'Nea Beauty' : s
}
function tpClientNames() {
  const out = [...TP_BRANDS]
  try {
    if (typeof EXT !== 'undefined' && EXT) {
      ;(EXT.customClients || []).forEach((c) => { const n = tpNormClientName(c); if (n && !out.includes(n)) out.push(n) })
      Object.keys(EXT.clientProfiles || {}).forEach((c) => { const n = tpNormClientName(c); if (n && !out.includes(n)) out.push(n) })
    }
  } catch (e) { /* abaikan saat inisialisasi awal */ }
  return out
}
const TP_LIVE_PLAT = ['TikTok Live', 'Shopee Live']
const TP_POST_PLAT = ['Instagram', 'TikTok', 'YouTube']
const TP_FORMATS = ['Video', 'Foto/Feed Instagram', 'Story', 'Reels', 'Carousel', 'Live']
const TP_PILLARS = ['Awareness', 'Promotion', 'Engagement', 'Branding', 'Education']
const TP_CAL_STATUS = {
  GREEN: 'Selesai / Tayang tepat waktu',
  YELLOW: 'Tertunda / Terjadwal',
  RED: 'Dibatalkan / Tidak tayang',
  tayang: 'Selesai / Tayang tepat waktu',
  terjadwal: 'Terjadwal',
  draft: 'Draf / Tertunda',
}
const TP_PERIODS = [['ALL', 'Keseluruhan'], ['3M', '3 bulan terakhir'], ['6M', '6 bulan terakhir']]

const TP_KLIEN_DESC = 'Memantau kinerja klien sendiri, menulis target dan arahan, lalu menyetujui dan mengunci laporan.'

/* Hak akses per jabatan */
/* Setiap PIC mengelola datanya sendiri (pic_email). Direktur (SUPER_ADMIN) melihat semua. Klien melihat data klien sendiri. */
const TP_CAPS = {
  konten: ['pic_konten'],
  followers: ['pic_konten'],
  uploadVideo: ['pic_konten', 'talent_video'],
  uploads: ['direktur', 'manajer', 'pic_konten', 'pic_desain', 'talent_video', 'admin_handling'],
  materi: ['pic_desain'],
  live: ['pic_live'],
  kol: ['pic_kol'],
  incident: ['pic_live'],
  risk: ['manajer'],
  kalender: ['direktur', 'manajer', 'admin_handling', 'pic_konten', 'pic_live', 'talent_video', 'pic_kol', 'pic_desain', 'pic_mc', 'klien'],
  plannerShare: ['direktur', 'manajer', 'admin_handling', 'pic_konten', 'pic_live', 'talent_video', 'pic_kol', 'pic_desain', 'pic_mc'],
  visit: ['direktur', 'manajer', 'admin_handling', 'pic_konten', 'pic_live', 'talent_video', 'pic_kol', 'pic_desain', 'pic_mc'],
  infoclient: ['direktur', 'pic_mc', 'klien'],
  chat: ['direktur', 'sekretaris', 'manajer', 'pic_konten', 'pic_desain', 'pic_live', 'talent_video', 'pic_kol', 'pic_mc', 'admin_handling', 'klien'],
  validasi: ['direktur', 'sekretaris', 'manajer', 'pic_konten', 'pic_desain', 'pic_live', 'talent_video', 'pic_kol', 'pic_mc', 'admin_handling'],
  talentVideo: ['talent_video'],
  plannerConfig: ['direktur', 'manajer'],
  adminSettings: ['direktur'],
  annualRefresh: ['direktur'],
  claimAdd: ['manajer'],
  approve: ['klien'],
  client: ['klien'],
  export: ['direktur', 'sekretaris', 'pic_konten', 'pic_live', 'pic_kol', 'pic_mc', 'klien'],
}

const TP_INC = {
  ai_sensitivity: { label: 'Sensitivitas AI platform', help: 'Sistem platform menandai ucapan atau visual sebagai berisiko, padahal kontennya aman.' },
  claim_boundary: { label: 'Kata klaim produk', help: 'Ucapan host melewati batas klaim yang sudah disepakati bersama klien.' },
  human_error: { label: 'Kesalahan teknis / manusia', help: 'Masalah siaran, jaringan, atau kelalaian saat live.' },
}
const TP_RISK = {
  green: { label: 'Aman', text: 'Akun berjalan normal. Siaran boleh dilanjutkan sesuai jadwal.', score: 94 },
  yellow: { label: 'Waspada', text: 'Ada sinyal sensitif. Evaluasi naskah dan kata klaim sebelum siaran berikutnya.', score: 76 },
  red: { label: 'Kritis', text: 'Risiko banned tinggi. Hentikan siaran sementara dan kembalikan pengelolaan ke klien.', score: 48 },
}

/* Kolom yang bisa diisi. who: 'PIC' = diisi tim (sesuai hak), 'CLIENT' = diisi klien */
const TP_FIELDS = {
  liveSessions: [
    { k: 'date', l: 'Tanggal siaran', t: 'date', r: 1, who: 'PIC' },
    { k: 'brand', l: 'Klien', t: 'select', o: TP_BRANDS, who: 'PIC' },
    { k: 'platform', l: 'Platform', t: 'select', o: TP_LIVE_PLAT, who: 'PIC' },
    { k: 'durationMinutes', l: 'Durasi (menit)', t: 'num', who: 'PIC' },
    { k: 'views', l: 'Total penonton (views)', t: 'num', hint: 'Berapa kali siaran ditonton. Salin dari dasbor platform.', who: 'PIC' },
    { k: 'peakViewers', l: 'Penonton terbanyak sekaligus', t: 'num', who: 'PIC' },
    { k: 'productClicks', l: 'Klik produk', t: 'num', who: 'PIC' },
    { k: 'addToCart', l: 'Masuk keranjang', t: 'num', who: 'PIC' },
    { k: 'orders', l: 'Jumlah pesanan', t: 'num', who: 'PIC' },
    { k: 'status', l: 'Status', t: 'select', o: [['scheduled', 'Terjadwal (belum tayang)'], ['recap', 'Proses rekap (siap ditinjau klien)']], who: 'PIC' },
    { k: 'picNote', l: 'Catatan evaluasi PIC', t: 'textarea', who: 'PIC' },
    { k: 'clientTargetPromo', l: 'Target & promo untuk siaran ini', t: 'textarea', hint: 'Target penjualan, voucher, atau bundle yang berlaku.', who: 'CLIENT' },
  ],
  postMetrics: [
    { k: 'date', l: 'Tanggal tayang', t: 'date', r: 1, who: 'PIC' },
    { k: 'brand', l: 'Klien', t: 'select', o: TP_BRANDS, who: 'PIC' },
    { k: 'format', l: 'Jenis unggahan', t: 'select', o: TP_FORMATS, who: 'PIC' },
    { k: 'platform', l: 'Platform', t: 'select', o: TP_POST_PLAT, who: 'PIC' },
    { k: 'contentPillar', l: 'Pilar konten', t: 'select', o: TP_PILLARS, who: 'PIC' },
    { k: 'title', l: 'Judul / tema konten', t: 'text', r: 1, who: 'PIC' },
    { k: 'views', l: 'Views', t: 'num', who: 'PIC' },
    { k: 'likes', l: 'Like', t: 'num', who: 'PIC' },
    { k: 'comments', l: 'Comment', t: 'num', who: 'PIC' },
    { k: 'shares', l: 'Share', t: 'num', who: 'PIC' },
    { k: 'subscribes', l: 'Subscribe', t: 'num', hint: 'Isi untuk format Video. Untuk Foto/Feed dan Story isi 0.', who: 'PIC' },
    { k: 'picNote', l: 'Catatan evaluasi PIC', t: 'textarea', who: 'PIC' },
    { k: 'clientFeedback', l: 'Arahan untuk konten berikutnya', t: 'textarea', hint: 'Masukan tentang gaya, tema, atau format.', who: 'CLIENT' },
  ],
  kolCampaigns: [
    { k: 'brand', l: 'Klien', t: 'select', o: TP_BRANDS, who: 'PIC' },
    { k: 'productName', l: 'Nama produk', t: 'text', r: 1, who: 'PIC' },
    { k: 'kreator', l: 'Nama asli kreator', t: 'text', r: 1, who: 'PIC' },
    { k: 'kolName', l: 'Akun kreator (@)', t: 'text', r: 1, who: 'PIC' },
    { k: 'postDate', l: 'Tanggal tayang', t: 'date', r: 1, who: 'PIC' },
    { k: 'views', l: 'Jangkauan unik (reach)', t: 'num', who: 'PIC' },
    { k: 'productLinkClicks', l: 'Klik tautan produk', t: 'num', who: 'PIC' },
    { k: 'awarenessScore', l: 'Skor awareness (1 sampai 10)', t: 'num', max: 10, who: 'PIC' },
    { k: 'picNote', l: 'Catatan PIC', t: 'textarea', who: 'PIC' },
    { k: 'clientFeedback', l: 'Penilaian & arahan klien', t: 'textarea', who: 'CLIENT' },
  ],
  scheduledPosts: [
    { k: 'brand', l: 'Klien', t: 'select', o: TP_BRANDS, r: 1, who: 'PIC' },
    { k: 'date', l: 'Tanggal Tayang', t: 'date', r: 1, who: 'PIC' },
    { k: 'deadline', l: 'Batas Waktu (Deadline)', t: 'date', who: 'PIC', hint: 'Opsional. Terintegrasi langsung ke Kalender.' },
    { k: 'time', l: 'Jam Posting', t: 'time', r: 1, who: 'PIC' },
    { k: 'content_pillar', l: 'Pilar Konten (Content Pillar)', t: 'select', o: TP_PILLARS, r: 1, who: 'PIC' },
    { k: 'title', l: 'Judul Konten', t: 'text', r: 1, who: 'PIC', hint: 'Contoh: Tutorial serum pagi untuk kulit sensitif.' },
    { k: 'content_type', l: 'Jenis / Format Konten', t: 'select', o: TP_FORMATS, r: 1, who: 'PIC' },
    { k: 'platforms', l: 'Platform Publikasi (Multi-pilih)', t: 'multicheck', o: ['Facebook', 'Instagram', 'YouTube', 'LinkedIn', 'Threads', 'X', 'TikTok'], r: 1, who: 'PIC', hint: 'Pilih satu atau lebih platform tempat konten ini dipublikasikan.' },
    { k: 'concept', l: 'Contoh Konsep / Alur Konten', t: 'textarea', who: 'PIC', hint: 'Hook pembuka, visual scene, CTA, atau contoh alur konten untuk tim kreatif & desain.' },
    { k: 'manager_reference', l: 'Referensi dari Manajer Operasional', t: 'textarea', who: 'PIC', hint: 'Arahan visual atau referensi spesifik dari Manajer Operasional.' },
    { k: 'caption', l: 'Caption / Catatan PIC', t: 'textarea', r: 1, who: 'PIC', hint: 'Tulis draf caption lengkap atau catatan jadwal untuk dibaca tim & klien.' },
    { k: 'hashtags', l: 'Hashtags', t: 'text', who: 'PIC', hint: 'Contoh: #MudaGroup #SkincareRutin #PromoBulanIni' },
    { k: 'reference_link', l: 'URL', t: 'text', who: 'PIC', hint: 'Opsional (diawali https://). Atau unggah berkas lampiran media di bawah.' },
    { k: 'status', l: 'Status', t: 'select', o: [['YELLOW', 'Tertunda / Terjadwal (Kuning)'], ['GREEN', 'Selesai / Tayang tepat waktu (Hijau)'], ['RED', 'Dibatalkan / Tidak tayang (Merah)']], who: 'PIC' },
  ],
  brandFollowers: [
    { k: 'brand', l: 'Klien', t: 'select', o: TP_BRANDS, who: 'PIC' },
    { k: 'month', l: 'Bulan', t: 'text', r: 1, hint: 'Format YYYY-MM, mis. 2026-11.', who: 'PIC' },
    { k: 'followers', l: 'Jumlah followers di akhir bulan', t: 'num', r: 1, who: 'PIC' },
  ],
}

/* ---------- Data bersih (diisi langsung dari Supabase atau input PIC) ---------- */
const KOL_NAMES = {}
const TP_OWNER_EMAIL = {
  direktur: 'ariqoh@direktur.id',
  sekretaris: 'sekretaris@upsociety.id',
  manajer: 'okta@manajemen.id',
  pic_konten: 'samudra@konten.id',
  pic_desain: 'arofi@desain.id',
  pic_live: 'rizky@live.id',
  talent_video: 'dinda@talentvideo.id',
  pic_kol: 'faiza@kol.id',
  pic_mc: 'nadia@mc.id',
  admin_handling: 'bagas@admin.id',
}

function tpDefaultAppUsers() {
  return [
    { email: 'ariqoh@direktur.id', name: 'Ariqoh', full_name: 'Ariqoh Salma', employee_id: 'MG-DIR-001', avatar_url: '', bio: '', wa_number: '6288991783835', role: 'SUPER_ADMIN', portal_role_id: 'direktur', brand: null, client_id: '', position_title: 'Direktur Utama', allowed_submenus: [], active: true },
    { email: 'sekretaris@upsociety.id', name: 'Sekretaris', full_name: 'Sekretaris Perusahaan', employee_id: 'MG-SEK-001', avatar_url: '', bio: '', wa_number: '', role: 'SEKRETARIS', portal_role_id: 'sekretaris', brand: null, client_id: '', position_title: 'Sekretaris', allowed_submenus: [], active: true },
    { email: 'okta@manajemen.id', name: 'Okta', full_name: 'Okta', employee_id: '', avatar_url: '', bio: '', wa_number: '', role: 'MANAJER_OPERASIONAL', portal_role_id: 'manajer', brand: null, client_id: '', position_title: 'Manajer Operasional', allowed_submenus: [], active: true },
    { email: 'samudra@konten.id', name: 'Samudra', full_name: 'Samudra', employee_id: '', avatar_url: '', bio: '', wa_number: '', role: 'CONTENT_CREATOR', portal_role_id: 'pic_konten', brand: null, client_id: '', position_title: 'Content Creator', allowed_submenus: [], active: true },
    { email: 'arofi@desain.id', name: 'Arofi', full_name: 'Arofi', employee_id: '', avatar_url: '', bio: '', wa_number: '', role: 'GRAPHIC_DESIGN', portal_role_id: 'pic_desain', brand: null, client_id: '', position_title: 'Graphic Design', allowed_submenus: [], active: true },
    { email: 'rizky@live.id', name: 'Rizky', full_name: 'Rizky', employee_id: '', avatar_url: '', bio: '', wa_number: '', role: 'LIVE', portal_role_id: 'pic_live', brand: null, client_id: '', position_title: 'PIC Live', allowed_submenus: [], active: true },
    { email: 'dinda@talentvideo.id', name: 'Dinda', full_name: 'Dinda', employee_id: '', avatar_url: '', bio: '', wa_number: '', role: 'CONTENT_CREATOR', portal_role_id: 'talent_video', brand: null, client_id: '', position_title: 'Talent Video', allowed_submenus: [], active: true },
    { email: 'faiza@kol.id', name: 'Faiza', full_name: 'Faiza', employee_id: '', avatar_url: '', bio: '', wa_number: '', role: 'KOL', portal_role_id: 'pic_kol', brand: null, client_id: '', position_title: 'PIC KOL', allowed_submenus: [], active: true },
    { email: 'nadia@mc.id', name: 'Nadia', full_name: 'Nadia', employee_id: '', avatar_url: '', bio: '', wa_number: '', role: 'MARCOM', portal_role_id: 'pic_mc', brand: null, client_id: '', position_title: 'PIC Marketing Communication', allowed_submenus: [], active: true },
    { email: 'bagas@admin.id', name: 'Bagas', full_name: 'Bagas', employee_id: '', avatar_url: '', bio: '', wa_number: '', role: 'ADMIN_HANDLING', portal_role_id: 'admin_handling', brand: null, client_id: '', position_title: 'Admin Handling', allowed_submenus: [], active: true },
    { email: 'klien.alto@demo.test', name: 'Klien Alto', full_name: 'Klien Alto', employee_id: '', avatar_url: '', bio: '', wa_number: '6281200000001', role: 'Client', portal_role_id: 'klien', brand: 'Alto', client_id: 'alto', position_title: 'Klien (Alto)', allowed_submenus: [], active: true },
    { email: 'klien.nea@demo.test', name: 'Klien Nea Beauty', full_name: 'Klien Nea Beauty', employee_id: '', avatar_url: '', bio: '', wa_number: '6281200000002', role: 'Client', portal_role_id: 'klien', brand: 'Nea Beauty', client_id: 'nea-beauty', position_title: 'Klien (Nea Beauty)', allowed_submenus: [], active: true },
  ]
}

function tpDefaultSystemConfigs() {
  return {
    navOrder: ['ringkasan', 'konten', 'video', 'live', 'kol', 'aset', 'materi', 'kalender', 'visit', 'uploads', 'risiko', 'riwayat', 'pantau', 'infoclient', 'dataklien', 'karyawan', 'bayar', 'pph', 'surat', 'validasi', 'chat', 'pengaturan', 'admin'],
    navOverrides: {},
    dashboardWidgets: [
      { id: 'kpi', label: 'Ringkasan Kinerja & KPI', enabled: true },
      { id: 'followers', label: 'Pertumbuhan Followers Klien', enabled: true },
      { id: 'summary_chart', label: 'Grafik Ringkas & Insiden', enabled: true },
    ],
    customSubmenus: [],
  }
}

function tpSeed() {
  return {
    v: 5,
    liveSessions: [],
    postMetrics: [],
    kolCampaigns: [],
    kolDetails: [],
    brandFollowers: [],
    scheduledPosts: [],
    visitSchedules: [],
    designAssets: [],
    uploads: [],
    workspaceChats: [],
    documentValidations: [],
    userSignatures: [],
    plannerConfig: tpDefaultPlannerConfig(),
    accountRisk: { level: 'green', score: 100, platform: '', updatedAt: '', reason: '' },
    claimRules: [],
    incidentTickets: [],
    commentThreads: [],
    activityLogs: [],
    appUsers: tpDefaultAppUsers(),
    systemConfigs: tpDefaultSystemConfigs(),
  }
}

function tpDefaultPlannerConfig() {
  return {
    enabled: false,
    startDate: '',
    maxDate: '',
    autoLock: true,
    note: '',
    updatedBy: '',
    updatedAt: '',
    links: [],
  }
}

function tpLoad() {
  try {
    const raw = localStorage.getItem(TP_KEY)
    if (raw) {
      const d = JSON.parse(raw)
      if (d && d.v === 5) {
        if (!d.plannerConfig || typeof d.plannerConfig !== 'object') d.plannerConfig = tpDefaultPlannerConfig()
        if (!Array.isArray(d.plannerConfig.links)) d.plannerConfig.links = []
        if (!Array.isArray(d.uploads)) d.uploads = []
        if (!Array.isArray(d.visitSchedules)) d.visitSchedules = []
        if (!Array.isArray(d.kolDetails)) d.kolDetails = []
        if (!Array.isArray(d.workspaceChats)) d.workspaceChats = []
        if (!Array.isArray(d.documentValidations)) d.documentValidations = []
        if (!Array.isArray(d.userSignatures)) d.userSignatures = []
        if (!Array.isArray(d.appUsers) || !d.appUsers.length) d.appUsers = tpDefaultAppUsers()
        if (!d.systemConfigs || typeof d.systemConfigs !== 'object') d.systemConfigs = tpDefaultSystemConfigs()
        if (!Array.isArray(d.systemConfigs.navOrder) || !d.systemConfigs.navOrder.length) {
          d.systemConfigs.navOrder = tpDefaultSystemConfigs().navOrder.slice()
        } else if (!d.systemConfigs.navOrder.includes('visit')) {
          const kIdx = d.systemConfigs.navOrder.indexOf('kalender')
          if (kIdx >= 0) d.systemConfigs.navOrder.splice(kIdx + 1, 0, 'visit')
          else d.systemConfigs.navOrder.push('visit')
        }
        if (!Array.isArray(d.systemConfigs.dashboardWidgets)) d.systemConfigs.dashboardWidgets = tpDefaultSystemConfigs().dashboardWidgets
        if (!Array.isArray(d.systemConfigs.customSubmenus)) d.systemConfigs.customSubmenus = []
        const stampCols = ['liveSessions', 'postMetrics', 'kolCampaigns', 'brandFollowers', 'scheduledPosts', 'designAssets', 'incidentTickets', 'uploads']
        stampCols.forEach((c) => {
          if (Array.isArray(d[c])) {
            d[c].forEach((it) => {
              if (it && it.brand) it.brand = tpNormClientName(it.brand)
              if (it && !it.pic_email && it.owner && TP_OWNER_EMAIL[it.owner]) it.pic_email = TP_OWNER_EMAIL[it.owner]
              if (it && !it.created_at) it.created_at = it.date ? it.date + 'T09:00:00.000Z' : new Date().toISOString()
            })
          }
        })
        d.appUsers.forEach((u) => {
          if (u && u.brand) u.brand = tpNormClientName(u.brand)
          if (u && String(u.email || '').toLowerCase() === 'ariqoh@direktur.id') {
            if (!u.full_name) u.full_name = 'Ariqoh Salma'
            if (!u.employee_id) u.employee_id = 'MG-DIR-001'
          }
        })
        return d
      }
    }
  } catch (e) { /* data rusak: mulai baru */ }
  return tpSeed()
}
function tpSave() {
  try {
    localStorage.setItem(TP_KEY, JSON.stringify(TP))
    if (typeof window !== 'undefined' && window.SBDB && typeof window.SBDB.queueSync === 'function') {
      window.SBDB.queueSync('tp')
    }
  } catch (e) {
    toast('Penyimpanan browser penuh. Data hanya berlaku sampai halaman ditutup.')
  }
}
window.tpReloadFromStorage = function () {
  TP = tpLoad()
  return TP
}


/* Anak perusahaan di halaman Daftar / Masuk (#/peran). Upsociety menuju pilihan peran internal, sedangkan Econ dan Beerdy mempertahankan tautan situs sebelumnya. */
const TP_SUBS = [
  { id: 'upsociety', name: 'Upsociety', mark: 'U', logo: 'brand/logo-upsociety.png', darkBadge: false, desc: 'Social Media Specialist: pengelolaan media sosial klien, perusahaan, dan kreator.', active: true, href: '#/peran/upsociety', linkLabel: 'Masuk' },
  { id: 'econ', name: 'Econ', mark: 'E', logo: 'logos/sub-econ-navy.png', darkBadge: false, desc: '', active: false, href: 'https://miduconnect.rf.gd/volunteer-submission/', linkLabel: 'Kunjungi situs', ext: true },
  { id: 'beerdy', name: 'Beerdy', mark: 'B', logo: '/public/assets/aistudio/20261130_011638_9df387d6.png', darkBadge: true, desc: 'Digital management tools and ecosystem.', active: false, href: 'https://beerdy.my.id/mitra', linkLabel: 'Kunjungi situs', ext: true },
  { id: 'mipo', name: 'Mipo', mark: 'M', logo: 'logos/sub-mipo-navy.png', darkBadge: false, desc: '', active: false },
]
