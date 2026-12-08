/* =========================================================
   PORTAL TRANSPARANSI v3 — Data awal, peran, dan penyimpanan
   Front-end prototipe: login dan sesi di browser (localStorage).
   Jabatan PIC: PIC_ASSIGN. Brand klien: CLIENT_BRANDS (js/data.js).
   ========================================================= */

const TP_KEY = 'muda_tp_v5'
const TP_BRANDS = ['Alto', 'Neabeauty', 'Milkypedia', 'Trily']
const TP_PRODUCTS = {
  Alto: ['Alto Urban Backpack'],
  Neabeauty: ['Barrier Repair Serum', 'Daily Sunscreen SPF 50'],
  Milkypedia: ['Milkypedia Original 250 ml'],
  Trily: ['Trily Teh Daun Kelor'],
}
const TP_LIVE_PLAT = ['TikTok Live', 'Shopee Live']
const TP_POST_PLAT = ['Instagram', 'TikTok', 'YouTube']
const TP_FORMATS = ['Video', 'Foto/Feed Instagram', 'Story']
const TP_PILLARS = ['Educational', 'Product Showcase', 'Behind The Scenes', 'Promo Campaign']
const TP_CAL_STATUS = { draft: 'Draf', terjadwal: 'Terjadwal', tayang: 'Sudah tayang' }
const TP_PERIODS = [['ALL', 'Keseluruhan'], ['3M', '3 bulan terakhir'], ['6M', '6 bulan terakhir']]

const TP_KLIEN_DESC = 'Memantau brand sendiri, menulis target dan arahan, lalu menyetujui dan mengunci laporan.'

/* Hak akses per jabatan */
/* Setiap PIC mengelola datanya sendiri. Direktur melihat semua. Klien melihat brand sendiri. */
const TP_CAPS = {
  konten: ['pic_konten'],
  followers: ['pic_konten'],
  uploadVideo: ['pic_konten', 'talent_video'],
  uploads: ['direktur', 'manajer', 'pic_konten', 'pic_desain', 'talent_video', 'pic_live', 'pic_kol', 'pic_mc', 'admin_handling'],
  materi: ['pic_desain'],
  live: ['pic_live'],
  kol: ['pic_kol'],
  incident: ['pic_live'],
  risk: ['manajer'],
  kalender: ['direktur', 'manajer', 'admin_handling', 'pic_konten', 'pic_live', 'talent_video', 'pic_kol', 'pic_desain', 'pic_mc'],
  talentVideo: ['talent_video'],
  plannerConfig: ['direktur', 'manajer'],
  claimAdd: ['manajer'],
  approve: ['klien'],
  client: ['klien'],
  export: ['direktur', 'pic_konten', 'pic_live', 'pic_kol', 'klien'],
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
    { k: 'brand', l: 'Brand', t: 'select', o: TP_BRANDS, who: 'PIC' },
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
    { k: 'brand', l: 'Brand', t: 'select', o: TP_BRANDS, who: 'PIC' },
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
    { k: 'brand', l: 'Brand', t: 'select', o: TP_BRANDS, who: 'PIC' },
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
    { k: 'brand', l: 'Brand', t: 'select', o: TP_BRANDS, r: 1, who: 'PIC' },
    { k: 'date', l: 'Tanggal', t: 'date', r: 1, who: 'PIC' },
    { k: 'time', l: 'Jam', t: 'time', r: 1, who: 'PIC' },
    { k: 'format', l: 'Jenis unggahan', t: 'select', o: TP_FORMATS, who: 'PIC' },
    { k: 'status', l: 'Status', t: 'select', o: Object.entries(TP_CAL_STATUS), who: 'PIC' },
    { k: 'note', l: 'Catatan', t: 'textarea', r: 1, hint: 'Tulis alasan, rincian konten, atau pesan untuk dibaca Direktur dan Manajer Operasional.', who: 'PIC' },
  ],
  brandFollowers: [
    { k: 'brand', l: 'Brand', t: 'select', o: TP_BRANDS, who: 'PIC' },
    { k: 'month', l: 'Bulan', t: 'text', r: 1, hint: 'Format YYYY-MM, mis. 2026-11.', who: 'PIC' },
    { k: 'followers', l: 'Jumlah followers di akhir bulan', t: 'num', r: 1, who: 'PIC' },
  ],
}

/* ---------- Data awal (Juni sampai November 2026) ---------- */
function tpGenerate() {
  let seed = 20261
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  const months = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10']
  const base = { Alto: 23400, Neabeauty: 12900, Milkypedia: 18700, Trily: 9800 }
  const grow = { Alto: 0.035, Neabeauty: 0.042, Milkypedia: 0.028, Trily: 0.03 }
  const titles = {
    Educational: ['Tips memilih produk', 'Cara pakai yang benar', 'Kenali bahan dan manfaatnya'],
    'Product Showcase': ['Review produk', 'Demo produk', 'Unboxing produk'],
    'Behind The Scenes': ['Di balik layar', 'Proses produksi', 'Kenalan dengan tim'],
    'Promo Campaign': ['Promo akhir pekan', 'Flash sale', 'Giveaway spesial'],
  }
  const kolNames = ['@kreator_rani', '@glowwithreza', '@techcommuter.id', '@ayudailyvlog', '@nadia.review']
  const out = { liveSessions: [], postMetrics: [], kolCampaigns: [], brandFollowers: [] }
  let k = 0
  const iso = (m, d) => `${m}-${String(Math.min(28, d)).padStart(2, '0')}`
  months.concat(['2026-11']).forEach((mo, mi) => {
    TP_BRANDS.forEach((b) => {
      out.brandFollowers.push({ id: `bf-${b}-${mo}`, brand: b, month: mo, followers: Math.round(base[b] * Math.pow(1 + grow[b], mi + 1) * (0.99 + rnd() * 0.02)) })
    })
  })
  months.forEach((mo, mi) => {
    TP_BRANDS.forEach((b) => {
      for (let j = 0; j < 4; j++) {
        const views = Math.round((4200 + mi * 950 + rnd() * 2600) * (b === 'Alto' ? 0.85 : 1))
        const clicks = Math.round(views * (0.06 + rnd() * 0.03))
        const cart = Math.round(clicks * (0.3 + rnd() * 0.15))
        const orders = Math.round(cart * (0.12 + rnd() * 0.1))
        out.liveSessions.push({ id: `lg-${k++}`, date: iso(mo, 3 + j * 7 + Math.floor(rnd() * 3)), brand: b, platform: j % 2 ? 'Shopee Live' : 'TikTok Live', durationMinutes: 90 + Math.floor(rnd() * 3) * 30, views, peakViewers: Math.round(views * (0.12 + rnd() * 0.05)), productClicks: clicks, addToCart: cart, orders, status: 'verified', isLocked: true, isDeleted: false, hasIncident: false, picNote: 'Rekap bulanan.', clientTargetPromo: '' })
      }
      const fmts = ['Video', 'Foto/Feed Instagram', 'Story']
      for (let j = 0; j < 8; j++) {
        const format = fmts[j % 3]
        const pillar = TP_PILLARS[j % 4]
        const views = Math.round((12000 + mi * 2600 + rnd() * 9000) * (format === 'Story' ? 0.6 : 1))
        const likes = Math.round(views * (0.02 + rnd() * 0.02))
        const comments = Math.round(views * (0.002 + rnd() * 0.003))
        const shares = Math.round(views * (0.003 + rnd() * 0.004))
        const subscribes = format === 'Video' ? Math.round(views * (0.0008 + rnd() * 0.0008)) : 0
        const t = titles[pillar][j % 3]
        out.postMetrics.push({ id: `pg-${k++}`, date: iso(mo, 1 + j * 3 + Math.floor(rnd() * 2)), brand: b, platform: format === 'Video' ? (j % 2 ? 'YouTube' : 'TikTok') : 'Instagram', format, contentPillar: pillar, title: `${t} ${b}`, views, likes, comments, shares, subscribes, status: 'verified', isLocked: true, isDeleted: false, picNote: 'Rekap bulanan.', clientFeedback: '' })
      }
      for (let j = 0; j < 2; j++) {
        const prods = TP_PRODUCTS[b]
        out.kolCampaigns.push({ id: `kg-${k++}`, brand: b, productName: prods[j % prods.length], kolName: kolNames[(mi + j) % kolNames.length], postDate: iso(mo, 10 + j * 9), views: Math.round(40000 + mi * 6000 + rnd() * 30000), productLinkClicks: Math.round(1200 + rnd() * 2400), awarenessScore: +(6.8 + rnd() * 2.1).toFixed(1), status: 'verified', isLocked: true, isDeleted: false, isPriorityProduct: j === 0, picNote: 'Rekap kampanye.', clientFeedback: '' })
      }
    })
  })
  return out
}

/* Aset desain (dummy): dimiliki PIC Desain. Gambar memakai placeholder dari picsum.photos */
function tpDesignSeed() {
  let seed = 4242
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  const types = ['Reels', 'Post Feed', 'Story', 'Carousel']
  const titles = ['Promo akhir pekan', 'Tips pemakaian produk', 'Review singkat', 'Di balik layar studio', 'Flash sale hari ini', 'Tutorial 30 detik', 'Infografis bahan aktif', 'Testimoni pelanggan', 'Unboxing paket baru', 'Jadwal live minggu ini']
  const out = []
  for (let i = 0; i < 16; i++) {
    const brand = TP_BRANDS[i % 4], type = types[i % 4]
    const views = Math.round(6000 + rnd() * 52000)
    out.push({ id: 'ds-' + String(i + 1).padStart(2, '0'), owner: 'pic_desain', date: `2026-${i < 8 ? '10' : '11'}-${String(3 + ((i * 3) % 24)).padStart(2, '0')}`, brand, type, title: `${titles[i % titles.length]} ${brand}`, views, likes: Math.round(views * (0.03 + rnd() * 0.04)), comments: Math.round(views * (0.002 + rnd() * 0.004)), shares: Math.round(views * (0.002 + rnd() * 0.005)), status: i % 3 === 0 ? 'recap' : 'verified', isLocked: i % 3 !== 0, isDeleted: false, picNote: 'Desain disetujui tim konten.', clientFeedback: '' })
  }
  return out
}

function tpSeedRaw() {
  const g = tpGenerate()
  const nov = {
    liveSessions: [
      { id: 'ls-m01', date: '2026-11-05', brand: 'Milkypedia', platform: 'TikTok Live', durationMinutes: 90, views: 6200, peakViewers: 610, productClicks: 330, addToCart: 120, orders: 19, status: 'verified', isLocked: true, isDeleted: false, hasIncident: false, picNote: 'Siaran perdana format bundle.', clientTargetPromo: '' },
      { id: 'ls-m02', date: '2026-11-09', brand: 'Alto', platform: 'Shopee Live', durationMinutes: 120, views: 9800, peakViewers: 1020, productClicks: 610, addToCart: 260, orders: 37, status: 'verified', isLocked: true, isDeleted: false, hasIncident: false, picNote: 'Penonton banyak menanyakan ukuran.', clientTargetPromo: '' },
      { id: 'ls-m03', date: '2026-11-13', brand: 'Neabeauty', platform: 'TikTok Live', durationMinutes: 120, views: 11900, peakViewers: 1340, productClicks: 760, addToCart: 330, orders: 44, status: 'verified', isLocked: true, isDeleted: false, hasIncident: false, picNote: 'Hook 3 menit pertama berjalan baik.', clientTargetPromo: 'Gratis ongkir minimal belanja Rp 50 ribu.' },
      { id: 'ls-m04', date: '2026-11-17', brand: 'Trily', platform: 'Shopee Live', durationMinutes: 120, views: 12600, peakViewers: 1510, productClicks: 880, addToCart: 350, orders: 51, status: 'verified', isLocked: true, isDeleted: false, hasIncident: false, picNote: 'Sesi malam Minggu stabil.', clientTargetPromo: '' },
      { id: 'ls-001', date: '2026-11-24', brand: 'Neabeauty', platform: 'Shopee Live', durationMinutes: 120, views: 11200, peakViewers: 1480, productClicks: 890, addToCart: 412, orders: 62, status: 'verified', isLocked: true, isDeleted: false, hasIncident: false, picNote: 'Traffic stabil di jam makan siang.', clientTargetPromo: 'Target 10.000 penonton tercapai. Gratis ongkir minimal belanja Rp 50 ribu.' },
      { id: 'ls-002', date: '2026-11-26', brand: 'Neabeauty', platform: 'TikTok Live', durationMinutes: 150, views: 14800, peakViewers: 1950, productClicks: 1180, addToCart: 560, orders: 79, status: 'verified', isLocked: true, isDeleted: false, hasIncident: false, picNote: 'Hook 3 menit pertama menaikkan retensi penonton sampai 42%.', clientTargetPromo: 'Bundle hemat 2 item aktif pukul 19.30 sampai 21.00 WIB.' },
      { id: 'ls-003', date: '2026-11-28', brand: 'Neabeauty', platform: 'TikTok Live', durationMinutes: 90, views: 8400, peakViewers: 1020, productClicks: 430, addToCart: 190, orders: 24, status: 'recap', isLocked: false, isDeleted: false, hasIncident: true, picNote: 'Sistem AI TikTok mendeteksi kata klaim "mencerahkan instan" pada menit ke-45. Siaran dijeda lebih awal demi keamanan akun.', clientTargetPromo: 'Promo Payday 15%. Perlu penyesuaian naskah klaim yang aman.' },
      { id: 'ls-004', date: '2026-11-29', brand: 'Neabeauty', platform: 'Shopee Live', durationMinutes: 120, views: 16900, peakViewers: 2240, productClicks: 1420, addToCart: 640, orders: 98, status: 'recap', isLocked: false, isDeleted: false, hasIncident: false, picNote: 'Performa tertinggi minggu ini setelah revisi naskah edukasi bahan aktif.', clientTargetPromo: 'Flash sale 10 slot pertama mendorong checkout cepat.' },
      { id: 'ls-005', date: '2026-12-03', brand: 'Neabeauty', platform: 'TikTok Live', durationMinutes: 120, views: 0, peakViewers: 0, productClicks: 0, addToCart: 0, orders: 0, status: 'scheduled', isLocked: false, isDeleted: false, hasIncident: false, picNote: 'Sesi akhir pekan dengan host senior.', clientTargetPromo: 'Fokus etalase pada Barrier Repair Serum.' },
    ],
    postMetrics: [
      { id: 'post-m01', date: '2026-11-05', brand: 'Milkypedia', platform: 'Instagram', format: 'Foto/Feed Instagram', contentPillar: 'Product Showcase', title: 'Tekstur produk dilihat dekat', views: 18000, likes: 1240, comments: 96, shares: 260, subscribes: 0, status: 'verified', isLocked: true, isDeleted: false, picNote: 'Close-up tekstur menaikkan simpan konten.', clientFeedback: '' },
      { id: 'post-m02', date: '2026-11-10', brand: 'Alto', platform: 'Instagram', format: 'Story', contentPillar: 'Promo Campaign', title: 'Promo akhir pekan Alto', views: 24500, likes: 610, comments: 140, shares: 390, subscribes: 0, status: 'verified', isLocked: true, isDeleted: false, picNote: 'Promo singkat mengarahkan ke toko.', clientFeedback: '' },
      { id: 'post-m03', date: '2026-11-16', brand: 'Trily', platform: 'TikTok', format: 'Video', contentPillar: 'Behind The Scenes', title: 'Proses pengemasan produk', views: 30100, likes: 2100, comments: 170, shares: 480, subscribes: 310, status: 'recap', isLocked: false, isDeleted: false, picNote: 'Jadwal rekap menunggu klien.', clientFeedback: '' },
      { id: 'post-000', date: '2026-11-12', brand: 'Neabeauty', platform: 'Instagram', format: 'Foto/Feed Instagram', contentPillar: 'Educational', title: 'Kenali jenis kulit sebelum pilih serum', views: 21000, likes: 1400, comments: 118, shares: 330, subscribes: 0, status: 'verified', isLocked: true, isDeleted: false, picNote: 'Format tanya-jawab cocok untuk audiens baru.', clientFeedback: '' },
      { id: 'post-001', date: '2026-11-23', brand: 'Neabeauty', platform: 'Instagram', format: 'Foto/Feed Instagram', contentPillar: 'Educational', title: '5 bahan aktif untuk memperkuat skin barrier', views: 45200, likes: 3120, comments: 340, shares: 1240, subscribes: 0, status: 'verified', isLocked: true, isDeleted: false, picNote: 'Carousel edukasi memicu simpan dan bagi tertinggi.', clientFeedback: 'Pertahankan format infografis ringkas seperti ini.' },
      { id: 'post-002', date: '2026-11-26', brand: 'Alto', platform: 'TikTok', format: 'Video', contentPillar: 'Product Showcase', title: 'Uji ketahanan air Alto Urban Backpack', views: 32800, likes: 2480, comments: 215, shares: 680, subscribes: 420, status: 'recap', isLocked: false, isDeleted: false, picNote: 'Reels uji air menaikkan klik tautan bio sebesar 19%.', clientFeedback: 'Tambahkan kode voucher khusus di caption berikutnya.' },
      { id: 'post-003', date: '2026-11-28', brand: 'Neabeauty', platform: 'Instagram', format: 'Story', contentPillar: 'Behind The Scenes', title: 'Di balik layar studio live commerce', views: 28400, likes: 1020, comments: 190, shares: 510, subscribes: 0, status: 'recap', isLocked: false, isDeleted: false, picNote: 'Membangun kepercayaan lewat proses quality control.', clientFeedback: '' },
      { id: 'post-004', date: '2026-11-29', brand: 'Milkypedia', platform: 'YouTube', format: 'Video', contentPillar: 'Promo Campaign', title: 'Payday live marathon & giveaway akhir bulan', views: 51600, likes: 3900, comments: 620, shares: 1890, subscribes: 880, status: 'recap', isLocked: false, isDeleted: false, picNote: 'Pengumuman jadwal live mengarahkan penonton.', clientFeedback: 'Sangat efektif sebagai pengingat untuk penonton live.' },
    ],
    kolCampaigns: [
      { id: 'kol-000', brand: 'Neabeauty', productName: 'Barrier Repair Serum', kolName: '@skincare_rina', postDate: '2026-11-14', views: 58000, productLinkClicks: 1900, awarenessScore: 7.1, status: 'verified', isLocked: true, isDeleted: false, isPriorityProduct: false, picNote: 'Review jujur dengan tekstur yang jelas.', clientFeedback: '' },
      { id: 'kol-001', brand: 'Neabeauty', productName: 'Barrier Repair Serum', kolName: '@skincare_nadia', postDate: '2026-11-22', views: 124000, productLinkClicks: 5420, awarenessScore: 9.2, status: 'verified', isLocked: true, isDeleted: false, isPriorityProduct: true, picNote: 'Penjelasan kandungan ceramide sangat jelas.', clientFeedback: 'KOL paling efektif untuk SKU serum.' },
      { id: 'kol-002', brand: 'Neabeauty', productName: 'Barrier Repair Serum', kolName: '@glowwithreza', postDate: '2026-11-25', views: 86500, productLinkClicks: 3190, awarenessScore: 8.4, status: 'recap', isLocked: false, isDeleted: false, isPriorityProduct: true, picNote: 'Audiens menanyakan kecocokan kulit sensitif.', clientFeedback: 'Minta KOL menyematkan komentar promo bundling.' },
      { id: 'kol-003', brand: 'Neabeauty', productName: 'Daily Sunscreen SPF 50', kolName: '@ayudailyvlog', postDate: '2026-11-27', views: 64000, productLinkClicks: 2150, awarenessScore: 7.8, status: 'recap', isLocked: false, isDeleted: false, isPriorityProduct: false, picNote: 'Uji kamera UV menarik penonton baru.', clientFeedback: '' },
      { id: 'kol-004', brand: 'Alto', productName: 'Alto Urban Backpack', kolName: '@techcommuter.id', postDate: '2026-11-28', views: 98200, productLinkClicks: 4610, awarenessScore: 8.9, status: 'recap', isLocked: false, isDeleted: false, isPriorityProduct: true, picNote: 'Review kompartemen laptop 16 inci.', clientFeedback: 'Prioritaskan stok warna hitam.' },
    ],
    accountRisk: { level: 'yellow', score: 76, platform: 'TikTok Live', updatedAt: '29 Nov 2026, 20.50 WIB', reason: TP_RISK.yellow.text },
    claimRules: [
      { id: 'clm-01', text: 'Jangan memakai klaim "putih permanen" atau "sembuh dalam 3 hari".', approvedByClient: true },
      { id: 'clm-02', text: 'Diskon dan voucher maksimal 15% sesuai brief promo resmi klien.', approvedByClient: true },
      { id: 'clm-03', text: 'Nomor izin edar BPOM/PIRT wajib tampil di kartu produk selama siaran.', approvedByClient: false },
    ],
    incidentTickets: [
      { id: 'inc-001', sessionId: 'ls-003', platform: 'TikTok Live', category: 'ai_sensitivity', sessionDate: '2026-11-28', picAnalysis: 'Kata "mencerahkan instan" pada menit ke-45 terdeteksi sistem AI TikTok. Siaran langsung dijeda untuk melindungi akun.', evidencePreviewUrl: 'images/tp/sample-ai-warning-evidence.png', handoverRequested: true, handoverApprovedByClient: true, clientHandoverFeedback: 'Disetujui jeda 1 x 24 jam untuk evaluasi naskah bersama tim brand.', createdAt: '28 Nov 2026, 21.10 WIB' },
    ],
    scheduledPosts: [
      { id: 'sp-01', date: '2026-12-03', time: '19:00', brand: 'Neabeauty', format: 'Video', platform: 'TikTok', title: 'Tutorial serum pagi', note: 'Video edukasi pemakaian serum pagi tayang jam prime time setelah approval klaim aman.', status: 'terjadwal', isDeleted: false },
      { id: 'sp-02', date: '2026-12-03', time: '12:00', brand: 'Alto', format: 'Foto/Feed Instagram', platform: 'Instagram', title: 'Katalog backpack akhir pekan', note: 'Menunggu finalisasi foto katalog warna hitam dari tim desain sebelum dijadwalkan tayang.', status: 'draft', isDeleted: false },
      { id: 'sp-03', date: '2026-12-05', time: '09:00', brand: 'Milkypedia', format: 'Story', platform: 'Instagram', title: 'Jadwal live minggu ini', note: 'Story pengingat sesi live promo akhir pekan agar traffic awal lebih siap.', status: 'terjadwal', isDeleted: false },
      { id: 'sp-04', date: '2026-12-08', time: '20:00', brand: 'Trily', format: 'Video', platform: 'YouTube', title: 'Cerita bahan daun kelor', note: 'Digeser ke malam hari menyesuaikan hasil insight audiens pekan lalu.', status: 'draft', isDeleted: false },
      { id: 'sp-05', date: '2026-12-10', time: '18:30', brand: 'Neabeauty', format: 'Foto/Feed Instagram', platform: 'Instagram', title: 'Tips memilih sunscreen', note: 'Feed carousel edukasi SPF 50 untuk melengkapi kampanye KOL minggu ini.', status: 'terjadwal', isDeleted: false },
      { id: 'sp-06', date: '2026-12-12', time: '19:30', brand: 'Alto', format: 'Video', platform: 'TikTok', title: 'Review backpack laptop', note: 'Masih draf karena menunggu sampel unit tas varian terbaru tiba di studio.', status: 'draft', isDeleted: false },
    ],
  }
  return {
    v: 5,
    liveSessions: [...nov.liveSessions, ...g.liveSessions],
    postMetrics: [...nov.postMetrics, ...g.postMetrics],
    kolCampaigns: [...nov.kolCampaigns, ...g.kolCampaigns],
    brandFollowers: g.brandFollowers,
    scheduledPosts: nov.scheduledPosts,
    plannerConfig: tpDefaultPlannerConfig(),
    accountRisk: nov.accountRisk,
    claimRules: nov.claimRules,
    incidentTickets: nov.incidentTickets,
    commentThreads: [
      { id: 'cmt-001', targetModule: 'live', targetId: 'ls-003', senderRole: 'CLIENT', message: 'Mengapa penonton dan durasi siaran 28 November turun dibanding sesi sebelumnya?', attachmentUrl: null, timestamp: '28 Nov 2026, 21.15 WIB', isResolved: true },
      { id: 'cmt-002', targetModule: 'live', targetId: 'ls-003', senderRole: 'PIC', message: 'Sistem AI TikTok mendeteksi kata "mencerahkan instan" pada menit ke-45. Kami langsung menjeda siaran. Bukti tangkapan layar terlampir.', attachmentUrl: 'images/tp/sample-ai-warning-evidence.png', timestamp: '28 Nov 2026, 21.22 WIB', isResolved: true },
      { id: 'cmt-003', targetModule: 'live', targetId: 'ls-004', senderRole: 'PIC', message: 'Rekap siaran Shopee Live 29 November (16.900 penonton, 98 pesanan) sudah lengkap. Mohon ditinjau, lalu setujui bila sudah sesuai.', attachmentUrl: null, timestamp: '29 Nov 2026, 22.10 WIB', isResolved: false },
    ],
    activityLogs: [
      { id: 'log-001', timestamp: '28 Nov 2026, 21.10 WIB', actorRole: 'PIC', actionType: 'INSIDEN & JEDA', targetSummary: 'Mencatat insiden AI pada siaran TikTok Live 28 November dan mengajukan jeda sementara.' },
      { id: 'log-002', timestamp: '28 Nov 2026, 21.30 WIB', actorRole: 'CLIENT', actionType: 'JEDA DISETUJUI', targetSummary: 'Menyetujui pengembalian sementara platform TikTok Live selama 1 x 24 jam.' },
      { id: 'log-003', timestamp: '29 Nov 2026, 09.15 WIB', actorRole: 'CLIENT', actionType: 'SETUJUI & KUNCI', targetSummary: 'Menyetujui dan mengunci laporan siaran TikTok Live 26 November serta postingan edukasi.' },
      { id: 'log-004', timestamp: '29 Nov 2026, 22.05 WIB', actorRole: 'PIC', actionType: 'UBAH DATA', targetSummary: 'Memperbarui rekap siaran Shopee Live 29 November (16.900 penonton, 1.420 klik produk).' },
    ],
  }
}

/* Pemilik data: setiap catatan dimiliki satu jabatan. Dipakai untuk membatasi penglihatan. */
const KOL_NAMES = { '@skincare_rina': 'Rina Maharani', '@skincare_nadia': 'Nadia Putri', '@glowwithreza': 'Reza Pratama', '@ayudailyvlog': 'Ayu Lestari', '@techcommuter.id': 'Dimas Saputra', '@kreator_rani': 'Rani Kusuma', '@nadia.review': 'Nadia Anggraini' }
function tpSeed() {
  const d = tpSeedRaw()
  d.kolCampaigns = d.kolCampaigns.map((k) => ({ kreator: KOL_NAMES[k.kolName] || k.kolName.replace('@', ''), ...k }))
  const own = (arr, owner) => arr.map((x) => ({ owner, ...x }))
  d.liveSessions = own(d.liveSessions, 'pic_live')
  d.postMetrics = own(d.postMetrics, 'pic_konten')
  d.kolCampaigns = own(d.kolCampaigns, 'pic_kol')
  d.brandFollowers = own(d.brandFollowers, 'pic_konten')
  d.scheduledPosts = own(d.scheduledPosts, 'manajer')
  d.incidentTickets = own(d.incidentTickets, 'pic_live')
  d.designAssets = tpDesignSeed()
  d.uploads = []
  const jobOf = { INSIDEN: 'pic_live', 'JEDA DISETUJUI': 'klien', 'SETUJUI & KUNCI': 'klien', 'UBAH DATA': 'manajer' }
  d.activityLogs = d.activityLogs.map((l) => ({ ...l, job: jobOf[l.actionType] || (l.actorRole === 'CLIENT' ? 'klien' : 'manajer') }))
  return d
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
        return d
      }
    }
  } catch (e) { /* data rusak: pakai data awal */ }
  return tpSeed()
}
function tpSave() {
  try {
    localStorage.setItem(TP_KEY, JSON.stringify(TP))
    if (typeof window !== 'undefined' && window.FBDB && typeof window.FBDB.queueSync === 'function') {
      window.FBDB.queueSync('tp')
    }
  } catch (e) {
    toast('Penyimpanan browser penuh. Data hanya berlaku sampai halaman ditutup.')
  }
}


/* Anak perusahaan di halaman Daftar / Masuk (#/peran). Upsociety menuju pilihan peran internal, sedangkan Econ dan Beerdy mempertahankan tautan situs sebelumnya. */
const TP_SUBS = [
  { id: 'upsociety', name: 'Upsociety', mark: 'U', desc: 'Social Media Specialist: pengelolaan media sosial brand, perusahaan, dan kreator.', active: true, href: '#/peran/upsociety', linkLabel: 'Masuk' },
  { id: 'econ', name: 'Econ', mark: 'E', desc: '', active: false, href: 'https://miduconnect.rf.gd/volunteer-submission/', linkLabel: 'Kunjungi situs', ext: true },
  { id: 'beerdy', name: 'Beerdy', mark: 'B', logo: '/public/assets/aistudio/20261130_011638_9df387d6.png', desc: 'Digital management tools and ecosystem.', active: false, href: 'https://beerdy.my.id/mitra', linkLabel: 'Kunjungi situs', ext: true },
  { id: 'mipo', name: 'Mipo', mark: 'M', desc: '', active: false },
]
