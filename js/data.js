/* Data konten situs. Edit teks, harga, dan daftar di file ini. */
const navItems = [
  { label: 'Halaman utama', href: '#beranda' },
  { label: 'Tentang kami', href: '#tentang' },
  { label: 'Layanan', href: '#layanan' },
  { label: 'Portofolio', href: '#portofolio' },
  { label: 'Kontak', href: '#/kontak' },
]

const clients = [
  { name: 'Nea Beauty', src: 'clients/neabeauty.png', cls: 'h-9 sm:h-11' },
  { name: 'Alto', src: 'clients/alto.png', cls: 'h-6 sm:h-8' },
  { name: 'Kominfo', src: '/public/assets/aistudio/logo-kominfo_869d4e21.png', cls: 'h-10 sm:h-11' },
  { name: 'Milkypedia', src: '/public/assets/aistudio/logo_milkypedia_077c5546.jpg', cls: 'h-16 sm:h-[72px] mix-blend-multiply' },
  { name: 'Kabupaten Mojokerto', src: '/public/assets/aistudio/logo_mojokerto_45c6c49f.png', cls: 'h-10 sm:h-12' },
  { name: 'Trily', src: 'clients/trily.png', cls: 'h-10 sm:h-11' },
  { name: 'Intowncell', src: 'clients/intowncell.png', cls: 'h-9 sm:h-11' },
]

// Panel layanan memotong satu gambar ilustrasi (3 panel vertikal)

const services = [
  {
    slug: 'creative-digital-agency',
    title: 'CREATIVE & DIGITAL AGENCY',
    desc: 'Solusi strategi pemasaran dan branding menyeluruh untuk membangun citra bisnis, mengoptimalkan biaya promosi, dan meningkatkan penjualan secara terukur.',
    top: '-24.63%',
    intro: 'Kami menggabungkan riset pasar, kreativitas, dan data untuk membangun brand yang dikenal, dipercaya, dan mendorong penjualan. Dari identitas visual sampai kampanye digital, semuanya dirancang selaras dan terukur.',
    scope: [
      { title: 'Strategi & Branding', text: 'Riset audiens, positioning, tone of voice, dan identitas visual (logo, palet, panduan brand).' },
      { title: 'Kampanye Digital', text: 'Perencanaan dan eksekusi iklan berbayar, SEO, dan promosi lintas kanal dengan target yang jelas.' },
      { title: 'Produksi Konten', text: 'Desain grafis, foto, video pendek, dan copywriting untuk berbagai kebutuhan promosi.' },
      { title: 'Analitik & Laporan', text: 'Pemantauan performa dan laporan bulanan agar anggaran promosi dioptimalkan.' },
    ],
    steps: [
      { title: 'Discovery', text: 'Diskusi tujuan bisnis, audiens, dan kompetitor.' },
      { title: 'Strategi', text: 'Penyusunan konsep kreatif dan rencana kampanye.' },
      { title: 'Eksekusi', text: 'Produksi materi dan peluncuran kampanye.' },
      { title: 'Evaluasi', text: 'Analisis hasil dan optimasi berkelanjutan.' },
    ],
    results: ['Citra brand yang konsisten di semua kanal', 'Biaya promosi lebih efisien', 'Peningkatan penjualan yang terukur', 'Aset kreatif siap pakai jangka panjang'],
    forWho: 'Perusahaan, UMKM, dan agensi yang ingin membangun atau menyegarkan brand.',
    duration: '2 s.d. 6 minggu',
  },
  {
    slug: 'digital-platform',
    title: 'DIGITAL PLATFORM',
    desc: 'Pengembangan platform digital interaktif dan edukatif untuk memperluas jangkauan komunitas, program sosial, maupun kebutuhan bisnis modern.',
    top: '-146.94%',
    intro: 'Kami merancang dan membangun website, aplikasi, dan portal digital yang mudah dipakai, aman, dan siap tumbuh. Cocok untuk komunitas, program edukasi, maupun layanan bisnis.',
    scope: [
      { title: 'Website & Landing Page', text: 'Situs profil, katalog, dan halaman kampanye yang cepat dan responsif di semua perangkat.' },
      { title: 'Aplikasi & Portal', text: 'Platform web interaktif seperti portal komunitas, e-learning, dan sistem pendaftaran.' },
      { title: 'Desain UI/UX', text: 'Riset pengguna, wireframe, prototipe, dan desain antarmuka yang konsisten.' },
      { title: 'Pemeliharaan', text: 'Pembaruan, pemantauan keamanan, dan dukungan teknis setelah peluncuran.' },
    ],
    steps: [
      { title: 'Analisis Kebutuhan', text: 'Menentukan fitur utama dan alur pengguna.' },
      { title: 'Desain', text: 'Wireframe dan prototipe untuk disetujui bersama.' },
      { title: 'Pengembangan', text: 'Pembuatan platform dengan pengujian berkala.' },
      { title: 'Peluncuran', text: 'Deploy, pelatihan admin, dan dukungan awal.' },
    ],
    results: ['Jangkauan komunitas lebih luas', 'Pengalaman pengguna yang mudah dan nyaman', 'Platform aman dan mudah dikembangkan', 'Dokumentasi dan pelatihan untuk tim Anda'],
    forWho: 'Komunitas, lembaga pendidikan, program sosial, dan bisnis yang butuh kehadiran digital.',
    duration: '6 s.d. 12 minggu',
  },
  {
    slug: 'media-sosial-konten',
    title: 'MEDIA SOSIAL & KONTEN',
    desc: 'Pengelolaan media sosial profesional agar klien tampil konsisten, berinteraksi dengan audiens, dan mencapai tujuan pemasaran secara efektif.',
    top: '-270%',
    intro: 'Layanan profesional untuk mengelola dan mengembangkan media sosial klien, perusahaan, atau individu. Kami membangun citra positif, meningkatkan interaksi, dan mengarahkannya ke tujuan pemasaran.',
    scope: [
      { title: 'Perencanaan Konten', text: 'Kalender editorial bulanan, pilar konten, dan arahan visual yang selaras dengan klien.' },
      { title: 'Produksi & Publikasi', text: 'Desain, video pendek, caption, dan penjadwalan unggahan di platform pilihan Anda.' },
      { title: 'Manajemen Komunitas', text: 'Membalas komentar dan pesan, serta menjaga interaksi positif dengan audiens.' },
      { title: 'Iklan & Laporan', text: 'Pengelolaan iklan sosial berbayar dan laporan performa bulanan.' },
    ],
    steps: [
      { title: 'Audit Akun', text: 'Evaluasi kondisi akun dan kompetitor saat ini.' },
      { title: 'Rencana Konten', text: 'Menyusun pilar dan jadwal publikasi.' },
      { title: 'Produksi', text: 'Membuat dan mempublikasikan konten rutin.' },
      { title: 'Optimasi', text: 'Membaca data lalu menyempurnakan strategi.' },
    ],
    results: ['Tampilan akun yang konsisten dan profesional', 'Interaksi dan pengikut yang tumbuh', 'Waktu Anda bebas dari urusan konten harian', 'Laporan yang jelas tiap bulan'],
    forWho: 'Klien, perusahaan, UMKM, dan figur publik yang ingin aktif tanpa harus mengelola sendiri.',
    duration: 'Kontrak bulanan',
  },
]

const brands = [
  { slug: 'milkypedia', name: 'Milkypedia', logo: 'logos/milkypedia.png', category: 'Minuman & Kuliner', handle: '@milkypedia.id', base: 5200, growth: 1.9, seed: 3, about: 'Klien susu segar dengan maskot sapi yang ceria. Fokus kampanye pada konten edukasi gizi dan visual karakter untuk membangun kedekatan dengan audiens muda.' },
  { slug: 'alto', name: 'Alto', logo: 'logos/alto.png', category: 'Fashion & Gaya Hidup', handle: '@alto.official', base: 7800, growth: 1.3, seed: 7, about: 'Klien dengan identitas tegas dan modern. Kampanye menonjolkan konsistensi visual, kolaborasi, dan konten produk yang rapi.' },
  { slug: 'neabeauty', name: 'Nea Beauty', logo: 'logos/neabeauty.png', category: 'Kecantikan', handle: '@neabeauty.id', base: 4300, growth: 2.2, seed: 11, about: 'Klien kecantikan dengan nuansa elegan. Strategi konten berfokus pada tutorial, ulasan produk, dan testimoni pelanggan.' },
  { slug: 'trily', name: 'Trily', logo: 'logos/trily.png', category: 'Produk Alami', handle: '@trily.co', base: 3600, growth: 1.6, seed: 5, about: 'Klien produk alami dengan identitas daun yang minimalis. Konten menonjolkan cerita bahan, proses, dan gaya hidup sehat.' },
  { slug: 'intowncell', name: 'Intowncell', logo: 'logos/intowncell.png', category: 'Teknologi & Gadget', handle: '@intowncell', base: 6100, growth: 1.1, seed: 13, about: 'Toko gadget dan layanan seluler. Kampanye menekankan promo, tips penggunaan perangkat, dan konten unboxing.' },
  { slug: 'kominfo', name: 'Kominfo', logo: 'logos/kominfo.png', category: 'Lembaga Publik', handle: '@kemenkominfo', base: 9800, growth: 0.8, seed: 17, about: 'Kampanye komunikasi publik untuk literasi digital. Fokus pada infografis, edukasi, dan penyebaran informasi yang mudah dibagikan.' },
]

const postImages = ['posts/post-1.jpg', 'posts/post-2.jpg', 'posts/post-3.jpg']

const ranges = [
  { id: '1b', label: '1 Bulan', long: '1 bulan terakhir', points: 30, unit: 'Hari' },
  { id: '3b', label: '3 Bulan', long: '3 bulan terakhir', points: 12, unit: 'Minggu' },
  { id: '1t', label: '1 Tahun', long: '1 tahun terakhir', points: 12, unit: 'Bulan' },
]
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

function buildSeries(b, r) {
  const cfg = ranges.find((x) => x.id === r)
  const scale = r === '1b' ? 1 : r === '3b' ? 7 : 30
  const total = r === '1t' ? 1 : r === '3b' ? 0.55 : 0.22
  const now = new Date()
  return Array.from({ length: cfg.points }, (_, i) => {
    const t = i / (cfg.points - 1)
    const wave = Math.sin((i + b.seed) * 1.7) * 0.07 + Math.cos((i * b.seed) * 0.9) * 0.04
    const lift = 1 + b.growth * total * t * (1 + wave)
    const views = Math.round(b.base * scale * lift)
    const reach = Math.round(views * (0.62 + t * 0.06))
    const visits = Math.round(views * (0.085 + t * 0.012) * (1 + wave / 2))
    let label = `${i + 1}`
    if (r === '1t') label = monthNames[(now.getMonth() - (cfg.points - 1 - i) + 24) % 12]
    if (r === '3b') label = `M${i + 1}`
    if (r === '1b') label = `${i + 1}`
    return { label, views, reach, visits }
  })
}

const avg = (xs) => xs.reduce((a, c) => a + c, 0) / xs.length
const growthPct = (xs) => {
  const n = Math.max(2, Math.round(xs.length / 4))
  return ((avg(xs.slice(-n)) - avg(xs.slice(0, n))) / avg(xs.slice(0, n))) * 100
}
const nf = new Intl.NumberFormat('id-ID')
const compact = (n) => (n >= 1e9 ? `${(n / 1e9).toFixed(1)} M` : n >= 1e6 ? `${(n / 1e6).toFixed(1)} jt` : n >= 1e3 ? `${(n / 1e3).toFixed(1)} rb` : `${n}`).replace('.', ',')

/* Anak perusahaan & entitas. Deskripsi mengikuti layanan yang terkonfirmasi dari materi PDF dan brief proyek. */
const MG_FRONT_KEY = 'muda_front_v1'
const MG_SUBS_KEY = 'muda_subs_v1'
const MG_FRONT_DEFAULT = {
  heroKicker: 'Agensi Pemasaran Digital & Teknologi',
  heroHeadline: 'Klien yang Kuat Dibangun dengan Strategi Terukur',
  heroSubtitle: 'Muda Group membantu bisnis tumbuh secara online melalui pengelolaan media sosial, produksi konten kreatif, SEO, iklan berbayar, dan pengembangan platform digital.',
  ctaPrimary: 'Mulai Booking Jasa',
  ctaSecondary: 'Lihat Portofolio',
  heroThumb: 'hero-team-transparent.png',
  aboutTitle: 'Tentang Muda Group',
  aboutSubtitle: 'Menghadirkan solusi pemasaran digital, manajemen media sosial, dan teknologi bisnis yang berdampak nyata.',
  aboutThumb: '/src/assets/images/about_creative_team_1796360889479.jpg',
  visi: 'Menjadi perusahaan teknologi adidaya global yang unggul, inovatif, dan berlandaskan nilai-nilai keimanan serta kemanusiaan, untuk menghadirkan kemajuan dan kebermanfaatan bagi mitra, masyarakat, dan lingkungan.',
  marqueeClients: clients.map((c, idx) => ({
    id: 'mq-' + String(c.name || idx).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name: c.name,
    logo_url: c.src,
    cls: c.cls || 'h-9 sm:h-11',
    is_active: true,
  })),
}

const subsidiaries = [
  { id: 'upsociety', name: 'Upsociety', logo: 'brand/logo-upsociety.png', logoH: 'h-6', desc: 'Social media specialist: pengelolaan media sosial klien, perusahaan, dan kreator.', is_active: true, sort_order: 1 },
  { id: 'beerdy', name: 'Beerdy', logo: '/public/assets/aistudio/20261130_011638_9df387d6.png', darkBadge: true, desc: 'Digital management tools and ecosystem.', href: 'http://beerdy.my.id/', linkLabel: 'Kunjungi situs', ext: true, is_active: true, sort_order: 2 },
  { id: 'econ', name: 'Econ', logo: 'logos/sub-econ-navy.png', logoH: 'h-7', href: 'http://miduconnect.rf.gd/', linkLabel: 'Kunjungi situs', ext: true, is_active: true, sort_order: 3 },
  { id: 'mipo', name: 'Mipo', logo: 'logos/sub-mipo-navy.png', logoH: 'h-7', is_active: true, sort_order: 4 },
  { id: 'alto-indonesia', name: 'Alto Indonesia', logo: 'logos/alto.png', logoH: 'h-6', desc: 'Distributor resmi produk Alto & pengelolaan official store.', href: '#/portofolio/alto', linkLabel: 'Lihat portofolio', ext: false, is_active: true, sort_order: 5 },
]

function mgFrontConfig() {
  try {
    const raw = localStorage.getItem(MG_FRONT_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object') return Object.assign({}, MG_FRONT_DEFAULT, parsed)
    }
  } catch { /* ignore */ }
  return Object.assign({}, MG_FRONT_DEFAULT)
}

function mgSaveFrontConfig(cfg) {
  const next = Object.assign({}, MG_FRONT_DEFAULT, cfg || {}, { updatedAt: new Date().toISOString() })
  if (!Array.isArray(next.marqueeClients) || !next.marqueeClients.length) {
    next.marqueeClients = MG_FRONT_DEFAULT.marqueeClients.map((x) => Object.assign({}, x))
  }
  try { localStorage.setItem(MG_FRONT_KEY, JSON.stringify(next)) } catch { /* ignore */ }
  return next
}

function mgMarqueeClients() {
  const fc = mgFrontConfig()
  const list = Array.isArray(fc.marqueeClients) && fc.marqueeClients.length ? fc.marqueeClients : MG_FRONT_DEFAULT.marqueeClients
  return list.map((c, idx) => ({
    id: c.id || 'mq-' + idx,
    name: c.name || 'Klien',
    src: c.logo_url || c.src || '',
    logo_url: c.logo_url || c.src || '',
    cls: c.cls || 'h-9 sm:h-11',
    is_active: c.is_active !== false,
  }))
}

function mgSubsidiaries() {
  try {
    const raw = localStorage.getItem(MG_SUBS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length) {
        return parsed.filter(Boolean).map((s) => ({
          id: s.id || String(s.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          name: s.name || '',
          mark: s.mark || String(s.name || 'M').slice(0, 1).toUpperCase(),
          logo: s.logo_url || s.logo || '',
          logoH: s.logoH || 'h-6',
          darkBadge: Boolean(s.dark_badge ?? s.darkBadge),
          desc: s.description ?? s.desc ?? '',
          href: s.href || '',
          linkLabel: s.link_label ?? s.linkLabel ?? '',
          ext: Boolean(s.is_external ?? s.ext ?? /^https?:\/\//i.test(String(s.href || ''))),
          is_active: s.is_active !== false,
          sort_order: Number(s.sort_order) || 0,
        }))
      }
    }
  } catch { /* ignore */ }
  return subsidiaries.map((s) => Object.assign({}, s))
}

function mgSaveSubsidiaries(list) {
  const arr = Array.isArray(list) ? list : []
  try { localStorage.setItem(MG_SUBS_KEY, JSON.stringify(arr)) } catch { /* ignore */ }
  return arr
}

const MG_DOC_SETTINGS_KEY = 'muda_doc_settings_v1'
const MG_PORTFOLIOS_KEY = 'muda_portfolios_v1'
const MG_DOC_DEFAULT = {
  id: 'default',
  company_name: 'PT Muda Utama Teknologi (Muda Group)',
  letterhead_logo_url: '',
  address: 'Jl. Bandarasri No. 33 (Urspace), Ngoro, Kab. Mojokerto · Surabaya · Malang',
  contact_line: 'Email: hallomuda@gmail.com · WhatsApp: 088991783835',
}
const MG_PORTFOLIOS_DEFAULT = [
  { id: 'pf-milkypedia', client_name: 'Milkypedia', category: 'Konten & Kampanye F&B', title: 'Milkypedia Reels & Promo Launch', summary: 'Pertumbuhan audiens organik serta aktivasi kreator kuliner.', image_url: '/src/assets/images/portfolio_fnb_campaign_1796360889341.jpg', metrics_highlight: '+140% Reach', sort_order: 1, is_active: true, href: '#/portofolio/milkypedia' },
  { id: 'pf-neabeauty', client_name: 'Nea Beauty', category: 'Skincare Live & Konten', title: 'Nea Beauty Live Commerce', summary: 'Edukasi bahan aktif skincare dan konversi sesi siaran harian.', image_url: '/src/assets/images/portfolio_beauty_campaign_1796360889667.jpg', metrics_highlight: '+88% Checkout', sort_order: 2, is_active: true, href: '#/portofolio/neabeauty' },
  { id: 'pf-trily', client_name: 'Trily', category: 'Fashion & Short Video', title: 'Trily Daily Collection', summary: 'Produksi video pendek gaya hidup dan katalog sosial.', image_url: '/src/assets/images/portfolio_trily_lifestyle_1797243070468.jpg', metrics_highlight: '3.2x Engagement', sort_order: 3, is_active: true, href: '#/portofolio/trily' },
  { id: 'pf-intowncell', client_name: 'Intowncell', category: 'Ritel & Performance', title: 'Intowncell Tech Showcase', summary: 'Konten review gadget dan kampanye promo regional.', image_url: '/src/assets/images/portfolio_intowncell_tech_1797243071172.jpg', metrics_highlight: '+65% Leads', sort_order: 4, is_active: true, href: '#/portofolio/intowncell' },
  { id: 'pf-kominfo', client_name: 'Kominfo', category: 'Komunikasi Publik', title: 'Kampanye Informasi Digital', summary: 'Produksi aset grafis dan distribusi konten edukasi publik.', image_url: '/src/assets/images/portfolio_kominfo_literacy_1797243071663.jpg', metrics_highlight: 'Publik Terjangkau', sort_order: 5, is_active: true, href: '#kontak' },
  { id: 'pf-alto', client_name: 'Alto', category: 'Official Store Growth', title: 'Alto Footwear Digital Launch', summary: 'Konten produk terstruktur dan katalog marketplace resmi.', image_url: '/src/assets/images/portfolio_alto_urban_1797243072043.jpg', metrics_highlight: '+110% Views', sort_order: 6, is_active: true, href: '#/portofolio/alto' },
]

function mgDocumentSettings() {
  try {
    const raw = localStorage.getItem(MG_DOC_SETTINGS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object') return Object.assign({}, MG_DOC_DEFAULT, parsed)
    }
  } catch { /* ignore */ }
  return Object.assign({}, MG_DOC_DEFAULT)
}

function mgSaveDocumentSettings(next) {
  const merged = Object.assign({}, MG_DOC_DEFAULT, next || {}, { updated_at: new Date().toISOString() })
  try { localStorage.setItem(MG_DOC_SETTINGS_KEY, JSON.stringify(merged)) } catch { /* ignore */ }
  return merged
}

function mgPortfolios() {
  try {
    const raw = localStorage.getItem(MG_PORTFOLIOS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length) return parsed
    }
  } catch { /* ignore */ }
  return MG_PORTFOLIOS_DEFAULT.map((p) => Object.assign({}, p))
}

function mgSavePortfolios(list) {
  const arr = Array.isArray(list) ? list : []
  try { localStorage.setItem(MG_PORTFOLIOS_KEY, JSON.stringify(arr)) } catch { /* ignore */ }
  return arr
}

/* Slot portofolio UPSociety. Portofolio akan diganti kemudian: jangan isi dengan karya baru yang belum disetujui.
   Isi src (path relatif, mis. portfolio/upsociety-foto-1.jpg) saat aset resmi tersedia. Slot kosong tampil "Segera hadir". */
const portfolioMedia = [
  { type: 'foto', src: '', alt: 'Foto portofolio UPSociety 1' },
  { type: 'foto', src: '', alt: 'Foto portofolio UPSociety 2' },
  { type: 'foto', src: '', alt: 'Foto portofolio UPSociety 3' },
  { type: 'video', src: '', alt: 'Video portofolio UPSociety 1' },
  { type: 'video', src: '', alt: 'Video portofolio UPSociety 2' },
]

/* Tautan media sosial resmi Muda Group. Kosong sampai akun resmi terverifikasi.
   Isi dengan akun dari Google Maps, LinkedIn, atau Instagram resmi, contoh:
   { icon: '9f756.svg', label: 'Instagram', href: 'https://www.instagram.com/<akun-resmi>' } */
const SOCIAL_LINKS = []

const reviews = [
  { name: 'Rina Maharani', role: 'Pemilik UMKM Kuliner', rating: 5, text: 'Konten media sosial kami jadi jauh lebih hidup. Dalam dua bulan, jangkauan Instagram naik drastis dan pesanan ikut bertambah.' },
  { name: 'Budi Hartono', role: 'Marketing Manager', rating: 5, text: 'Tim sangat responsif dan paham kebutuhan brand. Laporan bulanannya jelas dan mudah dipahami oleh manajemen.' },
  { name: 'Sari Wulandari', role: 'Founder Brand Kecantikan', rating: 5, text: 'Identitas visual yang dibuat benar-benar mewakili karakter brand kami. Hasilnya rapi dan konsisten di semua kanal.' },
  { name: 'Andika Putra', role: 'Kepala Komunitas', rating: 4, text: 'Platform digital yang dibangun mudah dipakai anggota kami. Proses pengerjaan tepat waktu dan revisi cepat ditangani.' },
  { name: 'Maya Anggraini', role: 'Brand Owner Fashion', rating: 5, text: 'Kolaborasi dengan KOL dari Muda Group tepat sasaran. Engagement naik dan audiens baru terus berdatangan.' },
  { name: 'Hendra Saputra', role: 'Direktur Operasional', rating: 5, text: 'Profesional dari awal sampai akhir. Strategi kampanyenya terukur dan anggaran promosi jadi jauh lebih efisien.' },
  { name: 'Dewi Lestari', role: 'Pengelola Program Sosial', rating: 5, text: 'Konten edukasinya menarik dan mudah dibagikan. Program kami kini dikenal lebih banyak orang.' },
  { name: 'Fajar Nugroho', role: 'Pemilik Toko Gadget', rating: 4, text: 'Promo yang dikemas dalam konten pendek sangat efektif. Kunjungan ke profil dan toko meningkat tajam.' },
  { name: 'Citra Permata', role: 'Event Organizer', rating: 5, text: 'Liputan live dan dokumentasi acaranya keren. Tim kreatifnya punya ide segar dan mudah diajak berdiskusi.' },
  { name: 'Yoga Prasetyo', role: 'Founder Startup', rating: 5, text: 'Dari desain antarmuka sampai peluncuran, semuanya terasa mulus. Sangat direkomendasikan untuk bisnis yang ingin tumbuh.' },
]

const footerLinks = [
  { title: 'Perusahaan', links: [{ label: 'Tentang Kami', href: '#tentang' }, { label: 'Portofolio', href: '#portofolio' }, { label: 'Kontak', href: '#/kontak' }, { label: 'Portal', href: '#/peran' }] },
  { title: 'Bantuan', links: [{ label: 'Layanan', href: '#layanan' }, { label: 'Kontak', href: '#/kontak' }, { label: 'FAQ', href: '#/faq' }] },
]

const faqCategories = [
  { id: 'Perusahaan', label: 'Sebagai Klien Perusahaan' },
  { id: 'UMKM', label: 'Sebagai Klien UMKM' },
  { id: 'Agensi', label: 'Sebagai Klien Agensi' },
]

const faqs = [
  { cat: 'Perusahaan', q: 'Paket yang cocok untuk perusahaan?', a: 'Untuk perusahaan kami merekomendasikan paket Corporate: strategi brand menyeluruh, manajemen media sosial multi-platform, pengembangan platform digital, serta laporan performa bulanan. Tim khusus (account manager, strategist, dan creative) akan mendampingi Anda sepanjang kontrak.' },
  { cat: 'Perusahaan', q: 'Apakah Paket bisa custom?', a: 'Bisa. Semua paket dapat disesuaikan dengan kebutuhan, mulai dari ruang lingkup layanan, jumlah konten per bulan, hingga durasi kerja sama. Ceritakan target bisnis Anda lewat formulir kontak dan kami siapkan penawaran dalam 1x24 jam kerja.' },
  { cat: 'Perusahaan', q: 'Garansi apa yang ditawarkan setelah bekerja sama?', a: 'Kami memberikan garansi revisi hingga hasil sesuai brief, dukungan purna proyek selama 30 hari, dan perjanjian kerahasiaan (NDA) untuk seluruh data perusahaan Anda. Seluruh hasil akhir menjadi hak milik klien.' },
  { cat: 'Perusahaan', q: 'Berapa lama proses pengerjaan proyek?', a: 'Identitas brand umumnya 2-4 minggu, kampanye digital 4-6 minggu, dan pengembangan platform 6-12 minggu tergantung kompleksitas. Jadwal rinci diberikan di awal proyek beserta milestone yang dapat Anda pantau.' },
  { cat: 'UMKM', q: 'Apakah ini aman untuk keberlanjutan usaha UMKM?', a: 'Aman. Kami merancang paket UMKM dengan biaya terukur dan tanpa kontrak panjang, sehingga arus kas usaha Anda tetap terjaga. Strategi difokuskan pada promosi yang hemat biaya dan hasil yang bisa diukur, bukan sekadar tampil.' },
  { cat: 'UMKM', q: 'Paket yang cocok untuk UMKM?', a: 'Paket Starter cocok untuk UMKM: pembuatan identitas visual dasar, 12 konten media sosial per bulan, optimasi profil Google Bisnis, dan konsultasi bulanan. Anda dapat naik ke paket lebih besar kapan saja saat usaha berkembang.' },
  { cat: 'UMKM', q: 'Apakah Paket bisa custom?', a: 'Bisa. UMKM dapat memilih layanan satuan, misalnya hanya desain logo atau hanya pengelolaan Instagram. Harga disesuaikan dengan layanan yang dipilih, tanpa biaya tersembunyi.' },
  { cat: 'UMKM', q: 'Garansi apa yang ditawarkan setelah bekerja sama?', a: 'Setiap proyek mendapat revisi gratis sesuai paket, panduan penggunaan hasil kerja, serta sesi tanya jawab setelah proyek selesai agar Anda dapat mengelola sendiri aset digital Anda dengan percaya diri.' },
  { cat: 'Agensi', q: 'Paket yang cocok untuk agensi?', a: 'Paket Partner (white-label) memungkinkan agensi Anda memakai tim produksi kami: desain, pengembangan web, dan produksi konten. Hasil kerja diberikan tanpa atribut Muda Group sehingga dapat langsung diserahkan ke klien Anda.' },
  { cat: 'Agensi', q: 'Apakah ini aman untuk keberlanjutan usaha agensi?', a: 'Ya. Kami tidak menghubungi klien Anda secara langsung dan terikat perjanjian non-kompetisi. Kapasitas tim fleksibel, jadi Anda bisa menambah atau mengurangi volume pekerjaan sesuai jumlah proyek.' },
  { cat: 'Agensi', q: 'Apakah Paket bisa custom?', a: 'Bisa. Kami menawarkan sistem kuota jam kerja atau per proyek, lengkap dengan SLA pengerjaan yang disepakati bersama. Hubungi kami untuk merancang skema yang paling sesuai.' },
  { cat: 'Agensi', q: 'Garansi apa yang ditawarkan setelah bekerja sama?', a: 'Kami menjamin ketepatan waktu sesuai SLA, revisi hingga disetujui klien akhir Anda, dan penggantian cepat apabila terjadi kendala kualitas pada hasil pengerjaan.' },
]

const upsSlides = [
  'Cover', 'Tentang Kami', 'Bidang Klien', 'Klien: Intown Cell', 'Klien: Milkypedia', 'Klien: Nea Beauty', 'Kami Berbeda', 'Paket Harga', 'Penutup',
].map((title, i) => ({ title, src: `upsociety/slide-${i + 1}.jpg` }))

const upsSectors = ['Fashion', 'FnB', 'Retail', 'FMCG', 'Others']
const VISI = 'Menjadi perusahaan teknologi adidaya global yang unggul, inovatif, dan berlandaskan nilai-nilai keimanan serta kemanusiaan, untuk menghadirkan kemajuan dan kebermanfaatan bagi mitra, masyarakat, dan lingkungan.'

/* Kartu layanan beranda: seluruh kapabilitas digabungkan ke 3 layanan utama (Agency, Platform, Event). */
const homeServices = [
  {
    title: 'Agency',
    icon: 'Briefcase',
    desc: 'Layanan pemasaran digital, branding, pengelolaan akun resmi marketplace/distributor, dan kampanye kreatif.',
    items: [
      'Social media specialist & creative marketing management',
      'Strategic planning, digital ads & KOL activation',
      'Brand activation, guidelines & logo kreatif',
      'Official store & marketplace distribution management',
      'Live streaming commerce & product showcase',
      'SEM, SEO, dan pemeliharaan website bisnis',
    ],
  },
  {
    title: 'Platform',
    icon: 'LayoutDashboard',
    desc: 'Pengembangan website, aplikasi bisnis, game development, serta ekosistem management tools untuk perusahaan dan komunitas.',
    items: [
      'Pembuatan website & aplikasi web bisnis (Website Development)',
      'Pengembangan game interaktif & gamification (Game Development)',
      'Digital management tools & dashboard operasional',
      'Digital social platform & crowdfunding platform',
      'Live class / webinar & instructional design',
    ],
  },
  {
    title: 'Event',
    icon: 'Video',
    desc: 'Produksi media kreatif, siaran langsung, dan dokumentasi acara korporasi maupun komunitas.',
    items: [
      'Creative media event & visual media videotron',
      'Live streaming event & publish media broadcast',
      'Video advertising & company video profile',
      'Dokumentasi wisuda, pernikahan, ulang tahun, dan gathering',
    ],
  },
]

const upsPlans = [
  { name: 'Go UMKM', price: 'Rp 599.000', items: ['1 akun media sosial', '10x postingan per bulan', 'Content planner', 'Desain feed, story & reels'] },
  { name: 'Starting', price: 'Rp 999.000', items: ['2 akun media sosial', '16x postingan per bulan', 'Laporan analisis bulanan', 'Ide konten, hashtag & caption'] },
  { name: 'Auto Pilot', price: 'Rp 1.699.000', items: ['2 akun media sosial', '18x postingan per bulan', 'Ads management', 'KOL & talent video, free live'], hot: true },
  { name: 'Exclusive', price: 'Rp 2.899.000', items: ['3 akun media sosial', '18x postingan per bulan', 'Interactive admin sosmed', 'Free foto produk & live'] },
]
const company = {
  address: 'Jl. Bandarasri No. 33 (Urspace), Ngoro, Kab. Mojokerto',
  offices: [
    'Cabang: Jl. Menanggal, Kec. Mojosari, Kab. Mojokerto',
    'Sub area: Jl. Manyar Kertoadi XII, Kec. Sukolilo, Surabaya',
    'Sub area: Jl. Sigura-gura VI, Kec. Lowokwaru, Kota Malang',
  ],
  phone: '088991783835',
  wa: '6288991783835',
  email: 'hallomuda@gmail.com',
  hours: '', // belum ada sumber resmi; baris jam operasional disembunyikan sampai dikonfirmasi
}

// URL Google Apps Script penerima data form (tab "Kontak" dan "Pendaftar")
const SHEETS_URL = 'https://script.google.com/macros/s/AKfycbzvtqJdJTChdb-54c2GYUGWPG_efIEYNdAkhirimpc4VQudK5VonvzB1tm1OIwD45Wq/exec'

/* ---------- Portal PIC / Pimpinan ----------
   Akun DUMMY untuk demo di localhost. Ini hanya penyaringan tampilan di sisi browser,
   bukan keamanan sungguhan: untuk produksi, otentikasi harus dilakukan di server. */
/* Otorisasi (prototipe di browser). Setiap akun masuk dengan kredensialnya sendiri:
   - Klien masuk dengan email + kata sandi.
   - PIC masuk dengan username + kata sandi.
   Jabatan PIC TIDAK dipilih saat mendaftar. Direktur menetapkannya di PIC_ASSIGN (username -> id jabatan).
   Brand klien TIDAK dipilih saat mendaftar. Tim menetapkannya di CLIENT_BRANDS (email -> brand).
   Akun yang belum ditetapkan tidak mendapat akses dasbor. */
const PIC_ASSIGN = {
  'ariqoh@direktur': 'direktur',
  'ariqoh@direktur.id': 'direktur',
  'sekretaris': 'sekretaris',
  'sekretaris@upsociety.id': 'sekretaris',
  'okta@manajemen': 'manajer',
  'okta@manajemen.id': 'manajer',
  'pic.admin': 'admin_handling',
  'admin@upsociety.id': 'admin_handling',
  'bagas@admin': 'admin_handling',
  'bagas@admin.id': 'admin_handling',
  'samudra@konten': 'pic_konten',
  'samudra@konten.id': 'pic_konten',
  'rizky@live': 'pic_live',
  'rizky@live.id': 'pic_live',
  'dinda@talentvideo': 'talent_video',
  'dinda@talentvideo.id': 'talent_video',
  'arofi@desain': 'pic_desain',
  'arofi@desain.id': 'pic_desain',
  'faiza@kol': 'pic_kol',
  'faiza@kol.id': 'pic_kol',
  'pic.mc': 'pic_mc',
  'mc@upsociety.id': 'pic_mc',
  'nadia@mc': 'pic_mc',
  'nadia@mc.id': 'pic_mc',
}
const PIC_EMAIL_MAP = {
  'ariqoh@direktur': 'ariqoh@direktur.id',
  'sekretaris': 'sekretaris@upsociety.id',
  'okta@manajemen': 'okta@manajemen.id',
  'pic.admin': 'admin@upsociety.id',
  'bagas@admin': 'bagas@admin.id',
  'samudra@konten': 'samudra@konten.id',
  'rizky@live': 'rizky@live.id',
  'dinda@talentvideo': 'dinda@talentvideo.id',
  'arofi@desain': 'arofi@desain.id',
  'faiza@kol': 'faiza@kol.id',
  'pic.mc': 'mc@upsociety.id',
  'nadia@mc': 'nadia@mc.id',
  direktur: 'ariqoh@direktur.id',
  sekretaris: 'sekretaris@upsociety.id',
  manajer: 'okta@manajemen.id',
  admin_handling: 'bagas@admin.id',
  pic_konten: 'samudra@konten.id',
  pic_live: 'rizky@live.id',
  talent_video: 'dinda@talentvideo.id',
  pic_desain: 'arofi@desain.id',
  pic_kol: 'faiza@kol.id',
  pic_mc: 'nadia@mc.id',
}
const CLIENT_BRANDS = {
  'klien.milkypedia@demo.test': 'Milkypedia',
  'klien.alto@demo.test': 'Alto',
}
/* AKUN DEMO untuk uji coba login (kata sandi: Demo1234!). HAPUS sebelum dipakai untuk data nyata. */
const DEMO_USERS = {
  'ariqoh@direktur': { user: { name: 'Ariqoh', username: 'ariqoh@direktur', email: 'ariqoh@direktur.id', role: 'pic', rbacRole: 'SUPER_ADMIN' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'ariqoh@direktur.id': { user: { name: 'Ariqoh', username: 'ariqoh@direktur', email: 'ariqoh@direktur.id', role: 'pic', rbacRole: 'SUPER_ADMIN' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'sekretaris': { user: { name: 'Sekretaris Muda Group', username: 'sekretaris', email: 'sekretaris@upsociety.id', role: 'pic', rbacRole: 'SEKRETARIS', portal_role_id: 'sekretaris' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'sekretaris@upsociety.id': { user: { name: 'Sekretaris Muda Group', username: 'sekretaris', email: 'sekretaris@upsociety.id', role: 'pic', rbacRole: 'SEKRETARIS', portal_role_id: 'sekretaris' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'okta@manajemen': { user: { name: 'Okta', username: 'okta@manajemen', email: 'okta@manajemen.id', role: 'pic', rbacRole: 'MANAJER_OPERASIONAL', portal_role_id: 'manajer' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'okta@manajemen.id': { user: { name: 'Okta', username: 'okta@manajemen', email: 'okta@manajemen.id', role: 'pic', rbacRole: 'MANAJER_OPERASIONAL', portal_role_id: 'manajer' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'pic.admin': { user: { name: 'Demo Admin Handling', username: 'pic.admin', email: 'admin@upsociety.id', role: 'pic', rbacRole: 'ADMIN_HANDLING', portal_role_id: 'admin_handling' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'admin@upsociety.id': { user: { name: 'Demo Admin Handling', username: 'pic.admin', email: 'admin@upsociety.id', role: 'pic', rbacRole: 'ADMIN_HANDLING', portal_role_id: 'admin_handling' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'bagas@admin': { user: { name: 'Bagas', username: 'bagas@admin', email: 'bagas@admin.id', role: 'pic', rbacRole: 'ADMIN_HANDLING', portal_role_id: 'admin_handling' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'bagas@admin.id': { user: { name: 'Bagas', username: 'bagas@admin', email: 'bagas@admin.id', role: 'pic', rbacRole: 'ADMIN_HANDLING', portal_role_id: 'admin_handling' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'samudra@konten': { user: { name: 'Samudra', username: 'samudra@konten', email: 'samudra@konten.id', role: 'pic', rbacRole: 'CONTENT_CREATOR', portal_role_id: 'pic_konten' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'samudra@konten.id': { user: { name: 'Samudra', username: 'samudra@konten', email: 'samudra@konten.id', role: 'pic', rbacRole: 'CONTENT_CREATOR', portal_role_id: 'pic_konten' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'rizky@live': { user: { name: 'Rizky', username: 'rizky@live', email: 'rizky@live.id', role: 'pic', rbacRole: 'LIVE', portal_role_id: 'pic_live' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'rizky@live.id': { user: { name: 'Rizky', username: 'rizky@live', email: 'rizky@live.id', role: 'pic', rbacRole: 'LIVE', portal_role_id: 'pic_live' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'dinda@talentvideo': { user: { name: 'Dinda', username: 'dinda@talentvideo', email: 'dinda@talentvideo.id', role: 'pic', rbacRole: 'CONTENT_CREATOR', portal_role_id: 'talent_video' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'dinda@talentvideo.id': { user: { name: 'Dinda', username: 'dinda@talentvideo', email: 'dinda@talentvideo.id', role: 'pic', rbacRole: 'CONTENT_CREATOR', portal_role_id: 'talent_video' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'arofi@desain': { user: { name: 'Arofi', username: 'arofi@desain', email: 'arofi@desain.id', role: 'pic', rbacRole: 'GRAPHIC_DESIGN', portal_role_id: 'pic_desain' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'arofi@desain.id': { user: { name: 'Arofi', username: 'arofi@desain', email: 'arofi@desain.id', role: 'pic', rbacRole: 'GRAPHIC_DESIGN', portal_role_id: 'pic_desain' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'faiza@kol': { user: { name: 'Faiza', username: 'faiza@kol', email: 'faiza@kol.id', role: 'pic', rbacRole: 'KOL', portal_role_id: 'pic_kol' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'faiza@kol.id': { user: { name: 'Faiza', username: 'faiza@kol', email: 'faiza@kol.id', role: 'pic', rbacRole: 'KOL', portal_role_id: 'pic_kol' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'pic.mc': { user: { name: 'Demo PIC Marketing Communication', username: 'pic.mc', email: 'mc@upsociety.id', role: 'pic', rbacRole: 'MARCOM', portal_role_id: 'pic_mc' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'mc@upsociety.id': { user: { name: 'Demo PIC Marketing Communication', username: 'pic.mc', email: 'mc@upsociety.id', role: 'pic', rbacRole: 'MARCOM', portal_role_id: 'pic_mc' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'nadia@mc': { user: { name: 'Nadia', username: 'nadia@mc', email: 'nadia@mc.id', role: 'pic', rbacRole: 'MARCOM', portal_role_id: 'pic_mc' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'nadia@mc.id': { user: { name: 'Nadia', username: 'nadia@mc', email: 'nadia@mc.id', role: 'pic', rbacRole: 'MARCOM', portal_role_id: 'pic_mc' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'klien.milkypedia@demo.test': { user: { name: 'Demo Klien Milkypedia', email: 'klien.milkypedia@demo.test', phone: '081200000000', role: 'user', rbacRole: 'Client' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
  'klien.alto@demo.test': { user: { name: 'Demo Klien Alto', email: 'klien.alto@demo.test', phone: '081200000000', role: 'user', rbacRole: 'Client' }, hash: '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3' },
}

const CANONICAL_TO_PORTAL_ID = {
  SUPER_ADMIN: 'direktur',
  SEKRETARIS: 'sekretaris',
  MANAJER_OPERASIONAL: 'manajer',
  GRAPHIC_DESIGN: 'pic_desain',
  CONTENT_CREATOR: 'pic_konten',
  LIVE: 'pic_live',
  KOL: 'pic_kol',
  ADMIN_HANDLING: 'admin_handling',
  MARCOM: 'pic_mc',
  CLIENT: 'klien',
}
const PORTAL_TO_CANONICAL_ROLE = {
  direktur: 'SUPER_ADMIN',
  sekretaris: 'SEKRETARIS',
  manajer: 'MANAJER_OPERASIONAL',
  pic_desain: 'GRAPHIC_DESIGN',
  pic_konten: 'CONTENT_CREATOR',
  talent_video: 'CONTENT_CREATOR',
  pic_live: 'LIVE',
  pic_kol: 'KOL',
  admin_handling: 'ADMIN_HANDLING',
  pic_mc: 'MARCOM',
  klien: 'Client',
}

/* Sesi yang disimpan: { id, name, full_name, avatar_url, employee_id, bio, email | username, brand, rbacRole }. id = 'klien' atau id jabatan PIC. */
function sessionFor(user) {
  if (user.role === 'user' || user.rbacRole === 'Client') {
    const email = String(user.email || '').trim().toLowerCase()
    const rawBrand = user.brand || CLIENT_BRANDS[email] || ''
    const normBrand = typeof window !== 'undefined' && window.PortalSchema ? window.PortalSchema.normalizeClientName(rawBrand) : rawBrand
    const clientId = String(user.client_id || (normBrand ? normBrand.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') : ''))
    return {
      id: 'klien',
      name: user.full_name || user.name,
      full_name: user.full_name || user.name || '',
      avatar_url: user.avatar_url || '',
      employee_id: user.employee_id || '',
      bio: user.bio || '',
      wa_number: user.wa_number || '',
      email,
      brand: normBrand,
      client_id: clientId,
      rbacRole: 'Client',
      allowed_submenus: Array.isArray(user.allowed_submenus) ? user.allowed_submenus : null,
    }
  }
  const canonicalUpper = String(user.rbacRole || '').trim().toUpperCase().replace(/\s+/g, '_')
  const jobId = user.portal_role_id || CANONICAL_TO_PORTAL_ID[canonicalUpper] || PIC_ASSIGN[user.email] || PIC_ASSIGN[user.username] || ''
  const email = String(user.email || PIC_EMAIL_MAP[user.username] || PIC_EMAIL_MAP[jobId] || user.username || '').trim().toLowerCase()
  const rbacRole = (canonicalUpper && canonicalUpper !== 'PIC' ? user.rbacRole : '') || PORTAL_TO_CANONICAL_ROLE[jobId] || 'PIC'
  return {
    id: jobId,
    name: user.full_name || user.name,
    full_name: user.full_name || user.name || '',
    avatar_url: user.avatar_url || '',
    employee_id: user.employee_id || '',
    bio: user.bio || '',
    wa_number: user.wa_number || '',
    username: user.username || email,
    email,
    pic_email: email,
    rbacRole,
    allowed_submenus: Array.isArray(user.allowed_submenus) ? user.allowed_submenus : null,
  }
}

/* Jabatan, urut sesuai struktur tim */
const PIC_JOBS = [
  { id: 'direktur', label: 'Direktur', desc: 'Memantau performa seluruh klien dan kesehatan akun. Melihat semua laporan.' },
  { id: 'sekretaris', label: 'Sekretaris', desc: 'Mengelola modul Pembayaran, SDM & Keuangan, PPh 21, Surat, dan koordinasi Room Chat.' },
  { id: 'manajer', label: 'Manajer Operasional', desc: 'Mengelola laporan, status risiko akun, aset, dan kalender.' },
  { id: 'pic_konten', label: 'Content Creator', desc: 'Mengelola jadwal konten, unggahan produksi, dan pemantauan performa konten.' },
  { id: 'pic_live', label: 'PIC Live', desc: 'Dashboard live: jadwal siaran, penonton, penjualan, dan insiden dari platform.' },
  { id: 'talent_video', label: 'Talent Video', desc: 'Talent khusus produksi video klien, memantau jadwal syuting/tayang video di Kalender dan Analisis Video.' },
  { id: 'pic_desain', label: 'Graphic Design', desc: 'Mengunggah materi visual dan memantau jadwal produksi desain di Kalender.' },
  { id: 'pic_kol', label: 'KOL', desc: 'Mengisi data kampanye KOL. Tanggal posting KOL tampil di kalender Manajer Operasional.' },
  { id: 'pic_mc', label: 'Marcom', desc: 'Memantau Informasi Client (data klien, rekomendasi, monitoring), laporan konten, serta informasi risiko & riwayat.' },
  { id: 'admin_handling', label: 'Admin Handling', desc: 'Melihat jadwal posting, planner, unggahan, monitoring, dan informasi risiko & riwayat.' },
]

/* Bentuk objek akun dari sesi (dipakai header dan sapaan) */
function roleAccount(s) {
  if (s.id === 'klien') return { name: s.name || 'Klien', email: s.email || '', role: 'user', company: s.brand || '', jabatan: 'Klien (Owner)', rbacRole: 'Client' }
  const j = PIC_JOBS.find((x) => x.id === s.id) || { label: 'PIC' }
  return { name: s.name || j.label, email: s.email || s.pic_email || '', role: 'pic', jabatan: j.label, company: 'Muda Group', rbacRole: s.rbacRole || PORTAL_TO_CANONICAL_ROLE[s.id] || 'PIC' }
}

const picNav = [
  { label: 'Dashboard PIC', href: '#/pic' },
  { label: 'Performa Klien', href: '#/pic/performa' },
  { label: 'Analisis LIVE Talent', href: '#/pic/live' },
]
