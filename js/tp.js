/* =========================================================
   PORTAL TRANSPARANSI v3 — Dasbor per jabatan & Klien
   - Laporan Konten dan Laporan Live dipisah (input, impor & ekspor Excel).
   - Filter periode: keseluruhan, 3 bulan terakhir, 6 bulan terakhir.
   - Kalender posting drag-and-drop khusus Manajer Operasional.
   - Tanpa data omzet. Tanpa login back-end (peran dipilih di halaman peran).
   ========================================================= */

Object.assign(ICONS, {
  Undo2: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11"/>',
  Redo2: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5v0A5.5 5.5 0 0 0 9.5 20H13"/>',
  Check: '<path d="M20 6 9 17l-5-5"/>',
  Lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  ShieldCheck: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  MessageSquare: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  Trash2: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  Clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  Home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  Users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  Type: '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" x2="15" y1="20" y2="20"/><line x1="12" x2="12" y1="4" y2="20"/>',
  Image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  Calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
  HelpCircle: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  Send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  Paperclip: '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
  Download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  FileUp: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M12 18v-6"/><path d="m9 15 3-3 3 3"/>',
  ChevronLeft: '<path d="m15 18-6-6 6-6"/>',
  ChevronRight: '<path d="m9 18 6-6-6-6"/>',
  BarChart3: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  ArrowLeftRight: '<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>',
})

/* ---------- Status awal ---------- */
let TP = tpLoad()
const TP_SESSION_KEY = 'muda_session'
const TP_EDIT_CAP = { liveSessions: 'live', postMetrics: 'konten', kolCampaigns: 'kol', scheduledPosts: 'kalender', brandFollowers: 'followers' }
const TP_CLIENT_COLS = ['liveSessions', 'postMetrics', 'kolCampaigns']
const TP_PREFIX = { liveSessions: 'ls-', postMetrics: 'post-', kolCampaigns: 'kol-', scheduledPosts: 'sp-', brandFollowers: 'bf-' }
const TP_MOD = { liveSessions: 'live', postMetrics: 'posts', kolCampaigns: 'kol' }
const TP_LABEL = { liveSessions: 'siaran live', postMetrics: 'unggahan konten', kolCampaigns: 'kampanye KOL', scheduledPosts: 'jadwal posting' }
const TP_DEFAULT = {
  liveSessions: { hasIncident: false, picNote: '', clientTargetPromo: '', status: 'scheduled' },
  postMetrics: { status: 'recap', clientFeedback: '', picNote: '', likes: 0, subscribes: 0 },
  kolCampaigns: { status: 'recap', clientFeedback: '', picNote: '', isPriorityProduct: false },
  scheduledPosts: { status: 'draft' },
}
const TP_COLS = {
  konten: [['Tanggal', 'date'], ['Brand', 'brand'], ['Platform', 'platform'], ['Jenis unggahan', 'format'], ['Pilar', 'contentPillar'], ['Judul', 'title'], ['Views', 'views'], ['Like', 'likes'], ['Comment', 'comments'], ['Share', 'shares'], ['Subscribe', 'subscribes'], ['Catatan', 'picNote']],
  live: [['Tanggal', 'date'], ['Brand', 'brand'], ['Platform', 'platform'], ['Durasi (menit)', 'durationMinutes'], ['Total penonton', 'views'], ['Penonton terbanyak', 'peakViewers'], ['Klik produk', 'productClicks'], ['Keranjang', 'addToCart'], ['Pesanan', 'orders'], ['Catatan', 'picNote']],
}
const TP_ROLE_TINT = { direktur: 'navy', manajer: 'navy', pic_konten: 'ocean', pic_live: 'ocean', pic_desain: 'ocean', pic_kol: 'ocean', pic_mc: 'ocean', klien: 'amber' }

const TP_UI = {
  tab: 'ringkasan', period: 'ALL', brand: 'ALL', platform: 'ALL', product: 'ALL', logRole: 'ALL', fmt: 'Video',
  size: localStorage.getItem('tp_size') === 'lg' ? 'lg' : 'md',
  attach: null, evidence: null, incStep: 1, confirm: null, lastFocus: null, imp: null,
  calMonth: new Date().toISOString().slice(0, 7),
}
const TP_HIST = {}
let TP_SESS = (() => { try { const s = JSON.parse(localStorage.getItem(TP_SESSION_KEY) || 'null'); return s && s.id ? s : null } catch (e) { return null } })()

/* ---------- Peran & hak akses ---------- */
const tpCan = (cap) => !!TP_SESS && TP_CAPS[cap].includes(TP_SESS.id)
const tpIsKlien = () => !!TP_SESS && TP_SESS.id === 'klien'
const tpJob = () => (TP_SESS && TP_SESS.id !== 'klien' ? PIC_JOBS.find((j) => j.id === TP_SESS.id) : null)
const tpJobLabel = () => (tpIsKlien() ? 'Klien (Brand Owner)' : tpJob() ? tpJob().label : '')
const tpHist = () => (TP_HIST[TP_SESS.id] ||= { undo: [], redo: [] })
const tpScope = () => (tpIsKlien() ? (TP_SESS.brand || '__none__') : TP_UI.brand)
const tpBrandOk = (it) => { const s = tpScope(); return s === 'ALL' || it.brand === s }
/* Penglihatan per jabatan: direktur lihat semua, klien lihat brand sendiri, PIC hanya miliknya */
const tpMayView = (it) => { if (!TP_SESS || !it) return false; if (tpIsKlien()) return tpBrandOk(it); if (TP_SESS.id === 'direktur' || TP_SESS.id === 'manajer' || TP_SESS.id === 'admin_handling') return true; if (TP_SESS.id === 'pic_desain' && it.owner === 'manajer') return true; return it.owner === TP_SESS.id }
const tpTargetVisible = (mod, id) => { const col = Object.keys(TP_MOD).find((k) => TP_MOD[k] === mod); const it = col && tpFind(col, id); return !!it && tpMayView(it) }
const tpFirstName = () => (tpIsKlien() ? (TP_SESS.brand || 'Klien') : tpJobLabel())

/* ---------- Utilitas ---------- */
const tpNum = (n) => Number(n || 0).toLocaleString('id-ID')
const tpCompact = (n) => {
  n = Number(n || 0)
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace('.', ',') + ' jt'
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace('.', ',') + ' rb'
  return String(Math.round(n))
}
const tpRate = (v) => (v == null || !isFinite(v) ? '—' : v.toFixed(1).replace('.', ',') + '%')
const tpDayShort = (d) => new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
const tpDayLong = (d) => new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const tpNowStr = () => new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' WIB'
const tpClone = (o) => (o == null ? null : JSON.parse(JSON.stringify(o)))
const tpFind = (col, id) => TP[col].find((x) => x.id === id)
const tpIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const tpAddM = (iso, n) => { const d = new Date(iso + 'T00:00:00'); d.setMonth(d.getMonth() + n); return tpIso(d) }
const tpPct = (v, d = 1) => (v == null || !isFinite(v) ? null : v)
const tpSumBy = (rows, k) => rows.reduce((a, r) => a + Number(r[k] || 0), 0)
const tpFmtChange = (v, d = 1) => Math.abs(v).toFixed(v >= 100 || v <= -100 ? 0 : d).replace('.', ',')
const tpEr = (rows) => { const v = tpSumBy(rows, 'views'); return v ? ((tpSumBy(rows, 'likes') + tpSumBy(rows, 'comments') + tpSumBy(rows, 'shares')) / v) * 100 : null }

/* ---------- Periode ---------- */
function tpRef() {
  const ds = [...TP.liveSessions.filter((s) => s.status !== 'scheduled').map((s) => s.date), ...TP.postMetrics.map((p) => p.date), ...TP.kolCampaigns.map((k) => k.postDate)].filter(Boolean).sort()
  return ds[ds.length - 1] || '2026-11-30'
}
function tpWin(which) {
  const m = TP_UI.period === '3M' ? 3 : TP_UI.period === '6M' ? 6 : 0
  const ref = tpRef()
  if (!m) return which === 'prev' ? null : ['0000-00-00', '9999-12-31']
  return which === 'prev' ? [tpAddM(ref, -2 * m), tpAddM(ref, -m)] : [tpAddM(ref, -m), ref]
}
const tpIn = (date, which) => { const w = tpWin(which); return !!w && !!date && date > w[0] && date <= w[1] }
const tpPeriodTxt = () => ({ ALL: 'Keseluruhan', '3M': '3 bulan terakhir', '6M': '6 bulan terakhir' })[TP_UI.period]
const tpCmpTxt = () => ({ ALL: '', '3M': 'dibanding 3 bulan sebelumnya', '6M': 'dibanding 6 bulan sebelumnya' })[TP_UI.period]

/* ---------- Pengambilan data sesuai filter ---------- */
const tpLive = (which) => TP.liveSessions.filter((s) => !s.isDeleted && s.status !== 'scheduled' && tpBrandOk(s) && tpMayView(s) && (TP_UI.platform === 'ALL' || s.platform === TP_UI.platform) && tpIn(s.date, which))
const tpLiveList = () => TP.liveSessions.filter((s) => !s.isDeleted && tpBrandOk(s) && tpMayView(s) && (TP_UI.platform === 'ALL' || s.platform === TP_UI.platform)).sort((a, b) => b.date.localeCompare(a.date))
const tpPosts = (which, fmt) => TP.postMetrics.filter((p) => !p.isDeleted && tpBrandOk(p) && tpMayView(p) && tpIn(p.date, which) && (!fmt || p.format === fmt))
const tpPostList = (fmt) => TP.postMetrics.filter((p) => !p.isDeleted && tpBrandOk(p) && tpMayView(p) && p.format === fmt).sort((a, b) => b.date.localeCompare(a.date))
const tpKol = (which) => TP.kolCampaigns.filter((k) => !k.isDeleted && tpBrandOk(k) && tpMayView(k) && tpIn(k.postDate, which) && (TP_UI.product === 'ALL' || k.productName === TP_UI.product))
const tpAggLive = (rows) => {
  const views = tpSumBy(rows, 'views'), clicks = tpSumBy(rows, 'productClicks'), cart = tpSumBy(rows, 'addToCart'), orders = tpSumBy(rows, 'orders')
  return { n: rows.length, views, clicks, cart, orders, ctr: views ? (clicks / views) * 100 : null }
}
const tpAggKol = (rows) => ({ n: rows.length, reach: tpSumBy(rows, 'views'), clicks: tpSumBy(rows, 'productLinkClicks'), score: rows.length ? tpSumBy(rows, 'awarenessScore') / rows.length : null, prio: rows.filter((r) => r.isPriorityProduct).length })
/* Followers per brand per bulan dalam periode aktif */
function tpFolSeries() {
  const w = tpWin('cur')
  const rows = TP.brandFollowers.filter((f) => tpBrandOk(f) && tpMayView(f) && (!w || (f.month > w[0].slice(0, 7) && f.month <= w[1].slice(0, 7))))
  const months = [...new Set(rows.map((r) => r.month))].sort()
  const brands = [...new Set(rows.map((r) => r.brand))].sort()
  const at = (b, m) => { const r = rows.find((x) => x.brand === b && x.month === m); return r ? r.followers : null }
  return { months, brands, at, total: (m) => brands.reduce((a, b) => a + (at(b, m) || 0), 0) }
}

/* ---------- Riwayat & undo/redo per jabatan dan per item ---------- */
const TP_UNDO_COLS = ['liveSessions', 'postMetrics', 'kolCampaigns', 'scheduledPosts']
function tpLog(actor, type, text) {
  TP.activityLogs.unshift({ id: 'log-' + Date.now().toString(36), timestamp: tpNowStr(), actorRole: actor, actionType: type, targetSummary: text, job: TP_SESS ? TP_SESS.id : '' })
  if (TP.activityLogs.length > 500) TP.activityLogs.length = 500
}
const tpActorTag = () => (tpIsKlien() ? 'CLIENT' : 'PIC')
const tpJobTag = () => (tpJob() ? tpJob().label : 'Klien')
function tpRecord(col, before, after, desc) {
  const h = tpHist()
  h.undo.push({ col, id: after.id, before: tpClone(before), after: tpClone(after), desc })
  if (h.undo.length > 40) h.undo.shift()
  h.redo = []
}
function tpApplyHist(e, dir) {
  const arr = TP[e.col]
  const idx = arr.findIndex((x) => x.id === e.id)
  const cur = idx >= 0 ? arr[idx] : null
  if (cur && cur.isLocked) return { ok: false, msg: 'Entri ini sudah dikunci dan tidak bisa dibatalkan lagi.' }
  const expect = dir === 'undo' ? e.after : e.before
  const target = dir === 'undo' ? e.before : e.after
  const same = (cur ? JSON.stringify(cur) : null) === (expect ? JSON.stringify(expect) : null)
  if (!same) return { ok: false, msg: 'Data ini sudah diubah pihak lain sejak aksi tersebut, jadi tidak dibatalkan demi keamanan.' }
  if (target === null) arr.splice(idx, 1)
  else if (idx >= 0) arr[idx] = tpClone(target)
  else arr.push(tpClone(target))
  return { ok: true }
}
function tpUndo() {
  const h = tpHist(), e = h.undo[h.undo.length - 1]
  if (!e) return
  const r = tpApplyHist(e, 'undo')
  if (!r.ok) return toast(r.msg)
  h.undo.pop(); h.redo.push(e)
  tpLog(tpActorTag(), 'BATAL', 'Membatalkan: ' + e.desc + ' (' + tpJobTag() + ')')
  tpSave(); tpRefresh(); toast('Aksi dibatalkan: ' + e.desc)
}
function tpRedo() {
  const h = tpHist(), e = h.redo[h.redo.length - 1]
  if (!e) return
  const r = tpApplyHist(e, 'redo')
  if (!r.ok) return toast(r.msg)
  h.redo.pop(); h.undo.push(e)
  tpLog(tpActorTag(), 'ULANG', 'Mengulang: ' + e.desc + ' (' + tpJobTag() + ')')
  tpSave(); tpRefresh(); toast('Aksi diulang: ' + e.desc)
}

/* ---------- Tindakan data ---------- */
function tpSaveForm(form) {
  const col = form.dataset.col, id = form.dataset.id || null, mode = form.dataset.mode
  if (mode === 'PIC' && !tpCan(TP_EDIT_CAP[col])) return toast('Jabatan Anda tidak punya akses untuk mengubah data ini.')
  if (mode === 'CLIENT' && !(tpCan('client') && TP_CLIENT_COLS.includes(col))) return toast('Hanya klien yang bisa mengisi arahan ini.')
  const spec = TP_FIELDS[col].filter((f) => f.who === mode)
  const v = {}
  for (const f of spec) {
    const el = form.elements[f.k]
    if (!el) continue
    v[f.k] = f.t === 'num' ? Math.max(0, Number(el.value) || 0) : String(el.value || '').trim()
  }
  if (col === 'brandFollowers') {
    const ex = TP.brandFollowers.find((x) => x.brand === v.brand && x.month === v.month)
    if (ex) ex.followers = v.followers
    else TP.brandFollowers.push({ id: TP_PREFIX.brandFollowers + Date.now().toString(36), ...v })
    tpLog('PIC', 'FOLLOWERS', 'Mencatat followers ' + v.brand + ' bulan ' + v.month + ': ' + tpNum(v.followers) + ' (' + tpJobTag() + ').')
  } else if (id) {
    const item = tpFind(col, id)
    if (!item || item.isLocked) return toast('Laporan ini sudah dikunci dan tidak bisa diubah.')
    const before = tpClone(item)
    Object.assign(item, v)
    tpRecord(col, before, item, 'Ubah ' + TP_LABEL[col])
    tpLog(tpActorTag(), 'UBAH DATA', (mode === 'PIC' ? 'Memperbarui ' : 'Mengisi arahan untuk ') + TP_LABEL[col] + ' (' + tpJobTag() + ').')
  } else {
    const item = { id: TP_PREFIX[col] + Date.now().toString(36), ...TP_DEFAULT[col], ...v, isLocked: false, isDeleted: false }
    if (col === 'postMetrics') item.platform = item.platform || 'Instagram'
    TP[col].push(item)
    tpRecord(col, null, item, 'Tambah ' + TP_LABEL[col])
    tpLog('PIC', 'TAMBAH DATA', 'Menambahkan ' + TP_LABEL[col] + ' (' + tpJobTag() + ').')
  }
  tpSave(); tpCloseOverlay(true); tpRefresh(); toast('Perubahan tersimpan.')
}
function tpAskDelete(col, id) {
  const item = tpFind(col, id)
  if (!item || item.isLocked || !tpCan(TP_EDIT_CAP[col])) return
  tpConfirm('Hapus data ini?', 'Data akan disembunyikan dari daftar. Anda masih bisa memulihkannya dengan tombol Batalkan.', 'Ya, sembunyikan', () => {
    const before = tpClone(item)
    item.isDeleted = true
    tpRecord(col, before, item, 'Hapus ' + TP_LABEL[col])
    tpLog('PIC', 'HAPUS (SEMENTARA)', 'Menyembunyikan ' + TP_LABEL[col] + ' (' + tpJobTag() + ').')
    tpSave(); tpRefresh(); toast('Data disembunyikan. Tekan Batalkan untuk memulihkan.')
  }, 'bad')
}
function tpAskApprove(col, id) {
  const item = tpFind(col, id)
  if (!item || item.isLocked || !tpCan('approve') || item.status === 'scheduled') return
  tpConfirm('Setujui dan kunci laporan ini?', 'Setelah dikunci, angka tidak bisa diubah dan tidak bisa dibatalkan lagi. Pastikan angkanya sudah sesuai.', 'Ya, setujui & kunci', () => {
    item.isLocked = true
    item.status = 'verified'
    tpLog('CLIENT', 'SETUJUI & KUNCI', 'Menyetujui dan mengunci ' + TP_LABEL[col] + ' (' + (item.date || item.postDate) + ').')
    tpSave(); tpRefresh(); toast('Laporan disetujui dan terkunci.')
  }, 'ok')
}
function tpTogglePrio(id) {
  const item = tpFind('kolCampaigns', id)
  if (!item || item.isLocked || !tpCan('client')) return
  item.isPriorityProduct = !item.isPriorityProduct
  tpLog('CLIENT', 'PRODUK PRIORITAS', (item.isPriorityProduct ? 'Menandai' : 'Melepas tanda') + ' produk prioritas: ' + item.productName + '.')
  tpSave(); tpRefresh()
}
function tpMoveCal(id, date) {
  const item = tpFind('scheduledPosts', id)
  if (!item || !tpCan('kalender') || !date || item.date === date) return
  const before = tpClone(item)
  item.date = date
  tpRecord('scheduledPosts', before, item, 'Pindah jadwal "' + item.title + '"')
  tpLog('PIC', 'KALENDER', 'Memindahkan jadwal "' + item.title + '" ke ' + tpDayLong(date) + '.')
  tpSave(); tpRefresh(); toast('Jadwal dipindahkan ke ' + tpDayShort(date) + '.')
}
function tpSetRisk(level) {
  if (!tpCan('risk') || !TP_RISK[level]) return
  TP.accountRisk = { ...TP.accountRisk, level, score: TP_RISK[level].score, reason: TP_RISK[level].text, updatedAt: tpNowStr() }
  tpLog('PIC', 'STATUS AKUN', 'Mengubah status kesehatan akun menjadi ' + TP_RISK[level].label.toUpperCase() + '.')
  tpSave(); tpRefresh(); toast('Status kesehatan akun diperbarui.')
}
function tpToggleClaim(id) {
  const r = TP.claimRules.find((x) => x.id === id)
  if (!r || !tpCan('client')) return
  r.approvedByClient = !r.approvedByClient
  tpLog('CLIENT', 'BATAS KLAIM', (r.approvedByClient ? 'Menyetujui' : 'Membatalkan persetujuan') + ' aturan: "' + r.text.slice(0, 50) + '…"')
  tpSave(); tpRefresh(); toast(r.approvedByClient ? 'Aturan klaim disetujui.' : 'Persetujuan aturan dibatalkan.')
}
function tpAddClaim(form) {
  const text = String(form.elements.rule.value || '').trim()
  if (!text || !tpCan('claimAdd')) return
  TP.claimRules.push({ id: 'clm-' + Date.now().toString(36), text, approvedByClient: false })
  tpLog('PIC', 'BATAS KLAIM', 'Menambahkan aturan klaim baru untuk ditinjau klien.')
  tpSave(); tpRefresh(); toast('Aturan ditambahkan. Menunggu persetujuan klien.')
}
function tpApproveHandover(ticketId) {
  const t = TP.incidentTickets.find((x) => x.id === ticketId)
  if (!t || !tpCan('client')) return
  const inp = document.getElementById('ho-' + ticketId)
  t.handoverApprovedByClient = true
  t.clientHandoverFeedback = (inp && inp.value.trim()) || 'Disetujui jeda sementara oleh klien.'
  TP.accountRisk = { ...TP.accountRisk, level: 'yellow', score: TP_RISK.yellow.score, reason: 'Jeda sementara disetujui klien untuk evaluasi naskah dan klaim produk.', updatedAt: tpNowStr() }
  tpLog('CLIENT', 'JEDA DISETUJUI', 'Menyetujui pengembalian sementara platform untuk tiket ' + ticketId + '.')
  tpSave(); tpRefresh(); toast('Jeda sementara disetujui.')
}

/* ---------- Insiden (wizard 3 langkah) ---------- */
function tpOpenIncident() {
  if (!tpCan('incident')) return
  const sessions = TP.liveSessions.filter((s) => !s.isDeleted && s.status !== 'scheduled' && tpBrandOk(s))
  if (!sessions.length) return toast('Belum ada siaran yang sudah tayang untuk dicatat insidennya.')
  TP_UI.incStep = 1; TP_UI.evidence = null
  const opts = sessions.slice().sort((a, b) => b.date.localeCompare(a.date)).map((s) => `<option value="${esc(s.id)}">${tpDayShort(s.date)} · ${esc(s.brand)} · ${esc(s.platform)} (${tpNum(s.views)} penonton)</option>`).join('')
  const cats = Object.entries(TP_INC).map(([k, c], i) => `
    <label class="tp-choice"><input type="radio" name="category" value="${k}" ${i === 0 ? 'checked' : ''} required>
      <div><strong>${c.label}</strong><span>${c.help}</span></div></label>`).join('')
  tpOpen(`
    ${tpWho('PIC')}
    <h2 id="tp-ov-title">Catat insiden & ajukan jeda platform</h2>
    <p class="tp-hint">Tiga langkah singkat. Tekan Lanjut untuk pindah langkah.</p>
    <div class="tp-steps" aria-label="Langkah pencatatan">
      <span data-st="1" aria-current="step">1. Pilih siaran</span><span data-st="2">2. Jelaskan</span><span data-st="3">3. Bukti & jeda</span>
    </div>
    <form id="tp-inc-form" data-tp-form="incident" novalidate>
      <fieldset class="tp-fieldset" data-step="1">
        <div class="tp-field"><label for="inc-session">Siaran mana yang bermasalah?</label>
          <select id="inc-session" name="sessionId" required>${opts}</select>
          <p class="tp-hint">Pilih siaran tempat kejadian terjadi.</p></div>
      </fieldset>
      <fieldset class="tp-fieldset" data-step="2" hidden>
        <p class="tp-label-b" style="margin-bottom:.5rem">Apa penyebabnya?</p>
        <div class="tp-choices">${cats}</div>
        <div class="tp-field"><label for="inc-analysis">Ceritakan kejadiannya</label>
          <textarea id="inc-analysis" name="analysis" rows="4" required aria-describedby="inc-analysis-h"></textarea>
          <p class="tp-hint" id="inc-analysis-h">Tulis jam kejadian, apa yang terjadi, dan langkah yang sudah dilakukan.</p></div>
      </fieldset>
      <fieldset class="tp-fieldset" data-step="3" hidden>
        <div class="tp-field"><label for="inc-evidence">Tangkapan layar notifikasi platform (opsional)</label>
          <input id="inc-evidence" type="file" accept="image/*" class="tp-input" data-tp-file="evidence" aria-describedby="inc-ev-h">
          <p class="tp-hint" id="inc-ev-h">Maksimal 1,5 MB. Jika kosong, dipakai contoh bukti standar.</p>
          <img id="tp-ev-prev" class="tp-ev-prev" src="images/tp/sample-ai-warning-evidence.png" alt="Pratinjau bukti tangkapan layar" hidden></div>
        <label class="tp-check"><input type="checkbox" name="handover" checked>
          <span>Ajukan <strong>jeda sementara platform</strong> kepada klien, untuk mencegah akun dibekukan permanen.</span></label>
      </fieldset>
      <div class="tp-form-actions">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="inc-back" id="inc-back" hidden>Kembali</button>
        <button type="button" class="tp-btn tp-btn--primary" data-tp-act="inc-next" id="inc-next">Lanjut</button>
        <button type="submit" class="tp-btn tp-btn--bad" id="inc-submit" hidden>${ic('AlertTriangle', 18)} Kirim tiket</button>
      </div>
    </form>`)
}
function paintSteps(n) {
  $$('#tp-overlay [data-st]').forEach((el) => {
    const k = +el.dataset.st
    if (k === n) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current')
    el.classList.toggle('done', k < n)
  })
}
function tpIncGo(n, bad) {
  TP_UI.incStep = n
  const form = $('#tp-inc-form')
  form.querySelectorAll('[data-step]').forEach((fs) => { fs.hidden = +fs.dataset.step !== n })
  $('#inc-back').hidden = n === 1; $('#inc-next').hidden = n === 3; $('#inc-submit').hidden = n !== 3
  paintSteps(n)
  bad && bad.reportValidity()
}
function tpIncNext(dir) {
  const form = $('#tp-inc-form'); if (!form) return
  const cur = TP_UI.incStep
  if (dir > 0) {
    const fs = form.querySelector(`[data-step="${cur}"]`)
    const bad = [...fs.querySelectorAll('input,select,textarea')].find((i) => !i.checkValidity())
    if (bad) return bad.reportValidity()
  }
  tpIncGo(Math.min(3, Math.max(1, cur + dir)))
  const f = form.querySelector(`[data-step="${TP_UI.incStep}"] input, [data-step="${TP_UI.incStep}"] select, [data-step="${TP_UI.incStep}"] textarea`)
  f && f.focus()
}
function tpSaveIncident(form) {
  if (!tpCan('incident')) return
  for (let n = 1; n <= 3; n++) {
    const fs = form.querySelector(`[data-step="${n}"]`)
    const bad = [...fs.querySelectorAll('input,select,textarea')].find((i) => !i.checkValidity())
    if (bad) return tpIncGo(n, bad)
  }
  const s = tpFind('liveSessions', form.elements.sessionId.value)
  if (!s) return
  const category = form.querySelector('input[name="category"]:checked').value
  const handover = !!form.elements.handover.checked
  TP.incidentTickets.unshift({
    id: 'inc-' + Date.now().toString(36), sessionId: s.id, platform: s.platform, sessionDate: s.date, category,
    picAnalysis: String(form.elements.analysis.value || '').trim(),
    evidencePreviewUrl: TP_UI.evidence || 'images/tp/sample-ai-warning-evidence.png',
    handoverRequested: handover, handoverApprovedByClient: false, clientHandoverFeedback: '', createdAt: tpNowStr(),
  })
  s.hasIncident = true
  if (handover) TP.accountRisk = { level: 'red', score: TP_RISK.red.score, platform: s.platform, reason: 'Pengajuan jeda platform menunggu persetujuan klien.', updatedAt: tpNowStr() }
  else if (TP.accountRisk.level === 'green') TP.accountRisk = { ...TP.accountRisk, level: 'yellow', score: TP_RISK.yellow.score, reason: TP_RISK.yellow.text, updatedAt: tpNowStr() }
  tpLog('PIC', 'INSIDEN', 'Mencatat insiden (' + TP_INC[category].label + ') pada siaran ' + s.brand + ' ' + s.platform + ' ' + s.date + (handover ? ' dan mengajukan jeda platform.' : '.'))
  TP_UI.evidence = null
  tpSave(); tpCloseOverlay(true); tpRefresh(); toast('Tiket insiden tercatat dan ditandai di grafik.')
}

/* ---------- Diskusi kontekstual ---------- */
function tpUnresolved() {
  const map = new Map()
  TP.commentThreads.forEach((c) => { if (!c.isResolved && tpTargetVisible(c.targetModule, c.targetId)) map.set(c.targetModule + '|' + c.targetId, { mod: c.targetModule, id: c.targetId }) })
  return [...map.values()]
}
const tpThreadCount = (mod, id) => TP.commentThreads.filter((c) => c.targetModule === mod && c.targetId === id).length
const tpThreadOpen = (mod, id) => TP.commentThreads.some((c) => c.targetModule === mod && c.targetId === id && !c.isResolved)
function tpContext(mod, id) {
  if (mod === 'live') {
    const s = tpFind('liveSessions', id)
    return s ? { title: 'Siaran ' + s.brand + ' di ' + s.platform + ', ' + tpDayLong(s.date), sub: tpNum(s.views) + ' penonton · ' + tpNum(s.productClicks) + ' klik produk · ' + tpNum(s.orders) + ' pesanan' } : { title: 'Siaran', sub: '' }
  }
  if (mod === 'posts') {
    const p = tpFind('postMetrics', id)
    return p ? { title: p.format + ': ' + p.title, sub: tpNum(p.views) + ' views · ' + tpNum(p.likes) + ' like · ' + tpNum(p.comments) + ' comment · ' + tpNum(p.shares) + ' share' } : { title: 'Unggahan', sub: '' }
  }
  const k = tpFind('kolCampaigns', id)
  return k ? { title: k.kolName + ' untuk ' + k.productName, sub: tpNum(k.views) + ' reach · ' + tpNum(k.productLinkClicks) + ' klik tautan · skor ' + k.awarenessScore + ' / 10' } : { title: 'Kampanye KOL', sub: '' }
}
const tpMsgHtml = (m) => `
  <article class="tp-msg tp-msg--${m.senderRole === 'PIC' ? 'pic' : 'cli'}">
    <p class="tp-msg-meta"><strong>${m.senderRole === 'PIC' ? 'Tim agensi' : 'Klien (Brand Owner)'}</strong> · ${esc(m.timestamp)}</p>
    <p>${esc(m.message)}</p>
    ${m.attachmentUrl ? `<button type="button" class="tp-thumb" data-tp-act="zoom" data-src="${esc(m.attachmentUrl)}" aria-label="Perbesar lampiran gambar"><img src="${esc(m.attachmentUrl)}" alt="Lampiran gambar"></button>` : ''}
  </article>`
function tpOpenDiscuss(mod, id) {
  const ctx = tpContext(mod, id)
  const msgs = TP.commentThreads.filter((c) => c.targetModule === mod && c.targetId === id)
  const resolved = msgs.length ? msgs.every((m) => m.isResolved) : true
  tpOpen(`
    <p class="tp-kicker" style="color:var(--ocean)">Diskusi kontekstual</p>
    <h2 id="tp-ov-title">${esc(ctx.title)}</h2>
    <p class="tp-ov-ctx">${esc(ctx.sub)}</p>
    <div class="tp-statusbar" style="margin-top:.9rem">
      ${resolved ? tpChip('ok', 'Check', 'Sudah selesai') : tpChip('warn', 'Clock', 'Perlu tindak lanjut')}
      <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="resolve" data-mod="${mod}" data-id="${esc(id)}">${resolved ? 'Buka lagi diskusi' : 'Tandai selesai'}</button>
    </div>
    <div class="tp-thread" id="tp-thread" aria-live="polite">
      ${msgs.length ? msgs.map(tpMsgHtml).join('') : '<p class="tp-empty">Belum ada pesan. Tulis pertanyaan atau klarifikasi di bawah.</p>'}
    </div>
    <form class="tp-reply" data-tp-form="reply" data-mod="${mod}" data-id="${esc(id)}">
      <label for="tp-reply-txt" class="tp-label-b">Tulis pesan</label>
      <textarea id="tp-reply-txt" name="msg" rows="3" required placeholder="Contoh: Mengapa penonton turun di menit ke-45?"></textarea>
      <div class="tp-reply-f">
        <label class="tp-btn tp-btn--ghost tp-btn--sm tp-file">${ic('Paperclip', 16)} Lampirkan gambar
          <input type="file" accept="image/*" class="tp-sr" data-tp-file="attach"></label>
        <span id="tp-attach-name" class="tp-hint"></span>
        <button type="submit" class="tp-btn tp-btn--primary">${ic('Send', 18)} Kirim</button>
      </div>
    </form>`, { side: true })
  const th = document.getElementById('tp-thread'); if (th) th.scrollTop = th.scrollHeight
}
function tpPostReply(form) {
  const text = String(form.elements.msg.value || '').trim()
  if (!text) return
  const mod = form.dataset.mod, id = form.dataset.id
  TP.commentThreads.forEach((c) => { if (c.targetModule === mod && c.targetId === id) c.isResolved = false })
  TP.commentThreads.push({ id: 'cmt-' + Date.now().toString(36), targetModule: mod, targetId: id, senderRole: tpActorTag(), message: text, attachmentUrl: TP_UI.attach, timestamp: tpNowStr(), isResolved: false })
  tpLog(tpActorTag(), 'DISKUSI', 'Mengirim pesan pada diskusi ' + mod + ' (' + tpJobTag() + ').')
  TP_UI.attach = null
  tpSave(); tpOpenDiscuss(mod, id); tpRefresh(); toast('Pesan terkirim.')
}
function tpToggleResolve(mod, id) {
  const msgs = TP.commentThreads.filter((c) => c.targetModule === mod && c.targetId === id)
  if (!msgs.length) return
  const now = msgs.every((m) => m.isResolved)
  msgs.forEach((m) => { m.isResolved = !now })
  tpLog(tpActorTag(), 'STATUS DISKUSI', (now ? 'Membuka lagi' : 'Menandai selesai') + ' diskusi (' + tpJobTag() + ').')
  tpSave(); tpOpenDiscuss(mod, id); tpRefresh()
}

/* ---------- Overlay (modal & laci samping) ---------- */
function tpOpen(html, opts = {}) {
  if (!$('#tp-overlay')) TP_UI.lastFocus = document.activeElement
  tpCloseOverlay(true)
  const ov = document.createElement('div')
  ov.id = 'tp-overlay'
  ov.className = 'tp tp-ov' + (opts.side ? ' tp-side' : '')
  ov.dataset.size = TP_UI.size
  ov.innerHTML = `<div class="tp-modal" role="dialog" aria-modal="true" aria-labelledby="tp-ov-title">
    <button type="button" class="tp-x" data-tp-act="close" aria-label="Tutup">${ic('X', 22)}</button>${html}</div>`
  ov.addEventListener('click', (e) => { if (e.target === ov) tpCloseOverlay() })
  document.body.appendChild(ov)
  document.body.style.overflow = 'hidden'
  setTimeout(() => {
    const f = ov.querySelector('input:not([type=hidden]):not(.tp-sr), select, textarea, button:not(.tp-x)') || ov.querySelector('.tp-x')
    f && f.focus()
  }, 40)
}
function tpCloseOverlay(silent) {
  const ov = $('#tp-overlay'); if (!ov) return
  ov.remove()
  document.body.style.overflow = ''
  if (!silent && TP_UI.lastFocus && document.contains(TP_UI.lastFocus)) TP_UI.lastFocus.focus()
}
function tpConfirm(title, text, yesLabel, onYes, tone = 'primary') {
  TP_UI.confirm = onYes
  tpOpen(`<h2 id="tp-ov-title">${title}</h2><p class="tp-lead-d">${text}</p>
    <div class="tp-form-actions">
      <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
      <button type="button" class="tp-btn tp-btn--${tone}" data-tp-act="confirm-yes">${yesLabel}</button>
    </div>`)
}
function tpZoom(src) {
  tpOpen(`<h2 id="tp-ov-title">Bukti tangkapan layar</h2><img class="tp-zoom" src="${esc(src)}" alt="Bukti tangkapan layar diperbesar">`)
}
const tpWho = (job) => (job === 'PIC'
  ? `<span class="tp-who tp-who--pic">${ic('Briefcase', 16)} Diisi tim agensi</span>`
  : `<span class="tp-who tp-who--cli">${ic('Users', 16)} Diisi oleh klien</span>`)

/* ---------- Formulir (kolom dipisah sesuai peran) ---------- */
function tpFieldHtml(f, item, defaults) {
  const id = 'f-' + f.k
  const d = defaults || {}
  const dflt = d[f.k] !== undefined ? d[f.k] : f.t === 'date' ? tpRef() : f.t === 'select' ? (Array.isArray(f.o[0]) ? f.o[0][0] : f.o[0]) : f.t === 'num' ? 0 : ''
  const raw = item && item[f.k] != null ? item[f.k] : dflt
  const hint = f.hint ? `<p class="tp-hint" id="${id}-h">${f.hint}</p>` : ''
  const aria = f.hint ? ` aria-describedby="${id}-h"` : ''
  let ctrl
  if (f.t === 'select') {
    ctrl = `<select id="${id}" name="${f.k}"${aria}>${f.o.map((o) => {
      const [v, l] = Array.isArray(o) ? o : [o, o]
      return `<option value="${esc(v)}" ${String(v) === String(raw) ? 'selected' : ''}>${esc(l)}</option>`
    }).join('')}</select>`
  } else if (f.t === 'textarea') {
    ctrl = `<textarea id="${id}" name="${f.k}" rows="3"${aria}>${esc(raw)}</textarea>`
  } else {
    const type = f.t === 'num' ? 'number' : f.t
    const extra = f.t === 'num' ? `min="0" step="any" inputmode="decimal"${f.max ? ` max="${f.max}"` : ''}` : ''
    ctrl = `<input id="${id}" name="${f.k}" type="${type}" ${extra} value="${esc(raw)}"${f.r ? ' required' : ''}${aria}>`
  }
  return `<div class="tp-field"><label for="${id}">${f.l}${f.r ? ' <span class="tp-req">(wajib)</span>' : ''}</label>${ctrl}${hint}</div>`
}
function tpOpenForm(col, id, defaults) {
  const item = id ? tpFind(col, id) : null
  if (id && (!item || item.isLocked)) return toast('Laporan ini sudah dikunci dan tidak bisa diubah.')
  let mode = null
  if (tpCan(TP_EDIT_CAP[col])) mode = 'PIC'
  else if (tpCan('client') && TP_CLIENT_COLS.includes(col) && id) mode = 'CLIENT'
  if (!mode) return
  if (col === 'brandFollowers' && !id) mode = 'PIC'
  const spec = TP_FIELDS[col].filter((f) => f.who === mode)
  const titles = { liveSessions: 'siaran live', postMetrics: 'unggahan konten', kolCampaigns: 'kampanye KOL', scheduledPosts: 'jadwal posting', brandFollowers: 'followers brand' }
  const title = mode === 'CLIENT' ? 'Isi target & arahan' : (id ? 'Ubah ' : 'Tambah ') + titles[col]
  const sub = mode === 'CLIENT' ? 'Tulis target atau arahan Anda. Angka hasil dari tim tidak diubah di sini.' : 'Isi dengan lengkap. Setelah klien menyetujui, laporan dikunci dan tidak bisa diubah.'
  tpOpen(`${tpWho(mode === 'CLIENT' ? 'CLIENT' : 'PIC')}<h2 id="tp-ov-title">${title}</h2><p class="tp-hint" style="margin-bottom:1rem">${sub}</p>
    <form class="tp-form" data-tp-form="crud" data-col="${col}" data-id="${id || ''}" data-mode="${mode}">
      ${spec.map((f) => tpFieldHtml(f, item, defaults)).join('')}
      <div class="tp-form-actions">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
        <button type="submit" class="tp-btn tp-btn--primary">${ic('Check', 18)} Simpan</button>
      </div>
    </form>`)
}
function tpOpenFollowers() {
  if (!tpCan('followers')) return
  const defaults = { month: TP_UI.calMonth, brand: tpScope() !== 'ALL' ? tpScope() : TP_BRANDS[0] }
  tpOpen(`${tpWho('PIC')}<h2 id="tp-ov-title">Catat followers brand</h2>
    <p class="tp-hint" style="margin-bottom:1rem">Angka followers di akhir bulan. Dipakai untuk melihat peningkatan awareness brand.</p>
    <form class="tp-form" data-tp-form="crud" data-col="brandFollowers" data-id="" data-mode="PIC">
      ${TP_FIELDS.brandFollowers.map((f) => tpFieldHtml(f, null, defaults)).join('')}
      <div class="tp-form-actions"><button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
      <button type="submit" class="tp-btn tp-btn--primary">${ic('Check', 18)} Simpan</button></div></form>`)
}

/* ---------- Impor & ekspor Excel (SheetJS, dimuat saat dibutuhkan) ---------- */
async function tpXlsx() {
  await loadScript('js/vendor/xlsx.full.min.js')
  return window.XLSX
}
function tpExcelDate(v) {
  if (typeof v === 'number') { const d = new Date((v - 25569) * 864e5); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}` }
  const s = String(v || '').trim()
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null
}
function tpValidate(kind, it) {
  const e = []
  const date = tpExcelDate(it.date); if (!date) e.push('tanggal harus YYYY-MM-DD')
  else it.date = date
  if (!TP_BRANDS.includes(String(it.brand))) e.push('brand harus salah satu dari: ' + TP_BRANDS.join(', '))
  const plats = kind === 'konten' ? TP_POST_PLAT : TP_LIVE_PLAT
  if (!plats.includes(String(it.platform))) e.push('platform tidak dikenali')
  if (kind === 'konten' && !TP_FORMATS.includes(String(it.format))) e.push('jenis unggahan harus Video, Foto/Feed Instagram, atau Story')
  const nums = kind === 'konten' ? ['views', 'likes', 'comments', 'shares', 'subscribes'] : ['durationMinutes', 'views', 'peakViewers', 'productClicks', 'addToCart', 'orders']
  nums.forEach((k) => { if (it[k] === '' || it[k] == null) it[k] = 0; if (!isFinite(Number(it[k])) || Number(it[k]) < 0) e.push(k + ' harus angka 0 atau lebih') })
  if (kind === 'konten' && !String(it.title || '').trim()) e.push('judul wajib diisi')
  return e
}
function tpNormalize(kind, it) {
  const out = { id: TP_PREFIX[kind === 'konten' ? 'postMetrics' : 'liveSessions'] + Math.random().toString(36).slice(2, 8), isLocked: false, isDeleted: false, picNote: String(it.picNote || '') }
  if (kind === 'konten') {
    Object.assign(out, { date: it.date, brand: String(it.brand), platform: String(it.platform), format: String(it.format), contentPillar: String(it.contentPillar || 'Educational'), title: String(it.title).trim(), views: Number(it.views), likes: Number(it.likes), comments: Number(it.comments), shares: Number(it.shares), subscribes: Number(it.subscribes), status: 'recap', clientFeedback: '' })
  } else {
    Object.assign(out, { date: it.date, brand: String(it.brand), platform: String(it.platform), durationMinutes: Number(it.durationMinutes), views: Number(it.views), peakViewers: Number(it.peakViewers), productClicks: Number(it.productClicks), addToCart: Number(it.addToCart), orders: Number(it.orders), status: 'recap', hasIncident: false, clientTargetPromo: '' })
  }
  return out
}
async function tpImportFile(input) {
  const kind = input.dataset.tpImport
  const file = input.files && input.files[0]
  input.value = ''
  if (!file) return
  const need = kind === 'konten' ? 'konten' : 'live'
  if (!tpCan(need)) return toast('Jabatan Anda tidak punya akses impor untuk laporan ini.')
  try {
    const X = await tpXlsx()
    const wb = X.read(await file.arrayBuffer(), { type: 'array' })
    const rows = X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '' })
    const map = Object.fromEntries(TP_COLS[kind].map(([l, k]) => [l.toLowerCase(), k]))
    const ok = [], errs = []
    rows.forEach((r, i) => {
      const it = {}
      Object.entries(r).forEach(([h, v]) => { const k = map[String(h).trim().toLowerCase()]; if (k) it[k] = v })
      const e = tpValidate(kind, it)
      if (e.length) errs.push(`Baris ${i + 2}: ${e.join('; ')}`)
      else ok.push(tpNormalize(kind, it))
    })
    TP_UI.imp = { kind, ok, errs, total: rows.length, file: file.name }
    tpOpenImport()
  } catch (err) {
    toast('File tidak bisa dibaca. Pastikan memakai template Excel.')
  }
}
function tpOpenImport() {
  const im = TP_UI.imp
  const label = im.kind === 'konten' ? 'laporan konten' : 'laporan live'
  const preview = im.ok.slice(0, 5).map((r) => `<tr><td>${tpDayShort(r.date)}</td><td>${esc(r.brand)}</td><td>${esc(r.platform)}</td><td>${esc(r.format || r.durationMinutes + ' mnt')}</td><td>${tpNum(r.views)}</td></tr>`).join('')
  tpOpen(`<h2 id="tp-ov-title">Periksa impor ${label}</h2>
    <p class="tp-lead-d">File <strong>${esc(im.file)}</strong>: ${tpNum(im.ok.length)} baris siap disimpan dari ${tpNum(im.total)} baris.</p>
    ${im.errs.length ? `<div class="tp-alert" style="margin-bottom:.8rem;align-items:flex-start">${ic('AlertTriangle', 18)}<div><strong>${im.errs.length} baris perlu diperbaiki dan tidak akan disimpan:</strong><ul style="margin:.4rem 0 0 1rem">${im.errs.slice(0, 6).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${im.errs.length > 6 ? `<p class="tp-hint">dan ${im.errs.length - 6} baris lainnya</p>` : ''}</div></div>` : ''}
    ${im.ok.length ? `<div class="tp-table-wrap"><table class="tp-table"><caption class="tp-sr">Pratinjau 5 baris pertama</caption><thead><tr><th>Tanggal</th><th>Brand</th><th>Platform</th><th>${im.kind === 'konten' ? 'Jenis' : 'Durasi'}</th><th>Views</th></tr></thead><tbody>${preview}</tbody></table></div>` : ''}
    <div class="tp-form-actions">
      <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
      ${im.ok.length ? `<button type="button" class="tp-btn tp-btn--primary" data-tp-act="import-commit">${ic('Check', 18)} Simpan ${tpNum(im.ok.length)} baris</button>` : ''}
    </div>`)
}
function tpImportCommit() {
  const im = TP_UI.imp
  if (!im || !im.ok.length) return
  const col = im.kind === 'konten' ? 'postMetrics' : 'liveSessions'
  TP[col].push(...im.ok)
  tpLog('PIC', 'IMPOR EXCEL', `Mengimpor ${im.ok.length} baris ${im.kind === 'konten' ? 'laporan konten' : 'laporan live'} dari ${im.file} (${tpJobTag()}).`)
  TP_UI.imp = null
  tpSave(); tpCloseOverlay(true); tpRefresh(); toast(`${im.ok.length} baris berhasil diimpor.`)
}
function tpRowsForExport(kind) {
  if (kind === 'konten') return tpPosts('cur', TP_UI.fmt).map((p) => ({ Tanggal: p.date, Brand: p.brand, Platform: p.platform, 'Jenis unggahan': p.format, Pilar: p.contentPillar, Judul: p.title, Views: p.views, Like: p.likes, Comment: p.comments, Share: p.shares, Subscribe: p.format === 'Video' ? p.subscribes : 0, 'Engagement (%)': +(((p.likes + p.comments + p.shares) / (p.views || 1)) * 100).toFixed(2), Catatan: p.picNote || '' }))
  return tpLive('cur').map((s) => ({ Tanggal: s.date, Brand: s.brand, Platform: s.platform, 'Durasi (menit)': s.durationMinutes, 'Total penonton': s.views, 'Penonton terbanyak': s.peakViewers, 'Klik produk': s.productClicks, Keranjang: s.addToCart, Pesanan: s.orders, 'CTR (%)': s.views ? +((s.productClicks / s.views) * 100).toFixed(2) : 0, Catatan: s.picNote || '' }))
}
async function tpDownload(rows, name, sheets) {
  const X = await tpXlsx()
  const wb = X.utils.book_new()
  const list = sheets || [['Data', rows]]
  list.forEach(([sheet, data]) => {
    const ws = X.utils.json_to_sheet(data.length ? data : [{ Keterangan: 'Belum ada data pada filter ini' }])
    X.utils.book_append_sheet(wb, ws, sheet)
  })
  X.writeFile(wb, name)
}
async function tpExport(kind) {
  if (!tpCan('export')) return
  const d = tpIso(new Date())
  const name = kind === 'konten' ? `laporan-konten-${TP_UI.fmt.replace(/\W+/g, '-').toLowerCase()}-${d}.xlsx` : `laporan-live-${d}.xlsx`
  await tpDownload(tpRowsForExport(kind), name)
  tpLog(tpActorTag(), 'EKSPOR', 'Mengunduh ' + (kind === 'konten' ? 'laporan konten' : 'laporan live') + ' (' + tpJobTag() + ').')
  tpSave()
}
async function tpTemplate(kind) {
  const X = await tpXlsx()
  const wb = X.utils.book_new()
  const headers = TP_COLS[kind].map(([l]) => l)
  const sample = kind === 'konten'
    ? { Tanggal: '2026-11-30', Brand: 'Neabeauty', Platform: 'Instagram', 'Jenis unggahan': 'Foto/Feed Instagram', Pilar: 'Educational', Judul: 'Contoh judul konten', Views: 12000, Like: 900, Comment: 80, Share: 150, Subscribe: 0, Catatan: '' }
    : { Tanggal: '2026-11-30', Brand: 'Neabeauty', Platform: 'TikTok Live', 'Durasi (menit)': 120, 'Total penonton': 9000, 'Penonton terbanyak': 1100, 'Klik produk': 600, Keranjang: 260, Pesanan: 34, Catatan: '' }
  X.utils.book_append_sheet(wb, X.utils.json_to_sheet([sample], { header: headers }), 'Data')
  const help = [['Kolom', 'Aturan isi'], ['Tanggal', 'Format YYYY-MM-DD, mis. 2026-11-30'], ['Brand', TP_BRANDS.join(', ')], ['Platform', kind === 'konten' ? TP_POST_PLAT.join(', ') : TP_LIVE_PLAT.join(', ')]]
  if (kind === 'konten') help.push(['Jenis unggahan', TP_FORMATS.join(', ') + '. Subscribe hanya diisi untuk Video.'])
  help.push(['Angka', 'Tanpa Rp, titik ribuan, atau simbol %. Isi 0 bila tidak ada.'], ['Hapus baris contoh', 'Hapus baris contoh sebelum mengisi data asli.'])
  X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(help), 'Petunjuk')
  X.writeFile(wb, kind === 'konten' ? 'template-laporan-konten.xlsx' : 'template-laporan-live.xlsx')
}
async function tpPeriodic() {
  if (!tpCan('export')) return
  const cur = tpAggLive(tpLive('cur')), posts = tpPosts('cur'), kpi = tpAggKol(tpKol('cur'))
  const fol = tpFolSeries()
  const summary = [
    { Ukuran: 'Periode', Nilai: tpPeriodTxt() },
    { Ukuran: 'Brand', Nilai: tpScope() === 'ALL' ? 'Semua brand' : tpScope() },
    { Ukuran: 'Unggahan konten', Nilai: posts.length },
    { Ukuran: 'Views konten', Nilai: tpSumBy(posts, 'views') },
    { Ukuran: 'Engagement konten (%)', Nilai: tpRate(tpEr(posts)) },
    { Ukuran: 'Siaran live', Nilai: cur.n },
    { Ukuran: 'Penonton live', Nilai: cur.views },
    { Ukuran: 'Klik produk', Nilai: cur.clicks },
    { Ukuran: 'Pesanan', Nilai: cur.orders },
    { Ukuran: 'Kampanye KOL', Nilai: kpi.n },
    { Ukuran: 'Reach KOL', Nilai: kpi.reach },
  ]
  const folRows = fol.brands.flatMap((b) => fol.months.map((m) => ({ Brand: b, Bulan: m, Followers: fol.at(b, m) })))
  const sheets = [
    ['Ringkasan', summary],
    ['Laporan Konten', tpPosts('cur').map((p) => ({ Tanggal: p.date, Brand: p.brand, 'Jenis unggahan': p.format, Platform: p.platform, Judul: p.title, Views: p.views, Like: p.likes, Comment: p.comments, Share: p.shares, Subscribe: p.format === 'Video' ? p.subscribes : 0 }))],
    ['Laporan Live', tpLive('cur').map((s) => ({ Tanggal: s.date, Brand: s.brand, Platform: s.platform, 'Total penonton': s.views, 'Klik produk': s.productClicks, Pesanan: s.orders }))],
    ['KOL', tpKol('cur').map((k) => ({ Brand: k.brand, Produk: k.productName, KOL: k.kolName, Tanggal: k.postDate, Reach: k.views, 'Klik tautan': k.productLinkClicks, 'Skor awareness': k.awarenessScore }))],
    ['Followers', folRows],
  ]
  await tpDownload(null, `laporan-berkala-${tpIso(new Date())}.xlsx`, sheets)
  tpLog(tpActorTag(), 'LAPORAN BERKALA', 'Mengunduh laporan berkala (' + tpPeriodTxt() + ').')
  tpSave()
}

/* ---------- Komponen tampilan ---------- */
const tpChip = (cls, icon, txt) => `<span class="tp-chip tp-chip--${cls}">${icon ? ic(icon, 15) : ''}${txt}</span>`
function tpStatusChip(item) {
  if (item.isLocked) return tpChip('ok', 'Lock', 'Terverifikasi & terkunci')
  if (item.status === 'scheduled') return tpChip('info', 'Calendar', 'Terjadwal')
  return tpChip('warn', 'Clock', 'Proses rekap')
}
const tpEmpty = (txt) => `<div class="tp-empty"><p>${txt}</p></div>`
const tpHelp = (items) => `<details class="tp-details"><summary>${ic('HelpCircle', 18)} Apa artinya ini?</summary><dl class="tp-help">${items.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl></details>`
function tpChange(cur, prev, mode) {
  if (TP_UI.period === 'ALL') return { cls: 'flat', txt: 'Pilih 3 atau 6 bulan terakhir untuk melihat perubahan.' }
  if (cur == null || prev == null || (mode === 'pct' && !prev)) return { cls: 'flat', txt: 'Belum ada data pembanding.' }
  if (mode === 'pts') {
    const d = cur - prev
    if (!isFinite(d)) return { cls: 'flat', txt: 'Belum ada data pembanding.' }
    return { cls: d >= 0 ? 'up' : 'down', txt: `${d >= 0 ? '▲ naik' : '▼ turun'} ${tpFmtChange(d)} poin ${tpCmpTxt()}` }
  }
  const pct = ((cur - prev) / prev) * 100
  return { cls: pct >= 0 ? 'up' : 'down', txt: `${pct >= 0 ? '▲ naik' : '▼ turun'} ${tpFmtChange(pct)}% ${tpCmpTxt()}` }
}
const tpChangeHtml = (c) => `<p class="tp-delta ${c.cls}">${c.txt}</p>`
const tpKpi = (label, value, change, help) => `
  <article class="tp-card tp-kpi">
    <p class="lab">${label}</p>
    <p class="val">${value}</p>
    ${change || ''}
    ${help ? `<p class="tp-hint">${help}</p>` : ''}
  </article>`
function tpActions(col, item) {
  const mod = TP_MOD[col], out = []
  const n = tpThreadCount(mod, item.id), open = tpThreadOpen(mod, item.id)
  out.push(`<button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="discuss" data-mod="${mod}" data-id="${esc(item.id)}">${ic('MessageSquare', 16)} Diskusi (${n})${open ? ' <span class="tp-dot" aria-hidden="true"></span><span class="tp-sr">, belum selesai</span>' : ''}</button>`)
  if (item.isLocked) {
    out.push(tpChip('ok', 'Lock', 'Dikunci'))
  } else {
    if (tpCan(TP_EDIT_CAP[col])) {
      out.push(`<button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="edit" data-col="${col}" data-id="${esc(item.id)}">${ic('Pencil', 16)} Ubah</button>`)
      out.push(`<button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="delete" data-col="${col}" data-id="${esc(item.id)}">${ic('Trash2', 16)} Hapus</button>`)
    } else if (tpCan('client') && TP_CLIENT_COLS.includes(col)) {
      out.push(`<button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="edit" data-col="${col}" data-id="${esc(item.id)}">${ic('Pencil', 16)} ${col === 'liveSessions' ? 'Isi target & promo' : 'Tulis arahan'}</button>`)
    }
    if (tpCan('approve') && item.status !== 'scheduled') {
      out.push(`<button type="button" class="tp-btn tp-btn--ok tp-btn--sm" data-tp-act="approve" data-col="${col}" data-id="${esc(item.id)}">${ic('Lock', 16)} Setujui & kunci</button>`)
    }
    if (col === 'kolCampaigns' && tpCan('client')) {
      out.push(`<button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="prio" data-id="${esc(item.id)}" aria-pressed="${!!item.isPriorityProduct}">${ic('Star', 16)} ${item.isPriorityProduct ? 'Produk prioritas' : 'Tandai prioritas'}</button>`)
    }
  }
  return `<div class="tp-actions">${out.join('')}</div>`
}
function tpTable(heads, rows) {
  return `<div class="tp-table-wrap"><table class="tp-table"><thead><tr>${heads.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`
}
const tpTd = (v, cls = '') => `<td${cls ? ` class="${cls}"` : ''}>${v}</td>`
function tpSeriesLine(series, W = 720, H = 300, fmt = tpCompact) {
  // series: [{name, color, points: [{x: label, y: number}]}]
  const L = 56, R = 44, T = 22, B = 46, pw = W - L - R, ph = H - T - B
  const all = series.flatMap((s) => s.points.map((p) => p.y).filter((v) => v != null))
  if (!all.length) return tpEmpty('Belum ada data untuk ditampilkan.')
  const max = tpNiceMax(Math.max(...all)), min = 0
  const xs = series[0].points.map((p) => p.x)
  const x = (i) => (xs.length === 1 ? L + pw / 2 : L + (i * pw) / (xs.length - 1))
  const y = (v) => T + ph - ((v - min) / (max - min || 1)) * ph
  let g = ''
  for (let k = 0; k <= 4; k++) {
    const gy = T + (ph * k) / 4
    g += `<line x1="${L}" y1="${gy}" x2="${W - R}" y2="${gy}" stroke="#E2E8F0"/><text x="${L - 8}" y="${gy + 4}" text-anchor="end" font-size="12" fill="#475569" font-weight="700">${fmt(max * (1 - k / 4))}</text>`
  }
  const lines = series.map((s) => {
    const pts = s.points.map((p, i) => (p.y == null ? null : `${x(i).toFixed(1)},${y(p.y).toFixed(1)}`)).filter(Boolean).join(' ')
    const dots = s.points.map((p, i) => (p.y == null ? '' : `<circle cx="${x(i)}" cy="${y(p.y)}" r="5" fill="${s.color}" stroke="#fff" stroke-width="2"><title>${s.name}, ${p.label}: ${tpNum(p.y)}</title></circle>`)).join('')
    return `<polyline fill="none" stroke="${s.color}" stroke-width="3" points="${pts}"/>${dots}`
  }).join('')
  const labels = xs.map((l, i) => `<text x="${x(i)}" y="${H - 14}" text-anchor="middle" font-size="12" font-weight="700" fill="#0B1F3A">${l}</text>`).join('')
  const legend = series.map((s) => `<span><i style="background:${s.color}"></i>${s.name}</span>`).join('')
  return `<figure style="margin:0"><svg class="tp-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik garis ${series.map((s) => s.name).join(', ')}"><title>Grafik garis</title>${g}${lines}${labels}</svg></figure>
    <div class="tp-legend" aria-hidden="true">${legend}</div>`
}
const TP_BRAND_COLOR = { Alto: '#0F4C81', Neabeauty: '#0284C7', Milkypedia: '#047857', Trily: '#B45309' }
function tpFollowersChart() {
  const f = tpFolSeries()
  if (!f.months.length) return tpEmpty('Belum ada data followers untuk periode ini.')
  const series = f.brands.map((b) => ({ name: b, color: TP_BRAND_COLOR[b] || '#0F4C81', points: f.months.map((m) => ({ x: m, label: m, y: f.at(b, m) })) }))
  series.forEach((s) => { s.points = s.points.map((p) => ({ ...p, x: p.x.slice(5) === '' ? p.x : tpMonthLabel(p.x) })) })
  return tpSeriesLine(series.map((s) => ({ ...s, points: s.points })), 720, 300, tpCompact)
}
const TP_MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const tpMonthLabel = (m) => `${TP_MONTH[+m.slice(5, 7) - 1]} ${m.slice(2, 4)}`
function tpNiceMax(v) {
  if (!(v > 0)) return 1
  const p = Math.pow(10, Math.floor(Math.log10(v))), step = p / 2
  return Math.ceil(v / step) * step
}
function tpLineChart() {
  const rows = tpLive('cur').slice().sort((a, b) => a.date.localeCompare(b.date))
  if (!rows.length) return tpEmpty('Belum ada siaran yang sudah tayang pada periode ini.')
  const W = 720, H = 340, L = 60, R = 60, T = 36, B = 50, pw = W - L - R, ph = H - T - B
  const vmax = tpNiceMax(Math.max(...rows.map((r) => r.views))), cmax = tpNiceMax(Math.max(...rows.map((r) => r.productClicks)))
  const x = (i) => (rows.length === 1 ? L + pw / 2 : L + (i * pw) / (rows.length - 1))
  const yv = (v) => T + ph - (v / vmax) * ph, yc = (c) => T + ph - (c / cmax) * ph
  let grid = ''
  for (let k = 0; k <= 4; k++) {
    const gy = T + (ph * k) / 4
    grid += `<line x1="${L}" y1="${gy}" x2="${W - R}" y2="${gy}" stroke="#E2E8F0"/><text x="${L - 8}" y="${gy + 4}" text-anchor="end" font-size="12" fill="#0F4C81" font-weight="700">${tpCompact(vmax * (1 - k / 4))}</text><text x="${W - R + 8}" y="${gy + 4}" font-size="12" fill="#047857" font-weight="700">${tpCompact(cmax * (1 - k / 4))}</text>`
  }
  const vP = rows.map((r, i) => `${x(i).toFixed(1)},${yv(r.views).toFixed(1)}`).join(' ')
  const cP = rows.map((r, i) => `${x(i).toFixed(1)},${yc(r.productClicks).toFixed(1)}`).join(' ')
  let dots = '', labels = '', marks = ''
  rows.forEach((r, i) => {
    const cx = x(i)
    dots += `<circle cx="${cx}" cy="${yv(r.views)}" r="6" fill="#0F4C81" stroke="#fff" stroke-width="2"><title>${tpDayShort(r.date)}: ${tpNum(r.views)} penonton</title></circle>`
    dots += `<circle cx="${cx}" cy="${yc(r.productClicks)}" r="5.5" fill="#047857" stroke="#fff" stroke-width="2"><title>${tpDayShort(r.date)}: ${tpNum(r.productClicks)} klik produk</title></circle>`
    labels += `<text x="${cx}" y="${yv(r.views) - 12}" text-anchor="middle" font-size="12" font-weight="700" fill="#0B1F3A">${tpCompact(r.views)}</text>`
    labels += `<text x="${cx}" y="${H - 18}" text-anchor="middle" font-size="12" fill="#475569" font-weight="700">${tpDayShort(r.date)}</text>`
    if (r.hasIncident) {
      marks += `<g class="tp-mark" role="button" tabindex="0" data-tp-act="discuss" data-mod="live" data-id="${esc(r.id)}" aria-label="Ada insiden pada ${tpDayShort(r.date)}. Tekan untuk membuka diskusi.">
        <title>Ada insiden. Klik untuk membuka diskusi.</title>
        <polygon points="${cx - 12},${T - 2} ${cx + 12},${T - 2} ${cx},${T + 18}" fill="#F59E0B" stroke="#92400E" stroke-width="1.5"/>
        <text x="${cx}" y="${T + 9}" text-anchor="middle" font-size="13" font-weight="900" fill="#451A03">!</text></g>`
    }
  })
  return `<figure style="margin:0"><svg class="tp-svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="lc-t lc-d">
      <title id="lc-t">Penonton dan klik produk per siaran</title>
      <desc id="lc-d">Garis biru tua untuk penonton, garis hijau untuk klik produk. Segitiga kuning menandai siaran dengan insiden.</desc>
      ${grid}<polyline fill="none" stroke="#0F4C81" stroke-width="3" points="${vP}"/><polyline fill="none" stroke="#047857" stroke-width="2.5" stroke-dasharray="7 5" points="${cP}"/>
      ${dots}${labels}${marks}</svg></figure>
    <div class="tp-legend" aria-hidden="true"><span><i style="background:#0F4C81"></i>Penonton (kiri)</span><span><i style="background:#047857"></i>Klik produk (kanan)</span><span><i style="background:#F59E0B"></i>Ada insiden, ketuk untuk diskusi</span></div>`
}
function tpFunnelHtml() {
  const a = tpAggLive(tpLive('cur'))
  if (!a.views) return tpEmpty('Belum ada data corong untuk periode ini.')
  const pct = (v) => Math.round((v / a.views) * 100)
  const steps = [
    ['Menonton siaran', a.views, 100, 'Tanggung jawab PIC Live: menarik dan menahan penonton'],
    ['Membuka produk', a.clicks, (a.clicks / a.views) * 100, 'Tanggung jawab PIC Live: cara host memperkenalkan produk'],
    ['Memasukkan keranjang', a.cart, (a.cart / a.views) * 100, 'Campuran: harga, stok, dan cara demonstrasi'],
    ['Membeli', a.orders, (a.orders / a.views) * 100, 'Tanggung jawab klien: harga, voucher, dan promo'],
  ]
  return `<div class="tp-funnel" role="list" aria-label="Corong penjualan">
      ${steps.map(([l, v, w, o]) => `<div class="st" role="listitem">
        <div class="top"><span>${l}</span><b>${tpNum(v)} <small style="font-weight:700;color:#3d5468">(${pct(v)}%)</small></b></div>
        <div class="tp-bar"><span style="width:${Math.max(2, w).toFixed(1)}%"></span></div>
        <span class="tp-owner">${o}</span></div>`).join('')}
    </div>
    <p class="tp-plain"><strong>Dalam bahasa sederhana:</strong> dari setiap 100 penonton, sekitar ${pct(a.clicks)} orang membuka produk, ${pct(a.cart)} memasukkan keranjang, dan ${pct(a.orders)} orang membeli.</p>`
}

/* ---------- Filter global & kerangka ---------- */
function tpGlobalFilters() {
  const brandSel = tpIsKlien()
    ? `<p class="tp-scope"><strong>Brand Anda:</strong> ${esc(TP_SESS.brand)}</p>`
    : `<label>Brand
        <select id="tp-f-brand" data-tp-filter="brand">
          <option value="ALL" ${TP_UI.brand === 'ALL' ? 'selected' : ''}>Semua brand</option>
          ${TP_BRANDS.map((b) => `<option value="${b}" ${TP_UI.brand === b ? 'selected' : ''}>${b}</option>`).join('')}
        </select></label>`
  return `<div class="tp-filters" role="group" aria-label="Filter data">
    <label>Periode
      <select id="tp-f-period" data-tp-filter="period">
        ${TP_PERIODS.map(([v, l]) => `<option value="${v}" ${TP_UI.period === v ? 'selected' : ''}>${l}</option>`).join('')}
      </select></label>
    ${brandSel}
  </div>`
}
function tpDashboard() {
  tpCloseOverlay(true)
  if (tpIsKlien() && !TP_SESS.brand) return tpNoBrandNotice()
  return `<div class="tp" id="tp-root" ${tpPrefAttrs()}>${tpShell()}</div>`
}
function tpNoBrandNotice() {
  return `<div class="tp" id="tp-root" ${tpPrefAttrs()}><main class="tp-wrap tp-main"><div class="tp-card">
    <h2 class="tp-h2">Akun belum terhubung ke brand</h2>
    <p class="tp-sub">Akun Anda belum dihubungkan ke brand. Tim Muda Group akan menghubungkannya. Sampai saat itu tidak ada data yang ditampilkan.</p>
  </div></main></div>`
}
function tpRefresh() {
  const root = $('#tp-root'); if (!root) return
  if (root.querySelector('.tp-roles')) { root.outerHTML = tpRolePage(); return }
  const a = document.activeElement
  const sig = a && root.contains(a) ? { id: a.id || '', act: a.dataset.tpAct || '', did: a.dataset.id || '' } : null
  const y = window.scrollY
  Object.assign(root.dataset, { size: TP_PREFS.size, font: TP_PREFS.font, accent: TP_PREFS.accent, contrast: TP_PREFS.contrast, density: TP_PREFS.density, motion: TP_PREFS.motion })
  root.innerHTML = tpShell()
  tpApplyPrefs()
  let target = null
  if (sig) {
    if (sig.id) target = document.getElementById(sig.id)
    if (!target && sig.act) target = root.querySelector(`[data-tp-act="${sig.act}"]${sig.did ? `[data-id="${sig.did}"]` : ''}`)
  }
  target && target.focus({ preventScroll: true })
  window.scrollTo({ top: y, behavior: 'instant' })
  if (typeof TP_HELP_UI !== 'undefined' && TP_HELP_UI.open && typeof tpHelpRender === 'function') tpHelpRender()
}
function tpScrollPanel() {
  const p = $('#tp-panel'); if (!p) return
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: window.scrollY + p.getBoundingClientRect().top - 150, behavior: reduce ? 'instant' : 'smooth' })
}

/* ---------- Panel: Ringkasan ---------- */

/* ---------- Panel: Laporan Konten ---------- */

/* ---------- Panel: Laporan Live ---------- */

/* ---------- Panel: KOL per produk ---------- */

/* ---------- Panel: Cakupan Portofolio (analisis unggahan) ---------- */

/* ---------- Panel: Kalender posting (Manajer Operasional) ---------- */
function tpCalItems(monthIso) {
  const posts = TP.scheduledPosts.filter((s) => !s.isDeleted && tpMayView(s) && s.date.slice(0, 7) === monthIso && (tpScope() === 'ALL' || s.brand === tpScope())).map((s) => ({ ...s, _col: 'scheduledPosts' }))
  /* KOL: tanggal posting kampanye KOL ikut tampil di kalender Manajer Operasional (hanya dibaca di kalender) */
  const kol = TP.kolCampaigns.filter((k) => !k.isDeleted && tpMayView(k) && k.postDate && k.postDate.slice(0, 7) === monthIso && (tpScope() === 'ALL' || k.brand === tpScope())).map((k) => ({
    id: k.id, _col: 'kolCampaigns', date: k.postDate, time: '', brand: k.brand, platform: 'KOL', format: 'Kampanye KOL',
    title: 'KOL · ' + (k.productName || '') + ' · ' + (k.kreator || k.kolName || ''), status: k.isLocked ? 'tayang' : 'terjadwal',
  }))
  return [...posts, ...kol].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
}

/* ---------- Panel: Risiko & insiden ---------- */
function tpIncidentCard(t) {
  const s = tpFind('liveSessions', t.sessionId)
  const cat = TP_INC[t.category] || TP_INC.human_error
  let ho
  if (!t.handoverRequested) ho = tpChip('mute', '', 'Tanpa pengajuan jeda')
  else if (t.handoverApprovedByClient) ho = `${tpChip('ok', 'Check', 'Jeda platform disetujui klien')}<p class="tp-hint"><strong>Catatan klien:</strong> ${esc(t.clientHandoverFeedback)}</p>`
  else if (!tpCan('client')) ho = tpChip('warn', 'Clock', 'Menunggu persetujuan klien')
  else ho = `<div class="tp-form-row"><label class="tp-label-b" for="ho-${esc(t.id)}" style="flex-basis:100%">Catatan persetujuan (boleh dikosongkan)</label>
      <input class="tp-input" id="ho-${esc(t.id)}" value="Disetujui jeda sementara untuk evaluasi naskah dan klaim."><button type="button" class="tp-btn tp-btn--ok" data-tp-act="handover" data-id="${esc(t.id)}">${ic('Check', 18)} Setujui jeda sementara</button></div>`
  return `
  <article class="tp-item tp-item--alert">
    <header class="tp-item-h"><div><p class="tp-date" style="font-size:1.08rem">${cat.label}</p><p class="tp-plat">${esc(t.platform)}${s ? ' · ' + esc(s.brand) + ' · ' + tpDayLong(s.date) : ''} · dicatat ${esc(t.createdAt || '')}</p></div></header>
    <p>${esc(t.picAnalysis)}</p>
    <p class="tp-hint">${cat.help}</p>
    <button type="button" class="tp-thumb" data-tp-act="zoom" data-src="${esc(t.evidencePreviewUrl)}" aria-label="Perbesar bukti tangkapan layar"><img src="${esc(t.evidencePreviewUrl)}" alt="Bukti tangkapan layar notifikasi platform"></button>
    <div>${ho}</div>
    <div class="tp-actions">${s ? `<button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="discuss" data-mod="live" data-id="${esc(s.id)}">${ic('MessageSquare', 16)} Diskusi siaran ini (${tpThreadCount('live', s.id)})</button>` : ''}</div>
  </article>`
}
function tpPanelRisk() {
  const risk = TP.accountRisk, rd = TP_RISK[risk.level]
  const ICON = { green: 'ShieldCheck', yellow: 'AlertTriangle', red: 'AlertTriangle' }
  const canRisk = tpCan('risk')
  const opts = ['green', 'yellow', 'red'].map((k) => `
    <button type="button" class="tp-risk-opt tp-risk-opt--${k}" data-tp-act="risk" data-id="${k}" aria-pressed="${risk.level === k}" ${canRisk ? '' : 'disabled'}>
      <span class="tp-risk-opt-h">${ic(ICON[k], 18)} ${TP_RISK[k].label}</span>
      <small>${TP_RISK[k].text}</small></button>`).join('')
  const incidents = TP.incidentTickets.filter((t) => { const s = tpFind('liveSessions', t.sessionId); return tpMayView(t) && (!s || (!s.isDeleted && tpBrandOk(s))) })
  return `
  <div class="tp-head">
    <div><h2 class="tp-h2">Risiko akun & insiden</h2><p class="tp-sub">Kesehatan akun, batas klaim produk, dan tiket insiden dari platform live.</p></div>
    ${tpCan('incident') ? `<button type="button" class="tp-btn tp-btn--bad" data-tp-act="incident">${ic('AlertTriangle', 18)} Catat insiden baru</button>` : ''}
  </div>
  <section class="tp-card tp-risk-status ${risk.level}" aria-labelledby="h-risk">
    <div class="tp-risk-now-row">
      ${ic(ICON[risk.level], 36)}
      <div><p class="tp-kicker-sm">Status saat ini</p><p class="big">${rd.label}</p><p>${esc(risk.reason)}</p><p class="tp-hint">Skor ${risk.score}/100 · diperbarui ${esc(risk.updatedAt)}</p></div>
    </div>
    <h3 id="h-risk" class="tp-section-t" style="margin-top:1.1rem">Ubah status akun</h3>
    <p class="tp-sub" style="margin:.2rem 0 .8rem">${canRisk ? 'Pilih sesuai kondisi akun saat ini.' : 'Status ditentukan oleh Manajer Operasional.'}</p>
    <div class="tp-risk-opts" role="group" aria-label="Status kesehatan akun">${opts}</div>
  </section>
  <section class="tp-card" aria-labelledby="h-claim" style="margin-top:1rem">
    <h2 id="h-claim" class="tp-section-t">Batas klaim produk</h2>
    <p class="tp-sub" style="margin:.2rem 0 .6rem">Kata dan janji yang tidak boleh diucapkan host. Klien menyetujui sebelum siaran dimulai.</p>
    <ul class="tp-claims">
      ${TP.claimRules.map((c) => `<li><span>${esc(c.text)}</span>
        <span class="tp-claim-act">${c.approvedByClient ? tpChip('ok', 'Check', 'Disetujui klien') : tpChip('warn', 'Clock', 'Menunggu klien')}
        ${tpCan('client') ? `<button type="button" class="tp-btn ${c.approvedByClient ? 'tp-btn--ghost' : 'tp-btn--ok'} tp-btn--sm" data-tp-act="claim" data-id="${esc(c.id)}">${c.approvedByClient ? 'Batalkan setujui' : 'Setujui aturan ini'}</button>` : ''}</span>
      </li>`).join('')}
    </ul>
    ${tpCan('claimAdd') ? `<form data-tp-form="claim" class="tp-form-row"><label class="tp-label-b" for="rule-in" style="flex-basis:100%">Tambah aturan klaim baru</label>
      <input id="rule-in" name="rule" class="tp-input" required placeholder="Contoh: jangan sebut 'anti kanker'."><button type="submit" class="tp-btn tp-btn--primary">${ic('Plus', 18)} Tambah</button></form>` : ''}
  </section>
  <section class="tp-card" aria-labelledby="h-inc" style="margin-top:1rem">
    <h2 id="h-inc" class="tp-section-t">Tiket insiden</h2>
    <p class="tp-sub" style="margin:.2rem 0 .8rem">Catatan resmi saat platform memberi peringatan atau menghentikan siaran, lengkap dengan bukti.</p>
    ${incidents.length ? `<div class="tp-grid tp-cards">${incidents.map(tpIncidentCard).join('')}</div>` : tpEmpty('Belum ada insiden tercatat.')}
  </section>
  ${tpHelp([['Tiket insiden', 'Catatan resmi saat platform memberi peringatan atau menghentikan siaran. Berisi penjelasan dan bukti tangkapan layar.'], ['Jeda platform', 'Siaran dihentikan sementara dan akun dikembalikan ke klien untuk mencegah pembekuan permanen. Berlaku setelah klien menyetujui.']])}`
}

/* ---------- Panel: Riwayat ---------- */
function tpPanelLog() {
  const f = TP_UI.logRole
  const logs = TP.activityLogs.filter((l) => (tpIsKlien() ? l.job === 'klien' : TP_SESS.id === 'direktur' || l.job === TP_SESS.id) && (f === 'ALL' || l.actorRole === f))
  return `
  <div class="tp-head"><div><h2 class="tp-h2">Riwayat aktivitas</h2><p class="tp-sub">Catatan yang tidak bisa dihapus: siapa mengubah apa, dan kapan.</p></div></div>
  <div class="tp-filters">
    <label>Tampilkan
      <select id="tp-f-log" data-tp-filter="log">
        <option value="ALL" ${f === 'ALL' ? 'selected' : ''}>Semua pihak</option>
        <option value="PIC" ${f === 'PIC' ? 'selected' : ''}>Tim agensi</option>
        <option value="CLIENT" ${f === 'CLIENT' ? 'selected' : ''}>Klien</option>
      </select></label>
  </div>
  ${logs.length ? `<ol class="tp-log">${logs.map((l) => `<li class="${l.actorRole === 'CLIENT' ? 'cli' : 'pic'}">
    <p><span class="who">${l.actorRole === 'PIC' ? 'Tim agensi' : 'Klien'}</span> · ${esc(l.actionType)}</p>
    <p>${esc(l.targetSummary)}</p>
    <p class="tp-hint">${esc(l.timestamp)}</p></li>`).join('')}</ol>` : tpEmpty('Belum ada aktivitas untuk filter ini.')}`
}

/* ---------- Halaman Daftar / Masuk: pilih anak perusahaan, lalu peran (tanpa autentikasi) ---------- */
function tpRolePage() {
  return /\/upsociety$/.test(location.hash) ? tpRoleListPage() : tpCompanyPage()
}
function tpCompanyPage() {
  const cards = TP_SUBS.map((s) => {
    const href = s.active ? '#/peran/upsociety' : s.href
    if (href) {
      const target = s.ext ? ' target="_blank" rel="noopener noreferrer"' : ''
      const label = s.linkLabel || (s.active ? 'Masuk' : 'Kunjungi situs')
      return `<a class="tp-co tp-co--link" href="${esc(href)}"${target}>
        <span class="tp-co-mark" aria-hidden="true">${esc(s.mark)}</span>
        <span class="tp-co-body"><strong>${esc(s.name)}</strong>${s.desc ? `<span>${esc(s.desc)}</span>` : ''}</span>
        <span class="tp-co-go">${esc(label)} ${ic('ArrowRight', 18)}</span></a>`
    }
    return `<div class="tp-co" aria-disabled="true">
        <span class="tp-co-mark" aria-hidden="true">${esc(s.mark)}</span>
        <span class="tp-co-body"><strong>${esc(s.name)}</strong>${s.desc ? `<span>${esc(s.desc)}</span>` : ''}</span></div>`
  }).join('')
  return `
  <div class="tp" id="tp-root" ${tpPrefAttrs()}>
    <header class="tp-hero">
      <div class="tp-wrap">
        <p class="tp-kicker">Muda Group</p>
        <h1>Daftar / Masuk</h1>
        <p class="tp-lead">Pilih anak perusahaan untuk melanjutkan ke pilihan peran.</p>
      </div>
    </header>
    <main class="tp-wrap tp-main" style="padding-top:1.5rem">
      <div class="tp-companies tp-roles">${cards}</div>
    </main>
  </div>`
}
function tpRoleListPage() {
  return `
  <div class="tp" id="tp-root" ${tpPrefAttrs()}>
    <header class="tp-hero">
      <div class="tp-wrap">
        <p class="tp-kicker">Muda Group</p>
        <h1>Pilih peran Anda</h1>
        <p class="tp-lead">Masuk dengan akun Anda. Dasbor hanya terbuka setelah login, dan setiap akun hanya melihat data yang menjadi tanggung jawabnya.</p>
        <a class="tp-btn tp-btn--light tp-btn--sm" href="#/peran" style="margin-top:1rem">${ic('ChevronLeft', 16)} Kembali</a>
      </div>
    </header>
    <main class="tp-wrap tp-main" style="padding-top:1.5rem">
      <div class="tp-roles">
        <a class="tp-role" href="#/masuk"><span class="num">1</span><span><strong>Klien (Brand Owner)</strong><span>${TP_KLIEN_DESC}</span></span>${ic('ArrowRight', 20)}</a>
        <a class="tp-role" href="#/masuk/pic"><span class="num">2</span><span><strong>PIC / Pimpinan</strong><span>Masuk dengan username dan kata sandi. Jabatan ditetapkan oleh Direktur.</span></span>${ic('ArrowRight', 20)}</a>
      </div>
      <p class="tp-sub" style="margin-top:1.5rem">Belum punya akun? <a href="#/daftar" style="color:var(--navy);font-weight:700;text-decoration:underline;text-underline-offset:4px">Daftar klien</a> · <a href="#/daftar/pic" style="color:var(--navy);font-weight:700;text-decoration:underline;text-underline-offset:4px">Daftar PIC</a></p>
    </main>
  </div>`
}

/* ---------- Penangan event ---------- */
const TP_ACTS = {
  tab: (el) => { TP_UI.tab = el.dataset.id; tpRefresh(); tpScrollPanel() },
  size: (el) => { TP_UI.size = el.dataset.id === 'lg' ? 'lg' : 'md'; localStorage.setItem('tp_size', TP_UI.size); tpRefresh() },
  undo: () => tpUndo(),
  redo: () => tpRedo(),
  close: () => tpCloseOverlay(),
  'confirm-yes': () => { const fn = TP_UI.confirm; TP_UI.confirm = null; tpCloseOverlay(true); fn && fn() },
  discuss: (el) => tpOpenDiscuss(el.dataset.mod, el.dataset.id),
  resolve: (el) => tpToggleResolve(el.dataset.mod, el.dataset.id),
  'open-unresolved': () => { const u = tpUnresolved()[0]; if (u) tpOpenDiscuss(u.mod, u.id) },
  new: (el) => tpOpenForm(el.dataset.col, null, el.dataset.col === 'scheduledPosts' ? { date: el.dataset.day || TP_UI.calDay || TP_UI.calMonth + '-01', brand: tpScope() !== 'ALL' ? tpScope() : TP_BRANDS[0] } : null),
  edit: (el) => tpOpenForm(el.dataset.col, el.dataset.id),
  delete: (el) => tpAskDelete(el.dataset.col, el.dataset.id),
  approve: (el) => tpAskApprove(el.dataset.col, el.dataset.id),
  prio: (el) => tpTogglePrio(el.dataset.id),
  risk: (el) => tpSetRisk(el.dataset.id),
  claim: (el) => tpToggleClaim(el.dataset.id),
  incident: () => tpOpenIncident(),
  'inc-next': () => tpIncNext(1),
  'inc-back': () => tpIncNext(-1),
  handover: (el) => tpApproveHandover(el.dataset.id),
  zoom: (el) => tpZoom(el.dataset.src),
  fmt: (el) => { TP_UI.fmt = el.dataset.id; tpRefresh() },
  followers: () => tpOpenFollowers(),
  export: (el) => tpExport(el.dataset.id),
  template: (el) => tpTemplate(el.dataset.id),
  periodic: () => tpPeriodic(),
  'import-commit': () => tpImportCommit(),
  'cal-prev': () => { TP_UI.calMonth = tpAddM(TP_UI.calMonth + '-01', -1).slice(0, 7); tpRefresh() },
  'cal-next': () => { TP_UI.calMonth = tpAddM(TP_UI.calMonth + '-01', 1).slice(0, 7); tpRefresh() },
  'cal-today': () => { TP_UI.calMonth = tpIso(new Date()).slice(0, 7); tpRefresh() },
}
document.addEventListener('click', (e) => {
  const el = e.target instanceof Element ? e.target.closest('[data-tp-act]') : null
  if (!el || el.disabled) return
  const fn = TP_ACTS[el.dataset.tpAct]
  if (fn) { e.preventDefault(); fn(el) }
})
document.addEventListener('change', (e) => {
  const t = e.target
  if (!(t instanceof HTMLElement)) return
  if (t.matches('[data-tp-filter]')) {
    const k = t.dataset.tpFilter
    if (k === 'period') TP_UI.period = t.value
    if (k === 'brand') TP_UI.brand = t.value
    if (k === 'platform') TP_UI.platform = t.value
    if (k === 'product') { TP_UI.product = t.value; TP_UI.kolSlide = 0 }
    if (k === 'dType') TP_UI.dType = t.value
    if (k === 'kolStatus' || k === 'kolPrio' || k === 'kolKreator') { TP_UI[k] = t.value; TP_UI.kolSlide = 0 }
    if (k === 'log') TP_UI.logRole = t.value
    tpRefresh()
  } else if (t.matches('[data-tp-import]')) {
    tpImportFile(t)
  } else if (t.matches('[data-tp-file]')) {
    tpReadFile(t)
  }
})
function tpReadFile(input) {
  const file = input.files && input.files[0]
  if (!file) return
  if (file.size > 1.5e6) { toast('Ukuran gambar maksimal 1,5 MB.'); input.value = ''; return }
  const reader = new FileReader()
  reader.onload = (ev) => {
    const url = ev.target.result
    if (input.dataset.tpFile === 'attach') {
      TP_UI.attach = url
      const n = document.getElementById('tp-attach-name'); if (n) n.textContent = file.name
    } else {
      TP_UI.evidence = url
      const p = document.getElementById('tp-ev-prev'); if (p) { p.src = url; p.hidden = false }
    }
  }
  reader.readAsDataURL(file)
}
document.addEventListener('submit', (e) => {
  const f = e.target
  if (!(f instanceof HTMLFormElement) || !f.dataset.tpForm) return
  e.preventDefault()
  const k = f.dataset.tpForm
  if (k === 'crud') tpSaveForm(f)
  else if (k === 'claim') tpAddClaim(f)
  else if (k === 'reply') tpPostReply(f)
  else if (k === 'incident') tpSaveIncident(f)
  else if (k === 'move') tpMoveCal(f.dataset.id, f.elements.date.value)
  else if (k === 'acc') tpSetAcc(f, e.submitter)
})
/* Seret & lepas jadwal (Google Calendar style) */
document.addEventListener('dragstart', (e) => {
  const t = e.target.closest && e.target.closest('[data-tp-drag]')
  if (!t) return
  if (!tpCan('kalender')) { e.preventDefault(); return }
  e.dataTransfer.setData('text/plain', t.dataset.tpDrag)
  e.dataTransfer.effectAllowed = 'move'
  t.classList.add('is-drag')
})
document.addEventListener('dragend', (e) => { const t = e.target.closest && e.target.closest('[data-tp-drag]'); t && t.classList.remove('is-drag') })
document.addEventListener('dragover', (e) => {
  const d = e.target.closest && e.target.closest('[data-tp-day]')
  if (!d || !tpCan('kalender')) return
  e.preventDefault(); d.classList.add('is-over')
})
document.addEventListener('dragleave', (e) => { const d = e.target.closest && e.target.closest('[data-tp-day]'); d && d.classList.remove('is-over') })
document.addEventListener('drop', (e) => {
  const d = e.target.closest && e.target.closest('[data-tp-day]')
  if (!d) return
  e.preventDefault(); d.classList.remove('is-over')
  const id = e.dataTransfer.getData('text/plain')
  if (id) tpMoveCal(id, d.dataset.tpDay)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('#tp-overlay')) { tpCloseOverlay(); return }
  const t = e.target
  if (t instanceof HTMLElement && t.matches('.tp-tab') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
    const tabs = [...document.querySelectorAll('.tp-tab')]
    const i = tabs.indexOf(t)
    const nx = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]
    e.preventDefault(); nx.click()
  }
  if ((e.key === 'Enter' || e.key === ' ') && t instanceof Element && t.getAttribute('role') === 'button' && t.tagName !== 'BUTTON' && t.dataset.tpAct) {
    e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  }
})
