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
  ExternalLink: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  RefreshCw: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/>',
})

/* ---------- Status awal ---------- */
var TP = tpLoad()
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
  konten: [['Tanggal', 'date'], ['Klien', 'brand'], ['Platform', 'platform'], ['Jenis unggahan', 'format'], ['Pilar', 'contentPillar'], ['Judul', 'title'], ['Views', 'views'], ['Like', 'likes'], ['Comment', 'comments'], ['Share', 'shares'], ['Subscribe', 'subscribes'], ['Catatan', 'picNote']],
  live: [['Tanggal', 'date'], ['Klien', 'brand'], ['Platform', 'platform'], ['Durasi (menit)', 'durationMinutes'], ['Total penonton', 'views'], ['Penonton terbanyak', 'peakViewers'], ['Klik produk', 'productClicks'], ['Keranjang', 'addToCart'], ['Pesanan', 'orders'], ['Catatan', 'picNote']],
}
const TP_ROLE_TINT = { direktur: 'navy', manajer: 'navy', pic_konten: 'ocean', pic_live: 'ocean', talent_video: 'ocean', pic_desain: 'ocean', pic_kol: 'ocean', pic_mc: 'ocean', admin_handling: 'ocean', klien: 'amber' }

const TP_UI = {
  tab: 'ringkasan', period: 'ALL', brand: 'ALL', platform: 'ALL', product: 'ALL', logRole: 'ALL', fmt: 'Video',
  size: localStorage.getItem('tp_size') === 'lg' ? 'lg' : 'md',
  attach: null, evidence: null, incStep: 1, confirm: null, lastFocus: null, imp: null,
  calMonth: new Date().toISOString().slice(0, 7), calPic: 'ALL', calType: 'ALL',
  upCat: 'ALL', upQ: '',
  feedLimits: {},
}
const TP_HIST = {}
let TP_SESS = (() => { try { const s = JSON.parse(localStorage.getItem(TP_SESSION_KEY) || 'null'); return s && s.id ? s : null } catch (e) { return null } })()

/* ---------- Peran & hak akses ---------- */
const tpCan = (cap) => !!TP_SESS && Array.isArray(TP_CAPS[cap]) && TP_CAPS[cap].includes(TP_SESS.id)
const tpIsKlien = () => !!TP_SESS && TP_SESS.id === 'klien'
const tpCurrentEmail = () => (TP_SESS ? String(TP_SESS.email || TP_SESS.pic_email || '').toLowerCase() : '')
const tpIsSuperAdmin = () => (window.PortalSchema ? window.PortalSchema.isSuperAdmin(TP_SESS) : (!!TP_SESS && TP_SESS.id === 'direktur'))
const tpJob = () => (TP_SESS && TP_SESS.id !== 'klien' ? PIC_JOBS.find((j) => j.id === TP_SESS.id) : null)
const tpJobLabel = () => (tpIsKlien() ? 'Klien (Brand Owner)' : tpJob() ? tpJob().label : '')
const tpHist = () => (TP_HIST[TP_SESS.id] ||= { undo: [], redo: [] })
const tpScope = () => (tpIsKlien() ? (TP_SESS.brand || '__none__') : TP_UI.brand)
const tpBrandOk = (it) => {
  if (!it) return false
  if (tpIsKlien()) {
    const sBrand = tpNormClientName(TP_SESS.brand || '')
    const iBrand = tpNormClientName(it.brand || '')
    if (!sBrand || !iBrand || sBrand !== iBrand) return false
    if (TP_SESS.client_id && it.client_id && String(TP_SESS.client_id) !== String(it.client_id)) return false
    return true
  }
  const s = tpScope()
  return s === 'ALL' || tpNormClientName(it.brand) === tpNormClientName(s)
}
/* Penglihatan per jabatan: SUPER_ADMIN lihat semua, klien lihat brand/client_id sendiri, PIC strictly filtered by pic_email/owner */
const tpMayView = (it) => {
  if (!TP_SESS || !it) return false
  if (tpIsSuperAdmin()) return true
  if (tpIsKlien()) return tpBrandOk(it)
  const me = tpCurrentEmail()
  if (me && it.pic_email) return String(it.pic_email).toLowerCase() === me
  if (TP_SESS.id === 'talent_video' && (it.owner === 'talent_video' || (it.format === 'Video' && it.owner === 'pic_konten'))) return true
  return it.owner === TP_SESS.id
}
const tpTargetVisible = (mod, id) => {
  if (mod === 'calDay') return !!TP_SESS
  const col = Object.keys(TP_MOD).find((k) => TP_MOD[k] === mod)
  const it = col && tpFind(col, id)
  return !!it && tpMayView(it)
}
const tpFirstName = () => (tpIsKlien() ? (TP_SESS.brand || 'Klien') : tpJobLabel())
function tpTodayWib() {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
  } catch {
    return tpIso(new Date())
  }
}
function tpSafeUrl(raw) {
  const s = String(raw || '').trim()
  if (!s || /\s/.test(s)) return ''
  const candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(s) ? s : (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(s) ? 'https://' + s : '')
  if (!candidate) return ''
  try {
    const u = new URL(candidate)
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : ''
  } catch {
    return ''
  }
}
function tpPlannerCfg() {
  if (!TP.plannerConfig || typeof TP.plannerConfig !== 'object') {
    TP.plannerConfig = typeof tpDefaultPlannerConfig === 'function' ? tpDefaultPlannerConfig() : { enabled: false, startDate: '', maxDate: '', autoLock: true, note: '', updatedBy: '', updatedAt: '', links: [] }
  }
  if (!Array.isArray(TP.plannerConfig.links)) TP.plannerConfig.links = []
  return TP.plannerConfig
}
function tpPlannerWindowState() {
  const today = tpTodayWib()
  return { active: false, locked: false, status: 'open', today, startDate: '', maxDate: '', daysLeft: null, reason: '' }
}
function tpIsPicSubmissionLocked() {
  return false
}

/* ---------- Utilitas ---------- */
const tpNum = (n) => Number(n || 0).toLocaleString('id-ID')
const tpCompact = (n) => {
  n = Number(n || 0)
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace('.', ',') + ' jt'
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace('.', ',') + ' rb'
  return String(Math.round(n))
}
const tpRate = (v) => (v == null || !isFinite(v) ? '0%' : v.toFixed(1).replace('.', ',') + '%')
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
async function tpSaveForm(form) {
  const col = form.dataset.col, id = form.dataset.id || null, mode = form.dataset.mode
  if (mode === 'PIC' && !tpCan(TP_EDIT_CAP[col])) return toast('Jabatan Anda tidak punya akses untuk mengubah data ini.')
  if (mode === 'PIC' && tpIsPicSubmissionLocked()) return toast(tpPlannerWindowState().reason || 'Pengisian sedang dikunci oleh batas waktu.')
  if (mode === 'CLIENT' && !(tpCan('client') && TP_CLIENT_COLS.includes(col))) return toast('Hanya klien yang bisa mengisi arahan ini.')
  const spec = TP_FIELDS[col].filter((f) => f.who === mode)
  const v = {}
  for (const f of spec) {
    if (f.t === 'multicheck') {
      const checked = [...form.querySelectorAll(`input[name="${f.k}"]:checked`)].map((c) => String(c.value || '').trim()).filter(Boolean)
      v[f.k] = window.PortalSchema && typeof window.PortalSchema.normalizePlatforms === 'function'
        ? window.PortalSchema.normalizePlatforms(checked)
        : checked
      continue
    }
    const el = form.elements[f.k]
    if (!el) continue
    v[f.k] = f.t === 'num' ? Math.max(0, Number(el.value) || 0) : String(el.value || '').trim()
  }

  if (col === 'scheduledPosts' && mode === 'PIC') {
    const pickedPlats = [...form.querySelectorAll('input[name="platforms"]:checked')].map((c) => String(c.value || '').trim()).filter(Boolean)
    if (!pickedPlats.length) return toast('Pilih minimal satu platform publikasi.')
    v.platforms = window.PortalSchema && typeof window.PortalSchema.normalizePlatforms === 'function'
      ? window.PortalSchema.normalizePlatforms(pickedPlats)
      : pickedPlats
    v.platform = v.platforms.join(', ')
    if (v.reference_link) {
      const safeRef = window.PortalSchema && typeof window.PortalSchema.safeExternalUrl === 'function'
        ? window.PortalSchema.safeExternalUrl(v.reference_link)
        : tpSafeUrl(v.reference_link)
      if (!safeRef) return toast('URL harus berupa alamat valid berawalan http:// atau https://')
      v.reference_link = safeRef
    }
    if (v.content_pillar && window.PortalSchema && typeof window.PortalSchema.normalizeContentPillar === 'function') {
      v.content_pillar = window.PortalSchema.normalizeContentPillar(v.content_pillar)
    }
    v.content_pillar = v.content_pillar || 'Awareness'
    v.content_type = v.content_type || v.format || 'Video'
    v.format = v.content_type
    v.caption = v.caption || v.note || ''
    v.note = v.caption
    v.hashtags = String(v.hashtags || '').trim()
    v.concept = String(v.concept || '').trim()
    v.concept_flow = v.concept
    v.manager_reference = String(v.manager_reference || '').trim()
    v.client_id = String(v.brand || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  }

  let uploadedRes = null
  const blockDirectorCalUpload = col === 'scheduledPosts' && window.PortalSchema && window.PortalSchema.isDirectorCalendarBlocked(TP_SESS)
  const mediaInput = (mode === 'PIC' && !blockDirectorCalUpload) ? form.elements.mediaFile : null
  const mediaFile = mediaInput && mediaInput.files && mediaInput.files[0]
  if (mediaFile && typeof tpUploadFileToServer === 'function') {
    const submitBtn = form.querySelector('button[type="submit"]')
    const prevHtml = submitBtn ? submitBtn.innerHTML : ''
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Mengunggah...' }
    uploadedRes = await tpUploadFileToServer(mediaFile)
    if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = prevHtml }
    if (!uploadedRes.ok) return toast(uploadedRes.error || 'Gagal mengunggah berkas media.')
    v.mediaUrl = uploadedRes.url
    v.reference_media_url = uploadedRes.url
    v.mediaName = uploadedRes.fileName
    v.mediaType = uploadedRes.mimeType
    v.mediaSize = uploadedRes.size
    v.thumbnail_url = uploadedRes.thumbnailUrl || uploadedRes.thumb || uploadedRes.url
    v.hd_file_url = uploadedRes.hdFileUrl || uploadedRes.url
    v.storage_path = uploadedRes.storage_path || ''
    if (col === 'postMetrics' && uploadedRes.durationSec > 0) v.mediaDurationSec = uploadedRes.durationSec
    if (col === 'scheduledPosts') {
      v.material = {
        name: uploadedRes.fileName,
        type: uploadedRes.mimeType,
        size: uploadedRes.size,
        url: uploadedRes.url,
        thumb: uploadedRes.thumbnailUrl || uploadedRes.thumb || undefined,
        hd_file_url: uploadedRes.hdFileUrl || uploadedRes.url,
      }
    }
  }

  if (col === 'scheduledPosts' && v.status && window.PortalSchema) {
    v.status = window.PortalSchema.normalizeCalStatus({ status: v.status, date: v.date }, tpIso(new Date()))
  }

  let savedId = id
  let savedBrand = v.brand || (tpScope() !== 'ALL' ? tpScope() : '')
  let savedTitle = v.title || v.productName || v.platform || TP_LABEL[col] || 'Media'
  const actorEmail = tpCurrentEmail()
  const nowIso = new Date().toISOString()
  if (col === 'brandFollowers') {
    const ex = TP.brandFollowers.find((x) => x.brand === v.brand && x.month === v.month)
    if (ex) ex.followers = v.followers
    else TP.brandFollowers.push({ id: TP_PREFIX.brandFollowers + Date.now().toString(36), owner: TP_SESS ? TP_SESS.id : 'pic_konten', pic_email: actorEmail, created_at: nowIso, ...v })
    tpLog('PIC', 'FOLLOWERS', 'Mencatat followers ' + v.brand + ' bulan ' + v.month + ': ' + tpNum(v.followers) + ' (' + tpJobTag() + ').')
  } else if (id) {
    const item = tpFind(col, id)
    if (!item || item.isLocked) return toast('Laporan ini sudah dikunci dan tidak bisa diubah.')
    const before = tpClone(item)
    Object.assign(item, v)
    if (!item.pic_email && actorEmail) item.pic_email = actorEmail
    savedId = item.id
    savedBrand = item.brand || savedBrand
    savedTitle = item.title || item.productName || item.platform || savedTitle
    tpRecord(col, before, item, 'Ubah ' + TP_LABEL[col])
    tpLog(tpActorTag(), 'UBAH DATA', (mode === 'PIC' ? 'Memperbarui ' : 'Mengisi arahan untuk ') + TP_LABEL[col] + ' (' + tpJobTag() + ').')
  } else {
    const newId = TP_PREFIX[col] + Date.now().toString(36)
    const item = { id: newId, owner: TP_SESS ? TP_SESS.id : 'manajer', pic_email: actorEmail, created_at: nowIso, ...TP_DEFAULT[col], ...v, isLocked: false, isDeleted: false }
    if (col === 'postMetrics') item.platform = item.platform || 'Instagram'
    if (col === 'scheduledPosts' && !item.brand && tpScope() !== 'ALL') item.brand = tpScope()
    TP[col].push(item)
    savedId = item.id
    savedBrand = item.brand || savedBrand
    savedTitle = item.title || item.productName || item.platform || savedTitle
    tpRecord(col, null, item, 'Tambah ' + TP_LABEL[col])
    tpLog('PIC', 'TAMBAH DATA', 'Menambahkan ' + TP_LABEL[col] + ' (' + tpJobTag() + ').')
  }

  if (uploadedRes && uploadedRes.ok && typeof tpRegisterUploadedRecord === 'function') {
    const upCat = String(uploadedRes.mimeType || '').startsWith('video/')
      ? 'video'
      : String(uploadedRes.mimeType || '') === 'application/pdf'
        ? 'dokumen'
        : col === 'liveSessions'
          ? 'bukti_live'
          : col === 'kolCampaigns'
            ? 'bukti_kol'
            : 'poster'
    tpRegisterUploadedRecord({
      title: savedTitle,
      category: upCat,
      brand: savedBrand,
      uploadRes: uploadedRes,
      targetModule: col,
      targetId: savedId || '',
    })
  }

  tpSave(); tpCloseOverlay(true); tpRefresh(); toast('Perubahan tersimpan.')
}
function tpAskDelete(col, id) {
  const item = tpFind(col, id)
  if (!item || item.isLocked || !tpCan(TP_EDIT_CAP[col])) return
  if (tpIsPicSubmissionLocked()) return toast(tpPlannerWindowState().reason || 'Pengisian sedang dikunci oleh batas waktu.')
  tpConfirm('Hapus data ini?', 'Data akan disembunyikan dari daftar. Anda masih bisa memulihkannya dengan tombol Batalkan.', 'Ya, sembunyikan', () => {
    const before = tpClone(item)
    item.isDeleted = true
    if (col === 'scheduledPosts' && window.SBDB && typeof window.SBDB.deleteRemoteRecord === 'function') {
      window.SBDB.deleteRemoteRecord('content_calendar', 'id', item.id).catch(() => {})
    }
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
function tpMoveCal(rawId, date, colOverride) {
  let col = colOverride || 'scheduledPosts', id = String(rawId || '')
  if (id.includes(':')) {
    const parts = id.split(':')
    col = parts[0]
    id = parts.slice(1).join(':')
  }
  if (!TP[col]) return
  const item = tpFind(col, id)
  if (!item || item.isDeleted || item.isLocked || !date) return
  const cap = TP_EDIT_CAP[col]
  if (!tpCan(cap)) return
  if (tpIsPicSubmissionLocked()) return toast(tpPlannerWindowState().reason || 'Pengisian sedang dikunci oleh batas waktu.')
  if (col === 'scheduledPosts' && !(TP_SESS.id === 'direktur' || TP_SESS.id === 'manajer' || item.owner === TP_SESS.id)) return
  const dateKey = col === 'kolCampaigns' ? 'postDate' : 'date'
  if (item[dateKey] === date) return
  const before = tpClone(item)
  const lbl = item.title || item.platform || item.format || tpDayShort(date)
  item[dateKey] = date
  tpRecord(col, before, item, 'Pindah tanggal ' + (TP_LABEL[col] || 'jadwal') + ' "' + lbl + '"')
  tpLog('PIC', 'KALENDER', 'Memindahkan tanggal ' + (TP_LABEL[col] || 'jadwal') + ' "' + lbl + '" ke ' + tpDayLong(date) + '.')
  tpSave(); tpRefresh(); toast('Tanggal dipindahkan ke ' + tpDayShort(date) + '.')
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
          <p class="tp-hint" id="inc-ev-h">Maksimal 1,5 MB (opsional). Unggah tangkapan layar asli jika tersedia.</p>
          <img id="tp-ev-prev" class="tp-ev-prev" src="" alt="Pratinjau bukti tangkapan layar" hidden></div>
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
  const clientId = String(s.client_id || (s.brand ? s.brand.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') : ''))
  TP.incidentTickets.unshift({
    id: 'inc-' + Date.now().toString(36), sessionId: s.id, brand: s.brand || '', client_id: clientId, pic_email: tpCurrentEmail(), platform: s.platform, sessionDate: s.date, category,
    picAnalysis: String(form.elements.analysis.value || '').trim(),
    evidencePreviewUrl: TP_UI.evidence || '',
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
  if (mod === 'calDay') {
    const cleanDay = String(id || '').split('|')[0]
    return { title: 'Diskusi Jadwal ' + (cleanDay ? tpDayLong(cleanDay) : 'Kalender'), sub: 'Koordinasi harian tim & klien pada tanggal terpilih' }
  }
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
function tpResolveSenderAvatar(m) {
  const users = Array.isArray(TP.appUsers) ? TP.appUsers : []
  const em = String((m && m.senderEmail) || '').trim().toLowerCase()
  let u = em ? users.find((x) => x && String(x.email || '').toLowerCase() === em) : null
  if (!u && TP_SESS && em && String(TP_SESS.email || '').toLowerCase() === em) u = TP_SESS
  const rawAvatar = (u && u.avatar_url) || ''
  const safeAvatar = window.PortalSchema && typeof window.PortalSchema.safeProfileImageUrl === 'function'
    ? window.PortalSchema.safeProfileImageUrl(rawAvatar)
    : (/^https?:\/\/|^\/uploads\//i.test(rawAvatar) ? rawAvatar : '')
  const label = (m && m.senderName) || (u && (u.full_name || u.name)) || (m && m.senderRole === 'PIC' ? 'Tim agensi' : 'Klien (Brand Owner)')
  const initials = String(label || 'M').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'M'
  return { safeAvatar, label, initials }
}
const tpMsgHtml = (m) => {
  const av = tpResolveSenderAvatar(m)
  const avatarEl = av.safeAvatar
    ? `<img class="tp-msg-avatar" src="${esc(av.safeAvatar)}" alt="${esc(av.label)}">`
    : `<span class="tp-msg-avatar" aria-hidden="true">${esc(av.initials)}</span>`
  return `
  <article class="tp-msg tp-msg--${m.senderRole === 'PIC' ? 'pic' : 'cli'}">
    <div class="tp-msg-head">${avatarEl}<p class="tp-msg-meta"><strong>${esc(av.label)}</strong> · ${esc(m.timestamp)}</p></div>
    <p>${esc(m.message)}</p>
    ${m.attachmentUrl ? `<button type="button" class="tp-thumb" data-tp-act="zoom" data-src="${esc(m.attachmentUrl)}" aria-label="Perbesar lampiran gambar"><img src="${esc(m.attachmentUrl)}" alt="Lampiran gambar"></button>` : ''}
  </article>`
}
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
function tpPostReply(form, opts = {}) {
  const text = String(form.elements.msg.value || '').trim()
  if (!text) return
  const mod = form.dataset.mod, id = form.dataset.id
  TP.commentThreads.forEach((c) => { if (c.targetModule === mod && c.targetId === id) c.isResolved = false })
  TP.commentThreads.push({
    id: 'cmt-' + Date.now().toString(36),
    targetModule: mod,
    targetId: id,
    senderRole: tpActorTag(),
    senderEmail: tpCurrentEmail(),
    senderName: (TP_SESS && (TP_SESS.full_name || TP_SESS.name)) || (tpIsKlien() ? 'Klien' : tpJobLabel()),
    message: text,
    attachmentUrl: TP_UI.attach,
    timestamp: tpNowStr(),
    isResolved: false,
  })
  tpLog(tpActorTag(), 'DISKUSI', 'Mengirim pesan pada diskusi ' + mod + ' (' + tpJobTag() + ').')
  TP_UI.attach = null
  tpSave()
  if (!opts.inline) tpOpenDiscuss(mod, id)
  tpRefresh()
  toast('Pesan terkirim.')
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
    f && f.focus({ preventScroll: true })
  }, 40)
}
function tpCloseOverlay(silent) {
  const ov = $('#tp-overlay'); if (!ov) return
  ov.remove()
  document.body.style.overflow = ''
  if (!silent && TP_UI.lastFocus && document.contains(TP_UI.lastFocus)) TP_UI.lastFocus.focus({ preventScroll: true })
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
  const optsList = f.k === 'brand' && typeof tpClientNames === 'function' ? tpClientNames() : f.o
  const dflt = d[f.k] !== undefined ? d[f.k] : f.t === 'date' ? tpRef() : f.t === 'select' ? (Array.isArray(optsList[0]) ? optsList[0][0] : optsList[0]) : f.t === 'num' ? 0 : ''
  const raw = item && item[f.k] != null ? item[f.k] : dflt
  const hint = f.hint ? `<p class="tp-hint" id="${id}-h">${f.hint}</p>` : ''
  const aria = f.hint ? ` aria-describedby="${id}-h"` : ''
  let ctrl
  if (f.t === 'multicheck') {
    const initialArr = item
      ? (Array.isArray(item[f.k]) && item[f.k].length ? item[f.k] : (item.platform ? String(item.platform).split(',').map((s) => s.trim()).filter(Boolean) : ['Instagram']))
      : (Array.isArray(dflt) && dflt.length ? dflt : ['Instagram'])
    const selected = window.PortalSchema && typeof window.PortalSchema.normalizePlatforms === 'function'
      ? window.PortalSchema.normalizePlatforms(initialArr)
      : initialArr
    ctrl = `<div class="tp-plat-grid" role="group" aria-label="${esc(f.l)}">
      ${(optsList || []).map((o) => {
        const [v, l] = Array.isArray(o) ? o : [o, o]
        return `<label class="tp-plat-chk"><input type="checkbox" name="${esc(f.k)}" value="${esc(v)}" ${selected.includes(v) ? 'checked' : ''}><span>${esc(l)}</span></label>`
      }).join('')}
    </div>`
    return `<div class="tp-field"><span class="tp-label-b">${f.l}${f.r ? ' <span class="tp-req">(wajib)</span>' : ''}</span>${ctrl}${hint}</div>`
  } else if (f.t === 'select') {
    ctrl = `<select id="${id}" name="${f.k}"${aria}>${optsList.map((o) => {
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
  if (mode === 'PIC' && tpIsPicSubmissionLocked()) return toast(tpPlannerWindowState().reason || 'Pengisian sedang dikunci oleh batas waktu.')
  const spec = TP_FIELDS[col].filter((f) => f.who === mode)
  const titles = { liveSessions: 'siaran live', postMetrics: 'unggahan konten', kolCampaigns: 'kampanye KOL', scheduledPosts: 'jadwal minggu ini', brandFollowers: 'followers klien' }
  const title = mode === 'CLIENT' ? 'Isi target & arahan' : (id ? 'Ubah ' : 'Tambah ') + titles[col]
  const sub = mode === 'CLIENT'
    ? 'Tulis target atau arahan Anda. Angka hasil dari tim tidak diubah di sini.'
    : col === 'scheduledPosts'
      ? 'Isi tanggal, jam, jenis unggahan, status, dan catatan agar Direktur serta Manajer Operasional dapat membaca alasan atau rincian jadwal Anda.'
      : 'Isi dengan lengkap. Setelah klien menyetujui, laporan dikunci dan tidak bisa diubah.'
  const directorCalendarNoMedia = col === 'scheduledPosts' && window.PortalSchema && window.PortalSchema.isDirectorCalendarBlocked(TP_SESS)
  const showMediaInput = mode === 'PIC' && !directorCalendarNoMedia && ['postMetrics', 'liveSessions', 'kolCampaigns', 'scheduledPosts'].includes(col)
  const existingChip = showMediaInput && item && typeof tpRenderMediaChip === 'function' ? tpRenderMediaChip(item) : ''
  const mediaHtml = showMediaInput
    ? `<div class="tp-field"><label for="f-media-file">Lampiran Media (Video / Poster / Foto / PDF · maks 25 MB)</label>
        ${existingChip ? `<div style="margin-bottom:.4rem">${existingChip}</div>` : ''}
        <input id="f-media-file" name="mediaFile" type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime,application/pdf" class="tp-input">
        <p class="tp-hint">Opsional. Berkas akan diunggah ke storage &amp; tersedia sebagai thumbnail + Download HD.</p></div>`
    : (directorCalendarNoMedia ? `<p class="tp-hint">Direktur (SUPER_ADMIN) dapat mengatur agenda jadwal kalender tanpa kontrol unggah media di kalender.</p>` : '')
  tpOpen(`${tpWho(mode === 'CLIENT' ? 'CLIENT' : 'PIC')}<h2 id="tp-ov-title">${title}</h2><p class="tp-hint" style="margin-bottom:1rem">${sub}</p>
    <form class="tp-form" data-tp-form="crud" data-col="${col}" data-id="${id || ''}" data-mode="${mode}">
      ${spec.map((f) => tpFieldHtml(f, item, defaults)).join('')}
      ${mediaHtml}
      <div class="tp-form-actions">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
        <button type="submit" class="tp-btn tp-btn--primary">${ic('Check', 18)} Simpan</button>
      </div>
    </form>`)
}
function tpOpenFollowers() {
  if (!tpCan('followers')) return
  const clients = typeof tpClientNames === 'function' ? tpClientNames() : TP_BRANDS
  const defaults = { month: TP_UI.calMonth, brand: tpScope() !== 'ALL' ? tpScope() : clients[0] }
  tpOpen(`${tpWho('PIC')}<h2 id="tp-ov-title">Catat followers klien</h2>
    <p class="tp-hint" style="margin-bottom:1rem">Angka followers di akhir bulan. Dipakai untuk melihat peningkatan awareness klien.</p>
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
  const clients = typeof tpClientNames === 'function' ? tpClientNames() : TP_BRANDS
  if (it.brand && typeof tpNormClientName === 'function') it.brand = tpNormClientName(it.brand)
  if (!clients.includes(String(it.brand))) e.push('klien harus salah satu dari: ' + clients.join(', '))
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
  if (tpIsPicSubmissionLocked()) return toast(tpPlannerWindowState().reason || 'Pengisian sedang dikunci oleh batas waktu.')
  try {
    const X = await tpXlsx()
    const wb = X.read(await file.arrayBuffer(), { type: 'array' })
    const rows = X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '' })
    const map = Object.fromEntries(TP_COLS[kind].map(([l, k]) => [l.toLowerCase(), k]))
    map.brand = 'brand'
    map.klien = 'brand'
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
    ${im.ok.length ? `<div class="tp-table-wrap"><table class="tp-table"><caption class="tp-sr">Pratinjau 5 baris pertama</caption><thead><tr><th>Tanggal</th><th>Klien</th><th>Platform</th><th>${im.kind === 'konten' ? 'Jenis' : 'Durasi'}</th><th>Views</th></tr></thead><tbody>${preview}</tbody></table></div>` : ''}
    <div class="tp-form-actions">
      <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
      ${im.ok.length ? `<button type="button" class="tp-btn tp-btn--primary" data-tp-act="import-commit">${ic('Check', 18)} Simpan ${tpNum(im.ok.length)} baris</button>` : ''}
    </div>`)
}
function tpImportCommit() {
  const im = TP_UI.imp
  if (!im || !im.ok.length) return
  if (tpIsPicSubmissionLocked()) return toast(tpPlannerWindowState().reason || 'Pengisian sedang dikunci oleh batas waktu.')
  const col = im.kind === 'konten' ? 'postMetrics' : 'liveSessions'
  TP[col].push(...im.ok)
  tpLog('PIC', 'IMPOR EXCEL', `Mengimpor ${im.ok.length} baris ${im.kind === 'konten' ? 'laporan konten' : 'laporan live'} dari ${im.file} (${tpJobTag()}).`)
  TP_UI.imp = null
  tpSave(); tpCloseOverlay(true); tpRefresh(); toast(`${im.ok.length} baris berhasil diimpor.`)
}
function tpRowsForExport(kind) {
  if (kind === 'konten') return tpPosts('cur', TP_UI.fmt).map((p) => ({ Tanggal: p.date, Klien: p.brand, Platform: p.platform, 'Jenis unggahan': p.format, Pilar: p.contentPillar, Judul: p.title, Views: p.views, Like: p.likes, Comment: p.comments, Share: p.shares, Subscribe: p.format === 'Video' ? p.subscribes : 0, 'Engagement (%)': +(((p.likes + p.comments + p.shares) / (p.views || 1)) * 100).toFixed(2), Catatan: p.picNote || '' }))
  return tpLive('cur').map((s) => ({ Tanggal: s.date, Klien: s.brand, Platform: s.platform, 'Durasi (menit)': s.durationMinutes, 'Total penonton': s.views, 'Penonton terbanyak': s.peakViewers, 'Klik produk': s.productClicks, Keranjang: s.addToCart, Pesanan: s.orders, 'CTR (%)': s.views ? +((s.productClicks / s.views) * 100).toFixed(2) : 0, Catatan: s.picNote || '' }))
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
  const clients = typeof tpClientNames === 'function' ? tpClientNames() : TP_BRANDS
  const sample = kind === 'konten'
    ? { Tanggal: '2026-11-30', Klien: 'Nea Beauty', Platform: 'Instagram', 'Jenis unggahan': 'Foto/Feed Instagram', Pilar: 'Educational', Judul: 'Contoh judul konten', Views: 12000, Like: 900, Comment: 80, Share: 150, Subscribe: 0, Catatan: '' }
    : { Tanggal: '2026-11-30', Klien: 'Nea Beauty', Platform: 'TikTok Live', 'Durasi (menit)': 120, 'Total penonton': 9000, 'Penonton terbanyak': 1100, 'Klik produk': 600, Keranjang: 260, Pesanan: 34, Catatan: '' }
  X.utils.book_append_sheet(wb, X.utils.json_to_sheet([sample], { header: headers }), 'Data')
  const help = [['Kolom', 'Aturan isi'], ['Tanggal', 'Format YYYY-MM-DD, mis. 2026-11-30'], ['Klien', clients.join(', ')], ['Platform', kind === 'konten' ? TP_POST_PLAT.join(', ') : TP_LIVE_PLAT.join(', ')]]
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
    { Ukuran: 'Klien', Nilai: tpScope() === 'ALL' ? 'Semua klien' : tpScope() },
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
  const folRows = fol.brands.flatMap((b) => fol.months.map((m) => ({ Klien: b, Bulan: m, Followers: fol.at(b, m) })))
  const sheets = [
    ['Ringkasan', summary],
    ['Laporan Konten', tpPosts('cur').map((p) => ({ Tanggal: p.date, Klien: p.brand, 'Jenis unggahan': p.format, Platform: p.platform, Judul: p.title, Views: p.views, Like: p.likes, Comment: p.comments, Share: p.shares, Subscribe: p.format === 'Video' ? p.subscribes : 0 }))],
    ['Laporan Live', tpLive('cur').map((s) => ({ Tanggal: s.date, Klien: s.brand, Platform: s.platform, 'Total penonton': s.views, 'Klik produk': s.productClicks, Pesanan: s.orders }))],
    ['KOL', tpKol('cur').map((k) => ({ Klien: k.brand, Produk: k.productName, KOL: k.kolName, Tanggal: k.postDate, Reach: k.views, 'Klik tautan': k.productLinkClicks, 'Skor awareness': k.awarenessScore }))],
    ['Followers', folRows],
  ]
  await tpDownload(null, `laporan-berkala-${tpIso(new Date())}.xlsx`, sheets)
  tpLog(tpActorTag(), 'LAPORAN BERKALA', 'Mengunduh laporan berkala (' + tpPeriodTxt() + ').')
  tpSave()
}
function tpPeriodicSheets() {
  if (!tpCan('export')) return
  const cur = tpAggLive(tpLive('cur')), posts = tpPosts('cur'), kpi = tpAggKol(tpKol('cur'))
  const fol = tpFolSeries()
  const summary = [
    ['Ukuran', 'Nilai'],
    ['Periode', tpPeriodTxt()],
    ['Klien', tpScope() === 'ALL' ? 'Semua klien' : tpScope()],
    ['Unggahan konten', posts.length],
    ['Views konten', tpSumBy(posts, 'views')],
    ['Engagement konten (%)', tpRate(tpEr(posts))],
    ['Siaran live', cur.n],
    ['Penonton live', cur.views],
    ['Klik produk', cur.clicks],
    ['Pesanan', cur.orders],
    ['Kampanye KOL', kpi.n],
    ['Reach KOL', kpi.reach],
  ]
  const kRows = posts.map((p) => ({ Tanggal: p.date, Klien: p.brand, 'Jenis unggahan': p.format, Platform: p.platform, Judul: p.title, Views: p.views, Like: p.likes, Comment: p.comments, Share: p.shares, Subscribe: p.format === 'Video' ? p.subscribes : 0 }))
  const lRows = tpLive('cur').map((s) => ({ Tanggal: s.date, Klien: s.brand, Platform: s.platform, 'Total penonton': s.views, 'Klik produk': s.productClicks, Pesanan: s.orders }))
  const kolRows = tpKol('cur').map((k) => ({ Klien: k.brand, Produk: k.productName, KOL: k.kolName, Tanggal: k.postDate, Reach: k.views, 'Klik tautan': k.productLinkClicks, 'Skor awareness': k.awarenessScore }))
  const folRows = fol.brands.flatMap((b) => fol.months.map((m) => ({ Klien: b, Bulan: m, Followers: fol.at(b, m) })))
  const sheets = [
    ['Ringkasan', summary],
    ['Laporan Konten', tpAoaFromObjects(['Tanggal', 'Klien', 'Jenis unggahan', 'Platform', 'Judul', 'Views', 'Like', 'Comment', 'Share', 'Subscribe'], kRows)],
    ['Laporan Live', tpAoaFromObjects(['Tanggal', 'Klien', 'Platform', 'Total penonton', 'Klik produk', 'Pesanan'], lRows)],
    ['KOL', tpAoaFromObjects(['Klien', 'Produk', 'KOL', 'Tanggal', 'Reach', 'Klik tautan', 'Skor awareness'], kolRows)],
    ['Followers', tpAoaFromObjects(['Klien', 'Bulan', 'Followers'], folRows)],
  ]
  tpOpenGSheetsExport({
    title: 'Ekspor Laporan Berkala ke Google Sheets',
    defaultSpreadsheetTitle: `Laporan Berkala · Muda Group (${tpIso(new Date())})`,
    sheets,
    onComplete: (res) => {
      tpLog(tpActorTag(), 'GOOGLE SHEETS', `Mengekspor laporan berkala ke Google Sheets "${res.title || res.spreadsheetId}" (${tpPeriodTxt()}).`)
      tpSave()
    },
  })
}

/* ---------- Integrasi Google Workspace (Google Calendar & Google Sheets) ---------- */
function tpGwsReady() {
  return Boolean(window.GWS && typeof GWS.isReady === 'function' && GWS.isReady())
}

function tpAoaFromObjects(headers, rows) {
  const cols = Array.isArray(headers) ? headers : []
  const out = [cols]
  ;(Array.isArray(rows) ? rows : []).forEach((r) => {
    out.push(cols.map((h) => (r && r[h] != null ? r[h] : '')))
  })
  return out
}

function tpOpenGwsAuthModal(msg, onSignedIn) {
  TP_UI.gwsAfterAuth = typeof onSignedIn === 'function' ? onSignedIn : null
  const btnHtml = window.GWS && typeof GWS.renderSignInButton === 'function'
    ? GWS.renderSignInButton('Sign in with Google', 'data-tp-act="gws-signin-modal"')
    : '<button type="button" class="tp-btn tp-btn--primary" data-tp-act="gws-signin-modal">Sign in with Google</button>'
  tpOpen(`
    <h2 id="tp-ov-title">Hubungkan Akun Google</h2>
    <p class="tp-lead-d">${esc(msg || 'Masuk dengan Google untuk mengakses Google Calendar dan Google Sheets langsung dari Portal Transparansi.')}</p>
    <p class="tp-hint">Token akses disimpan sementara di memori browser dan akan terhapus otomatis saat keluar atau memuat ulang halaman.</p>
    <div class="tp-form-actions" style="justify-content:flex-start;margin-top:1.1rem">
      ${btnHtml}
      <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
    </div>`)
}

async function tpGwsHandleSignIn(afterFn) {
  if (!window.GWS) return toast('Layanan Google Workspace sedang dimuat. Coba beberapa detik lagi.')
  try {
    const res = await GWS.signIn()
    toast('Terhubung ke Google: ' + (res && res.user && res.user.email ? res.user.email : 'berhasil'))
    if (typeof afterFn === 'function') {
      afterFn()
    } else if (TP_UI.gwsAfterAuth) {
      const fn = TP_UI.gwsAfterAuth
      TP_UI.gwsAfterAuth = null
      fn()
    } else {
      if (TP_UI.tab === 'kalender') await tpGcalEnsureMonth(TP_UI.calMonth, true).catch(() => {})
      tpRefresh()
    }
  } catch (err) {
    const msg = (err && err.code === 'auth/popup-closed-by-user')
      ? 'Login Google dibatalkan.'
      : (err && err.message) || 'Gagal menghubungkan akun Google.'
    toast(msg)
  }
}

async function tpGwsHandleSignOut() {
  if (!window.GWS) return
  await GWS.signOut()
  toast('Akun Google diputuskan.')
  tpRefresh()
}

function tpGcalEnsureMonth(monthIso, force = false) {
  if (!tpGwsReady()) return Promise.resolve([])
  const c = GWS.calCache
  if (!force && c.month === monthIso && (c.loading || c.lastSync)) return Promise.resolve(c.items)
  return GWS.calListMonth(monthIso, force)
    .then((items) => {
      if (TP_UI.tab === 'kalender') tpRefresh()
      return items
    })
    .catch((err) => {
      if (TP_UI.tab === 'kalender') tpRefresh()
      throw err
    })
}

function tpGcalPayloadFromItem(col, item) {
  const dateKey = col === 'kolCampaigns' ? 'postDate' : 'date'
  const date = item[dateKey] || TP_UI.calDay || tpIso(new Date())
  const time = /^\d{2}:\d{2}$/.test(String(item.time || '')) ? item.time : ''
  const titleParts = []
  if (col === 'liveSessions') titleParts.push(`[Live] ${item.brand || ''} ${item.platform || ''}`.trim())
  else if (col === 'postMetrics') titleParts.push(`[Konten] ${item.brand || ''} · ${item.title || item.format || ''}`.trim())
  else if (col === 'kolCampaigns') titleParts.push(`[KOL] ${item.brand || ''} · ${item.productName || ''} (${item.kolName || ''})`.trim())
  else titleParts.push(`[Jadwal] ${item.brand ? item.brand + ' · ' : ''}${item.title || item.format || 'Unggahan'}`.trim())

  const notes = [
    item.brand ? `Klien: ${item.brand}` : '',
    item.platform ? `Platform: ${item.platform}` : '',
    item.format ? `Jenis: ${item.format}` : '',
    item.note || item.picNote ? `Catatan PIC: ${item.note || item.picNote}` : '',
    item.clientFeedback ? `Arahan Klien: ${item.clientFeedback}` : '',
    item.clientTargetPromo ? `Target & Promo Klien: ${item.clientTargetPromo}` : '',
  ].filter(Boolean).join('\n')

  return {
    title: titleParts[0] || 'Jadwal Muda Group',
    date,
    time,
    description: notes,
    location: item.platform || 'Muda Group',
  }
}

function tpOpenGcalForm(ev) {
  if (!tpGwsReady()) {
    return tpOpenGwsAuthModal('Masuk dengan Google terlebih dahulu untuk menambah atau mengubah acara Google Calendar.', () => tpOpenGcalForm(ev))
  }
  const isEdit = Boolean(ev && ev.id)
  const d = (ev && ev.date) || TP_UI.calDay || tpIso(new Date())
  const st = (ev && !ev.allDay && ev.time) ? ev.time : ''
  const et = (ev && !ev.allDay && ev.endTime) ? ev.endTime : ''
  tpOpen(`
    <h2 id="tp-ov-title">${isEdit ? 'Ubah Acara Google Calendar' : 'Tambah Acara Google Calendar'}</h2>
    <p class="tp-hint" style="margin-bottom:.9rem">Acara akan disimpan ke Google Calendar utama akun Google Anda (${esc((GWS.getUser() && GWS.getUser().email) || 'Google')}). Anda akan diminta konfirmasi sebelum perubahan dikirim.</p>
    <form class="tp-form" data-tp-form="gcal" data-id="${esc((ev && ev.id) || '')}">
      <div class="tp-field"><label for="gc-title">Judul acara <span class="tp-req">(wajib)</span></label>
        <input id="gc-title" name="title" type="text" required value="${esc((ev && ev.summary) || '')}" placeholder="Contoh: Meeting Evaluasi Konten Milkypedia"></div>
      <div class="tp-field"><label for="gc-date">Tanggal <span class="tp-req">(wajib)</span></label>
        <input id="gc-date" name="date" type="date" required value="${esc(d)}"></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:.7rem">
        <div class="tp-field"><label for="gc-time">Jam mulai (opsional)</label>
          <input id="gc-time" name="time" type="time" value="${esc(st)}">
          <p class="tp-hint">Kosongkan untuk acara seharian.</p></div>
        <div class="tp-field"><label for="gc-end">Jam selesai (opsional)</label>
          <input id="gc-end" name="endTime" type="time" value="${esc(et)}"></div>
      </div>
      <div class="tp-field"><label for="gc-loc">Lokasi / Platform (opsional)</label>
        <input id="gc-loc" name="location" type="text" value="${esc((ev && ev.location) || '')}" placeholder="Contoh: Google Meet / Kantor Muda Group"></div>
      <div class="tp-field"><label for="gc-desc">Deskripsi / Catatan</label>
        <textarea id="gc-desc" name="description" rows="3" placeholder="Agenda rapat, catatan PIC, atau tautan materi">${esc((ev && ev.description) || '')}</textarea></div>
      <div class="tp-form-actions">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
        <button type="submit" class="tp-btn tp-btn--primary">${ic('Calendar', 18)} ${isEdit ? 'Lanjutkan Ubah' : 'Lanjutkan Simpan'}</button>
      </div>
    </form>`)
}

function tpSaveGcalForm(form) {
  if (!tpGwsReady()) return toast('Silakan Sign in with Google terlebih dahulu.')
  const id = form.dataset.id || ''
  const payload = {
    title: String(form.elements.title.value || '').trim(),
    date: String(form.elements.date.value || '').trim(),
    time: String(form.elements.time.value || '').trim(),
    endTime: String(form.elements.endTime.value || '').trim(),
    location: String(form.elements.location.value || '').trim(),
    description: String(form.elements.description.value || '').trim(),
  }
  if (!payload.title || !payload.date) return toast('Judul dan tanggal acara wajib diisi.')
  const actionLabel = id ? 'Perbarui acara di Google Calendar?' : 'Buat acara baru di Google Calendar?'
  const timeTxt = payload.time ? ` pukul ${payload.time}${payload.endTime ? '–' + payload.endTime : ''} WIB` : ' (seharian)'
  const detailTxt = `Acara <strong>"${esc(payload.title)}"</strong> pada <strong>${esc(tpDayLong(payload.date))}</strong>${esc(timeTxt)} akan ${id ? 'diperbarui di' : 'ditambahkan ke'} Google Calendar utama Anda.`
  tpConfirm(actionLabel, detailTxt, id ? 'Ya, perbarui acara' : 'Ya, buat acara', async () => {
    try {
      if (id) {
        await GWS.calUpdateEvent(id, payload)
        tpLog('PIC', 'GOOGLE CALENDAR', `Memperbarui acara Google Calendar "${payload.title}" (${payload.date}).`)
        toast('Acara Google Calendar diperbarui.')
      } else {
        await GWS.calCreateEvent(payload)
        tpLog('PIC', 'GOOGLE CALENDAR', `Menambahkan acara Google Calendar "${payload.title}" (${payload.date}).`)
        toast('Acara ditambahkan ke Google Calendar.')
      }
      tpSave()
      await tpGcalEnsureMonth(payload.date.slice(0, 7), true).catch(() => {})
      tpRefresh()
    } catch (err) {
      toast((err && err.message) || 'Gagal menyimpan ke Google Calendar.')
    }
  })
}

function tpDeleteGcal(eventId) {
  if (!tpGwsReady()) return tpOpenGwsAuthModal('Masuk dengan Google terlebih dahulu untuk menghapus acara Google Calendar.')
  const ev = (GWS.calCache.items || []).find((x) => x.id === eventId)
  const label = ev ? ev.summary : 'acara ini'
  const dateTxt = ev && ev.date ? ` pada ${tpDayLong(ev.date)}` : ''
  tpConfirm(
    'Hapus acara dari Google Calendar?',
    `Acara <strong>"${esc(label)}"</strong>${esc(dateTxt)} akan dihapus permanen dari Google Calendar Anda.`,
    'Ya, hapus dari Google Calendar',
    async () => {
      try {
        await GWS.calDeleteEvent(eventId)
        tpLog('PIC', 'GOOGLE CALENDAR', `Menghapus acara Google Calendar "${label}".`)
        tpSave()
        await tpGcalEnsureMonth(TP_UI.calMonth, true).catch(() => {})
        tpRefresh()
        toast('Acara dihapus dari Google Calendar.')
      } catch (err) {
        toast((err && err.message) || 'Gagal menghapus acara Google Calendar.')
      }
    },
    'bad'
  )
}

function tpPushOneToGcal(col, id) {
  const item = tpFind(col, id)
  if (!item) return
  if (!tpGwsReady()) {
    return tpOpenGwsAuthModal('Masuk dengan Google terlebih dahulu untuk menyinkronkan item ke Google Calendar.', () => tpPushOneToGcal(col, id))
  }
  const payload = tpGcalPayloadFromItem(col, item)
  const isUpdate = Boolean(item.gcalEventId)
  tpConfirm(
    isUpdate ? 'Perbarui item ini di Google Calendar?' : 'Kirim jadwal ini ke Google Calendar?',
    `Acara <strong>"${esc(payload.title)}"</strong> pada <strong>${esc(tpDayLong(payload.date))}</strong>${payload.time ? ` pukul ${esc(payload.time)} WIB` : ''} akan ${isUpdate ? 'diperbarui di' : 'ditambahkan ke'} Google Calendar Anda.`,
    isUpdate ? 'Ya, perbarui' : 'Ya, kirim ke Google Calendar',
    async () => {
      try {
        let res
        if (isUpdate) {
          try {
            res = await GWS.calUpdateEvent(item.gcalEventId, payload)
          } catch (err) {
            if (err && err.status === 404) res = await GWS.calCreateEvent(payload)
            else throw err
          }
        } else {
          res = await GWS.calCreateEvent(payload)
        }
        item.gcalEventId = res.id
        item.gcalLink = res.htmlLink
        tpLog('PIC', 'GOOGLE CALENDAR', `${isUpdate ? 'Memperbarui' : 'Mengirim'} "${payload.title}" ke Google Calendar.`)
        tpSave()
        await tpGcalEnsureMonth(TP_UI.calMonth, true).catch(() => {})
        tpRefresh()
        toast(isUpdate ? 'Acara di Google Calendar diperbarui.' : 'Berhasil dikirim ke Google Calendar.')
      } catch (err) {
        toast((err && err.message) || 'Gagal mengirim ke Google Calendar.')
      }
    }
  )
}

function tpPushMonthToGcal() {
  if (!tpGwsReady()) {
    return tpOpenGwsAuthModal('Masuk dengan Google terlebih dahulu untuk menyinkronkan jadwal bulan ini ke Google Calendar.', () => tpPushMonthToGcal())
  }
  const m = TP_UI.calMonth
  const portalItems = tpCalItems(m, TP_UI.calPic || 'ALL', TP_UI.calType || 'ALL')
    .filter((x) => ['scheduledPosts', 'liveSessions', 'postMetrics', 'kolCampaigns'].includes(x._col))
  if (!portalItems.length) return toast('Tidak ada jadwal atau laporan pada bulan dan filter ini untuk disinkronkan.')
  const monthLabel = new Date(m + '-01T00:00:00').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
  tpConfirm(
    `Sinkronkan ${tpNum(portalItems.length)} item ke Google Calendar?`,
    `Sebanyak <strong>${tpNum(portalItems.length)} jadwal &amp; laporan</strong> pada bulan <strong>${esc(monthLabel)}</strong> akan dikirim atau diperbarui ke Google Calendar utama Anda.`,
    'Ya, sinkronkan sekarang',
    async () => {
      let ok = 0
      let fail = 0
      toast('Menyinkronkan ke Google Calendar...')
      for (const calItem of portalItems) {
        const real = tpFind(calItem._col, calItem.id)
        if (!real) continue
        const payload = tpGcalPayloadFromItem(calItem._col, real)
        try {
          let res
          if (real.gcalEventId) {
            try {
              res = await GWS.calUpdateEvent(real.gcalEventId, payload)
            } catch (err) {
              if (err && err.status === 404) res = await GWS.calCreateEvent(payload)
              else throw err
            }
          } else {
            res = await GWS.calCreateEvent(payload)
          }
          real.gcalEventId = res.id
          real.gcalLink = res.htmlLink
          ok++
        } catch {
          fail++
        }
      }
      tpLog('PIC', 'GOOGLE CALENDAR', `Menyinkronkan ${ok} item bulan ${monthLabel} ke Google Calendar${fail ? ` (${fail} gagal)` : ''}.`)
      tpSave()
      await tpGcalEnsureMonth(m, true).catch(() => {})
      tpRefresh()
      toast(fail ? `Tersinkron ${ok} item, ${fail} item gagal.` : `Semua ${ok} item berhasil disinkronkan ke Google Calendar.`)
    }
  )
}

/* ---------- Google Sheets Import & Export Modal Flows ---------- */
function tpOpenGSheetsExport(opts) {
  TP_UI.gsExp = {
    title: opts.title || 'Ekspor ke Google Sheets',
    defaultSpreadsheetTitle: opts.defaultSpreadsheetTitle || `Laporan Muda Group (${tpIso(new Date())})`,
    sheets: Array.isArray(opts.sheets) && opts.sheets.length ? opts.sheets : [['Data', [['Keterangan'], ['Belum ada data']]]],
    onComplete: opts.onComplete || null,
    mode: 'new',
    newTitle: opts.defaultSpreadsheetTitle || `Laporan Muda Group (${tpIso(new Date())})`,
    spreadsheetInput: '',
    meta: null,
    selectedTab: '',
    selectedSourceIdx: 0,
    loading: false,
    error: '',
    result: null,
  }
  tpRenderGSheetsExport()
}

function tpRenderGSheetsExport() {
  const st = TP_UI.gsExp
  if (!st) return
  if (!tpGwsReady()) {
    return tpOpenGwsAuthModal('Masuk dengan Google terlebih dahulu untuk mengekspor data langsung ke Google Sheets Anda.', () => tpRenderGSheetsExport())
  }
  const user = GWS.getUser()
  const totalRows = st.sheets.reduce((s, [, aoa]) => s + Math.max(0, (aoa ? aoa.length : 0) - 1), 0)

  if (st.result) {
    tpOpen(`
      <h2 id="tp-ov-title">${esc(st.title)}</h2>
      <div class="tp-gs-res">
        <strong>Berhasil diekspor ke Google Sheets!</strong>
        <p>Spreadsheet: <strong>${esc(st.result.title || st.selectedTab || 'Google Spreadsheet')}</strong>${st.result.sheetTitle ? ` · Tab: <strong>${esc(st.result.sheetTitle)}</strong>` : ''}</p>
        <div class="tp-row-actions">
          <a class="tp-btn tp-btn--primary" href="${esc(st.result.spreadsheetUrl)}" target="_blank" rel="noopener noreferrer">${ic('ExternalLink', 18)} Buka Google Spreadsheet</a>
          <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="gs-copy-url" data-url="${esc(st.result.spreadsheetUrl)}">${ic('Copy', 16)} Salin Tautan</button>
        </div>
      </div>
      <div class="tp-form-actions">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Tutup</button>
      </div>`)
    return
  }

  const modeNewHtml = `
    <div class="tp-field">
      <label for="gs-exp-title">Judul Google Spreadsheet baru</label>
      <input id="gs-exp-title" class="tp-input" type="text" data-gs-bind="exp-newTitle" value="${esc(st.newTitle)}" placeholder="Masukkan judul file di Google Sheets">
      <p class="tp-hint">Akan membuat ${st.sheets.length} tab (${st.sheets.map(([t]) => esc(t)).join(', ')}).</p>
    </div>`

  const tabsOpts = st.meta && st.meta.sheets.length
    ? st.meta.sheets.map((s) => `<option value="${esc(s.title)}" ${st.selectedTab === s.title ? 'selected' : ''}>${esc(s.title)}</option>`).join('')
    : ''
  const srcTabPicker = st.sheets.length > 1
    ? `<div class="tp-field"><label for="gs-exp-src">Pilih bagian data yang ditulis ke tab tersebut</label>
        <select id="gs-exp-src" class="tp-input" data-gs-bind="exp-src">${st.sheets.map(([t, aoa], i) => `<option value="${i}" ${Number(st.selectedSourceIdx) === i ? 'selected' : ''}>${esc(t)} (${Math.max(0, aoa.length - 1)} baris)</option>`).join('')}</select></div>`
    : ''
  const modeExistingHtml = `
    <div class="tp-field">
      <label for="gs-exp-url">URL atau ID Google Spreadsheet yang sudah ada</label>
      <div style="display:flex;gap:.5rem;flex-wrap:wrap">
        <input id="gs-exp-url" class="tp-input" style="flex:1 1 260px" type="text" data-gs-bind="exp-input" value="${esc(st.spreadsheetInput)}" placeholder="https://docs.google.com/spreadsheets/d/...">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="gs-exp-fetch" ${st.loading ? 'disabled' : ''}>${st.loading ? 'Memuat...' : 'Ambil Daftar Tab'}</button>
      </div>
    </div>
    ${st.meta ? `
      <div class="tp-summary">
        <div><strong>Spreadsheet ditemukan:</strong> ${esc(st.meta.title)}</div>
        <div class="tp-field" style="margin-top:.35rem">
          <label for="gs-exp-tab">Pilih tab sheet tujuan (isi tab akan diperbarui)</label>
          <select id="gs-exp-tab" class="tp-input" data-gs-bind="exp-tab">${tabsOpts}</select>
        </div>
        ${srcTabPicker}
      </div>` : ''}`

  tpOpen(`
    <h2 id="tp-ov-title">${esc(st.title)}</h2>
    <p class="tp-hint">Akun Google: <strong>${esc((user && user.email) || 'Google')}</strong> · Siap mengekspor <strong>${tpNum(totalRows)} baris</strong> (${st.sheets.length} tab).</p>
    ${st.error ? `<div class="tp-alert" style="margin:.7rem 0">${ic('AlertTriangle', 18)}<span>${esc(st.error)}</span></div>` : ''}
    <div class="tp-gs-box">
      <div class="tp-choices" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">
        <label class="tp-choice">
          <input type="radio" name="gs-exp-mode" value="new" data-gs-bind="exp-mode" ${st.mode === 'new' ? 'checked' : ''}>
          <div><strong>Buat Spreadsheet Baru</strong><span>Buat file Google Sheets baru otomatis.</span></div>
        </label>
        <label class="tp-choice">
          <input type="radio" name="gs-exp-mode" value="existing" data-gs-bind="exp-mode" ${st.mode === 'existing' ? 'checked' : ''}>
          <div><strong>Perbarui Spreadsheet Lama</strong><span>Pilih tab dari file Google Sheets yang ada.</span></div>
        </label>
      </div>
      ${st.mode === 'new' ? modeNewHtml : modeExistingHtml}
    </div>
    <div class="tp-form-actions">
      <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
      <button type="button" class="tp-btn tp-btn--primary" data-tp-act="gs-exp-run" ${st.loading || (st.mode === 'existing' && (!st.meta || !st.selectedTab)) ? 'disabled' : ''}>${ic('Check', 18)} Lanjutkan ke Konfirmasi</button>
    </div>`)
}

async function tpGsExpFetch() {
  const st = TP_UI.gsExp
  if (!st || !tpGwsReady()) return
  const el = document.getElementById('gs-exp-url')
  if (el) st.spreadsheetInput = el.value.trim()
  st.loading = true
  st.error = ''
  tpRenderGSheetsExport()
  try {
    const meta = await GWS.sheetsGetMeta(st.spreadsheetInput)
    st.meta = meta
    st.selectedTab = (meta.sheets[0] && meta.sheets[0].title) || ''
    if (!meta.sheets.length) st.error = 'Spreadsheet ini belum memiliki tab sheet.'
  } catch (err) {
    st.meta = null
    st.selectedTab = ''
    st.error = (err && err.message) || 'Gagal membaca metadata Google Spreadsheet.'
  } finally {
    st.loading = false
    tpRenderGSheetsExport()
  }
}

function tpGsExpConfirmAndRun() {
  const st = TP_UI.gsExp
  if (!st || !tpGwsReady()) return
  if (st.mode === 'new') {
    const titleEl = document.getElementById('gs-exp-title')
    if (titleEl) st.newTitle = titleEl.value.trim()
    const docTitle = st.newTitle || st.defaultSpreadsheetTitle
    const totalRows = st.sheets.reduce((s, [, aoa]) => s + Math.max(0, aoa.length - 1), 0)
    tpConfirm(
      'Buat Google Spreadsheet baru?',
      `Akan membuat file Google Sheets baru berjudul <strong>"${esc(docTitle)}"</strong> berisi <strong>${st.sheets.length} tab</strong> dan <strong>${tpNum(totalRows)} baris data</strong>.`,
      'Ya, buat Google Spreadsheet',
      async () => {
        try {
          toast('Membuat Google Spreadsheet...')
          const res = await GWS.sheetsCreateSpreadsheet(docTitle, st.sheets)
          st.result = res
          TP_UI.gsExp = st
          if (typeof st.onComplete === 'function') st.onComplete(res)
          tpRenderGSheetsExport()
          toast('Google Spreadsheet berhasil dibuat.')
        } catch (err) {
          st.error = (err && err.message) || 'Gagal membuat Google Spreadsheet.'
          TP_UI.gsExp = st
          tpRenderGSheetsExport()
        }
      }
    )
  } else {
    if (!st.meta || !st.selectedTab) return toast('Ambil daftar tab Spreadsheet terlebih dahulu.')
    const srcPair = st.sheets[Number(st.selectedSourceIdx) || 0] || st.sheets[0]
    const aoa = srcPair ? srcPair[1] : []
    tpConfirm(
      `Perbarui tab "${esc(st.selectedTab)}"?`,
      `Data saat ini pada tab <strong>"${esc(st.selectedTab)}"</strong> di Google Spreadsheet <strong>"${esc(st.meta.title)}"</strong> akan diganti dengan <strong>${tpNum(Math.max(0, aoa.length - 1))} baris data</strong> baru.`,
      'Ya, perbarui Google Sheet',
      async () => {
        try {
          toast('Memperbarui Google Sheet...')
          const res = await GWS.sheetsWriteValues(st.meta.spreadsheetId, st.selectedTab, aoa)
          st.result = { ...res, title: st.meta.title }
          TP_UI.gsExp = st
          if (typeof st.onComplete === 'function') st.onComplete(st.result)
          tpRenderGSheetsExport()
          toast('Google Sheet berhasil diperbarui.')
        } catch (err) {
          st.error = (err && err.message) || 'Gagal memperbarui Google Sheet.'
          TP_UI.gsExp = st
          tpRenderGSheetsExport()
        }
      },
      'bad'
    )
  }
}

function tpOpenGSheetsImport(opts) {
  TP_UI.gsImp = {
    title: opts.title || 'Impor dari Google Sheets',
    helpText: opts.helpText || 'Tempelkan URL atau ID Google Spreadsheet, pilih tab yang ingin dibaca, lalu pratinjau sebelum menyimpan.',
    onRows: opts.onRows,
    spreadsheetInput: '',
    meta: null,
    selectedTab: '',
    loading: false,
    error: '',
  }
  tpRenderGSheetsImport()
}

function tpRenderGSheetsImport() {
  const st = TP_UI.gsImp
  if (!st) return
  if (!tpGwsReady()) {
    return tpOpenGwsAuthModal('Masuk dengan Google terlebih dahulu untuk membaca data dari Google Sheets Anda.', () => tpRenderGSheetsImport())
  }
  const user = GWS.getUser()
  const tabsOpts = st.meta && st.meta.sheets.length
    ? st.meta.sheets.map((s) => `<option value="${esc(s.title)}" ${st.selectedTab === s.title ? 'selected' : ''}>${esc(s.title)}</option>`).join('')
    : ''
  tpOpen(`
    <h2 id="tp-ov-title">${esc(st.title)}</h2>
    <p class="tp-hint">Akun Google: <strong>${esc((user && user.email) || 'Google')}</strong>. ${esc(st.helpText)}</p>
    ${st.error ? `<div class="tp-alert" style="margin:.7rem 0">${ic('AlertTriangle', 18)}<span>${esc(st.error)}</span></div>` : ''}
    <div class="tp-gs-box">
      <div class="tp-field">
        <label for="gs-imp-url">URL atau ID Google Spreadsheet</label>
        <div style="display:flex;gap:.5rem;flex-wrap:wrap">
          <input id="gs-imp-url" class="tp-input" style="flex:1 1 260px" type="text" data-gs-bind="imp-input" value="${esc(st.spreadsheetInput)}" placeholder="https://docs.google.com/spreadsheets/d/...">
          <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="gs-imp-fetch" ${st.loading ? 'disabled' : ''}>${st.loading ? 'Memuat...' : 'Muat Daftar Tab'}</button>
        </div>
      </div>
      ${st.meta ? `
        <div class="tp-summary">
          <div><strong>Spreadsheet:</strong> ${esc(st.meta.title)}</div>
          <div class="tp-field" style="margin-top:.35rem">
            <label for="gs-imp-tab">Pilih tab sheet yang akan dibaca</label>
            <select id="gs-imp-tab" class="tp-input" data-gs-bind="imp-tab">${tabsOpts}</select>
          </div>
        </div>` : ''}
    </div>
    <div class="tp-form-actions">
      <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
      <button type="button" class="tp-btn tp-btn--primary" data-tp-act="gs-imp-read" ${st.loading || !st.meta || !st.selectedTab ? 'disabled' : ''}>${ic('FileUp', 18)} Baca &amp; Pratinjau Data</button>
    </div>`)
}

async function tpGsImpFetch() {
  const st = TP_UI.gsImp
  if (!st || !tpGwsReady()) return
  const el = document.getElementById('gs-imp-url')
  if (el) st.spreadsheetInput = el.value.trim()
  st.loading = true
  st.error = ''
  tpRenderGSheetsImport()
  try {
    const meta = await GWS.sheetsGetMeta(st.spreadsheetInput)
    st.meta = meta
    st.selectedTab = (meta.sheets[0] && meta.sheets[0].title) || ''
    if (!meta.sheets.length) st.error = 'Spreadsheet ini tidak memiliki tab sheet.'
  } catch (err) {
    st.meta = null
    st.selectedTab = ''
    st.error = (err && err.message) || 'Gagal membaca daftar tab Google Spreadsheet.'
  } finally {
    st.loading = false
    tpRenderGSheetsImport()
  }
}

async function tpGsImpRead() {
  const st = TP_UI.gsImp
  if (!st || !st.meta || !st.selectedTab) return
  st.loading = true
  st.error = ''
  tpRenderGSheetsImport()
  try {
    const values = await GWS.sheetsReadValues(st.meta.spreadsheetId, st.selectedTab)
    const cb = st.onRows
    const info = {
      spreadsheetId: st.meta.spreadsheetId,
      spreadsheetTitle: st.meta.title,
      sheetTitle: st.selectedTab,
      values,
    }
    TP_UI.gsImp = null
    if (typeof cb === 'function') await cb(info)
  } catch (err) {
    st.loading = false
    st.error = (err && err.message) || 'Gagal membaca isi Google Sheet.'
    tpRenderGSheetsImport()
  }
}

function tpGsheetsExportPortal(kind) {
  if (!tpCan('export')) return
  const rows = tpRowsForExport(kind)
  const headers = rows.length
    ? Object.keys(rows[0])
    : TP_COLS[kind].map(([l]) => l)
  const aoa = tpAoaFromObjects(headers, rows)
  const today = tpIso(new Date())
  const label = kind === 'konten' ? `Laporan Konten (${TP_UI.fmt})` : 'Laporan Live'
  tpOpenGSheetsExport({
    title: `Ekspor ${label} ke Google Sheets`,
    defaultSpreadsheetTitle: `${label} - Muda Group (${today})`,
    sheets: [[kind === 'konten' ? 'Laporan Konten' : 'Laporan Live', aoa]],
    onComplete: (res) => {
      tpLog(tpActorTag(), 'GOOGLE SHEETS', `Mengekspor ${label} ke Google Sheets "${res.title || res.spreadsheetId}" (${tpJobTag()}).`)
      tpSave()
    },
  })
}

function tpGsheetsImportPortal(kind) {
  const need = kind === 'konten' ? 'konten' : 'live'
  if (!tpCan(need)) return toast('Jabatan Anda tidak punya akses impor untuk laporan ini.')
  if (tpIsPicSubmissionLocked()) return toast(tpPlannerWindowState().reason || 'Pengisian sedang dikunci oleh batas waktu.')
  const colsList = TP_COLS[kind].map(([l]) => l).join(', ')
  tpOpenGSheetsImport({
    title: `Impor ${kind === 'konten' ? 'Laporan Konten' : 'Laporan Live'} dari Google Sheets`,
    helpText: `Pastikan baris pertama memuat nama kolom sesuai template (${colsList}).`,
    onRows: ({ spreadsheetTitle, sheetTitle, values }) => {
      if (!values || values.length < 2) {
        tpCloseOverlay(true)
        return toast('Tab sheet yang dipilih kosong atau tidak memiliki baris data.')
      }
      const hdr = (values[0] || []).map((h) => String(h || '').trim().toLowerCase())
      const map = Object.fromEntries(TP_COLS[kind].map(([l, k]) => [l.toLowerCase(), k]))
      map.brand = 'brand'
      map.klien = 'brand'
      const ok = []
      const errs = []
      values.slice(1).forEach((rowCells, i) => {
        if (!rowCells || rowCells.every((c) => String(c ?? '').trim() === '')) return
        const it = {}
        hdr.forEach((h, idx) => {
          const k = map[h]
          if (k) it[k] = rowCells[idx] ?? ''
        })
        const e = tpValidate(kind, it)
        if (e.length) errs.push(`Baris ${i + 2}: ${e.join('; ')}`)
        else ok.push(tpNormalize(kind, it))
      })
      TP_UI.imp = { kind, ok, errs, total: Math.max(0, values.length - 1), file: `Google Sheets: ${spreadsheetTitle} (${sheetTitle})` }
      tpOpenImport()
    },
  })
}

window.addEventListener('gws-change', () => {
  if (TP_SESS && TP_UI.tab === 'kalender') tpRefresh()
})
window.addEventListener('sbdb-change', () => {
  if (TP_SESS && (TP_UI.tab === 'pengaturan' || TP_UI.tab === 'admin')) tpRefresh()
})

/* ---------- Pengaturan Batas Waktu, Link Doc/PDF Planner & Bagikan ke Klien ---------- */
function tpOpenPlannerCfgModal() {
  if (!tpCan('plannerConfig')) return toast('Hanya Direktur atau Manajer Operasional yang dapat mengatur batas waktu.')
  const cfg = tpPlannerCfg()
  const st = tpPlannerWindowState()
  tpOpen(`
    <h2 id="tp-ov-title">Atur Batas Waktu &amp; Rentang Aktif Pengisian</h2>
    <p class="tp-hint" style="margin-bottom:.9rem">Tentukan rentang tanggal aktif pengisian content planner dan laporan PIC. Jika penguncian otomatis aktif, seluruh input PIC akan terkunci otomatis setelah melewati tanggal maksimal.</p>
    ${st.locked ? `<div class="tp-alert" style="margin-bottom:.8rem">${ic('Lock', 18)}<span>${esc(st.reason)}</span></div>` : ''}
    <form class="tp-form" data-tp-form="planner-cfg">
      <label class="tp-check">
        <input type="checkbox" name="enabled" ${cfg.enabled ? 'checked' : ''}>
        <span><strong>Aktifkan pembatasan rentang tanggal &amp; batas waktu (deadline)</strong></span>
      </label>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:.75rem">
        <div class="tp-field"><label for="pc-start">Tanggal mulai aktif (opsional)</label>
          <input id="pc-start" name="startDate" type="date" value="${esc(cfg.startDate || '')}">
          <p class="tp-hint">Kosongkan bila sudah langsung dibuka.</p></div>
        <div class="tp-field"><label for="pc-max">Tanggal maksimal / deadline</label>
          <input id="pc-max" name="maxDate" type="date" value="${esc(cfg.maxDate || '')}">
          <p class="tp-hint">Tanggal terakhir PIC dapat mengisi data.</p></div>
      </div>
      <label class="tp-check">
        <input type="checkbox" name="autoLock" ${cfg.autoLock !== false ? 'checked' : ''}>
        <span><strong>Kunci sistem pengisian otomatis</strong> jika melewati tanggal maksimal (atau sebelum tanggal mulai)</span>
      </label>
      <div class="tp-field"><label for="pc-note">Catatan / instruksi batas waktu untuk PIC (opsional)</label>
        <textarea id="pc-note" name="note" rows="3" placeholder="Contoh: Harap lengkapi list content planner dan laporan sebelum tanggal 15 pukul 23.59 WIB.">${esc(cfg.note || '')}</textarea></div>
      <div class="tp-form-actions">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
        <button type="submit" class="tp-btn tp-btn--primary">${ic('Check', 18)} Simpan Pengaturan</button>
      </div>
    </form>`)
}

function tpSavePlannerCfg(form) {
  if (!tpCan('plannerConfig')) return toast('Hanya Direktur atau Manajer Operasional yang dapat menyimpan pengaturan ini.')
  const enabled = !!form.elements.enabled.checked
  const startDate = String(form.elements.startDate.value || '').trim()
  const maxDate = String(form.elements.maxDate.value || '').trim()
  const autoLock = !!form.elements.autoLock.checked
  const note = String(form.elements.note.value || '').trim()
  if (enabled && !startDate && !maxDate) return toast('Isi minimal tanggal mulai atau tanggal maksimal jika pembatasan diaktifkan.')
  if (startDate && maxDate && maxDate < startDate) return toast('Tanggal maksimal tidak boleh lebih awal dari tanggal mulai aktif.')
  const cfg = tpPlannerCfg()
  Object.assign(cfg, {
    enabled,
    startDate,
    maxDate,
    autoLock,
    note,
    updatedBy: tpJobLabel(),
    updatedAt: tpNowStr(),
  })
  const rangeTxt = enabled ? `${startDate || 'sekarang'} s.d. ${maxDate || 'tanpa batas akhir'}${autoLock ? ' (kunci otomatis aktif)' : ''}` : 'nonaktif'
  tpLog('PIC', 'DEADLINE PLANNER', `${tpJobLabel()} mengatur batas waktu pengisian menjadi ${rangeTxt}.`)
  tpSave(); tpCloseOverlay(true); tpRefresh()
  toast(enabled ? 'Batas waktu pengisian diperbarui.' : 'Pembatasan batas waktu dinonaktifkan.')
}

function tpOpenPlannerLinkModal(linkId) {
  if (!tpCan('plannerConfig')) return toast('Hanya Direktur atau Manajer Operasional yang dapat mengelola tautan.')
  const cfg = tpPlannerCfg()
  const item = linkId ? cfg.links.find((x) => x.id === linkId) : null
  const kinds = ['PDF', 'Google Docs', 'Google Sheets', 'Tautan Lainnya']
  const clients = typeof tpClientNames === 'function' ? tpClientNames() : TP_BRANDS
  const brandCur = item ? (item.brand || 'ALL') : (TP_UI.brand || 'ALL')
  tpOpen(`
    <h2 id="tp-ov-title">${item ? 'Ubah Link Dokumen Content Planner' : 'Tambah Link Doc / PDF Content Planner'}</h2>
    <p class="tp-hint" style="margin-bottom:.9rem">Tambahkan tautan dokumen referensi (PDF, Google Docs, atau daftar content planner) agar dapat diakses oleh tim PIC.</p>
    <form class="tp-form" data-tp-form="planner-link" data-id="${esc(item ? item.id : '')}">
      <div class="tp-field"><label for="pl-title">Judul / nama dokumen <span class="tp-req">(wajib)</span></label>
        <input id="pl-title" name="title" type="text" required value="${esc(item ? item.title : '')}" placeholder="Contoh: List Content Planner Desember 2026 (PDF)"></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:.75rem">
        <div class="tp-field"><label for="pl-kind">Jenis file / tautan</label>
          <select id="pl-kind" name="kind">${kinds.map((k) => `<option value="${esc(k)}" ${(item && item.kind === k) ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select></div>
        <div class="tp-field"><label for="pl-brand">Untuk klien</label>
          <select id="pl-brand" name="brand"><option value="ALL" ${brandCur === 'ALL' ? 'selected' : ''}>Semua klien</option>${clients.map((b) => `<option value="${esc(b)}" ${brandCur === b ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select></div>
      </div>
      <div class="tp-field"><label for="pl-file">Unggah File PDF / Poster Langsung (opsional · maks 25 MB)</label>
        <input id="pl-file" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" data-tp-plfile class="tp-input">
        <p id="pl-file-status" class="tp-hint">Pilih berkas PDF atau poster untuk mengunggah ke server &amp; mengisi tautan di bawah secara otomatis.</p></div>
      <div class="tp-field"><label for="pl-url">Tautan (URL Doc / PDF) <span class="tp-req">(wajib)</span></label>
        <input id="pl-url" name="url" type="text" required value="${esc(item ? item.url : '')}" placeholder="https://drive.google.com/... atau /uploads/...">
        <p class="tp-hint">Gunakan alamat http://, https://, atau hasil unggahan berkas langsung.</p></div>
      <div class="tp-field"><label for="pl-note">Catatan singkat (opsional)</label>
        <textarea id="pl-note" name="note" rows="2" placeholder="Contoh: Panduan konten &amp; jadwal revisi terbaru dari manajemen.">${esc(item ? item.note : '')}</textarea></div>
      <div class="tp-form-actions">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
        <button type="submit" class="tp-btn tp-btn--primary">${ic('Check', 18)} ${item ? 'Simpan Perubahan' : 'Tambahkan Link'}</button>
      </div>
    </form>`)
}

function tpSavePlannerLink(form) {
  if (!tpCan('plannerConfig')) return toast('Hanya Direktur atau Manajer Operasional yang dapat mengelola tautan.')
  const id = form.dataset.id || ''
  const title = String(form.elements.title.value || '').trim()
  const kind = String(form.elements.kind.value || 'PDF').trim()
  const brand = String(form.elements.brand.value || 'ALL').trim()
  const rawUrl = String(form.elements.url.value || '').trim()
  const url = /^\/uploads\/[a-zA-Z0-9._\-]+$/.test(rawUrl) ? rawUrl : tpSafeUrl(rawUrl)
  const note = String(form.elements.note.value || '').trim()
  if (!title) return toast('Judul dokumen wajib diisi.')
  if (!url) return toast('Tautan tidak valid. Gunakan URL http://, https://, atau unggah berkas PDF/gambar.')
  const cfg = tpPlannerCfg()
  if (id) {
    const it = cfg.links.find((x) => x.id === id)
    if (it) Object.assign(it, { title, kind, brand, url, note, updatedBy: tpJobLabel(), updatedAt: tpNowStr() })
    tpLog('PIC', 'TAUTAN PLANNER', `${tpJobLabel()} memperbarui tautan "${title}" (${kind}).`)
    toast('Tautan dokumen diperbarui.')
  } else {
    cfg.links.unshift({ id: 'pl-' + Date.now().toString(36), title, kind, brand, url, note, addedBy: tpJobLabel(), addedAt: tpNowStr() })
    tpLog('PIC', 'TAUTAN PLANNER', `${tpJobLabel()} menambahkan tautan "${title}" (${kind}).`)
    toast('Tautan dokumen ditambahkan.')
  }
  tpSave(); tpCloseOverlay(true); tpRefresh()
}

function tpDeletePlannerLink(linkId) {
  if (!tpCan('plannerConfig')) return
  const cfg = tpPlannerCfg()
  const it = cfg.links.find((x) => x.id === linkId)
  if (!it) return
  tpConfirm(
    'Hapus tautan dokumen ini?',
    `Tautan <strong>"${esc(it.title)}"</strong> akan dihapus dari daftar informasi content planner.`,
    'Ya, hapus tautan',
    () => {
      cfg.links = cfg.links.filter((x) => x.id !== linkId)
      tpLog('PIC', 'TAUTAN PLANNER', `${tpJobLabel()} menghapus tautan "${it.title}".`)
      tpSave(); tpRefresh(); toast('Tautan dihapus.')
    },
    'bad'
  )
}

function tpPlannerShareUrl(brand) {
  const clients = typeof tpClientNames === 'function' ? tpClientNames() : TP_BRANDS
  const slug = String(brand || clients[0]).toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return location.href.split('#')[0] + '#/planner-klien/' + slug
}

function tpClientWaPhone(brand) {
  if (typeof EXT === 'undefined' || !EXT || !EXT.clientProfiles) return ''
  const norm = window.PortalSchema ? window.PortalSchema.normalizeClientName(brand) : brand
  const prof = EXT.clientProfiles[norm] || EXT.clientProfiles[brand] || {}
  return (prof.wa_number || prof.phone || '').trim()
}

function tpOpenPlannerShareModal(defaultBrand) {
  const clients = typeof tpClientNames === 'function' ? tpClientNames() : TP_BRANDS
  const brand = clients.includes(defaultBrand) ? defaultBrand : (TP_UI.brand !== 'ALL' && clients.includes(TP_UI.brand) ? TP_UI.brand : clients[0])
  const url = tpPlannerShareUrl(brand)
  const slug = brand.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const defPhone = tpClientWaPhone(brand)
  tpOpen(`
    <h2 id="tp-ov-title">Bagikan Content Planner ke Klien</h2>
    <p class="tp-lead-d">Tautan ini dibatasi khusus untuk klien: <strong>menampilkan jadwal kalender &amp; tenggat per postingan secara ringkas</strong>, sekaligus form catatan revisi dari klien.</p>
    <div class="tp-field" style="margin-top:.8rem">
      <label for="ps-brand">Pilih klien</label>
      <select id="ps-brand" class="tp-input" data-tp-share-brand>
        ${clients.map((b) => `<option value="${esc(b)}" ${b === brand ? 'selected' : ''}>${esc(b)}</option>`).join('')}
      </select>
    </div>
    <div class="tp-field">
      <label for="ps-url">Tautan Content Planner Klien (jadwal kalender saja)</label>
      <input id="ps-url" class="tp-input" type="text" readonly value="${esc(url)}">
    </div>
    <div class="tp-field">
      <label for="ps-phone">No. WhatsApp Klien (untuk kirim langsung via Fonnte WA)</label>
      <input id="ps-phone" class="tp-input" type="text" value="${esc(defPhone)}" placeholder="Contoh: 62812xxxxxxxx atau 0812xxxxxxxx">
    </div>
    <div class="tp-row-actions" style="margin-top:.8rem">
      <button type="button" id="ps-copy" class="tp-btn tp-btn--primary" data-tp-act="share-copy" data-text="${esc(url)}">${ic('Copy', 16)} Salin Tautan</button>
      <button type="button" id="ps-fonnte" class="tp-btn tp-btn--ok" data-tp-act="planner-share-fonnte">${ic('Send', 16)} Kirim via Fonnte WA</button>
      <a id="ps-wa" class="tp-btn tp-btn--ghost" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${encodeURIComponent('Jadwal Content Planner ' + brand + ': ' + url)}">${ic('ExternalLink', 16)} Buka wa.me</a>
      <a id="ps-preview" class="tp-btn tp-btn--ghost" href="#/planner-klien/${esc(slug)}">${ic('Eye', 16)} Lihat Tampilan Klien</a>
    </div>
    <div class="tp-form-actions">
      <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Tutup</button>
    </div>`)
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
    const subLocked = typeof tpIsPicSubmissionLocked === 'function' && tpIsPicSubmissionLocked()
    if (tpCan(TP_EDIT_CAP[col])) {
      if (subLocked) {
        out.push(tpChip('warn', 'Lock', 'Terkunci batas waktu'))
      } else {
        out.push(`<button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="edit" data-col="${col}" data-id="${esc(item.id)}">${ic('Pencil', 16)} Ubah</button>`)
        out.push(`<button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="delete" data-col="${col}" data-id="${esc(item.id)}">${ic('Trash2', 16)} Hapus</button>`)
      }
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
const TP_BRAND_COLOR = { Alto: '#0F4C81', 'Nea Beauty': '#0284C7', Neabeauty: '#0284C7', Milkypedia: '#047857', Trily: '#B45309' }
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
  const clients = typeof tpClientNames === 'function' ? tpClientNames() : TP_BRANDS
  const brandSel = tpIsKlien()
    ? `<p class="tp-scope"><strong>Klien Anda:</strong> ${esc(TP_SESS.brand)}</p>`
    : `<label>Klien
        <select id="tp-f-brand" data-tp-filter="brand">
          <option value="ALL" ${TP_UI.brand === 'ALL' ? 'selected' : ''}>Semua klien</option>
          ${clients.map((b) => `<option value="${esc(b)}" ${TP_UI.brand === b ? 'selected' : ''}>${esc(b)}</option>`).join('')}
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
    <h2 class="tp-h2">Akun belum terhubung ke klien</h2>
    <p class="tp-sub">Akun Anda belum dihubungkan ke klien. Tim Muda Group akan menghubungkannya. Sampai saat itu tidak ada data yang ditampilkan.</p>
  </div></main></div>`
}
function tpRefresh() {
  const root = $('#tp-root'); if (!root) return
  if (root.querySelector('.tp-roles')) { root.outerHTML = tpRolePage(); return }
  const y = window.scrollY
  const sideEl = $('#tp-side')
  const sideTop = sideEl ? sideEl.scrollTop : 0
  const panelEl = $('#tp-panel')
  const panelTop = panelEl ? panelEl.scrollTop : 0
  const calEl = root.querySelector('.tp-cal-scroll')
  const calLeft = calEl ? calEl.scrollLeft : 0
  const tblEl = root.querySelector('.tp-table-wrap')
  const tblLeft = tblEl ? tblEl.scrollLeft : 0
  const cp = root.getAttribute('data-tp-client-planner')
  if (cp !== null && typeof tpClientPlannerPage === 'function') {
    root.outerHTML = tpClientPlannerPage(cp)
    const nextCal = document.querySelector('#tp-root .tp-cal-scroll')
    if (nextCal) nextCal.scrollLeft = calLeft
    window.scrollTo({ top: y, behavior: 'instant' })
    return
  }
  const a = document.activeElement
  const sig = a && root.contains(a) ? { id: a.id || '', act: a.dataset.tpAct || '', did: a.dataset.id || '' } : null
  Object.assign(root.dataset, { size: TP_PREFS.size, font: TP_PREFS.font, accent: TP_PREFS.accent, contrast: TP_PREFS.contrast, density: TP_PREFS.density, motion: TP_PREFS.motion })
  root.innerHTML = tpShell()
  if (TP_UI.tab === 'validasi' && typeof window.tpInitSignaturePad === 'function') window.tpInitSignaturePad()
  tpApplyPrefs()
  const nextSide = $('#tp-side'); if (nextSide) nextSide.scrollTop = sideTop
  const nextPanel = $('#tp-panel'); if (nextPanel) nextPanel.scrollTop = panelTop
  const nextCal = root.querySelector('.tp-cal-scroll'); if (nextCal) nextCal.scrollLeft = calLeft
  const nextTbl = root.querySelector('.tp-table-wrap'); if (nextTbl) nextTbl.scrollLeft = tblLeft
  let target = null
  if (sig) {
    if (sig.id) target = document.getElementById(sig.id)
    if (!target && sig.act) target = root.querySelector(`[data-tp-act="${sig.act}"]${sig.did ? `[data-id="${sig.did}"]` : ''}`)
  }
  target && target.focus({ preventScroll: true })
  window.scrollTo({ top: y, behavior: 'instant' })
  if (typeof TP_HELP_UI !== 'undefined' && TP_HELP_UI.open && typeof tpHelpRender === 'function') tpHelpRender()
}
function tpScrollPanel() {}

/* ---------- Panel: Ringkasan ---------- */

/* ---------- Panel: Laporan Konten ---------- */

/* ---------- Panel: Laporan Live ---------- */

/* ---------- Panel: KOL per produk ---------- */

/* ---------- Panel: Cakupan Portofolio (analisis unggahan) ---------- */

/* ---------- Panel: Kalender terintegrasi semua PIC (Laporan Live, Laporan Konten, Jadwal, KOL, Desain) ---------- */
function tpCalItems(monthIso, picFilter = 'ALL', typeFilter = 'ALL', opts = {}) {
  const clientOnly = !!opts.clientOnly || tpIsKlien()
  const scope = opts.brand || tpScope()
  const todayIso = tpIso(new Date())
  const normCal = (item, rawStatus) => (window.PortalSchema
    ? window.PortalSchema.normalizeCalStatus({ ...item, status: rawStatus }, todayIso)
    : (rawStatus === 'GREEN' || rawStatus === 'YELLOW' || rawStatus === 'RED' ? rawStatus : 'YELLOW'))
  const normBr = (b) => (typeof tpNormClientName === 'function' ? tpNormClientName(b) : String(b || '').trim())
  if (clientOnly) {
    if (!scope || scope === 'ALL' || scope === '__none__') return []
    const normScope = normBr(scope)
    const okClientBrand = (x) => {
      if (!x || normBr(x.brand) !== normScope) return false
      if (TP_SESS && TP_SESS.id === 'klien' && TP_SESS.client_id && x.client_id && String(TP_SESS.client_id) !== String(x.client_id)) return false
      return true
    }
    const schedList = (TP.scheduledPosts || [])
      .filter((s) => !s.isDeleted && s.date && s.date.slice(0, 7) === monthIso && okClientBrand(s))
      .map((s) => {
        const picId = s.owner || 'manajer'
        const jobObj = typeof PIC_JOBS !== 'undefined' ? PIC_JOBS.find((j) => j.id === picId) : null
        const picLabel = (typeof TP_JOB_LABEL !== 'undefined' && TP_JOB_LABEL[picId]) || (jobObj && jobObj.label) || 'Tim Agensi'
        const cType = s.content_type || s.format || 'Jadwal'
        return {
          id: s.id,
          date: s.date,
          deadline: s.deadline || '',
          time: s.time || '',
          brand: normBr(s.brand),
          platform: s.platform || '',
          content_pillar: s.content_pillar || '',
          content_type: cType,
          format: cType,
          title: s.title || cType || 'Jadwal Unggahan',
          concept: s.concept || '',
          caption: s.caption || s.note || '',
          hashtags: s.hashtags || '',
          reference_link: s.reference_link || '',
          reference_media_url: s.reference_media_url || s.mediaUrl || s.hd_file_url || '',
          mediaUrl: s.mediaUrl || s.hd_file_url || '',
          thumbnail_url: s.thumbnail_url || '',
          hd_file_url: s.hd_file_url || s.mediaUrl || '',
          status: normCal(s, s.status),
          note: s.caption || s.note || '',
          client_feedback_email: s.client_feedback_email || '',
          client_feedback_brand: s.client_feedback_brand || '',
          client_revision_note: s.client_feedback_note || s.client_revision_note || '',
          client_feedback_note: s.client_feedback_note || s.client_revision_note || '',
          client_feedback_at: s.client_feedback_at || '',
          isLocked: true,
          _col: 'scheduledPosts',
          _pic: picId,
          _picLabel: picLabel,
          _typeLabel: 'Jadwal ' + picLabel,
        }
      })
    const kontenList = (TP.postMetrics || [])
      .filter((p) => !p.isDeleted && p.date && p.date.slice(0, 7) === monthIso && okClientBrand(p))
      .map((p) => ({
        id: p.id,
        date: p.date,
        deadline: p.deadline || '',
        time: '',
        brand: normBr(p.brand),
        platform: p.platform || '',
        content_pillar: p.contentPillar || '',
        content_type: p.format || 'Konten',
        format: p.format || 'Konten',
        title: p.title || p.format || 'Postingan Konten',
        concept: '',
        caption: p.picNote || '',
        hashtags: '',
        reference_link: '',
        reference_media_url: p.hd_file_url || p.mediaUrl || '',
        mediaUrl: p.mediaUrl || p.hd_file_url || '',
        thumbnail_url: p.thumbnail_url || '',
        hd_file_url: p.hd_file_url || p.mediaUrl || '',
        status: normCal(p, p.isLocked ? 'GREEN' : (p.status === 'scheduled' ? 'YELLOW' : 'GREEN')),
        note: p.picNote || '',
        isLocked: true,
        _col: 'postMetrics',
        _pic: 'pic_konten',
        _picLabel: 'PIC Konten',
        _typeLabel: 'Postingan Konten',
      }))
    const liveList = (TP.liveSessions || [])
      .filter((l) => !l.isDeleted && l.date && l.date.slice(0, 7) === monthIso && okClientBrand(l))
      .map((l) => ({
        id: l.id,
        date: l.date,
        deadline: l.deadline || '',
        time: l.time || '',
        brand: normBr(l.brand),
        platform: l.platform || 'Live',
        content_pillar: 'Promotion',
        content_type: 'Live',
        format: 'Siaran Live',
        title: (l.platform || 'Siaran Live') + (l.durationMinutes ? ' (' + l.durationMinutes + ' mnt)' : ''),
        concept: l.clientTargetPromo || '',
        caption: l.picNote || '',
        hashtags: '',
        reference_link: '',
        reference_media_url: l.hd_file_url || l.mediaUrl || '',
        status: normCal(l, l.status === 'scheduled' ? 'YELLOW' : 'GREEN'),
        note: l.picNote || '',
        isLocked: true,
        _col: 'liveSessions',
        _pic: 'pic_live',
        _picLabel: 'PIC Live',
        _typeLabel: 'Jadwal Live',
      }))
    const kolList = (TP.kolCampaigns || [])
      .filter((k) => !k.isDeleted && k.postDate && k.postDate.slice(0, 7) === monthIso && okClientBrand(k))
      .map((k) => ({
        id: k.id,
        date: k.postDate,
        deadline: k.deadline || '',
        time: '',
        brand: normBr(k.brand),
        platform: 'KOL',
        content_pillar: 'Awareness',
        content_type: 'Kampanye KOL',
        format: 'Kampanye KOL',
        title: (k.productName || 'Postingan KOL') + (k.kolName ? ' · ' + k.kolName : ''),
        concept: '',
        caption: k.picNote || '',
        hashtags: '',
        reference_link: '',
        reference_media_url: k.hd_file_url || k.mediaUrl || '',
        status: normCal(k, k.isLocked ? 'GREEN' : 'YELLOW'),
        note: k.picNote || '',
        isLocked: true,
        _col: 'kolCampaigns',
        _pic: 'pic_kol',
        _picLabel: 'PIC KOL',
        _typeLabel: 'Postingan KOL',
      }))
    return [...schedList, ...kontenList, ...liveList, ...kolList]
      .filter((item) => picFilter === 'ALL' || item._pic === picFilter)
      .filter((item) => typeFilter === 'ALL' || item._col === typeFilter)
      .sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')))
  }
  /* Unified Content Calendar: SUPER_ADMIN melihat global, PIC strictly melihat data miliknya sendiri */
  const normScope = normBr(scope)
  const okBrand = (x) => scope === 'ALL' || !x.brand || normBr(x.brand) === normScope
  const mayPicItem = (x) => tpIsSuperAdmin() || (TP_SESS && TP_SESS.id === 'manajer') || tpMayView(x)
  const posts = TP.scheduledPosts
    .filter((s) => !s.isDeleted && s.date && s.date.slice(0, 7) === monthIso && okBrand(s) && mayPicItem(s))
    .map((s) => {
      const picId = s.owner || 'manajer'
      const jobObj = typeof PIC_JOBS !== 'undefined' ? PIC_JOBS.find((j) => j.id === picId) : null
      const picLabel = (typeof TP_JOB_LABEL !== 'undefined' && TP_JOB_LABEL[picId]) || (jobObj && jobObj.label) || 'Manajer Operasional'
      const cType = s.content_type || s.format || 'Jadwal'
      return {
        ...s,
        brand: normBr(s.brand),
        deadline: s.deadline || '',
        content_pillar: s.content_pillar || '',
        content_type: cType,
        format: cType,
        concept: s.concept_flow || s.concept || '',
        concept_flow: s.concept_flow || s.concept || '',
        manager_reference: s.manager_reference || '',
        caption: s.caption || s.note || '',
        hashtags: s.hashtags || '',
        reference_link: s.reference_link || '',
        reference_media_url: s.reference_media_url || s.mediaUrl || s.hd_file_url || '',
        title: s.title || cType || 'Jadwal Unggahan',
        note: s.caption || s.note || s.picNote || '',
        client_feedback_email: s.client_feedback_email || '',
        client_feedback_brand: s.client_feedback_brand || '',
        client_revision_note: s.client_feedback_note || s.client_revision_note || '',
        client_feedback_note: s.client_feedback_note || s.client_revision_note || '',
        client_feedback_at: s.client_feedback_at || '',
        status: normCal(s, s.status),
        isLocked: false,
        _col: 'scheduledPosts',
        _pic: picId,
        _picLabel: picLabel,
        _typeLabel: 'Jadwal',
      }
    })
  const konten = (TP.postMetrics || [])
    .filter((p) => !p.isDeleted && p.date && p.date.slice(0, 7) === monthIso && okBrand(p) && mayPicItem(p))
    .map((p) => ({
      id: p.id, _col: 'postMetrics', _pic: 'pic_konten', _picLabel: 'PIC Konten', _typeLabel: 'Laporan Konten',
      date: p.date, time: '', brand: p.brand, platform: p.platform, format: p.format, content_type: p.format, contentPillar: p.contentPillar, content_pillar: p.contentPillar || '',
      title: p.title || p.format || 'Unggahan Konten',
      status: normCal(p, p.isLocked ? 'GREEN' : (p.status === 'scheduled' ? 'YELLOW' : 'GREEN')),
      rawStatus: p.status, isLocked: !!p.isLocked,
      views: p.views, likes: p.likes, comments: p.comments, shares: p.shares, subscribes: p.subscribes,
      picNote: p.picNote || '', caption: p.picNote || '', clientFeedback: p.clientFeedback || '',
      note: p.picNote || '', gcalEventId: p.gcalEventId || '', gcalLink: p.gcalLink || '',
      thumbnail_url: p.thumbnail_url || '', hd_file_url: p.hd_file_url || p.mediaUrl || '', reference_media_url: p.hd_file_url || p.mediaUrl || '',
    }))
  const live = (TP.liveSessions || [])
    .filter((l) => !l.isDeleted && l.date && l.date.slice(0, 7) === monthIso && okBrand(l) && mayPicItem(l))
    .map((l) => ({
      id: l.id, _col: 'liveSessions', _pic: 'pic_live', _picLabel: 'PIC Live', _typeLabel: 'Laporan Live',
      date: l.date, time: l.time || '', brand: l.brand, platform: l.platform, format: 'Siaran Live', content_type: 'Live', content_pillar: 'Promotion',
      title: (l.platform || 'Siaran Live') + (l.durationMinutes ? ' (' + l.durationMinutes + ' mnt)' : ''),
      status: normCal(l, l.status === 'scheduled' ? 'YELLOW' : 'GREEN'),
      rawStatus: l.status, isLocked: !!l.isLocked,
      durationMinutes: l.durationMinutes, views: l.views, productClicks: l.productClicks, orders: l.orders,
      hasIncident: !!l.hasIncident, picNote: l.picNote || '', caption: l.picNote || '', clientTargetPromo: l.clientTargetPromo || '',
      note: l.picNote || '', gcalEventId: l.gcalEventId || '', gcalLink: l.gcalLink || '',
    }))
  const kol = (TP.kolCampaigns || [])
    .filter((k) => !k.isDeleted && k.postDate && k.postDate.slice(0, 7) === monthIso && okBrand(k) && mayPicItem(k))
    .map((k) => ({
      id: k.id, _col: 'kolCampaigns', _pic: 'pic_kol', _picLabel: 'PIC KOL', _typeLabel: 'KOL',
      date: k.postDate, time: '', brand: k.brand, platform: 'KOL', format: 'Kampanye KOL', content_type: 'Kampanye KOL', content_pillar: 'Awareness',
      title: (k.productName || 'KOL') + (k.kreator || k.kolName ? ' · ' + (k.kreator || k.kolName) : ''),
      status: normCal(k, k.isLocked ? 'GREEN' : 'YELLOW'), isLocked: !!k.isLocked,
      views: k.views, productLinkClicks: k.productLinkClicks, awarenessScore: k.awarenessScore,
      note: k.picNote || '', caption: k.picNote || '', gcalEventId: k.gcalEventId || '', gcalLink: k.gcalLink || '',
    }))
  const desain = (TP.designAssets || [])
    .filter((d) => !d.isDeleted && d.date && d.date.slice(0, 7) === monthIso && okBrand(d) && mayPicItem(d))
    .map((d) => ({
      id: d.id, _col: 'designAssets', _pic: 'pic_desain', _picLabel: 'PIC Desain', _typeLabel: 'Aset Desain',
      date: d.date, time: '', brand: d.brand, platform: d.type, format: 'Aset Desain', content_type: 'Aset Desain', content_pillar: 'Branding',
      title: d.title || d.type, status: normCal(d, d.isLocked ? 'GREEN' : 'YELLOW'), views: d.views,
      thumbnail_url: d.thumbnail_url || '', hd_file_url: d.hd_file_url || '', reference_media_url: d.hd_file_url || '',
    }))
  const gcal = (typeof tpGwsReady === 'function' && tpGwsReady() && window.GWS && GWS.calCache.month === monthIso)
    ? (GWS.calCache.items || []).map((ev) => ({
        id: 'gcal-' + ev.id,
        gcalId: ev.id,
        _col: 'gcal',
        _pic: 'gcal',
        _picLabel: 'Google Calendar',
        _typeLabel: 'Google Calendar',
        date: ev.date,
        time: ev.allDay ? 'Seharian' : (ev.time || ''),
        endTime: ev.endTime || '',
        allDay: !!ev.allDay,
        brand: '',
        platform: ev.location || 'Google Calendar',
        format: 'Acara Google Calendar',
        title: ev.summary || '(Tanpa judul)',
        description: ev.description || '',
        location: ev.location || '',
        htmlLink: ev.htmlLink || '',
        status: ev.date < todayIso ? 'GREEN' : 'YELLOW',
        isLocked: false,
        note: ev.description || '',
      }))
    : []
  const visits = (TP.visitSchedules || [])
    .filter((v) => !v.isDeleted && (v.visit_date || v.date) && String(v.visit_date || v.date).slice(0, 7) === monthIso && okBrand(v))
    .map((v) => {
      const dIso = String(v.visit_date || v.date).slice(0, 10)
      const stUpper = String(v.status || 'TERJADWAL').toUpperCase()
      const picEmailLow = String(v.pic_email || '').trim().toLowerCase()
      const picUser = (TP.appUsers || []).find((u) => u && picEmailLow && String(u.email || '').toLowerCase() === picEmailLow)
      const mappedRole = (typeof PIC_ASSIGN !== 'undefined' && picEmailLow && PIC_ASSIGN[picEmailLow]) || ''
      const picRoleKey = (picUser && picUser.portal_role_id) || mappedRole || (TP_SESS && TP_SESS.id !== 'klien' ? TP_SESS.id : 'pic_konten')
      return {
        id: v.id,
        _col: 'visitSchedules',
        _pic: picRoleKey,
        _picLabel: v.pic_name || 'Tim Visit',
        _typeLabel: 'Kalender Visit',
        date: dIso,
        time: v.visit_time || '',
        brand: normBr(v.brand || ''),
        platform: v.location || 'Visit Lokasi',
        location: v.location || '',
        pic_name: v.pic_name || '',
        purpose: v.purpose || '',
        format: 'Kalender Visit',
        title: (v.brand ? v.brand + ' — ' : '') + (v.location || 'Kunjungan Lokasi'),
        visitStatus: stUpper,
        status: stUpper === 'SELESAI' ? 'GREEN' : 'YELLOW',
        isLocked: false,
        note: [v.purpose, v.notes].filter(Boolean).join(' · '),
      }
    })
  return [...posts, ...konten, ...live, ...kol, ...desain, ...visits, ...gcal]
    .filter((item) => picFilter === 'ALL' || item._pic === picFilter)
    .filter((item) => typeFilter === 'ALL' || item._col === typeFilter)
    .sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')))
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
    <header class="tp-item-h"><div><p class="tp-date" style="font-size:1.08rem">${cat.label}</p><p class="tp-plat">${esc(t.platform)}${s ? ' · ' + esc(s.brand) + ' · ' + tpDayLong(s.date) : (t.brand ? ' · ' + esc(t.brand) : '')} · dicatat ${esc(t.createdAt || '')}</p></div></header>
    <p>${esc(t.picAnalysis)}</p>
    <p class="tp-hint">${cat.help}</p>
    ${t.evidencePreviewUrl ? `<button type="button" class="tp-thumb" data-tp-act="zoom" data-src="${esc(t.evidencePreviewUrl)}" aria-label="Perbesar bukti tangkapan layar"><img src="${esc(t.evidencePreviewUrl)}" alt="Bukti tangkapan layar notifikasi platform"></button>` : ''}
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
  const scopeLabel = tpIsKlien() ? (TP_SESS.brand || 'Klien Anda') : (TP_UI.brand && TP_UI.brand !== 'ALL' ? TP_UI.brand : 'Semua Klien')
  const activeIncidents = TP.incidentTickets.filter((t) => {
    const s = tpFind('liveSessions', t.sessionId)
    return (!s || !s.isDeleted) && tpMayView(t)
  })
  const incidents = window.PortalSchema && typeof window.PortalSchema.filterIncidentsByClient === 'function'
    ? window.PortalSchema.filterIncidentsByClient(activeIncidents, TP_SESS, TP_UI.brand, { liveSessions: TP.liveSessions })
    : activeIncidents.filter((t) => tpBrandOk(tpFind('liveSessions', t.sessionId) || t))
  return `
  <div class="tp-head">
    <div><h2 class="tp-h2">Risiko &amp; Insiden <span class="tp-tag">${esc(scopeLabel)}</span></h2><p class="tp-sub">Kesehatan akun, batas klaim produk, dan tiket insiden platform live tersaring per Klien.</p></div>
    ${tpCan('incident') ? `<button type="button" class="tp-btn tp-btn--bad" data-tp-act="incident">${ic('AlertTriangle', 18)} Catat insiden baru</button>` : ''}
  </div>
  <section class="tp-card tp-risk-status ${risk.level}" aria-labelledby="h-risk">
    <div class="tp-risk-now-row">
      ${ic(ICON[risk.level], 36)}
      <div><p class="tp-kicker-sm">Status saat ini</p><p class="big">${rd.label}</p><p>${esc(risk.reason || 'Berjalan normal')}</p><p class="tp-hint">Skor ${risk.score}/100${risk.updatedAt ? ' · diperbarui ' + esc(risk.updatedAt) : ''}</p></div>
    </div>
    <h3 id="h-risk" class="tp-section-t" style="margin-top:1.1rem">Ubah status akun</h3>
    <p class="tp-sub" style="margin:.2rem 0 .8rem">${canRisk ? 'Pilih sesuai kondisi akun saat ini.' : 'Status ditentukan oleh Manajer Operasional.'}</p>
    <div class="tp-risk-opts" role="group" aria-label="Status kesehatan akun">${opts}</div>
  </section>
  <section class="tp-card" aria-labelledby="h-claim" style="margin-top:1rem">
    <h2 id="h-claim" class="tp-section-t">Batas klaim produk</h2>
    <p class="tp-sub" style="margin:.2rem 0 .6rem">Kata dan janji yang tidak boleh diucapkan host. Klien menyetujui sebelum siaran dimulai.</p>
    <ul class="tp-claims">
      ${TP.claimRules.length ? TP.claimRules.map((c) => `<li><span>${esc(c.text)}</span>
        <span class="tp-claim-act">${c.approvedByClient ? tpChip('ok', 'Check', 'Disetujui klien') : tpChip('warn', 'Clock', 'Menunggu klien')}
        ${tpCan('client') ? `<button type="button" class="tp-btn ${c.approvedByClient ? 'tp-btn--ghost' : 'tp-btn--ok'} tp-btn--sm" data-tp-act="claim" data-id="${esc(c.id)}">${c.approvedByClient ? 'Batalkan setujui' : 'Setujui aturan ini'}</button>` : ''}</span>
      </li>`).join('') : '<li class="tp-hint">Belum ada daftar batas klaim yang ditambahkan.</li>'}
    </ul>
    ${tpCan('claimAdd') ? `<form data-tp-form="claim" class="tp-form-row"><label class="tp-label-b" for="rule-in" style="flex-basis:100%">Tambah aturan klaim baru</label>
      <input id="rule-in" name="rule" class="tp-input" required placeholder="Contoh: jangan sebut 'anti kanker'."><button type="submit" class="tp-btn tp-btn--primary">${ic('Plus', 18)} Tambah</button></form>` : ''}
  </section>
  <section class="tp-card" aria-labelledby="h-inc" style="margin-top:1rem">
    <h2 id="h-inc" class="tp-section-t">Tiket insiden (${esc(scopeLabel)})</h2>
    <p class="tp-sub" style="margin:.2rem 0 .8rem">Catatan resmi saat platform memberi peringatan atau menghentikan siaran untuk klien terpilih.</p>
    ${incidents.length ? `<div class="tp-grid tp-cards">${incidents.map(tpIncidentCard).join('')}</div>` : tpEmpty('Belum ada insiden tercatat untuk ' + esc(scopeLabel) + '.')}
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
  const dynamicSubs = (typeof mgSubsidiaries === 'function' ? mgSubsidiaries() : TP_SUBS)
    .filter((s) => s && s.id !== 'alto-indonesia' && s.is_active !== false)
  const cards = dynamicSubs.map((s) => {
    const isUps = String(s.name || '').toLowerCase() === 'upsociety' || s.id === 'upsociety'
    const href = isUps ? '#/peran/upsociety' : s.href
    const rawLogo = s.logo || s.logo_url || ''
    const logoUrl = rawLogo && window.PortalSchema && typeof window.PortalSchema.resolvePortalAssetUrl === 'function'
      ? window.PortalSchema.resolvePortalAssetUrl(rawLogo, '')
      : rawLogo
    const isDarkBadge = Boolean(s.darkBadge ?? s.dark_badge)
    const markEl = logoUrl
      ? (isDarkBadge
          ? `<span class="beerdy-badge beerdy-badge--co" aria-hidden="true"><img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="${esc(logoUrl)}" alt="Logo ${esc(s.name)}" /></span>`
          : `<span class="tp-co-mark tp-co-mark--img" aria-hidden="true"><img class="tp-co-logo" loading="lazy" decoding="async" referrerpolicy="no-referrer" src="${esc(logoUrl)}" alt="Logo ${esc(s.name)}" /></span>`)
      : `<span class="tp-co-mark" aria-hidden="true">${esc(s.mark || String(s.name || 'M').slice(0, 1).toUpperCase())}</span>`
    if (href) {
      const target = (!isUps && s.ext) ? ' target="_blank" rel="noopener noreferrer"' : ''
      const label = isUps ? 'Masuk' : (s.linkLabel || 'Kunjungi situs')
      return `<a class="tp-co tp-co--link" href="${esc(href)}"${target}>
        ${markEl}
        <span class="tp-co-body"><strong>${esc(s.name)}</strong>${s.desc ? `<span>${esc(s.desc)}</span>` : ''}</span>
        <span class="tp-co-go">${esc(label)} ${ic('ArrowRight', 18)}</span></a>`
    }
    return `<div class="tp-co" aria-disabled="true">
        ${markEl}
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
      <p class="tp-sub" style="margin-top:1.5rem">Belum punya akun klien? <a href="#/daftar" style="color:var(--navy);font-weight:700;text-decoration:underline;text-underline-offset:4px">Daftar akun klien</a> · <span style="color:var(--muted)">Akun PIC ditetapkan secara internal oleh Direktur.</span></p>
    </main>
  </div>`
}

/* ---------- Penangan event ---------- */
const TP_ACTS = {
  tab: (el) => { TP_UI.tab = el.dataset.id; tpRefresh() },
  size: (el) => { TP_UI.size = el.dataset.id === 'lg' ? 'lg' : 'md'; localStorage.setItem('tp_size', TP_UI.size); tpRefresh() },
  undo: () => tpUndo(),
  redo: () => tpRedo(),
  close: () => tpCloseOverlay(),
  'confirm-yes': () => { const fn = TP_UI.confirm; TP_UI.confirm = null; tpCloseOverlay(true); fn && fn() },
  discuss: (el) => tpOpenDiscuss(el.dataset.mod, el.dataset.id),
  resolve: (el) => tpToggleResolve(el.dataset.mod, el.dataset.id),
  'open-unresolved': () => { const u = tpUnresolved()[0]; if (u) tpOpenDiscuss(u.mod, u.id) },
  new: (el) => {
    const col = el.dataset.col
    const day = el.dataset.day
    const clients = typeof tpClientNames === 'function' ? tpClientNames() : TP_BRANDS
    const pre = (col === 'scheduledPosts' || day)
      ? { date: day || TP_UI.calDay || TP_UI.calMonth + '-01', brand: tpScope() !== 'ALL' ? tpScope() : clients[0] }
      : null
    tpOpenForm(col, null, pre)
  },
  edit: (el) => tpOpenForm(el.dataset.col, el.dataset.id),
  delete: (el) => tpAskDelete(el.dataset.col, el.dataset.id),
  approve: (el) => tpAskApprove(el.dataset.col, el.dataset.id),
  prio: (el) => tpTogglePrio(el.dataset.id),
  risk: (el) => tpSetRisk(el.dataset.id),
  'risk-focus-nea': () => { TP_UI.brand = 'Nea Beauty'; tpRefresh() },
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
  'gws-signin': () => tpGwsHandleSignIn(),
  'gws-signin-modal': () => tpGwsHandleSignIn(),
  'gws-signout': () => tpGwsHandleSignOut(),
  'sb-pull': async () => {
    if (!window.SBDB) return toast('Layanan Supabase belum siap.')
    try {
      await window.SBDB.syncFromCloud()
      TP = tpLoad()
      if (typeof extLoad === 'function') EXT = extLoad()
      toast('Data portal berhasil dimuat dari Supabase.')
      tpRefresh()
    } catch (e) {
      toast((e && e.message) || 'Gagal memuat data dari Supabase.')
    }
  },
  'sb-push': async () => {
    if (!window.SBDB) return toast('Layanan Supabase belum siap.')
    try {
      const ok = await window.SBDB.pushWorkspaceToCloud()
      toast(ok ? 'Berhasil menyinkronkan data portal ke Supabase.' : 'Mode lokal aktif atau belum login Supabase Auth.')
      tpRefresh()
    } catch (e) {
      toast((e && e.message) || 'Gagal mengirim data ke Supabase.')
    }
  },
  'sb-health': async () => {
    if (!window.SBDB || typeof window.SBDB.checkBackendHealth !== 'function') return toast('Layanan backend belum siap.')
    const h = await window.SBDB.checkBackendHealth()
    tpRefresh()
    toast((h && h.supabase && h.supabase.message) || 'Status backend diperbarui.')
  },
  'feed-more': (el) => {
    const fid = el.dataset.id || 'default'
    TP_UI.feedLimits[fid] = (TP_UI.feedLimits[fid] || 5) + 5
    tpRefresh()
  },
  'annual-review': () => {
    TP_UI.tab = 'admin'
    tpRefresh()
  },
  'annual-approve-one': (el) => tpApproveAnnualPurge([el.dataset.id]),
  'annual-approve-all': () => {
    const exp = window.PortalSchema ? window.PortalSchema.findExpiredAnnualAssets(TP.uploads) : []
    tpApproveAnnualPurge(exp.map((x) => x.id))
  },
  'admin-user-add': () => tpOpenAdminUserModal(null),
  'admin-user-edit': (el) => tpOpenAdminUserModal(el.dataset.id),
  'admin-user-toggle': (el) => tpToggleAdminUser(el.dataset.id),
  'admin-user-del': (el) => tpDeleteAdminUser(el.dataset.id),
  'adm-sub-add': () => tpOpenSubsidiaryModal(null),
  'adm-sub-edit': (el) => tpOpenSubsidiaryModal(el.dataset.id),
  'adm-sub-del': (el) => tpDeleteSubsidiary(el.dataset.id),
  'profile-avatar-clear': async () => {
    if (!TP_SESS) return
    const curEmail = tpCurrentEmail()
    const users = Array.isArray(TP.appUsers) ? TP.appUsers : []
    const rec = users.find((u) => String(u.email || '').toLowerCase() === curEmail)
      || (tpIsSuperAdmin() ? users.find((u) => String(u.portal_role_id || '') === 'direktur' || String(u.role || '').toUpperCase() === 'SUPER_ADMIN') : null)
    const oldUrl = (rec && rec.avatar_url) || TP_SESS.avatar_url || ''
    if (oldUrl && window.SBDB && typeof window.SBDB.deleteStorageUrl === 'function') {
      await window.SBDB.deleteStorageUrl(oldUrl).catch(() => {})
    }
    if (rec) rec.avatar_url = ''
    TP_SESS.avatar_url = ''
    try { localStorage.setItem(TP_SESSION_KEY, JSON.stringify(TP_SESS)) } catch {}
    const urlInp = document.getElementById('dp-avatar'); if (urlInp) urlInp.value = ''
    const prevImg = document.getElementById('dp-avatar-img'); if (prevImg) { prevImg.src = ''; prevImg.hidden = true }
    tpLog(tpActorTag(), 'HAPUS FOTO PROFIL', `Menghapus foto profil akun (${TP_SESS.full_name || TP_SESS.name}).`)
    tpSave(); tpRefresh(); toast('Foto profil berhasil dihapus.')
  },
  'cfg-widget-toggle': (el) => tpToggleWidget(el.dataset.id),
  'cfg-widget-up': (el) => tpMoveWidget(el.dataset.id, -1),
  'cfg-widget-dn': (el) => tpMoveWidget(el.dataset.id, 1),
  'cfg-nav-up': (el) => tpMoveNavItem(el.dataset.id, -1),
  'cfg-nav-dn': (el) => tpMoveNavItem(el.dataset.id, 1),
  'cfg-nav-toggle': (el) => tpToggleNavHide(el.dataset.id),
  'cfg-nav-rename': (el) => tpRenameNavItem(el.dataset.id),
  'cfg-sub-add': () => tpOpenCustomSubModal(),
  'cfg-sub-del': (el) => tpDeleteCustomSub(el.dataset.id),
  'gcal-sync': () => { tpGcalEnsureMonth(TP_UI.calMonth, true).then(() => toast('Google Calendar diperbarui.')).catch((e) => toast((e && e.message) || 'Gagal memuat Google Calendar.')) },
  'gcal-new': (el) => tpOpenGcalForm({ date: el.dataset.day || TP_UI.calDay || tpIso(new Date()) }),
  'gcal-edit': (el) => { const ev = window.GWS && GWS.calCache.items.find((x) => x.id === el.dataset.id); tpOpenGcalForm(ev || { id: el.dataset.id }) },
  'gcal-delete': (el) => tpDeleteGcal(el.dataset.id),
  'gcal-push-one': (el) => tpPushOneToGcal(el.dataset.col, el.dataset.id),
  'gcal-push-month': () => tpPushMonthToGcal(),
  'gs-export-tp': (el) => tpGsheetsExportPortal(el.dataset.id),
  'gs-import-tp': (el) => tpGsheetsImportPortal(el.dataset.id),
  'gs-periodic': () => tpPeriodicSheets(),
  'gs-exp-fetch': () => tpGsExpFetch(),
  'gs-exp-run': () => tpGsExpConfirmAndRun(),
  'gs-imp-fetch': () => tpGsImpFetch(),
  'gs-imp-read': () => tpGsImpRead(),
  'gs-copy-url': (el) => { if (navigator.clipboard && el.dataset.url) { navigator.clipboard.writeText(el.dataset.url).then(() => toast('Tautan Google Sheets disalin.')).catch(() => toast('Salin manual tautan di atas.')) } },
  'cal-prev': () => { TP_UI.calMonth = tpAddM(TP_UI.calMonth + '-01', -1).slice(0, 7); tpRefresh() },
  'cal-next': () => { TP_UI.calMonth = tpAddM(TP_UI.calMonth + '-01', 1).slice(0, 7); tpRefresh() },
  'cal-today': () => { const now = tpIso(new Date()); TP_UI.calMonth = now.slice(0, 7); TP_UI.calDay = now; tpRefresh() },
  'cal-type': (el) => { TP_UI.calType = el.dataset.id || 'ALL'; tpRefresh() },
  'planner-cfg': () => tpOpenPlannerCfgModal(),
  'planner-link-add': () => tpOpenPlannerLinkModal(),
  'planner-link-edit': (el) => tpOpenPlannerLinkModal(el.dataset.id),
  'planner-link-del': (el) => tpDeletePlannerLink(el.dataset.id),
  'planner-share': () => tpOpenPlannerShareModal(),
  'planner-share-fonnte': async (el) => {
    const bEl = document.getElementById('ps-brand')
    const uEl = document.getElementById('ps-url')
    const pEl = document.getElementById('ps-phone')
    const brand = bEl ? bEl.value : 'Klien'
    const url = uEl ? uEl.value : tpPlannerShareUrl(brand)
    const targetRaw = pEl ? pEl.value.trim() : ''
    const target = window.PortalSchema ? window.PortalSchema.normalizeWaNumber(targetRaw) : targetRaw
    if (!target) return toast('Masukkan No. WhatsApp Klien terlebih dahulu.')
    const message = `Halo tim ${brand}, berikut tautan jadwal Content Planner terbaru Anda:\n${url}\n\nAnda dapat melihat rincian jadwal, pilar konten, serta menulis catatan revisi langsung di tautan tersebut.`
    if (el) el.disabled = true
    try {
      const hdrs = Object.assign({ 'Content-Type': 'application/json' }, window.SBDB && typeof window.SBDB.buildAuthHeaders === 'function' ? window.SBDB.buildAuthHeaders() : {})
      const res = await fetch('/api/fonnte/send', { method: 'POST', headers: hdrs, body: JSON.stringify({ target, message }) })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.ok) {
        toast((data && data.error) || 'Gagal mengirim tautan via Fonnte WA.')
      } else {
        tpLog('PIC', 'SHARE PLANNER WA', `${tpJobLabel()} mengirim tautan Content Planner ${brand} ke WA ${data.target || target}.`)
        tpSave()
        toast(`Tautan Content Planner ${brand} dikirim ke WhatsApp ${data.target || target}.`)
      }
    } catch (e) {
      toast('Gagal menghubungi gateway Fonnte WhatsApp.')
    } finally {
      if (el) el.disabled = false
    }
  },
  'cal-jump': (el) => {
    const d = el.dataset.day || ''
    if (d.length >= 7) {
      TP_UI.calMonth = d.slice(0, 7)
      TP_UI.calDay = d.length >= 10 ? d.slice(0, 10) : d.slice(0, 7) + '-01'
    }
    if (el.dataset.calType && !tpIsKlien()) TP_UI.calType = el.dataset.calType
    TP_UI.tab = 'kalender'
    tpRefresh()
  },
  'adm-port-add': () => tpOpenPortfolioModal(null),
  'adm-port-edit': (el) => tpOpenPortfolioModal(el.dataset.id),
  'adm-port-del': (el) => tpDeletePortfolioItem(el.dataset.id),
  'admin-logo-clear': async () => {
    if (!tpIsSuperAdmin()) return
    const cur = typeof mgDocumentSettings === 'function' ? mgDocumentSettings() : {}
    const payload = { ...cur, letterhead_logo_url: '' }
    const hdrs = Object.assign({ 'Content-Type': 'application/json' }, window.SBDB && typeof window.SBDB.buildAuthHeaders === 'function' ? window.SBDB.buildAuthHeaders() : {})
    try {
      const r = await fetch('/api/document-settings', { method: 'POST', headers: hdrs, body: JSON.stringify(payload) })
      const d = await r.json().catch(() => ({}))
      if (typeof mgSaveDocumentSettings === 'function') mgSaveDocumentSettings(d.settings || payload)
    } catch {
      if (typeof mgSaveDocumentSettings === 'function') mgSaveDocumentSettings(payload)
    }
    if (typeof window.mgReloadFrontData === 'function') window.mgReloadFrontData()
    tpRefresh(); toast('Logo kustom dihapus, kembali ke logo standar.')
  },
  'kol-detail-del': (el) => {
    const id = el.dataset.id
    if (!id) return
    tpConfirm('Hapus data KOL ini?', 'Data KOL akan dihapus permanen dari daftar dan Supabase.', 'Ya, hapus', async () => {
      TP.kolDetails = (TP.kolDetails || []).filter((x) => x.id !== id)
      if (window.SBDB && typeof window.SBDB.deleteKolDetail === 'function') {
        await window.SBDB.deleteKolDetail(id).catch(() => {})
      }
      tpSave(); tpRefresh(); toast('Data KOL dihapus.')
    }, 'bad')
  },
  'chat-room': (el) => {
    TP_UI.chatRoom = el.dataset.id || '#global-tim'
    TP_UI.chatEditId = ''
    tpRefresh()
    requestAnimationFrame(() => {
      const stream = document.getElementById('tp-chat-stream')
      if (stream) stream.scrollTop = stream.scrollHeight
      const inp = document.getElementById('tp-chat-input')
      if (inp) inp.focus({ preventScroll: true })
    })
  },
  'chat-tag-toggle': () => {
    const menu = document.getElementById('tp-chat-tag-menu')
    if (!menu) return
    const nextHidden = !menu.hidden
    menu.hidden = nextHidden
    if (!nextHidden) {
      menu.querySelectorAll('.tp-chat-tag-item').forEach((btn) => { btn.hidden = false })
    }
  },
  'chat-tag-pick': (el) => {
    const name = String(el.dataset.name || '').trim()
    const pos = String(el.dataset.pos || '').trim()
    const inp = document.getElementById('tp-chat-input')
    const menu = document.getElementById('tp-chat-tag-menu')
    if (menu) menu.hidden = true
    if (!inp || !name) return
    const insertStr = `@${name}${pos ? ' (' + pos + ')' : ''} `
    const curVal = inp.value || ''
    const replaced = curVal.replace(/@[A-Za-z0-9._-]*$/, '')
    inp.value = replaced + (replaced && !/\s$/.test(replaced) ? ' ' : '') + insertStr
    inp.focus({ preventScroll: true })
  },
  'chat-edit': (el) => {
    TP_UI.chatEditId = el.dataset.id || ''
    tpRefresh()
  },
  'chat-edit-cancel': () => {
    TP_UI.chatEditId = ''
    tpRefresh()
  },
  'chat-del': (el) => {
    const id = el.dataset.id
    if (!id) return
    tpConfirm('Hapus pesan chat ini?', 'Pesan yang dihapus akan hilang dari riwayat percakapan untuk seluruh tim.', 'Ya, hapus pesan', () => {
      TP.workspaceChats = (TP.workspaceChats || []).filter((m) => m.id !== id)
      tpSave(); tpRefresh(); toast('Pesan chat dihapus.')
      if (window.SBDB && typeof window.SBDB.deleteWorkspaceChat === 'function') {
        window.SBDB.deleteWorkspaceChat(id).catch(() => {})
      }
    }, 'bad')
  },
  'chat-clear': (el) => {
    const roomId = el.dataset.room || TP_UI.chatRoom || '#global-tim'
    tpConfirm('Bersihkan seluruh riwayat chat di saluran ini?', `Seluruh pesan di saluran <strong>${esc(roomId)}</strong> akan dihapus permanen. Lanjutkan?`, 'Ya, bersihkan semua', () => {
      TP.workspaceChats = (TP.workspaceChats || []).filter((m) => String(m.room_id || '#global-tim') !== roomId)
      TP_UI.chatEditId = ''
      tpLog(tpActorTag(), 'BERSIHKAN CHAT', `Membersihkan seluruh riwayat chat di ${roomId}.`)
      tpSave(); tpRefresh(); toast('Seluruh pesan di saluran berhasil dibersihkan.')
      if (window.SBDB && typeof window.SBDB.clearWorkspaceChats === 'function') {
        window.SBDB.clearWorkspaceChats(roomId).catch(() => {})
      }
    }, 'bad')
  },
  'visit-new': (el) => tpOpenVisitModal(null, el.dataset.day || ''),
  'visit-edit': (el) => tpOpenVisitModal(el.dataset.id),
  'visit-toggle': (el) => tpToggleVisitStatus(el.dataset.id),
  'visit-del': (el) => tpDeleteVisitSchedule(el.dataset.id),
  'front-img-reset': (el) => {
    const k = el.dataset.key
    if (!k || !tpIsSuperAdmin()) return
    const defVal = k === 'heroThumb' ? 'hero-team-transparent.png' : '/src/assets/images/about_creative_team_1796360889479.jpg'
    const inp = document.getElementById(k === 'heroThumb' ? 'fc-hero-thumb' : 'fc-about-thumb')
    if (inp) inp.value = defVal
    tpPersistFrontConfigPatch({ [k]: defVal }, 'Thumbnail dikembalikan ke gambar bawaan.')
  },
  'mq-add': () => tpOpenMarqueeModal(null),
  'mq-edit': (el) => tpOpenMarqueeModal(el.dataset.id),
  'mq-toggle': (el) => tpToggleMarqueeItem(el.dataset.id),
  'mq-del': (el) => tpDeleteMarqueeItem(el.dataset.id),
  'mq-reset': () => tpResetMarqueeItems(),
  'validasi-del': (el) => {
    const id = el.dataset.id
    if (!id) return
    const item = (TP.documentValidations || []).find((v) => v && v.id === id)
    if (!item) return
    tpConfirm('Hapus TTD pada arsip dokumen ini?', `Tanda tangan digital &amp; QR verifikasi untuk <strong>${esc(item.document_title || item.doc_title || 'Dokumen')}</strong> akan dihapus permanen.`, 'Ya, hapus TTD', () => {
      TP.documentValidations = (TP.documentValidations || []).filter((v) => v.id !== id)
      ;(TP.uploads || []).forEach((u) => {
        if (u && (u.validation_id === id || (item.verification_hash && u.verification_hash === item.verification_hash))) {
          u.has_signature = false
          u.validation_id = ''
          u.verification_hash = ''
          u.signature_hash = ''
          u.signature_signer = ''
          u.signature_role = ''
          u.signature_data_url = ''
          u.signature_qr_payload = ''
        }
      })
      tpLog(tpActorTag(), 'HAPUS TTD', `Menghapus validasi TTD untuk "${item.document_title || item.doc_title || id}".`)
      tpSave(); tpRefresh(); toast('Tanda tangan digital & QR verifikasi dihapus.')
      if (window.SBDB && typeof window.SBDB.deleteDocumentValidation === 'function') {
        window.SBDB.deleteDocumentValidation(id).catch(() => {})
      }
    }, 'bad')
  },
  'role-restore': () => tpRestoreSuperAdmin(),
  'val-clear-pad': () => {
    if (typeof window.tpClearSignaturePad === 'function') window.tpClearSignaturePad()
  },
  'val-use-saved': () => {
    const active = typeof tpResolveActiveSignature === 'function' ? tpResolveActiveSignature('__auto__') : null
    if (active && active.signature_data_url && typeof tpDrawSignatureDataUrl === 'function') {
      tpDrawSignatureDataUrl(active.signature_data_url)
    } else if (typeof window.tpLoadSavedSignatureToPad === 'function') {
      window.tpLoadSavedSignatureToPad()
    }
  },
  'sig-lib-save': async () => {
    if (!TP_SESS) return
    const sigUrl = typeof window.tpGetSignaturePadDataUrl === 'function' ? window.tpGetSignaturePadDataUrl() : ''
    if (!sigUrl) return toast('Silakan gambar TTD di kanvas atau unggah gambar TTD terlebih dahulu.')
    const safeSig = window.PortalSchema && typeof window.PortalSchema.safeSignatureDataUrl === 'function'
      ? window.PortalSchema.safeSignatureDataUrl(sigUrl)
      : sigUrl
    if (!safeSig) return toast('Format tanda tangan tidak valid.')
    const labelInp = document.getElementById('val-sig-label')
    const label = String((labelInp && labelInp.value) || 'TTD Utama').trim().slice(0, 80) || 'TTD Utama'
    const myEmail = tpCurrentEmail()
    const myPos = window.PortalSchema && typeof window.PortalSchema.positionLabelOf === 'function'
      ? window.PortalSchema.positionLabelOf(TP_SESS, TP_SESS.position_title || tpJobLabel())
      : (TP_SESS.position_title || tpJobLabel())
    const signerName = TP_SESS.full_name || TP_SESS.name || tpJobLabel()
    TP.userSignatures = Array.isArray(TP.userSignatures) ? TP.userSignatures : []
    const mineCount = TP.userSignatures.filter((s) => s && String(s.owner_email || '').toLowerCase() === myEmail).length
    const sigRec = {
      id: 'sig-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
      owner_email: myEmail,
      label,
      signer_name: signerName,
      signer_role: myPos,
      signature_data_url: safeSig,
      is_default: mineCount === 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    TP.userSignatures.unshift(sigRec)
    try {
      if (myEmail) localStorage.setItem('muda_saved_sig_' + myEmail, safeSig)
      if (TP_SESS.id) localStorage.setItem('muda_saved_sig_' + TP_SESS.id, safeSig)
    } catch {}
    if (window.SBDB && typeof window.SBDB.saveUserSignature === 'function') {
      await window.SBDB.saveUserSignature(sigRec).catch(() => {})
    }
    tpLog(tpActorTag(), 'SIMPAN TTD', `Menyimpan TTD "${label}" ke koleksi tanda tangan.`)
    tpSave(); tpRefresh(); toast(`TTD "${label}" disimpan ke koleksi.`)
  },
  'sig-lib-use': (el) => {
    const id = el.dataset.id
    const rec = (TP.userSignatures || []).find((s) => s && s.id === id)
    if (!rec || !rec.signature_data_url) return toast('Data TTD tidak ditemukan.')
    if (typeof tpDrawSignatureDataUrl === 'function') tpDrawSignatureDataUrl(rec.signature_data_url)
    toast(`TTD "${rec.label || 'Tersimpan'}" dimuat ke kanvas.`)
  },
  'sig-lib-default': async (el) => {
    const id = el.dataset.id
    if (!id) return
    const myEmail = tpCurrentEmail()
    const target = (TP.userSignatures || []).find((s) => s && s.id === id)
    if (!target) return
    ;(TP.userSignatures || []).forEach((s) => {
      if (s && (!myEmail || String(s.owner_email || '').toLowerCase() === myEmail || s.id === id)) {
        s.is_default = s.id === id
      }
    })
    try {
      if (target.signature_data_url && myEmail) localStorage.setItem('muda_saved_sig_' + myEmail, target.signature_data_url)
    } catch {}
    if (window.SBDB && typeof window.SBDB.setDefaultUserSignature === 'function') {
      await window.SBDB.setDefaultUserSignature(id, myEmail).catch(() => {})
    }
    tpSave(); tpRefresh(); toast(`"${target.label || 'TTD'}" dijadikan TTD Default aktif untuk Report & Surat.`)
  },
  'sig-lib-del': (el) => {
    const id = el.dataset.id
    if (!id) return
    const pool = typeof tpUserSignaturePool === 'function' ? tpUserSignaturePool() : (TP.userSignatures || [])
    const target = (TP.userSignatures || []).find((s) => s && s.id === id) || pool.find((s) => s && s.id === id)
    if (!target) return
    tpConfirm('Hapus tanda tangan dari koleksi?', `TTD <strong>${esc(target.label || 'Tersimpan')}</strong> akan dihapus permanen dan tidak lagi menempel di dokumen baru.`, 'Ya, hapus TTD', async () => {
      const myEmail = tpCurrentEmail()
      TP.userSignatures = (TP.userSignatures || []).filter((s) => s && s.id !== id)
      const nextMine = TP.userSignatures.find((s) => s && (!myEmail || !s.owner_email || String(s.owner_email || '').toLowerCase() === myEmail))
      if (nextMine && !TP.userSignatures.some((s) => s && (!myEmail || !s.owner_email || String(s.owner_email || '').toLowerCase() === myEmail) && s.is_default)) {
        nextMine.is_default = true
      }
      try {
        if (nextMine && nextMine.signature_data_url) {
          if (myEmail) localStorage.setItem('muda_saved_sig_' + myEmail, nextMine.signature_data_url)
          if (TP_SESS && TP_SESS.id) localStorage.setItem('muda_saved_sig_' + TP_SESS.id, nextMine.signature_data_url)
        } else {
          if (myEmail) localStorage.removeItem('muda_saved_sig_' + myEmail)
          if (TP_SESS && TP_SESS.id) localStorage.removeItem('muda_saved_sig_' + TP_SESS.id)
        }
      } catch {}
      tpLog(tpActorTag(), 'HAPUS KOLEKSI TTD', `Menghapus TTD "${target.label || id}" dari koleksi.`)
      tpSave(); tpRefresh(); toast('TTD dihapus dari koleksi.')
      if (id !== 'legacy-sig') {
        if (nextMine && nextMine.is_default && window.SBDB && typeof window.SBDB.setDefaultUserSignature === 'function') {
          window.SBDB.setDefaultUserSignature(nextMine.id, myEmail).catch(() => {})
        }
        if (window.SBDB && typeof window.SBDB.deleteUserSignature === 'function') {
          await window.SBDB.deleteUserSignature(id).catch(() => {})
        }
      }
    }, 'bad')
  },
}

function tpSwitchRoleTester(val) {
  if (!val || !TP_SESS) return
  if (!tpIsSuperAdmin() && !TP_SESS._superAdminBackup) return toast('Fitur uji peran hanya tersedia untuk Direktur Utama (SUPER_ADMIN).')
  const backup = TP_SESS._superAdminBackup || { ...TP_SESS }
  if (String(val).startsWith('klien:')) {
    const brand = String(val).slice(6).trim()
    const slug = brand.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    TP_SESS = {
      ...backup,
      id: 'klien',
      rbacRole: 'Client',
      brand,
      client_id: slug,
      name: brand,
      full_name: `Uji Klien (${brand})`,
      _superAdminBackup: backup,
    }
  } else {
    const nextId = String(val).trim()
    if (nextId === 'direktur' && backup.id === 'direktur') {
      return tpRestoreSuperAdmin()
    }
    const job = (typeof PIC_JOBS !== 'undefined' ? PIC_JOBS.find((j) => j.id === nextId) : null)
    const canonical = nextId === 'direktur' ? 'SUPER_ADMIN'
      : nextId === 'sekretaris' ? 'SEKRETARIS'
      : nextId === 'manajer' ? 'MANAJER_OPERASIONAL'
      : nextId === 'pic_desain' ? 'GRAPHIC_DESIGN'
      : nextId === 'pic_konten' ? 'CONTENT_CREATOR'
      : nextId === 'pic_live' ? 'LIVE'
      : nextId === 'pic_kol' ? 'KOL'
      : nextId === 'admin_handling' ? 'ADMIN_HANDLING'
      : nextId === 'pic_mc' ? 'MARCOM'
      : 'PIC'
    TP_SESS = {
      ...backup,
      id: nextId,
      rbacRole: canonical,
      brand: null,
      client_id: '',
      name: (job && job.label) || nextId,
      full_name: `${(job && job.label) || nextId} (Mode Uji)`,
      _superAdminBackup: backup,
    }
  }
  try { localStorage.setItem(TP_SESSION_KEY, JSON.stringify(TP_SESS)) } catch {}
  const allowed = typeof tpNavIds === 'function' ? tpNavIds() : ['ringkasan']
  TP_UI.tab = allowed.includes('ringkasan') ? 'ringkasan' : (allowed.includes('bayar') ? 'bayar' : (allowed[0] || 'pengaturan'))
  tpRefresh()
  toast(`Mode uji aktif: ${TP_SESS.id === 'klien' ? 'Klien ' + TP_SESS.brand : (TP_SESS.name || TP_SESS.id)}`)
}

function tpRestoreSuperAdmin() {
  if (!TP_SESS || !TP_SESS._superAdminBackup) return
  const orig = { ...TP_SESS._superAdminBackup }
  delete orig._superAdminBackup
  TP_SESS = orig
  try { localStorage.setItem(TP_SESSION_KEY, JSON.stringify(TP_SESS)) } catch {}
  TP_UI.tab = 'ringkasan'
  tpRefresh()
  toast('Kembali ke akun Direktur Utama.')
}

/* ---------- Kalender Visit CRUD Helpers ---------- */
function tpOpenVisitModal(visitId, defaultDay) {
  if (!tpCan('visit')) return toast('Jabatan Anda tidak memiliki akses mengubah Kalender Visit.')
  const list = Array.isArray(TP.visitSchedules) ? TP.visitSchedules : []
  const v = visitId ? list.find((x) => x.id === visitId) : null
  const clients = typeof tpClientNames === 'function' ? tpClientNames() : TP_BRANDS
  const defDate = (v && (v.visit_date || v.date)) || defaultDay || TP_UI.calDay || tpIso(new Date())
  const defPicName = (v && v.pic_name) || (TP_SESS && (TP_SESS.full_name || TP_SESS.name)) || ''
  const defPicEmail = (v && v.pic_email) || tpCurrentEmail()
  tpOpen(`
    <h2 id="tp-ov-title">${v ? 'Ubah Jadwal Visit' : 'Tambah Jadwal Visit Lokasi'}</h2>
    <p class="tp-hint" style="margin-bottom:.85rem">Catat agenda kunjungan lapangan, shooting, dan pengumpulan aset klien agar tersinkron ke Kalender tim.</p>
    <form class="tp-form" data-tp-form="visit-save" data-id="${esc(v ? v.id : '')}">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:.75rem">
        <div class="tp-field"><label for="vs-date">Tanggal Visit <span class="tp-req">(wajib)</span></label>
          <input id="vs-date" name="visit_date" type="date" class="tp-input" required value="${esc(String(defDate).slice(0, 10))}"></div>
        <div class="tp-field"><label for="vs-time">Jam Kunjungan</label>
          <input id="vs-time" name="visit_time" type="time" class="tp-input" value="${esc((v && v.visit_time) || '10:00')}"></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:.75rem">
        <div class="tp-field"><label for="vs-brand">Klien <span class="tp-req">(wajib)</span></label>
          <select id="vs-brand" name="brand" class="tp-input" required>
            ${clients.map((b) => `<option value="${esc(b)}" ${(v ? v.brand === b : (TP_UI.brand === b)) ? 'selected' : ''}>${esc(b)}</option>`).join('')}
          </select></div>
        <div class="tp-field"><label for="vs-status">Status Visit</label>
          <select id="vs-status" name="status" class="tp-input">
            <option value="TERJADWAL" ${(!v || String(v.status || '').toUpperCase() !== 'SELESAI') ? 'selected' : ''}>Terjadwal</option>
            <option value="SELESAI" ${(v && String(v.status || '').toUpperCase() === 'SELESAI') ? 'selected' : ''}>Selesai</option>
          </select></div>
      </div>
      <div class="tp-field"><label for="vs-loc">Lokasi Visit / Alamat <span class="tp-req">(wajib)</span></label>
        <input id="vs-loc" name="location" class="tp-input" required value="${esc((v && v.location) || '')}" placeholder="Contoh: Studio Cabang Bandung / Store Utama"></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:.75rem">
        <div class="tp-field"><label for="vs-pic">Nama PIC Visit</label>
          <input id="vs-pic" name="pic_name" class="tp-input" value="${esc(defPicName)}" placeholder="Nama PIC yang bertugas"></div>
        <div class="tp-field"><label for="vs-email">Email PIC</label>
          <input id="vs-email" name="pic_email" type="email" class="tp-input" value="${esc(defPicEmail)}" placeholder="pic@mudagroup.id"></div>
      </div>
      <div class="tp-field"><label for="vs-purpose">Tujuan Visit / Agenda Pengambilan Konten <span class="tp-req">(wajib)</span></label>
        <input id="vs-purpose" name="purpose" class="tp-input" required value="${esc((v && v.purpose) || '')}" placeholder="Contoh: Shooting Reels batch 2 &amp; foto produk baru"></div>
      <div class="tp-field"><label for="vs-notes">Catatan Tambahan / Kebutuhan Aset</label>
        <textarea id="vs-notes" name="notes" class="tp-input" rows="2" placeholder="Peralatan kamera, talent, atau properti yang perlu dibawa">${esc((v && v.notes) || '')}</textarea></div>
      <div class="tp-form-actions">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
        <button type="submit" class="tp-btn tp-btn--primary">${ic('Check', 18)} Simpan Jadwal Visit</button>
      </div>
    </form>`)
}

async function tpSaveVisitSchedule(form) {
  if (!tpCan('visit')) return toast('Akses ditolak.')
  const id = String(form.dataset.id || '').trim()
  const visit_date = String(form.elements.visit_date.value || '').slice(0, 10)
  const visit_time = String(form.elements.visit_time.value || '').trim()
  const brand = String(form.elements.brand.value || '').trim()
  const status = String(form.elements.status.value || 'TERJADWAL').toUpperCase() === 'SELESAI' ? 'SELESAI' : 'TERJADWAL'
  const location = String(form.elements.location.value || '').trim()
  const pic_name = String(form.elements.pic_name.value || '').trim() || tpJobLabel()
  const pic_email = String(form.elements.pic_email.value || '').trim().toLowerCase() || tpCurrentEmail()
  const purpose = String(form.elements.purpose.value || '').trim()
  const notes = String(form.elements.notes.value || '').trim()
  if (!visit_date || !location || !purpose) return toast('Tanggal, lokasi, dan tujuan visit wajib diisi.')
  const client_id = brand ? brand.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') : ''
  TP.visitSchedules = Array.isArray(TP.visitSchedules) ? TP.visitSchedules : []
  let rec
  if (id) {
    rec = TP.visitSchedules.find((x) => x.id === id)
    if (rec) Object.assign(rec, { visit_date, visit_time, brand, client_id, location, pic_name, pic_email, purpose, notes, status, updated_at: new Date().toISOString() })
  }
  if (!rec) {
    rec = {
      id: id || ('visit-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6)),
      visit_date,
      visit_time,
      brand,
      client_id,
      location,
      pic_name,
      pic_email,
      purpose,
      notes,
      status,
      created_at: new Date().toISOString(),
    }
    TP.visitSchedules.unshift(rec)
  }
  if (window.SBDB && typeof window.SBDB.upsertVisitSchedule === 'function') {
    await window.SBDB.upsertVisitSchedule(rec).catch(() => {})
  }
  tpLog(tpActorTag(), 'KALENDER VISIT', `${pic_name} menjadwalkan visit ${brand} di "${location}" pada ${visit_date}.`)
  tpSave(); tpCloseOverlay(true); tpRefresh(); toast('Jadwal visit berhasil disimpan.')
}

async function tpToggleVisitStatus(visitId) {
  if (!tpCan('visit') || !visitId) return
  const rec = (TP.visitSchedules || []).find((x) => x.id === visitId)
  if (!rec) return
  rec.status = String(rec.status || '').toUpperCase() === 'SELESAI' ? 'TERJADWAL' : 'SELESAI'
  rec.updated_at = new Date().toISOString()
  if (window.SBDB && typeof window.SBDB.upsertVisitSchedule === 'function') {
    await window.SBDB.upsertVisitSchedule(rec).catch(() => {})
  }
  tpSave(); tpRefresh(); toast(`Status visit diubah menjadi ${rec.status === 'SELESAI' ? 'Selesai' : 'Terjadwal'}.`)
}

function tpDeleteVisitSchedule(visitId) {
  if (!tpCan('visit') || !visitId) return
  const rec = (TP.visitSchedules || []).find((x) => x.id === visitId)
  tpConfirm('Hapus jadwal visit ini?', `Kunjungan ke <strong>${esc((rec && rec.location) || 'lokasi ini')}</strong> akan dihapus dari Kalender Visit.`, 'Ya, hapus', () => {
    TP.visitSchedules = (TP.visitSchedules || []).filter((x) => x.id !== visitId)
    tpLog(tpActorTag(), 'HAPUS VISIT', `Menghapus jadwal visit ${(rec && rec.location) || visitId}.`)
    tpSave(); tpRefresh(); toast('Jadwal visit dihapus.')
    if (window.SBDB && typeof window.SBDB.deleteVisitSchedule === 'function') {
      window.SBDB.deleteVisitSchedule(visitId).catch(() => {})
    }
  }, 'bad')
}

/* ---------- CMS Front Config & Marquee Logo Klien ---------- */
function tpPersistFrontConfigPatch(patch, okMsg) {
  const cur = typeof mgFrontConfig === 'function' ? mgFrontConfig() : {}
  const payload = { ...cur, ...patch }
  const hdrs = Object.assign({ 'Content-Type': 'application/json' }, window.SBDB && typeof window.SBDB.buildAuthHeaders === 'function' ? window.SBDB.buildAuthHeaders() : {})
  return fetch('/api/front-config', { method: 'POST', headers: hdrs, body: JSON.stringify(payload) })
    .then((r) => r.json().catch(() => ({})))
    .then((d) => {
      if (typeof mgSaveFrontConfig === 'function') mgSaveFrontConfig(d.config || payload)
      if (typeof window.mgReloadFrontData === 'function') window.mgReloadFrontData()
      tpSave(); tpRefresh()
      if (okMsg) toast(okMsg)
    })
    .catch(() => {
      if (typeof mgSaveFrontConfig === 'function') mgSaveFrontConfig(payload)
      if (typeof window.mgReloadFrontData === 'function') window.mgReloadFrontData()
      tpRefresh()
      if (okMsg) toast(okMsg)
    })
}

function tpOpenMarqueeModal(mqId) {
  if (!tpIsSuperAdmin()) return toast('Hanya Direktur Utama yang dapat mengubah logo klien berjalan.')
  const list = typeof mgMarqueeClients === 'function' ? mgMarqueeClients() : []
  const item = mqId ? list.find((m) => m.id === mqId) : null
  tpOpen(`
    <h2 id="tp-ov-title">${item ? 'Ubah Logo Klien Berjalan' : 'Tambah Logo Klien Berjalan'}</h2>
    <p class="tp-hint" style="margin-bottom:.85rem">Logo aktif tampil di animasi seamless marquee pada halaman depan Beranda.</p>
    <form class="tp-form" data-tp-form="mq-save" data-id="${esc(item ? item.id : '')}">
      <div class="tp-field"><label for="mq-name">Nama Klien / Brand <span class="tp-req">(wajib)</span></label>
        <input id="mq-name" name="name" class="tp-input" required value="${esc(item ? item.name : '')}" placeholder="Contoh: Alto / Brand Baru"></div>
      <div class="tp-field"><label for="mq-logo">URL Logo / Path Gambar <span class="tp-req">(wajib)</span></label>
        <input id="mq-logo" name="logo" class="tp-input" required value="${esc(item ? (item.logo || '') : '')}" placeholder="logos/logo.png atau https://...">
        <div style="display:flex;gap:.5rem;align-items:center;margin-top:.35rem;flex-wrap:wrap">
          <label class="tp-btn tp-btn--ghost tp-btn--sm" style="cursor:pointer">${ic('FileUp', 15)} Unggah Logo PNG/SVG
            <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" data-tp-mq-file style="display:none">
          </label>
          <span id="mq-logo-status" class="tp-hint"></span>
        </div>
      </div>
      <label class="tp-check"><input type="checkbox" name="active" ${(!item || item.active !== false) ? 'checked' : ''}><span>Tampilkan logo pada animasi halaman depan</span></label>
      <div class="tp-form-actions">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
        <button type="submit" class="tp-btn tp-btn--primary">${ic('Check', 18)} Simpan Logo Klien</button>
      </div>
    </form>`)
}

function tpSaveMarqueeItem(form) {
  if (!tpIsSuperAdmin()) return toast('Akses ditolak.')
  const id = String(form.dataset.id || '').trim()
  const name = String(form.elements.name.value || '').trim()
  const logo = String(form.elements.logo.value || '').trim()
  const active = !!form.elements.active.checked
  if (!name || !logo) return toast('Nama klien dan URL logo wajib diisi.')
  const list = (typeof mgMarqueeClients === 'function' ? mgMarqueeClients() : []).map((x) => ({ ...x }))
  if (id) {
    const it = list.find((m) => m.id === id)
    if (it) Object.assign(it, { name, logo, active })
  } else {
    list.push({ id: 'mq-' + Date.now().toString(36), name, logo, active })
  }
  tpCloseOverlay(true)
  tpPersistFrontConfigPatch({ marqueeClients: list }, `Logo klien "${name}" disimpan ke halaman depan.`)
}

function tpToggleMarqueeItem(mqId) {
  if (!tpIsSuperAdmin() || !mqId) return
  const list = (typeof mgMarqueeClients === 'function' ? mgMarqueeClients() : []).map((x) => ({ ...x }))
  const it = list.find((m) => m.id === mqId)
  if (!it) return
  it.active = it.active === false
  tpPersistFrontConfigPatch({ marqueeClients: list }, `Logo "${it.name}" ${it.active ? 'ditampilkan' : 'disembunyikan'}.`)
}

function tpDeleteMarqueeItem(mqId) {
  if (!tpIsSuperAdmin() || !mqId) return
  const list = typeof mgMarqueeClients === 'function' ? mgMarqueeClients() : []
  const it = list.find((m) => m.id === mqId)
  tpConfirm('Hapus logo klien dari marquee?', `Logo <strong>${esc((it && it.name) || 'klien ini')}</strong> akan dihapus dari animasi halaman depan.`, 'Ya, hapus', () => {
    const next = list.filter((m) => m.id !== mqId)
    tpPersistFrontConfigPatch({ marqueeClients: next }, 'Logo klien dihapus dari marquee.')
  }, 'bad')
}

function tpResetMarqueeItems() {
  if (!tpIsSuperAdmin()) return
  tpConfirm('Kembalikan daftar logo klien bawaan?', 'Daftar logo marquee akan dikembalikan ke daftar klien awal Muda Group.', 'Ya, reset bawaan', () => {
    const defList = (typeof MG_FRONT_DEFAULT !== 'undefined' && Array.isArray(MG_FRONT_DEFAULT.marqueeClients))
      ? MG_FRONT_DEFAULT.marqueeClients.map((x) => ({ ...x }))
      : []
    tpPersistFrontConfigPatch({ marqueeClients: defList }, 'Logo klien marquee dikembalikan ke bawaan.')
  }, 'warn')
}

function tpDrawSignatureDataUrl(dataUrl) {
  const c = document.getElementById('tp-sig-canvas')
  if (!c || !dataUrl) return false
  const img = new Image()
  img.onload = () => {
    const ctx = c.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, c.width, c.height)
    const ratio = Math.min((c.width - 16) / Math.max(1, img.width), (c.height - 16) / Math.max(1, img.height))
    const w = img.width * ratio
    const h = img.height * ratio
    ctx.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h)
    c._hasStroke = true
  }
  img.src = dataUrl
  return true
}

function tpOpenPortfolioModal(portId) {
  if (!tpIsSuperAdmin()) return toast('Hanya Direktur Utama (SUPER_ADMIN) yang dapat mengelola portofolio.')
  const list = typeof mgPortfolios === 'function' ? mgPortfolios() : []
  const item = portId ? list.find((p) => p.id === portId) : null
  const brandVal = item ? (item.client_name || item.client_brand || '') : ''
  const linkVal = item ? (item.href || item.external_url || '') : ''
  tpOpen(`
    <h2 id="tp-ov-title">${item ? 'Ubah Item Portofolio' : 'Tambah Item Portofolio'}</h2>
    <p class="tp-hint" style="margin-bottom:.8rem">Item yang aktif otomatis tampil pada bagian Portofolio di halaman depan website.</p>
    <form class="tp-form" data-tp-form="admin-portfolio" data-id="${esc(item ? item.id : '')}">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:.75rem">
        <div class="tp-field"><label for="ap-title">Judul Karya / Proyek <span class="tp-req">(wajib)</span></label>
          <input id="ap-title" name="title" class="tp-input" required value="${esc(item ? item.title : '')}" placeholder="Contoh: Rebranding & Social Growth Alto"></div>
        <div class="tp-field"><label for="ap-brand">Nama Klien / Kategori</label>
          <input id="ap-brand" name="client_brand" class="tp-input" value="${esc(brandVal)}" placeholder="Contoh: Alto / F&B / Skincare"></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:.75rem">
        <div class="tp-field"><label for="ap-cat">Kategori Layanan</label>
          <input id="ap-cat" name="category" class="tp-input" value="${esc(item ? (item.category || 'Social Media & Content') : 'Social Media & Content')}" placeholder="Social Media & Content"></div>
        <div class="tp-field"><label for="ap-sort">Urutan</label>
          <input id="ap-sort" name="sort_order" type="number" min="0" class="tp-input" value="${esc(item ? (item.sort_order ?? 1) : (list.length + 1))}"></div>
      </div>
      <div class="tp-field"><label for="ap-summary">Ringkasan Hasil / Dampak</label>
        <textarea id="ap-summary" name="summary" class="tp-input" rows="3" placeholder="Jelaskan ringkas strategi dan hasil yang dicapai.">${esc(item ? (item.summary || '') : '')}</textarea></div>
      <div class="tp-field"><label for="ap-img">URL Gambar / Foto Portofolio</label>
        <input id="ap-img" name="image_url" class="tp-input" value="${esc(item ? (item.image_url || '') : '')}" placeholder="https://... atau unggah file di bawah">
        <div style="display:flex;gap:.5rem;align-items:center;margin-top:.35rem;flex-wrap:wrap">
          <label class="tp-btn tp-btn--ghost tp-btn--sm" style="cursor:pointer">${ic('FileUp', 15)} Unggah Gambar
            <input type="file" accept="image/jpeg,image/png,image/webp" data-tp-port-file style="display:none">
          </label>
          <span id="ap-img-status" class="tp-hint"></span>
        </div>
      </div>
      <div class="tp-field"><label for="ap-link">Tautan Referensi (opsional)</label>
        <input id="ap-link" name="external_url" class="tp-input" value="${esc(linkVal)}" placeholder="https://..."></div>
      <label class="tp-check"><input type="checkbox" name="is_active" ${(!item || item.is_active !== false) ? 'checked' : ''}><span>Tampilkan di halaman depan website</span></label>
      <div class="tp-form-actions">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
        <button type="submit" class="tp-btn tp-btn--primary">${ic('Check', 18)} Simpan Portofolio</button>
      </div>
    </form>`)
}

async function tpDeletePortfolioItem(portId) {
  if (!tpIsSuperAdmin() || !portId) return
  tpConfirm('Hapus item portofolio?', 'Item ini akan dihapus dari halaman depan dan database.', 'Ya, hapus', async () => {
    const hdrs = window.SBDB && typeof window.SBDB.buildAuthHeaders === 'function' ? window.SBDB.buildAuthHeaders() : {}
    try {
      const r = await fetch('/api/portfolios/' + encodeURIComponent(portId), { method: 'DELETE', headers: hdrs })
      const d = await r.json().catch(() => ({}))
      if (r.ok && Array.isArray(d.items) && typeof mgSavePortfolios === 'function') mgSavePortfolios(d.items)
      else if (typeof mgPortfolios === 'function' && typeof mgSavePortfolios === 'function') {
        mgSavePortfolios(mgPortfolios().filter((p) => p.id !== portId))
      }
    } catch {
      if (typeof mgPortfolios === 'function' && typeof mgSavePortfolios === 'function') {
        mgPortfolios(mgPortfolios().filter((p) => p.id !== portId))
      }
    }
    if (typeof window.mgReloadFrontData === 'function') window.mgReloadFrontData()
    tpRefresh(); toast('Item portofolio dihapus.')
  }, 'bad')
}

/* ---------- Admin Settings, Dynamic Navigation & Annual Retention Helpers (SUPER_ADMIN) ---------- */
function tpEnsureSysCfg() {
  if (!TP.systemConfigs || typeof TP.systemConfigs !== 'object') TP.systemConfigs = typeof tpDefaultSystemConfigs === 'function' ? tpDefaultSystemConfigs() : { navOrder: [], navOverrides: {}, dashboardWidgets: [], customSubmenus: [] }
  if (!Array.isArray(TP.systemConfigs.navOrder)) TP.systemConfigs.navOrder = []
  if (!TP.systemConfigs.navOverrides || typeof TP.systemConfigs.navOverrides !== 'object') TP.systemConfigs.navOverrides = {}
  if (!Array.isArray(TP.systemConfigs.dashboardWidgets)) TP.systemConfigs.dashboardWidgets = []
  if (!Array.isArray(TP.systemConfigs.customSubmenus)) TP.systemConfigs.customSubmenus = []
  return TP.systemConfigs
}

function tpOpenSubsidiaryModal(subId) {
  if (!tpIsSuperAdmin()) return toast('Hanya Direktur Utama (SUPER_ADMIN) yang dapat mengelola anak perusahaan.')
  const list = typeof mgSubsidiaries === 'function' ? mgSubsidiaries() : []
  const sub = subId ? list.find((s) => s.id === subId) : null
  tpOpen(`
    <h2 id="tp-ov-title">${sub ? 'Ubah Anak Perusahaan' : 'Tambah Anak Perusahaan'}</h2>
    <form class="tp-form" data-tp-form="sub-save" data-id="${esc(sub ? sub.id : '')}">
      <div class="tp-field"><label for="sub-name">Nama Anak Perusahaan <span class="tp-req">(wajib)</span></label>
        <input id="sub-name" name="name" class="tp-input" required value="${esc(sub ? sub.name : '')}" placeholder="Contoh: Muda Labs"></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:.75rem">
        <div class="tp-field"><label for="sub-mark">Inisial / Mark</label>
          <input id="sub-mark" name="mark" class="tp-input" maxlength="3" value="${esc(sub ? (sub.mark || '') : '')}" placeholder="ML"></div>
        <div class="tp-field"><label for="sub-sort">Urutan Tampil</label>
          <input id="sub-sort" name="sort_order" type="number" min="0" class="tp-input" value="${esc(sub ? (sub.sort_order ?? 10) : (list.length + 1))}"></div>
      </div>
      <div class="tp-field"><label for="sub-desc">Deskripsi Singkat</label>
        <textarea id="sub-desc" name="description" rows="2" placeholder="Deskripsi layanan anak perusahaan">${esc(sub ? (sub.desc || '') : '')}</textarea></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:.75rem">
        <div class="tp-field"><label for="sub-logo">URL Logo (opsional)</label>
          <input id="sub-logo" name="logo_url" class="tp-input" value="${esc(sub ? (sub.logo || '') : '')}" placeholder="logos/... atau https://..."></div>
        <div class="tp-field"><label for="sub-href">Tautan Situs / Route</label>
          <input id="sub-href" name="href" class="tp-input" value="${esc(sub ? (sub.href || '') : '')}" placeholder="https://... atau #/upsociety"></div>
      </div>
      <div class="tp-field"><label for="sub-label">Label Tombol Tautan</label>
        <input id="sub-label" name="link_label" class="tp-input" value="${esc(sub ? (sub.linkLabel || '') : '')}" placeholder="Kunjungi situs"></div>
      <label class="tp-check"><input type="checkbox" name="is_active" ${(!sub || sub.is_active !== false) ? 'checked' : ''}><span>Tampilkan di halaman depan &amp; Pilih Peran</span></label>
      <div class="tp-form-actions">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
        <button type="submit" class="tp-btn tp-btn--primary">${ic('Check', 18)} Simpan Entitas</button>
      </div>
    </form>`)
}

async function tpDeleteSubsidiary(subId) {
  if (!tpIsSuperAdmin() || !subId) return
  if (subId === 'upsociety') return toast('Entitas inti Upsociety tidak dapat dihapus.')
  tpConfirm('Hapus anak perusahaan?', 'Entitas ini akan dihapus dari halaman depan &amp; tabel <code>subsidiaries</code>.', 'Ya, hapus', async () => {
    const hdrs = window.SBDB && typeof window.SBDB.buildAuthHeaders === 'function' ? window.SBDB.buildAuthHeaders() : {}
    try {
      const r = await fetch('/api/subsidiaries/' + encodeURIComponent(subId), { method: 'DELETE', headers: hdrs })
      const d = await r.json().catch(() => ({}))
      if (r.ok && Array.isArray(d.items) && typeof mgSaveSubsidiaries === 'function') mgSaveSubsidiaries(d.items)
      else if (typeof mgSubsidiaries === 'function' && typeof mgSaveSubsidiaries === 'function') {
        mgSaveSubsidiaries(mgSubsidiaries().filter((x) => x.id !== subId))
      }
    } catch {
      if (typeof mgSubsidiaries === 'function' && typeof mgSaveSubsidiaries === 'function') {
        mgSaveSubsidiaries(mgSubsidiaries().filter((x) => x.id !== subId))
      }
    }
    if (typeof window.mgReloadFrontData === 'function') window.mgReloadFrontData()
    tpRefresh(); toast('Anak perusahaan dihapus.')
  }, 'bad')
}

function tpOpenAdminUserModal(emailId) {
  if (!tpIsSuperAdmin()) return toast('Hanya Direktur Utama yang dapat mengelola akun & akses tim.')
  TP.appUsers = Array.isArray(TP.appUsers) ? TP.appUsers : (typeof tpDefaultAppUsers === 'function' ? tpDefaultAppUsers() : [])
  const u = emailId ? TP.appUsers.find((x) => x.email.toLowerCase() === String(emailId).toLowerCase()) : null
  const roleJobs = (typeof PIC_JOBS !== 'undefined' ? PIC_JOBS : []).map((j) => `<option value="${esc(j.id)}" ${(u && u.portal_role_id === j.id) ? 'selected' : ''}>${esc(j.label)}</option>`).join('')
  const subMenuChoices = ['ringkasan', 'konten', 'video', 'live', 'kol', 'aset', 'kalender', 'visit', 'pantau', 'infoclient', 'dataklien', 'karyawan', 'bayar', 'pph', 'surat', 'chat', 'validasi', 'uploads', 'pengaturan']
  const curSubs = (u && Array.isArray(u.allowed_submenus)) ? u.allowed_submenus : []
  const roleUpper = u ? String(u.role || '').toUpperCase() : ''
  const posInputVal = (u && window.PortalSchema && typeof window.PortalSchema.positionLabelOf === 'function')
    ? window.PortalSchema.positionLabelOf(u)
    : (u ? (u.position_title || '') : '')
  tpOpen(`
    <h2 id="tp-ov-title">${u ? 'Ubah Akses User' : 'Tambah Whitelist User'}</h2>
    <p class="tp-hint" style="margin-bottom:.8rem">Daftarkan email karyawan atau klien ke sistem portal dan atur posisi serta sub-menu opsional.</p>
    <form class="tp-form" data-tp-form="admin-user" data-orig-email="${esc(u ? u.email : '')}">
      <div class="tp-field"><label for="au-email">Email Login Portal <span class="tp-req">(wajib)</span></label>
        <input id="au-email" name="email" type="email" required value="${esc(u ? u.email : '')}" placeholder="nama@perusahaan.id"></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:.75rem">
        <div class="tp-field"><label for="au-name">Nama Lengkap <span class="tp-req">(wajib)</span></label>
          <input id="au-name" name="name" required value="${esc(u ? u.name : '')}" placeholder="Nama karyawan / PIC"></div>
        <div class="tp-field"><label for="au-wa">Nomor WhatsApp</label>
          <input id="au-wa" name="wa_number" value="${esc(u ? (u.wa_number || '') : '')}" placeholder="62812..."></div>
        <div class="tp-field"><label for="au-role">Posisi Utama</label>
          <select id="au-role" name="role">
            <option value="PIC" ${(!u || roleUpper === 'PIC') ? 'selected' : ''}>Tim PIC (Umum)</option>
            <option value="SEKRETARIS" ${(roleUpper === 'SEKRETARIS') ? 'selected' : ''}>Sekretaris (Keuangan &amp; Surat)</option>
            <option value="MANAJER_OPERASIONAL" ${(roleUpper === 'MANAJER_OPERASIONAL') ? 'selected' : ''}>Manajer Operasional</option>
            <option value="CONTENT_CREATOR" ${(roleUpper === 'CONTENT_CREATOR') ? 'selected' : ''}>PIC Konten</option>
            <option value="GRAPHIC_DESIGN" ${(roleUpper === 'GRAPHIC_DESIGN') ? 'selected' : ''}>Graphic Desain</option>
            <option value="LIVE" ${(roleUpper === 'LIVE') ? 'selected' : ''}>PIC Live</option>
            <option value="KOL" ${(roleUpper === 'KOL') ? 'selected' : ''}>PIC KOL</option>
            <option value="ADMIN_HANDLING" ${(roleUpper === 'ADMIN_HANDLING') ? 'selected' : ''}>Admin Handling</option>
            <option value="MARCOM" ${(roleUpper === 'MARCOM') ? 'selected' : ''}>Marketing Communication</option>
            <option value="Client" ${(u && String(u.role) === 'Client') ? 'selected' : ''}>Klien (Pemilik Klien)</option>
            <option value="SUPER_ADMIN" ${(roleUpper === 'SUPER_ADMIN') ? 'selected' : ''}>Direktur Utama</option>
          </select></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:.75rem">
        <div class="tp-field"><label for="au-portal-role">Jabatan Portal (jika Tim PIC)</label>
          <select id="au-portal-role" name="portal_role_id"><option value="klien">Klien (Pemilik Klien)</option>${roleJobs}</select></div>
        <div class="tp-field"><label for="au-brand">Klien (jika Akun Klien)</label>
          <select id="au-brand" name="brand"><option value="">Tidak terikat klien</option>${(typeof tpClientNames === 'function' ? tpClientNames() : TP_BRANDS).map((b) => `<option value="${esc(b)}" ${(u && u.brand === b) ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select></div>
      </div>
      <div class="tp-field"><label for="au-pos">Keterangan Posisi</label>
        <input id="au-pos" name="position_title" value="${esc(posInputVal)}" placeholder="Contoh: Graphic Desain / Pemilik Klien"></div>
      <div class="tp-field"><label>Sub-menu Opsional yang Diizinkan (kosongkan = bawaan jabatan)</label>
        <div class="tp-submenu-grid">
          ${subMenuChoices.map((sm) => `<label class="tp-submenu-opt"><input type="checkbox" class="tp-submenu-chk" name="allowed_submenus" value="${esc(sm)}" ${curSubs.includes(sm) ? 'checked' : ''}><span>${esc((typeof TP_TITLES !== 'undefined' && TP_TITLES[sm]) || sm)}</span></label>`).join('')}
        </div>
      </div>
      <label class="tp-check"><input type="checkbox" name="active" ${(!u || u.active !== false) ? 'checked' : ''}><span>Akun aktif dan diizinkan masuk portal</span></label>
      <div class="tp-form-actions">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
        <button type="submit" class="tp-btn tp-btn--primary">${ic('Check', 18)} Simpan User</button>
      </div>
    </form>`)
}

function tpSaveAdminUser(form) {
  if (!tpIsSuperAdmin()) return toast('Akses ditolak.')
  const orig = String(form.dataset.origEmail || '').toLowerCase()
  const email = String(form.elements.email.value || '').trim().toLowerCase()
  const name = String(form.elements.name.value || '').trim()
  const waRaw = String((form.elements.wa_number && form.elements.wa_number.value) || '').trim()
  const wa_number = window.PortalSchema && typeof window.PortalSchema.normalizeWaNumber === 'function' ? (window.PortalSchema.normalizeWaNumber(waRaw) || waRaw) : waRaw
  const role = String(form.elements.role.value || 'PIC')
  const roleToPortal = { SUPER_ADMIN: 'direktur', SEKRETARIS: 'sekretaris', MANAJER_OPERASIONAL: 'manajer', CONTENT_CREATOR: 'pic_konten', GRAPHIC_DESIGN: 'pic_desain', LIVE: 'pic_live', KOL: 'pic_kol', ADMIN_HANDLING: 'admin_handling', MARCOM: 'pic_mc', Client: 'klien' }
  const portal_role_id = roleToPortal[role] || String(form.elements.portal_role_id.value || 'pic_konten')
  const brand = role === 'Client' ? (String(form.elements.brand.value || '').trim() || '') : null
  if (role === 'Client' && !brand) return toast('Pilih nama klien untuk akun Client.')
  const client_id = brand ? String(brand).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') : ''
  const position_title = String(form.elements.position_title.value || '').trim()
    || (window.PortalSchema && typeof window.PortalSchema.positionLabelFromRole === 'function' ? window.PortalSchema.positionLabelFromRole(role) : role)
  const restrictedMenus = (window.PortalSchema && window.PortalSchema.RESTRICTED_DIRECTOR_ONLY_MENUS) || ['pph', 'karyawan', 'surat', 'template', 'admin', 'bayar', 'dataklien']
  const allowFinance = role === 'SUPER_ADMIN' || role === 'SEKRETARIS'
  const allowed_submenus = [...form.querySelectorAll('input[name="allowed_submenus"]:checked')]
    .map((c) => c.value)
    .filter((id) => role === 'SUPER_ADMIN' || (allowFinance ? ['bayar', 'karyawan', 'pph', 'surat', 'chat', 'pengaturan'].includes(id) : !restrictedMenus.includes(id)))
  const active = !!form.elements.active.checked
  if (!email || !name) return toast('Email dan nama lengkap wajib diisi.')
  TP.appUsers = Array.isArray(TP.appUsers) ? TP.appUsers : []
  const ex = TP.appUsers.find((x) => x.email.toLowerCase() === (orig || email))
  if (ex) {
    Object.assign(ex, { email, name, full_name: ex.full_name || name, wa_number, role, portal_role_id, brand, client_id, position_title, allowed_submenus, active })
    toast('Akses user ' + email + ' diperbarui.')
  } else {
    if (TP.appUsers.some((x) => x.email.toLowerCase() === email)) return toast('Email tersebut sudah terdaftar.')
    TP.appUsers.push({ email, name, full_name: name, wa_number, role, portal_role_id, brand, client_id, position_title, allowed_submenus, active })
    toast('User baru ' + email + ' ditambahkan ke whitelist app_users.')
  }
  tpLog('PIC', 'ADMIN RBAC', `Direktur memperbarui whitelist app_users untuk ${email} (${role}).`)
  tpSave(); tpCloseOverlay(true); tpRefresh()
}

function tpToggleAdminUser(email) {
  if (!tpIsSuperAdmin()) return
  const u = (TP.appUsers || []).find((x) => x.email.toLowerCase() === String(email).toLowerCase())
  if (!u) return
  if (u.email.toLowerCase() === tpCurrentEmail()) return toast('Tidak dapat menonaktifkan akun Direktur aktif.')
  u.active = u.active === false
  tpLog('PIC', 'ADMIN RBAC', `Direktur ${u.active ? 'mengaktifkan' : 'menonaktifkan'} user ${u.email}.`)
  tpSave(); tpRefresh(); toast(`Status user ${u.email} diubah.`)
}

function tpDeleteAdminUser(email) {
  if (!tpIsSuperAdmin()) return
  const target = String(email || '').toLowerCase()
  if (target === tpCurrentEmail()) return toast('Akun Direktur yang sedang login tidak dapat dihapus.')
  tpConfirm('Hapus user dari whitelist?', `Email <strong>${esc(email)}</strong> akan dihapus dari daftar akses <code>app_users</code>.`, 'Ya, hapus user', () => {
    TP.appUsers = (TP.appUsers || []).filter((x) => x.email.toLowerCase() !== target)
    if (window.SBDB && typeof window.SBDB.deleteRemoteRecord === 'function') {
      window.SBDB.deleteRemoteRecord('app_users', 'email', target).catch(() => {})
    }
    tpLog('PIC', 'ADMIN RBAC', `Direktur menghapus user ${email} dari app_users.`)
    tpSave(); tpRefresh(); toast('User dihapus dari whitelist.')
  }, 'bad')
}

function tpToggleWidget(id) {
  if (!tpIsSuperAdmin()) return
  const cfg = tpEnsureSysCfg()
  const w = cfg.dashboardWidgets.find((x) => x.id === id)
  if (!w) return
  w.enabled = w.enabled === false
  tpSave(); tpRefresh(); toast(`Widget "${w.label}" ${w.enabled ? 'diaktifkan' : 'disembunyikan'}.`)
}

function tpMoveWidget(id, dir) {
  if (!tpIsSuperAdmin()) return
  const cfg = tpEnsureSysCfg()
  const arr = cfg.dashboardWidgets
  const idx = arr.findIndex((x) => x.id === id)
  const nxt = idx + dir
  if (idx < 0 || nxt < 0 || nxt >= arr.length) return
  ;[arr[idx], arr[nxt]] = [arr[nxt], arr[idx]]
  tpSave(); tpRefresh()
}

function tpMoveNavItem(id, dir) {
  if (!tpIsSuperAdmin()) return
  const cfg = tpEnsureSysCfg()
  if (!cfg.navOrder.includes(id)) cfg.navOrder.push(id)
  const idx = cfg.navOrder.indexOf(id)
  const nxt = idx + dir
  if (idx < 0 || nxt < 0 || nxt >= cfg.navOrder.length) return
  ;[cfg.navOrder[idx], cfg.navOrder[nxt]] = [cfg.navOrder[nxt], cfg.navOrder[idx]]
  tpSave(); tpRefresh()
}

function tpToggleNavHide(id) {
  if (!tpIsSuperAdmin() || id === 'admin' || id === 'pengaturan' || id === 'ringkasan') return toast('Menu Sistem inti tidak dapat disembunyikan.')
  const cfg = tpEnsureSysCfg()
  const cur = cfg.navOverrides[id] || {}
  const currentlyHidden = cur.visible === false || cur.hidden === true
  cur.visible = currentlyHidden
  cur.hidden = !currentlyHidden
  cfg.navOverrides[id] = cur
  tpSave(); tpRefresh()
}

function tpRenameNavItem(id) {
  if (!tpIsSuperAdmin()) return
  const cfg = tpEnsureSysCfg()
  const curLabel = (cfg.navOverrides[id] && cfg.navOverrides[id].label) || (typeof TP_TITLES !== 'undefined' && TP_TITLES[id]) || id
  tpOpen(`<h2 id="tp-ov-title">Ubah Label Sub-menu</h2>
    <form class="tp-form" data-tp-form="nav-rename" data-id="${esc(id)}">
      <div class="tp-field"><label for="nr-label">Label Baru untuk "${esc(id)}"</label>
        <input id="nr-label" name="label" class="tp-input" required value="${esc(curLabel)}"></div>
      <div class="tp-form-actions">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
        <button type="submit" class="tp-btn tp-btn--primary">${ic('Check', 18)} Simpan Label</button>
      </div>
    </form>`)
}

function tpOpenCustomSubModal() {
  if (!tpIsSuperAdmin()) return
  tpOpen(`<h2 id="tp-ov-title">Tambah Sub-menu Kustom</h2>
    <p class="tp-hint" style="margin-bottom:.8rem">Sub-menu baru disimpan ke <code>system_configs</code> dan otomatis tampil pada navigasi tim.</p>
    <form class="tp-form" data-tp-form="custom-sub">
      <div class="tp-field"><label for="cs-label">Nama Sub-menu <span class="tp-req">(wajib)</span></label>
        <input id="cs-label" name="label" class="tp-input" required placeholder="Contoh: SOP Produksi 2026"></div>
      <div class="tp-field"><label for="cs-note">Ringkasan / Panduan Isi</label>
        <textarea id="cs-note" name="note" rows="3" placeholder="Informasi atau tautan panduan yang tampil di panel ini."></textarea></div>
      <div class="tp-field"><label for="cs-url">Tautan Eksternal Opsional (URL)</label>
        <input id="cs-url" name="url" class="tp-input" placeholder="https://docs.google.com/..."></div>
      <div class="tp-form-actions">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
        <button type="submit" class="tp-btn tp-btn--primary">${ic('Check', 18)} Tambahkan Sub-menu</button>
      </div>
    </form>`)
}

function tpDeleteCustomSub(id) {
  if (!tpIsSuperAdmin()) return
  const cfg = tpEnsureSysCfg()
  cfg.customSubmenus = cfg.customSubmenus.filter((s) => s.id !== id)
  cfg.navOrder = cfg.navOrder.filter((x) => x !== id)
  if (TP_UI.tab === id) TP_UI.tab = 'ringkasan'
  tpSave(); tpRefresh(); toast('Sub-menu kustom dihapus.')
}

function tpApproveAnnualPurge(assetIds) {
  if (!tpIsSuperAdmin()) return toast('Persetujuan pembersihan tahunan hanya oleh Direktur (SUPER_ADMIN).')
  const ids = (assetIds || []).filter(Boolean)
  if (!ids.length) return toast('Tidak ada aset kedaluwarsa yang dipilih.')
  const exp = window.PortalSchema ? window.PortalSchema.findExpiredAnnualAssets(TP.uploads) : []
  const targets = exp.filter((a) => ids.includes(a.id))
  if (!targets.length) return toast('Tidak ada berkas yang memenuhi usia >= 1 tahun.')
  tpConfirm(
    `ACC Refresh Tahunan (${targets.length} Berkas)?`,
    `Sebanyak <strong>${targets.length} berkas berat</strong> berusia &ge; 1 tahun akan dihapus permanen dari penyimpanan Supabase (<code>content-media</code>) &amp; database setelah disetujui (<code>annual_refresh_acc = true</code>).`,
    'Ya, ACC & Bersihkan Storage',
    async () => {
      if (window.SBDB && typeof window.SBDB.deleteContentMedia === 'function') {
        await window.SBDB.deleteContentMedia(targets).catch(() => {})
      }
      if (window.PortalSchema) {
        const res = window.PortalSchema.approveAndPurgeAnnualAssets(TP.uploads, ids)
        TP.uploads = res.remaining
        tpLog('PIC', 'PEMELIHARAAN TAHUNAN', `Direktur menyetujui (ACC) pembersihan ${res.purged.length} berkas arsip >= 1 tahun dari storage & database.`)
      } else {
        TP.uploads = (TP.uploads || []).filter((u) => !ids.includes(u.id))
      }
      tpSave(); tpRefresh()
      toast('Pembersihan tahunan (annual_refresh_acc) disetujui dan berkas telah dihapus.')
    },
    'bad'
  )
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
  if (t.matches('[data-tp-act="role-switch"]')) {
    return tpSwitchRoleTester(t.value)
  }
  if (t.matches('[data-tp-filter]')) {
    const k = t.dataset.tpFilter
    if (k === 'period') TP_UI.period = t.value
    if (k === 'brand') TP_UI.brand = t.value
    if (k === 'calPic') TP_UI.calPic = t.value
    if (k === 'calType') TP_UI.calType = t.value
    if (k === 'visitStatus') TP_UI.visitStatus = t.value
    if (k === 'visitBrand') TP_UI.visitBrand = t.value
    if (k === 'visitMonth') TP_UI.visitMonth = t.value
    if (k === 'platform') TP_UI.platform = t.value
    if (k === 'product') { TP_UI.product = t.value; TP_UI.kolSlide = 0 }
    if (k === 'dType') TP_UI.dType = t.value
    if (k === 'upCat') TP_UI.upCat = t.value
    if (k === 'kolStatus' || k === 'kolPrio' || k === 'kolKreator') { TP_UI[k] = t.value; TP_UI.kolSlide = 0 }
    if (k === 'log') TP_UI.logRole = t.value
    tpRefresh()
  } else if (t.matches('[data-tp-import]')) {
    tpImportFile(t)
  } else if (t.matches('[data-tp-file]')) {
    tpReadFile(t)
  } else if (t.matches('[data-tp-plfile]')) {
    const file = t.files && t.files[0]
    t.value = ''
    if (!file || typeof tpUploadFileToServer !== 'function') return
    const st = document.getElementById('pl-file-status')
    if (st) st.textContent = `Mengunggah "${file.name}"...`
    tpUploadFileToServer(file).then((up) => {
      if (!up.ok) {
        if (st) st.textContent = up.error || 'Gagal mengunggah berkas.'
        return toast(up.error || 'Gagal mengunggah berkas.')
      }
      const uEl = document.getElementById('pl-url')
      const tEl = document.getElementById('pl-title')
      const kEl = document.getElementById('pl-kind')
      const bEl = document.getElementById('pl-brand')
      if (uEl) uEl.value = up.url
      if (tEl && !tEl.value.trim()) tEl.value = file.name.replace(/\.[^.]+$/, '')
      if (kEl && up.mimeType === 'application/pdf') kEl.value = 'PDF'
      if (st) st.textContent = `Berkas terunggah (${up.fileName}). Klik simpan untuk menambahkan ke planner.`
      if (typeof tpRegisterUploadedRecord === 'function') {
        tpRegisterUploadedRecord({
          title: (tEl && tEl.value.trim()) || file.name,
          category: 'dokumen',
          brand: (bEl && bEl.value) || 'ALL',
          uploadRes: up,
          targetModule: 'planner',
        })
        tpSave()
      }
      toast(`Berkas "${up.fileName}" siap ditambahkan.`)
    })
  } else if (t.matches('[data-gs-bind]')) {
    const b = t.dataset.gsBind
    if (b === 'exp-mode' && TP_UI.gsExp) { TP_UI.gsExp.mode = t.value; tpRenderGSheetsExport() }
    else if (b === 'exp-tab' && TP_UI.gsExp) { TP_UI.gsExp.selectedTab = t.value }
    else if (b === 'exp-src' && TP_UI.gsExp) { TP_UI.gsExp.selectedSourceIdx = Number(t.value) || 0 }
    else if (b === 'imp-tab' && TP_UI.gsImp) { TP_UI.gsImp.selectedTab = t.value }
  } else if (t.matches('[data-tp-share-brand]')) {
    const brand = t.value
    const url = tpPlannerShareUrl(brand)
    const slug = brand.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    const uEl = document.getElementById('ps-url'); if (uEl) uEl.value = url
    const cEl = document.getElementById('ps-copy'); if (cEl) cEl.dataset.text = url
    const wEl = document.getElementById('ps-wa'); if (wEl) wEl.href = 'https://wa.me/?text=' + encodeURIComponent('Jadwal Content Planner ' + brand + ': ' + url)
    const pEl = document.getElementById('ps-preview'); if (pEl) pEl.href = '#/planner-klien/' + slug
    const phEl = document.getElementById('ps-phone'); if (phEl) phEl.value = tpClientWaPhone(brand)
  } else if (t.matches('[data-tp-avatar-file]')) {
    const file = t.files && t.files[0]
    t.value = ''
    if (!file || typeof tpUploadFileToServer !== 'function') return
    const st = document.getElementById('dp-avatar-status')
    if (st) st.textContent = `Mengunggah foto "${file.name}"...`
    tpUploadFileToServer(file).then((up) => {
      if (!up.ok) {
        if (st) st.textContent = up.error || 'Gagal mengunggah foto.'
        return toast(up.error || 'Gagal mengunggah foto profil.')
      }
      const urlInp = document.getElementById('dp-avatar')
      const prevImg = document.getElementById('dp-avatar-img')
      if (urlInp) urlInp.value = up.url
      if (prevImg) { prevImg.src = up.url; prevImg.hidden = false }
      if (st) st.textContent = `Foto profil "${up.fileName}" siap disimpan.`
    })
  } else if (t.matches('[data-tp-logo-file]')) {
    const file = t.files && t.files[0]
    t.value = ''
    if (!file || typeof tpUploadFileToServer !== 'function') return
    const st = document.getElementById('adm-logo-status')
    if (st) st.textContent = `Mengunggah logo "${file.name}"...`
    tpUploadFileToServer(file).then((up) => {
      if (!up.ok) {
        if (st) st.textContent = up.error || 'Gagal mengunggah logo.'
        return toast(up.error || 'Gagal mengunggah logo perusahaan.')
      }
      const urlInp = document.getElementById('adm-logo-url')
      const prevImg = document.getElementById('adm-logo-prev')
      if (urlInp) urlInp.value = up.url
      if (prevImg) { prevImg.src = up.url; prevImg.hidden = false }
      if (st) st.textContent = `Logo "${up.fileName}" siap disimpan.`
    })
  } else if (t.matches('[data-tp-port-file]')) {
    const file = t.files && t.files[0]
    t.value = ''
    if (!file || typeof tpUploadFileToServer !== 'function') return
    const st = document.getElementById('ap-img-status')
    if (st) st.textContent = `Mengunggah gambar "${file.name}"...`
    tpUploadFileToServer(file).then((up) => {
      if (!up.ok) {
        if (st) st.textContent = up.error || 'Gagal mengunggah gambar.'
        return toast(up.error || 'Gagal mengunggah gambar portofolio.')
      }
      const inp = document.getElementById('ap-img')
      if (inp) inp.value = up.url
      if (st) st.textContent = `Gambar "${up.fileName}" siap disimpan.`
    })
  } else if (t.matches('[data-tp-kol-file]')) {
    const file = t.files && t.files[0]
    t.value = ''
    if (!file) return
    ;(async () => {
      try {
        const X = await tpXlsx()
        const buf = await file.arrayBuffer()
        const wb = X.read(buf, { type: 'array' })
        const sh = wb.Sheets[wb.SheetNames[0]]
        const rawRows = X.utils.sheet_to_json(sh, { defval: '' })
        const defBrand = tpScope() !== 'ALL' ? tpScope() : ''
        const res = window.PortalSchema && typeof window.PortalSchema.parseKolRows === 'function'
          ? window.PortalSchema.parseKolRows(rawRows, defBrand, tpCurrentEmail())
          : { rows: [] }
        const parsed = Array.isArray(res) ? res : (res && Array.isArray(res.rows) ? res.rows : [])
        if (!parsed.length) return toast('Tidak ada baris data KOL yang valid di file Excel/CSV.')
        TP.kolDetails = TP.kolDetails || []
        parsed.forEach((row) => TP.kolDetails.unshift(row))
        if (window.SBDB && typeof window.SBDB.upsertKolDetails === 'function') {
          await window.SBDB.upsertKolDetails(parsed).catch(() => {})
        }
        tpLog('PIC', 'IMPOR KOL', `Mengimpor ${parsed.length} data KOL dari "${file.name}".`)
        tpSave(); tpRefresh(); toast(`Berhasil mengimpor ${parsed.length} data KOL ke daftar & Supabase.`)
      } catch (err) {
        toast((err && err.message) || 'Gagal membaca file Excel/CSV KOL.')
      }
    })()
  } else if (t.matches('[data-tp-front-img]')) {
    const key = t.dataset.tpFrontImg
    const file = t.files && t.files[0]
    t.value = ''
    if (!file || !key || typeof tpUploadFileToServer !== 'function') return
    const st = document.getElementById(`fc-${key}-status`)
    if (st) st.textContent = `Mengunggah "${file.name}"...`
    tpUploadFileToServer(file).then((up) => {
      if (!up.ok) {
        if (st) st.textContent = up.error || 'Gagal mengunggah gambar.'
        return toast(up.error || 'Gagal mengunggah gambar.')
      }
      const inp = document.getElementById(key === 'heroThumb' ? 'fc-hero-thumb' : 'fc-about-thumb')
      if (inp) inp.value = up.url
      if (st) st.textContent = `Gambar "${up.fileName}" siap disimpan.`
      toast(`Thumbnail "${up.fileName}" siap. Klik Simpan Konfigurasi Halaman Depan.`)
    })
  } else if (t.matches('[data-tp-mq-file]')) {
    const file = t.files && t.files[0]
    t.value = ''
    if (!file || typeof tpUploadFileToServer !== 'function') return
    const st = document.getElementById('mq-logo-status')
    if (st) st.textContent = `Mengunggah logo "${file.name}"...`
    tpUploadFileToServer(file).then((up) => {
      if (!up.ok) {
        if (st) st.textContent = up.error || 'Gagal mengunggah logo.'
        return toast(up.error || 'Gagal mengunggah logo klien.')
      }
      const inp = document.getElementById('mq-logo')
      if (inp) inp.value = up.url
      if (st) st.textContent = `Logo "${up.fileName}" siap disimpan.`
    })
  } else if (t.matches('[data-tp-sig-upload]')) {
    const file = t.files && t.files[0]
    t.value = ''
    if (!file) return
    if (file.size > 2 * 1024 * 1024) return toast('Ukuran gambar TTD maksimal 2 MB.')
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = String(reader.result || '')
      if (!dataUrl.startsWith('data:image/')) return toast('Berkas harus berupa gambar PNG, JPEG, atau WebP.')
      if (typeof tpDrawSignatureDataUrl === 'function') tpDrawSignatureDataUrl(dataUrl)
      toast('Gambar TTD dimuat ke kanvas. Klik "Simpan ke Koleksi TTD" untuk menyimpannya.')
    }
    reader.readAsDataURL(file)
  }
})
document.addEventListener('input', (e) => {
  const t = e.target
  if (!(t instanceof HTMLElement)) return
  if (t.id === 'tp-chat-input') {
    const menu = document.getElementById('tp-chat-tag-menu')
    if (!menu) return
    const val = String(t.value || '')
    const m = val.match(/(?:^|\s)@([A-Za-z0-9._-]*)$/)
    if (m) {
      const q = m[1].toLowerCase()
      menu.hidden = false
      menu.querySelectorAll('.tp-chat-tag-item').forEach((btn) => {
        const hay = ((btn.dataset.name || '') + ' ' + (btn.dataset.pos || '')).toLowerCase()
        btn.hidden = Boolean(q && !hay.includes(q))
      })
    } else if (!menu.hidden && !val.includes('@')) {
      menu.hidden = true
    }
    return
  }
  if (!t.matches('[data-gs-bind]')) return
  const b = t.dataset.gsBind
  if (b === 'exp-newTitle' && TP_UI.gsExp) TP_UI.gsExp.newTitle = t.value
  else if (b === 'exp-input' && TP_UI.gsExp) TP_UI.gsExp.spreadsheetInput = t.value
  else if (b === 'imp-input' && TP_UI.gsImp) TP_UI.gsImp.spreadsheetInput = t.value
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
  else if (k === 'cal-discuss') tpPostReply(f, { inline: true })
  else if (k === 'incident') tpSaveIncident(f)
  else if (k === 'move') tpMoveCal(f.dataset.id, f.elements.date.value, f.dataset.col)
  else if (k === 'acc') tpSetAcc(f, e.submitter)
  else if (k === 'gcal') tpSaveGcalForm(f)
  else if (k === 'planner-cfg') tpSavePlannerCfg(f)
  else if (k === 'planner-link') tpSavePlannerLink(f)
  else if (k === 'admin-user') tpSaveAdminUser(f)
  else if (k === 'director-profile') {
    if (!TP_SESS) return
    const isSA = tpIsSuperAdmin()
    const fullName = String(f.elements.full_name.value || '').trim()
    const employeeId = isSA && f.elements.employee_id ? String(f.elements.employee_id.value || '').trim() : (TP_SESS.employee_id || '')
    const curEmail = tpCurrentEmail()
    const email = isSA && f.elements.email ? String(f.elements.email.value || '').trim().toLowerCase() : curEmail
    const avatarRaw = String(f.elements.avatar_url.value || '').trim()
    const avatarUrl = window.PortalSchema && typeof window.PortalSchema.safeProfileImageUrl === 'function'
      ? (window.PortalSchema.safeProfileImageUrl(avatarRaw) || '')
      : avatarRaw
    const bio = f.elements.bio ? String(f.elements.bio.value || '').trim() : ''
    const waRaw = f.elements.wa_number ? String(f.elements.wa_number.value || '').trim() : ''
    const waNumber = waRaw && window.PortalSchema && typeof window.PortalSchema.normalizeWaNumber === 'function' ? (window.PortalSchema.normalizeWaNumber(waRaw) || waRaw) : waRaw
    if (!fullName || !email) return toast('Nama lengkap dan email wajib diisi.')
    TP.appUsers = Array.isArray(TP.appUsers) ? TP.appUsers : (typeof tpDefaultAppUsers === 'function' ? tpDefaultAppUsers() : [])
    let rec = TP.appUsers.find((u) => String(u.email || '').toLowerCase() === curEmail)
      || (isSA ? TP.appUsers.find((u) => String(u.portal_role_id || '') === 'direktur' || String(u.role || '').toUpperCase() === 'SUPER_ADMIN') : null)
    if (!rec) {
      rec = { email, name: fullName, full_name: fullName, employee_id: employeeId, avatar_url: avatarUrl, bio, wa_number: waNumber, role: isSA ? 'SUPER_ADMIN' : (TP_SESS.rbacRole || 'PIC'), portal_role_id: TP_SESS.id, brand: TP_SESS.brand || null, position_title: TP_SESS.label || '', allowed_submenus: [], active: true }
      TP.appUsers.unshift(rec)
    } else {
      Object.assign(rec, { name: fullName, full_name: fullName, avatar_url: avatarUrl, bio, wa_number: waNumber, ...(isSA ? { email, employee_id: employeeId } : {}) })
    }
    if (TP_SESS) {
      Object.assign(TP_SESS, { name: fullName, full_name: fullName, avatar_url: avatarUrl, bio, wa_number: waNumber, ...(isSA ? { email, employeeId: employeeId, employee_id: employeeId } : {}) })
      try { localStorage.setItem(TP_SESSION_KEY, JSON.stringify(TP_SESS)) } catch {}
    }
    if (typeof TP_PREFS !== 'undefined') {
      TP_PREFS.nama = fullName
      if (typeof tpSavePrefs === 'function') tpSavePrefs()
    }
    tpLog(tpActorTag(), 'PROFIL AKUN', `${fullName} memperbarui profil${employeeId ? ' · NIK ' + employeeId : ''}.`)
    tpSave(); tpRefresh(); toast('Profil akun berhasil diperbarui.')
  } else if (k === 'front-config') {
    if (!tpIsSuperAdmin()) return toast('Hanya Direktur Utama yang dapat mengubah Halaman Depan.')
    const curFront = typeof mgFrontConfig === 'function' ? mgFrontConfig() : {}
    const payload = {
      ...curFront,
      heroKicker: String(f.elements.heroKicker.value || '').trim(),
      heroHeadline: String(f.elements.heroHeadline.value || '').trim(),
      heroSubtitle: String(f.elements.heroSubtitle.value || '').trim(),
      ctaPrimary: String(f.elements.ctaPrimary.value || '').trim(),
      ctaSecondary: String(f.elements.ctaSecondary.value || '').trim(),
      heroThumb: String((f.elements.heroThumb && f.elements.heroThumb.value) || curFront.heroThumb || 'hero-team-transparent.png').trim(),
      aboutThumb: String((f.elements.aboutThumb && f.elements.aboutThumb.value) || curFront.aboutThumb || '/src/assets/images/about_creative_team_1796360889479.jpg').trim(),
      aboutTitle: String(f.elements.aboutTitle.value || '').trim(),
      aboutSubtitle: String(f.elements.aboutSubtitle.value || '').trim(),
      visi: String(f.elements.visi.value || '').trim(),
    }
    tpPersistFrontConfigPatch(payload, 'Konfigurasi Halaman Depan (termasuk thumbnail & logo) tersimpan.')
    tpLog('PIC', 'CMS BERANDA', 'Direktur memperbarui teks & thumbnail Halaman Depan.')
  } else if (k === 'mq-save') {
    tpSaveMarqueeItem(f)
  } else if (k === 'visit-save') {
    tpSaveVisitSchedule(f)
  } else if (k === 'sub-save') {
    if (!tpIsSuperAdmin()) return toast('Akses ditolak.')
    const subId = String(f.dataset.id || '').trim()
    const payload = {
      id: subId || undefined,
      name: String(f.elements.name.value || '').trim(),
      mark: String(f.elements.mark.value || '').trim(),
      sort_order: Number(f.elements.sort_order.value) || 0,
      description: String(f.elements.description.value || '').trim(),
      logo_url: String(f.elements.logo_url.value || '').trim(),
      href: String(f.elements.href.value || '').trim(),
      link_label: String(f.elements.link_label.value || '').trim(),
      is_active: !!f.elements.is_active.checked,
    }
    if (!payload.name) return toast('Nama anak perusahaan wajib diisi.')
    const hdrs = Object.assign({ 'Content-Type': 'application/json' }, window.SBDB && typeof window.SBDB.buildAuthHeaders === 'function' ? window.SBDB.buildAuthHeaders() : {})
    fetch('/api/subsidiaries', { method: 'POST', headers: hdrs, body: JSON.stringify(payload) })
      .then((r) => r.json().catch(() => ({})))
      .then((d) => {
        if (d.items && typeof mgSaveSubsidiaries === 'function') mgSaveSubsidiaries(d.items)
        if (typeof window.mgReloadFrontData === 'function') window.mgReloadFrontData()
        tpLog('PIC', 'ANAK PERUSAHAAN', `Direktur memperbarui entitas "${payload.name}".`)
        tpCloseOverlay(true); tpRefresh(); toast('Anak perusahaan tersimpan.')
      })
      .catch(() => toast('Gagal menyimpan anak perusahaan.'))
  } else if (k === 'fonnte-config') {
    if (!tpIsSuperAdmin()) return toast('Hanya Direktur Utama (SUPER_ADMIN) yang dapat mengatur Gateway Fonnte.')
    const token = String(f.elements.token.value || '').trim()
    const waPayrollTemplate = String(f.elements.waPayrollTemplate.value || '').trim()
    const clearToken = Boolean(f.elements.clearToken && f.elements.clearToken.checked)
    const hdrs = Object.assign({ 'Content-Type': 'application/json' }, window.SBDB && typeof window.SBDB.buildAuthHeaders === 'function' ? window.SBDB.buildAuthHeaders() : {})
    fetch('/api/fonnte/config', { method: 'POST', headers: hdrs, body: JSON.stringify({ token, waPayrollTemplate, clearToken }) })
      .then((r) => r.json().catch(() => ({})))
      .then((d) => {
        if (!d || d.error) return toast((d && d.error) || 'Gagal menyimpan pengaturan Fonnte.')
        if (f.elements.token) f.elements.token.value = ''
        if (f.elements.clearToken) f.elements.clearToken.checked = false
        TP_UI.fonnteStatus = { configured: !!d.configured, masked: d.masked || '', waPayrollTemplate: d.waPayrollTemplate || waPayrollTemplate }
        tpRefresh(); toast('Konfigurasi Fonnte & template WA tersimpan aman.')
      })
      .catch(() => toast('Gagal menyimpan konfigurasi Fonnte.'))
  } else if (k === 'fonnte-test') {
    if (!tpIsSuperAdmin()) return toast('Akses ditolak.')
    const target = String(f.elements.target.value || '').trim()
    const message = String(f.elements.message.value || '').trim()
    const hdrs = Object.assign({ 'Content-Type': 'application/json' }, window.SBDB && typeof window.SBDB.buildAuthHeaders === 'function' ? window.SBDB.buildAuthHeaders() : {})
    fetch('/api/fonnte/send', { method: 'POST', headers: hdrs, body: JSON.stringify({ target, message }) })
      .then((r) => r.json().catch(() => ({})))
      .then((d) => {
        if (!d || !d.ok) return toast((d && d.error) || 'Pengiriman tes Fonnte gagal.')
        toast('Pesan tes WhatsApp terkirim ke ' + (d.target || target) + '.')
      })
      .catch(() => toast('Gagal terhubung ke gateway Fonnte.'))
  } else if (k === 'planner-feedback') {
    const raw = {
      postId: String(f.elements.post_id.value || '').trim(),
      email: String(f.elements.email.value || '').trim(),
      clientBrand: String(f.elements.client_brand.value || '').trim(),
      revisionNote: String(f.elements.revision_note.value || '').trim(),
    }
    const check = window.PortalSchema
      ? window.PortalSchema.validatePlannerFeedback(raw)
      : { ok: !!(raw.postId && raw.email && raw.clientBrand && raw.revisionNote), error: 'Lengkapi seluruh kolom catatan revisi.', normalized: raw }
    if (!check.ok) return toast(check.error)
    const norm = check.normalized
    const btn = f.querySelector('button[type="submit"]')
    const prevTxt = btn ? btn.innerHTML : ''
    if (btn) { btn.disabled = true; btn.textContent = 'Menyimpan...' }
    const applyLocalFeedback = (savedRec) => {
      const sp = (TP.scheduledPosts || []).find((x) => x && x.id === norm.postId)
      if (sp) {
        sp.client_feedback_email = savedRec.email || norm.email
        sp.client_feedback_brand = savedRec.clientBrand || norm.clientBrand
        sp.client_revision_note = savedRec.revisionNote || norm.revisionNote
        sp.client_feedback_note = savedRec.revisionNote || norm.revisionNote
        sp.client_feedback_at = savedRec.updatedAt || new Date().toISOString()
      }
      tpLog('CLIENT', 'REVISI PLANNER', `Klien ${norm.clientBrand} (${norm.email}) menyimpan catatan revisi untuk jadwal ${norm.postId}.`)
      tpSave(); tpRefresh(); toast('Catatan revisi berhasil disimpan ke Content Planner.')
    }
    if (window.SBDB && typeof window.SBDB.submitPlannerFeedback === 'function') {
      window.SBDB.submitPlannerFeedback(norm).then((res) => {
        if (btn) { btn.disabled = false; btn.innerHTML = prevTxt }
        if (!res || !res.ok) return toast((res && res.error) || 'Gagal menyimpan catatan revisi.')
        applyLocalFeedback(res.record || norm)
      }).catch(() => {
        if (btn) { btn.disabled = false; btn.innerHTML = prevTxt }
        toast('Gagal menyimpan catatan revisi.')
      })
    } else {
      if (btn) { btn.disabled = false; btn.innerHTML = prevTxt }
      applyLocalFeedback(norm)
    }
  } else if (k === 'nav-rename') {
    const cfg = tpEnsureSysCfg()
    const id = f.dataset.id
    cfg.navOverrides[id] = { ...(cfg.navOverrides[id] || {}), label: String(f.elements.label.value || '').trim() || id }
    tpSave(); tpCloseOverlay(true); tpRefresh(); toast('Label sub-menu diperbarui.')
  } else if (k === 'custom-sub') {
    const cfg = tpEnsureSysCfg()
    const label = String(f.elements.label.value || '').trim()
    if (!label) return toast('Nama sub-menu wajib diisi.')
    const id = 'sub-' + Date.now().toString(36)
    const url = tpSafeUrl(f.elements.url.value)
    cfg.customSubmenus.push({ id, label, note: String(f.elements.note.value || '').trim(), url })
    cfg.navOrder.push(id)
    tpLog('PIC', 'KONFIGURASI NAVIGASI', `Direktur menambah sub-menu kustom "${label}".`)
    tpSave(); tpCloseOverlay(true); tpRefresh(); toast('Sub-menu kustom ditambahkan.')
  } else if (k === 'admin-doc-settings') {
    if (!tpIsSuperAdmin()) return toast('Akses ditolak.')
    const cur = typeof mgDocumentSettings === 'function' ? mgDocumentSettings() : {}
    const payload = {
      ...cur,
      company_name: String((f.elements.company_name && f.elements.company_name.value) || cur.company_name || 'PT Muda Karya Group').trim(),
      company_tagline: String((f.elements.company_tagline && f.elements.company_tagline.value) || cur.company_tagline || '').trim(),
      letterhead_logo_url: String((f.elements.letterhead_logo_url && f.elements.letterhead_logo_url.value) || '').trim(),
      company_address: String((f.elements.company_address && f.elements.company_address.value) || '').trim(),
      director_name: String((f.elements.director_name && f.elements.director_name.value) || '').trim(),
    }
    const hdrs = Object.assign({ 'Content-Type': 'application/json' }, window.SBDB && typeof window.SBDB.buildAuthHeaders === 'function' ? window.SBDB.buildAuthHeaders() : {})
    fetch('/api/document-settings', { method: 'POST', headers: hdrs, body: JSON.stringify(payload) })
      .then((r) => r.json().catch(() => ({})))
      .then((d) => {
        if (typeof mgSaveDocumentSettings === 'function') mgSaveDocumentSettings(d.settings || payload)
        if (typeof window.mgReloadFrontData === 'function') window.mgReloadFrontData()
        tpLog('PIC', 'LOGO & KOP', 'Direktur memperbarui Logo Perusahaan & Kop Dokumen.')
        tpSave(); tpRefresh(); toast('Logo & Pengaturan Perusahaan tersimpan.')
      })
      .catch(() => {
        if (typeof mgSaveDocumentSettings === 'function') mgSaveDocumentSettings(payload)
        if (typeof window.mgReloadFrontData === 'function') window.mgReloadFrontData()
        tpRefresh(); toast('Pengaturan logo disimpan secara lokal.')
      })
  } else if (k === 'admin-portfolio') {
    if (!tpIsSuperAdmin()) return toast('Akses ditolak.')
    const id = String(f.dataset.id || '').trim()
    const clientBrand = String((f.elements.client_brand && f.elements.client_brand.value) || '').trim()
    const extUrl = String((f.elements.external_url && f.elements.external_url.value) || '').trim()
    const payload = {
      id: id || undefined,
      title: String((f.elements.title && f.elements.title.value) || '').trim(),
      client_name: clientBrand,
      client_brand: clientBrand,
      category: String((f.elements.category && f.elements.category.value) || 'Social Media & Content').trim(),
      summary: String((f.elements.summary && f.elements.summary.value) || '').trim(),
      image_url: String((f.elements.image_url && f.elements.image_url.value) || '').trim(),
      href: extUrl,
      external_url: extUrl,
      sort_order: Number(f.elements.sort_order && f.elements.sort_order.value) || 0,
      is_active: Boolean(f.elements.is_active && f.elements.is_active.checked),
    }
    if (!payload.title) return toast('Judul portofolio wajib diisi.')
    const hdrs = Object.assign({ 'Content-Type': 'application/json' }, window.SBDB && typeof window.SBDB.buildAuthHeaders === 'function' ? window.SBDB.buildAuthHeaders() : {})
    fetch('/api/portfolios', { method: 'POST', headers: hdrs, body: JSON.stringify(payload) })
      .then((r) => r.json().catch(() => ({})))
      .then((d) => {
        if (Array.isArray(d.items) && typeof mgSavePortfolios === 'function') mgSavePortfolios(d.items)
        else if (typeof mgPortfolios === 'function' && typeof mgSavePortfolios === 'function') {
          const list = mgPortfolios().slice()
          const item = d.item || { ...payload, id: id || ('port-' + Date.now().toString(36)) }
          const idx = list.findIndex((p) => p.id === item.id)
          if (idx >= 0) list[idx] = item
          else list.push(item)
          mgSavePortfolios(list)
        }
        if (typeof window.mgReloadFrontData === 'function') window.mgReloadFrontData()
        tpLog('PIC', 'PORTOFOLIO BERANDA', `Direktur menyimpan item portofolio "${payload.title}".`)
        tpCloseOverlay(true); tpRefresh(); toast('Item portofolio tersimpan.')
      })
      .catch(() => toast('Gagal menyimpan portofolio.'))
  } else if (k === 'kol-manual') {
    const kolName = String((f.elements.kol_name && f.elements.kol_name.value) || '').trim()
    const brand = String((f.elements.brand && f.elements.brand.value) || '').trim() || (tpScope() !== 'ALL' ? tpScope() : '')
    const platform = String((f.elements.platform && f.elements.platform.value) || 'Instagram').trim()
    const profileLink = String((f.elements.profile_link && f.elements.profile_link.value) || '').trim()
    const contactNumber = String((f.elements.contact_number && f.elements.contact_number.value) || '').trim()
    const feeRaw = String((f.elements.fee && f.elements.fee.value) || '0').trim()
    const fee = window.PortalSchema && typeof window.PortalSchema.parseIdrAmount === 'function'
      ? window.PortalSchema.parseIdrAmount(feeRaw)
      : Math.max(0, Number(feeRaw.replace(/\D/g, '')) || 0)
    const status = String((f.elements.status && f.elements.status.value) || 'Aktif').trim()
    if (!kolName) return toast('Nama KOL wajib diisi.')
    if (!brand) return toast('Pilih klien untuk data KOL ini terlebih dahulu.')
    const row = {
      id: 'kold-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
      brand,
      kol_name: kolName,
      platform,
      profile_link: profileLink,
      contact_number: contactNumber,
      fee,
      status,
      pic_email: tpCurrentEmail(),
      created_at: new Date().toISOString(),
    }
    TP.kolDetails = TP.kolDetails || []
    TP.kolDetails.unshift(row)
    if (window.SBDB && typeof window.SBDB.upsertKolDetails === 'function') {
      window.SBDB.upsertKolDetails([row]).catch(() => {})
    }
    f.reset()
    tpLog('PIC', 'DATA KOL', `Menambahkan data KOL "${kolName}" (${brand}, fee ${window.PortalSchema ? window.PortalSchema.formatIdrCurrency(fee) : fee}).`)
    tpSave(); tpRefresh(); toast(`Data KOL "${kolName}" tersimpan.`)
  } else if (k === 'chat-send') {
    const roomId = String(f.dataset.room || TP_UI.chatRoom || '#global-tim')
    const message = String((f.elements.message && f.elements.message.value) || '').trim()
    if (!message || !TP_SESS) return
    const candidates = window.PortalSchema && typeof window.PortalSchema.buildChatMentionCandidates === 'function'
      ? window.PortalSchema.buildChatMentionCandidates(TP.appUsers || [], (typeof EXT !== 'undefined' && EXT.employees) || [], typeof PIC_JOBS !== 'undefined' ? PIC_JOBS : [])
      : []
    const mentions = window.PortalSchema && typeof window.PortalSchema.extractChatMentions === 'function'
      ? window.PortalSchema.extractChatMentions(message, candidates)
      : []
    const myEmail = tpCurrentEmail()
    const myRec = (TP.appUsers || []).find((u) => u && String(u.email || '').toLowerCase() === myEmail)
    const senderPos = window.PortalSchema && typeof window.PortalSchema.positionLabelOf === 'function'
      ? window.PortalSchema.positionLabelOf(myRec || TP_SESS, TP_SESS.rbacRole || TP_SESS.id)
      : tpJobLabel()
    const payload = {
      id: 'chat-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
      room_id: roomId,
      sender_email: myEmail,
      sender_name: TP_SESS.full_name || TP_SESS.name || tpJobLabel(),
      sender_role: senderPos,
      sender_avatar: TP_SESS.avatar_url || '',
      mentions,
      message,
      created_at: new Date().toISOString(),
    }
    TP.workspaceChats = TP.workspaceChats || []
    TP.workspaceChats.push(payload)
    if (TP.workspaceChats.length > 300) TP.workspaceChats.splice(0, TP.workspaceChats.length - 300)
    if (window.SBDB && typeof window.SBDB.sendWorkspaceChat === 'function') {
      window.SBDB.sendWorkspaceChat(payload).catch(() => {})
    }
    f.elements.message.value = ''
    const tagMenu = document.getElementById('tp-chat-tag-menu')
    if (tagMenu) tagMenu.hidden = true
    tpSave(); tpRefresh()
    requestAnimationFrame(() => {
      const stream = document.getElementById('tp-chat-stream')
      if (stream) stream.scrollTop = stream.scrollHeight
      const inp = document.getElementById('tp-chat-input')
      if (inp) inp.focus({ preventScroll: true })
    })
  } else if (k === 'chat-edit-save') {
    const id = String(f.dataset.id || '').trim()
    const nextMsg = String((f.elements.message && f.elements.message.value) || '').trim()
    if (!id || !nextMsg) return
    const item = (TP.workspaceChats || []).find((m) => m.id === id)
    if (!item) return
    const candidates = window.PortalSchema && typeof window.PortalSchema.buildChatMentionCandidates === 'function'
      ? window.PortalSchema.buildChatMentionCandidates(TP.appUsers || [], (typeof EXT !== 'undefined' && EXT.employees) || [], typeof PIC_JOBS !== 'undefined' ? PIC_JOBS : [])
      : []
    const mentions = window.PortalSchema && typeof window.PortalSchema.extractChatMentions === 'function'
      ? window.PortalSchema.extractChatMentions(nextMsg, candidates)
      : []
    item.message = nextMsg
    item.mentions = mentions
    item.is_edited = true
    item.edited_at = new Date().toISOString()
    TP_UI.chatEditId = ''
    if (window.SBDB && typeof window.SBDB.updateWorkspaceChat === 'function') {
      window.SBDB.updateWorkspaceChat(id, { message: nextMsg, mentions, is_edited: true, edited_at: item.edited_at }).catch(() => {})
    }
    tpSave(); tpRefresh(); toast('Pesan chat diperbarui.')
  } else if (k === 'validasi-sign') {
    if (!TP_SESS) return
    const documentTitle = String((f.elements.document_title && f.elements.document_title.value) || '').trim()
    const documentRef = String((f.elements.document_ref && f.elements.document_ref.value) || '').trim()
    const status = String((f.elements.status && f.elements.status.value) || 'TERVALIDASI').trim()
    const note = String((f.elements.note && f.elements.note.value) || '').trim()
    if (!documentTitle) return toast('Judul dokumen atau nomor referensi wajib diisi.')
    const sigUrl = typeof window.tpGetSignaturePadDataUrl === 'function' ? window.tpGetSignaturePadDataUrl() : ''
    if (!sigUrl) return toast('Silakan bubuhkan tanda tangan di kotak kanvas terlebih dahulu.')
    const safeSig = window.PortalSchema && typeof window.PortalSchema.safeSignatureDataUrl === 'function'
      ? window.PortalSchema.safeSignatureDataUrl(sigUrl)
      : sigUrl
    if (!safeSig) return toast('Format tanda tangan tidak valid.')
    const saveStamp = async () => {
      let hash = 'MG-VAL-' + Date.now().toString(36).toUpperCase()
      try {
        if (window.crypto && window.crypto.subtle) {
          const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(documentTitle + '|' + documentRef + '|' + tpCurrentEmail() + '|' + safeSig.slice(0, 128)))
          hash = Array.from(new Uint8Array(buf)).slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase()
        }
      } catch {}
      const myPos = window.PortalSchema && typeof window.PortalSchema.positionLabelOf === 'function'
        ? window.PortalSchema.positionLabelOf(TP_SESS, TP_SESS.position_title || tpJobLabel())
        : (TP_SESS.position_title || tpJobLabel())
      const signerName = TP_SESS.full_name || TP_SESS.name || tpJobLabel()
      const stamp = window.PortalSchema && typeof window.PortalSchema.buildDocumentSignatureStamp === 'function'
        ? window.PortalSchema.buildDocumentSignatureStamp({
            signatureDataUrl: safeSig,
            signerName,
            signerRole: myPos,
            docTitle: documentTitle,
            docType: documentRef || 'Dokumen Validasi',
            existingHash: hash,
          })
        : null
      const rec = {
        id: 'val-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
        document_title: documentTitle,
        document_ref: documentRef || ('DOC/' + new Date().toISOString().slice(0, 10).replace(/-/g, '')),
        signer_email: tpCurrentEmail(),
        signer_name: signerName,
        signer_role: myPos,
        signature_data_url: safeSig,
        verification_hash: (stamp && stamp.verification_hash) || hash,
        qr_payload: (stamp && stamp.signature_qr_payload) || '',
        status,
        note,
        validated_at: new Date().toISOString(),
      }
      TP.documentValidations = TP.documentValidations || []
      TP.documentValidations.unshift(rec)
      TP.userSignatures = Array.isArray(TP.userSignatures) ? TP.userSignatures : []
      const myEmail = tpCurrentEmail()
      const hasAnyMine = TP.userSignatures.some((s) => s && String(s.owner_email || '').toLowerCase() === myEmail)
      if (!hasAnyMine) {
        const libSig = {
          id: 'sig-' + Date.now().toString(36),
          owner_email: myEmail,
          label: 'TTD Utama',
          signer_name: signerName,
          signer_role: myPos,
          signature_data_url: safeSig,
          is_default: true,
          created_at: rec.validated_at,
          updated_at: rec.validated_at,
        }
        TP.userSignatures.unshift(libSig)
        if (window.SBDB && typeof window.SBDB.saveUserSignature === 'function') {
          await window.SBDB.saveUserSignature(libSig).catch(() => {})
        }
      }
      try {
        if (tpCurrentEmail()) localStorage.setItem('muda_saved_sig_' + tpCurrentEmail(), safeSig)
        if (TP_SESS.id) localStorage.setItem('muda_saved_sig_' + TP_SESS.id, safeSig)
      } catch {}
      if (window.SBDB && typeof window.SBDB.saveDocumentValidation === 'function') {
        await window.SBDB.saveDocumentValidation(rec).catch(() => {})
      }
      tpLog('PIC', 'VALIDASI TTD', `${rec.signer_name} memvalidasi "${rec.document_title}" (${rec.verification_hash}).`)
      tpSave(); tpRefresh(); toast(`Dokumen "${rec.document_title}" tervalidasi QR (${rec.verification_hash}).`)
    }
    saveStamp()
  }
})
/* Seret & lepas jadwal (Google Calendar style) */
document.addEventListener('dragstart', (e) => {
  const t = e.target.closest && e.target.closest('[data-tp-drag]')
  if (!t) return
  if (tpIsPicSubmissionLocked() || !(tpCan('kalender') || tpCan('live') || tpCan('konten'))) { e.preventDefault(); return }
  e.dataTransfer.setData('text/plain', t.dataset.tpDrag)
  e.dataTransfer.effectAllowed = 'move'
  t.classList.add('is-drag')
})
document.addEventListener('dragend', (e) => { const t = e.target.closest && e.target.closest('[data-tp-drag]'); t && t.classList.remove('is-drag') })
document.addEventListener('dragover', (e) => {
  const d = e.target.closest && e.target.closest('[data-tp-day]')
  if (!d || tpIsPicSubmissionLocked() || !(tpCan('kalender') || tpCan('live') || tpCan('konten'))) return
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
