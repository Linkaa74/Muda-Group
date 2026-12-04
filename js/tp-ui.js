/* =========================================================
   PORTAL TRANSPARANSI v5 — Dashboard per jabatan
   - Setiap PIC punya halaman dashboard sendiri (data miliknya).
   - Direktur melihat semua. Klien melihat brand sendiri.
   - Kalender interaktif (kiri) + detail tanggal (kanan).
   - Tabel dengan pager 1-5 dan panah.
   - Halaman Pengaturan: tulisan, huruf, warna, kontras, dan baris.
   - Asisten bantuan: alur kerja, arti tombol, tanya-jawab, bagikan.
   ========================================================= */

Object.assign(ICONS, {
  Share2: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.6" x2="15.4" y1="13.5" y2="17.5"/><line x1="15.4" x2="8.6" y1="6.5" y2="10.5"/>',
  Copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  Compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
  LogOut: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
  MessageCircle: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  ShoppingBag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  MousePointerClick: '<path d="m9 9 5 12 1.8-5.2L21 14Z"/><path d="M7.2 2.2 8 5.1"/><path d="m5.1 8-2.9-.8"/><path d="M14 4.1 12 6"/><path d="m6 12-1.9 2"/>',
  Settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
})

/* ---------- Preferensi pengguna (disimpan di browser) ---------- */
const TP_PREF_DEFAULT = { size: 'md', font: 'jakarta', accent: 'tua', look: 'standar', contrast: 'off', density: 'nyaman', rows: 10, nama: '', start: 'ringkasan', motion: 'normal' }
const TP_PREF_KEY = 'tp_prefs'
let TP_PREFS = (() => {
  let p = {}
  try { p = JSON.parse(localStorage.getItem(TP_PREF_KEY) || '{}') } catch (e) { p = {} }
  const legacy = localStorage.getItem('tp_size')
  if (legacy && !p.size) p.size = legacy === 'lg' ? 'lg' : 'md'
  return { ...TP_PREF_DEFAULT, ...p }
})()
function tpSavePrefs() { try { localStorage.setItem(TP_PREF_KEY, JSON.stringify(TP_PREFS)) } catch (e) { /* abaikan */ } }
const tpPageSize = () => Number(TP_PREFS.rows) || 10
const tpPrefAttrs = () => `data-size="${TP_PREFS.size}" data-font="${TP_PREFS.font}" data-accent="${TP_PREFS.accent}" data-contrast="${TP_PREFS.contrast}" data-density="${TP_PREFS.density}" data-motion="${TP_PREFS.motion}"`
function tpApplyPrefs() {
  const root = $('#tp-root')
  if (root) ['size', 'font', 'accent', 'contrast', 'density', 'motion'].forEach((k) => { root.dataset[k] = TP_PREFS[k] })
  const fs = { md: '16px', lg: '18px', xl: '21px' }[TP_PREFS.size] || '16px'
  document.documentElement.style.fontSize = document.body.classList.contains('tp-mode') ? fs : ''
  if (typeof applyLook === 'function') applyLook()
}

/* ---------- Navigasi per jabatan ---------- */
const TP_TITLES = { ringkasan: 'Dashboard', konten: 'Laporan Konten', live: 'Laporan Live', kol: 'KOL per Produk', kalender: 'Kalender Posting', risiko: 'Risiko & Insiden', performa: 'Performa Brand', livetalent: 'Analisis Live Talent', riwayat: 'Riwayat', pengaturan: 'Pengaturan' }
const TP_NAV_ICON = { ringkasan: 'LayoutDashboard', konten: 'Image', live: 'Radio', kol: 'Users', kalender: 'Calendar', risiko: 'ShieldCheck', performa: 'TrendingUp', livetalent: 'Video', riwayat: 'Clock', pengaturan: 'Settings' }
const TP_NAV_BY_ROLE = {
  direktur: ['ringkasan', 'konten', 'live', 'kol', 'performa', 'risiko', 'riwayat'],
  manajer: ['ringkasan', 'kalender', 'performa', 'risiko', 'riwayat'],
  pic_konten: ['ringkasan', 'konten', 'performa', 'riwayat'],
  pic_live: ['ringkasan', 'live', 'risiko', 'livetalent', 'performa', 'riwayat'],
  pic_kol: ['ringkasan', 'kol', 'performa', 'riwayat'],
  pic_desain: ['ringkasan', 'performa', 'riwayat'],
  klien: ['ringkasan', 'konten', 'live', 'kol', 'risiko', 'riwayat'],
}
const TP_NAV_GROUPS = [
  ['Menu utama', ['ringkasan']],
  ['Laporan', ['konten', 'live', 'kol', 'kalender']],
  ['Analisis', ['performa', 'livetalent']],
  ['Pengawasan', ['risiko', 'riwayat']],
]
const tpNavIds = () => [...(TP_NAV_BY_ROLE[tpRoleKey()] || []), 'pengaturan']
const tpNavVisible = (id) => tpNavIds().includes(id)
const tpRoleKey = () => (tpIsKlien() ? 'klien' : TP_SESS ? TP_SESS.id : '')
const tpIsDirektur = () => !!TP_SESS && TP_SESS.id === 'direktur'

/* ---------- Komponen kecil ---------- */
const tpStatCard = (tone, label, value, sub, icon, tab) => `
  <button type="button" class="tp-stat tp-stat--${tone}" data-tp-act="tab" data-id="${tab}">
    <span class="tp-stat-ic" aria-hidden="true">${ic(icon, 54)}</span>
    <span class="tp-stat-l">${label}</span>
    <span class="tp-stat-v">${value}</span>
    <span class="tp-stat-s">${sub}</span>
  </button>`
/* Pager: tampil 5 nomor per blok. Panah ‹ › dan tombol Berikutnya untuk pindah. */
function tpPager(total, page) {
  const size = tpPageSize()
  const pages = Math.max(1, Math.ceil(total / size))
  if (pages <= 1) return ''
  const start = Math.floor((page - 1) / 5) * 5 + 1
  const end = Math.min(pages, start + 4)
  const nums = []
  for (let i = start; i <= end; i++) nums.push(i)
  return `<nav class="tp-pager" aria-label="Halaman tabel">
    <button type="button" class="tp-pg tp-pg--arrow" data-tp-act="pg" data-id="${page - 1}" ${page <= 1 ? 'disabled' : ''} aria-label="Halaman sebelumnya">‹</button>
    ${nums.map((n) => `<button type="button" class="tp-pg${n === page ? ' is-on' : ''}" data-tp-act="pg" data-id="${n}" ${n === page ? 'aria-current="page"' : ''} aria-label="Halaman ${n}">${n}</button>`).join('')}
    <button type="button" class="tp-pg tp-pg--arrow" data-tp-act="pg" data-id="${page + 1}" ${page >= pages ? 'disabled' : ''} aria-label="Halaman berikutnya">›</button>
    <button type="button" class="tp-pg tp-pg--text" data-tp-act="pg" data-id="${page + 1}" ${page >= pages ? 'disabled' : ''}>Berikutnya</button>
    <span class="tp-pg-info">Hal. ${page} dari ${pages}</span>
  </nav>`
}
function tpPageSlice(rows) {
  const size = tpPageSize()
  const pages = Math.max(1, Math.ceil(rows.length / size))
  const page = Math.min(Math.max(1, TP_UI.pg || 1), pages)
  TP_UI.pg = page
  return { page, items: rows.slice((page - 1) * size, page * size) }
}
const tpBtn = (act, label, icon, attrs = '', tone = 'ghost') => `<button type="button" class="tp-ib tp-ib--${tone}" data-tp-act="${act}" ${attrs}>${ic(icon, 16)}<span>${label}</span></button>`
/* Tombol aksi per baris: teks + ikon */
function tpRowActions(col, item) {
  const mod = TP_MOD[col], n = tpThreadCount(mod, item.id), open = tpThreadOpen(mod, item.id)
  const at = `data-col="${col}" data-id="${esc(item.id)}"`
  const out = [tpBtn('view', 'Lihat', 'Eye', at, 'view')]
  if (item.isLocked) {
    out.push(`<span class="tp-ib tp-ib--lock">${ic('Lock', 16)}<span>Terkunci</span></span>`)
  } else {
    if (tpCan(TP_EDIT_CAP[col])) {
      out.push(tpBtn('edit', 'Ubah', 'Pencil', at, 'edit'))
      out.push(tpBtn('delete', 'Hapus', 'Trash2', at, 'bad'))
    } else if (tpCan('client') && TP_CLIENT_COLS.includes(col)) {
      out.push(tpBtn('edit', 'Arahan', 'Pencil', at, 'edit'))
    }
    if (tpCan('approve') && item.status !== 'scheduled') out.push(tpBtn('approve', 'Setujui & kunci', 'Lock', at, 'ok'))
  }
  out.push(tpBtn('discuss', `Diskusi (${n})${open ? ' •' : ''}`, 'MessageSquare', `data-mod="${mod}" data-id="${esc(item.id)}"`, 'ghost'))
  return `<div class="tp-row-actions">${out.join('')}</div>`
}
const tpToolbar = (items) => `<div class="tp-toolbar2">${items.join('')}</div>`
const tpPrimary = (act, label, icon, attrs = '') => `<button type="button" class="tp-btn tp-btn--primary" data-tp-act="${act}" ${attrs}>${ic(icon, 18)} ${label}</button>`
const tpSecondary = (act, label, icon, attrs = '') => `<button type="button" class="tp-btn tp-btn--ghost" data-tp-act="${act}" ${attrs}>${ic(icon, 18)} ${label}</button>`
const tpFileBtn = (kind, label) => `<label class="tp-btn tp-btn--ghost tp-file">${ic('FileUp', 18)} ${label}<input type="file" class="tp-sr" accept=".xlsx,.xls,.csv" data-tp-import="${kind}"></label>`

/* ---------- Kerangka: sidebar + konten ---------- */
function tpShell() {
  const ids = tpNavIds()
  if (!ids.includes(TP_UI.tab)) TP_UI.tab = 'ringkasan'
  const klien = tpIsKlien()
  const who = TP_PREFS.nama || (klien ? (TP_SESS.brand || 'Klien') : tpJobLabel())
  const role = klien ? 'Klien · Brand Owner' : tpJobLabel()
  const initials = who.split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase()
  const item = (id) => `<button type="button" class="tp-tab tp-nav-item" id="tab-${id}" aria-selected="${TP_UI.tab === id}" ${TP_UI.tab === id ? 'aria-current="page"' : ''} data-tp-act="tab" data-id="${id}">${ic(TP_NAV_ICON[id], 18)}<span>${TP_TITLES[id]}</span></button>`
  const groups = TP_NAV_GROUPS.map(([g, list]) => {
    const items = list.filter((id) => ids.includes(id)).map(item).join('')
    return items ? `<p class="tp-nav-h">${g}</p>${items}` : ''
  }).join('')
  const h = TP_HIST[TP_SESS.id] || { undo: [], redo: [] }
  const panels = { ...(typeof TP_EXT_PANELS !== 'undefined' ? TP_EXT_PANELS : {}), ringkasan: tpPanelHome, materi: tpPanelMateri, konten: tpPanelKonten, video: tpPanelVideo, live: tpPanelLive, kol: tpPanelKol, kalender: tpPanelKalender, aset: tpPanelAset, template: tpPanelTemplate, risiko: tpPanelRisk, performa: () => tpPanelAnalysis('performa'), livetalent: () => tpPanelAnalysis('live'), portofolio: () => tpPanelAnalysis('portofolio'), riwayat: tpPanelLog, pengaturan: tpPanelPengaturan }
  return `
  <div class="tp-app">
    <aside class="tp-side" id="tp-side" aria-label="Menu utama">
      <div class="tp-brand">${ic('Sparkles', 22)}<span>Sistem Transparansi</span></div>
      <div class="tp-user"><span class="tp-avatar" aria-hidden="true">${esc(initials)}</span>
        <div><strong>${esc(who)}</strong><small>${esc(role)}</small></div></div>
      <nav class="tp-nav" aria-label="Navigasi dashboard">${groups}</nav>
      <div class="tp-side-foot">
        ${item('pengaturan')}
        <a class="tp-nav-item" href="#/peran">${ic('ArrowLeftRight', 18)}<span>Ganti peran</span></a>
        <button type="button" class="tp-nav-item" data-tp-act="logout">${ic('LogOut', 18)}<span>Keluar</span></button>
      </div>
    </aside>
    <div class="tp-col">
      <header class="tp-top">
        <button type="button" class="tp-menu-btn" data-tp-act="menu" aria-controls="tp-side" aria-expanded="false">${ic('Menu', 22)}<span>Menu</span></button>
        <p class="tp-crumb">${esc(role)} <span aria-hidden="true">/</span> <strong>${TP_TITLES[TP_UI.tab]}</strong></p>
        <div class="tp-top-r">
          <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="help-ai">${ic('Sparkles', 16)} Panduan AI</button>
          ${klien ? '' : '<button type="button" class="tp-btn tp-btn--primary tp-btn--sm" data-tp-act="invoice">' + ic('Printer', 16) + ' Cetak invoice</button>'}
          <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="undo" ${h.undo.length ? '' : 'disabled'}>${ic('Undo2', 16)} Batalkan (${h.undo.length})</button>
          <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="redo" ${h.redo.length ? '' : 'disabled'}>${ic('Redo2', 16)} Ulangi (${h.redo.length})</button>
        </div>
      </header>
      <main class="tp-content" id="tp-panel">
        <p class="tp-page-kicker">${TP_UI.tab === 'ringkasan' ? 'Dashboard ' + esc(klien ? 'klien' : tpJobLabel()) : 'Halaman ' + TP_TITLES[TP_UI.tab]}</p>
        ${((typeof TP_EXT_NOFILTER !== 'undefined' && TP_EXT_NOFILTER.includes(TP_UI.tab)) || ['pengaturan', 'performa', 'livetalent', 'kalender', 'template'].includes(TP_UI.tab)) ? '' : tpGlobalFilters()}
        ${panels[TP_UI.tab]()}
      </main>
    </div>
  </div>`
}

/* ---------- Dashboard per jabatan ---------- */
function tpPanelHome() {
  if (tpRoleKey() === 'pic_live') return tpPanelDashLive()
  if (tpRoleKey() === 'pic_mc') return tpPanelMcHome()
  const showKonten = tpNavVisible('konten'), showLive = tpNavVisible('live'), showKol = tpNavVisible('kol')
  const showCal = tpNavVisible('kalender'), showRisk = tpNavVisible('risiko'), showAset = tpNavVisible('aset')
  const pending = [...TP.liveSessions, ...TP.postMetrics, ...TP.kolCampaigns].filter((x) => !x.isDeleted && !x.isLocked && x.status === 'recap' && tpBrandOk(x) && tpMayView(x)).length
  const cards = []
  if (showKonten) cards.push(tpStatCard('blue1', 'Laporan Konten', tpNum(tpPosts('cur').length), 'unggahan periode ini', 'Image', 'konten'))
  if (showLive) cards.push(tpStatCard('blue2', 'Laporan Live', tpNum(tpLive('cur').length), 'siaran periode ini', 'Radio', 'live'))
  if (showKol) cards.push(tpStatCard('blue3', 'KOL per Produk', tpNum(tpKol('cur').length), 'kampanye periode ini', 'Users', 'kol'))
  if (showAset) cards.push(tpStatCard('blue1', 'Aset desain', tpNum(TP.designAssets.filter((d) => !d.isDeleted && tpMayView(d) && tpBrandOk(d)).length), 'aset yang tercatat', 'Image', 'aset'))
  if (showCal) {
    const up = TP.scheduledPosts.filter((s) => !s.isDeleted && tpMayView(s) && s.status !== 'tayang' && s.date >= tpIso(new Date())).length
    cards.push(tpStatCard('blue2', 'Kalender posting', tpNum(up), 'jadwal mendatang', 'Calendar', 'kalender'))
  }
  if (showRisk) cards.push(tpStatCard('blue3', 'Status akun', TP_RISK[TP.accountRisk.level].label, 'kesehatan akun saat ini', 'ShieldCheck', 'risiko'))
  if (!showCal && (showKonten || showLive || showKol)) cards.push(tpStatCard('blue1', 'Menunggu persetujuan', tpNum(pending), tpIsKlien() ? 'laporan perlu Anda tinjau' : 'laporan belum dikunci klien', 'Clock', showRisk ? 'risiko' : 'konten'))
  return `
  <div class="tp-stats-row">${cards.join('') || tpEmpty('Belum ada ringkasan untuk jabatan ini.')}</div>
  ${tpAlertList()}
  ${tpRoleExtra()}
  ${tpHomeSlider()}
  ${tpHelp([['Kartu ringkasan', 'Angka singkat. Ketuk kartu untuk membuka halaman detailnya.'], ['Fokus saya', 'Daftar tugas pribadi di browser ini. Centang saat selesai.'], ['Terkunci', 'Laporan sudah disetujui klien dan tidak bisa diubah lagi.']])}`
}
function tpAlertList() {
  const items = []
  const u = tpUnresolved().length
  if (u) items.push(`<li><button type="button" class="tp-alert-row" data-tp-act="open-unresolved">${ic('MessageSquare', 18)} ${u} diskusi belum selesai</button></li>`)
  const j = TP.incidentTickets.filter((x) => tpMayView(x) && x.handoverRequested && !x.handoverApprovedByClient).length
  if (j && tpNavVisible('risiko')) items.push(`<li><button type="button" class="tp-alert-row tp-alert-row--bad" data-tp-act="tab" data-id="risiko">${ic('ShieldCheck', 18)} ${j} pengajuan jeda platform ${tpIsKlien() ? 'menunggu Anda' : 'menunggu klien'}</button></li>`)
  if (!items.length) return ''
  return `<section class="tp-card tp-alerts" aria-label="Perlu perhatian"><h2 class="tp-h3">Perlu perhatian</h2><ul>${items.join('')}</ul></section>`
}

/* ---------- Laporan Konten ---------- */
function tpPanelKonten() {
  const fmt = TP_UI.fmt
  const rows = tpPosts('cur', fmt), prev = tpPosts('prev', fmt)
  const list = tpPostList(fmt)
  const { page, items } = tpPageSlice(list)
  const size = tpPageSize()
  const seg = TP_FORMATS.map((f) => `<button type="button" class="tp-seg" role="tab" aria-selected="${f === fmt}" data-tp-act="fmt" data-id="${esc(f)}">${f}</button>`).join('')
  const tools = []
  if (tpCan('konten')) tools.push(tpPrimary('new', 'Tambah unggahan', 'Plus', 'data-col="postMetrics"'), tpFileBtn('konten', 'Impor Excel'))
  if (tpCan('export')) tools.push(tpSecondary('export', 'Unduh Excel', 'Download', 'data-id="konten"'))
  if (tpCan('konten')) tools.push(tpSecondary('template', 'Template', 'FileUp', 'data-id="konten"'))
  const tableRows = items.map((p, i) => `<tr><td>${(page - 1) * size + i + 1}</td><td>${tpDayShort(p.date)}</td><td>${esc(p.brand)}</td><td>${esc(p.platform)}</td><td class="tp-wrapcell">${esc(p.title)}</td><td>${tpNum(p.views)}</td><td>${tpNum(p.likes)}</td><td>${tpNum(p.comments)}</td><td>${tpNum(p.shares)}</td><td>${fmt === 'Video' ? tpNum(p.subscribes) : '—'}</td><td>${tpRate(tpEr([p]))}</td><td>${tpRowActions('postMetrics', p)}</td></tr>`)
  return `
  ${tools.length ? tpToolbar(tools) : ''}
  <div class="tp-seg-wrap" role="tablist" aria-label="Jenis unggahan">${seg}</div>
  <div class="tp-stats-row tp-stats-row--3">
    ${tpStatCard('blue1', 'Unggahan ' + fmt, tpNum(rows.length), tpChange(rows.length, prev.length, 'pct').txt, 'Image', 'konten')}
    ${tpStatCard('blue2', 'Total views', tpCompact(tpSumBy(rows, 'views')), 'dibanding periode sebelumnya', 'Eye', 'konten')}
    ${tpStatCard('blue3', 'Engagement', tpRate(tpEr(rows)), 'like + comment + share dibanding views', 'Share2', 'konten')}
  </div>
  <section class="tp-card tp-table-card">
    <div class="tp-table-head"><h2 class="tp-section-t">Daftar unggahan ${fmt}</h2><p class="tp-hint">${tpNum(list.length)} unggahan</p></div>
    ${list.length ? `<div class="tp-table-wrap"><table class="tp-table tp-table--main"><thead><tr><th>No</th><th>Tanggal</th><th>Brand</th><th>Platform</th><th>Judul</th><th>Views</th><th>Like</th><th>Comment</th><th>Share</th><th>Subscribe</th><th>Engagement</th><th>Tindakan</th></tr></thead><tbody>${tableRows.join('')}</tbody></table></div>${tpPager(list.length, page)}` : tpEmpty('Belum ada unggahan ' + fmt + ' pada brand ini.')}
  </section>
  <details class="tp-fold"><summary>${ic('BarChart3', 18)} Lihat grafik peningkatan followers</summary>
    <section class="tp-card"><p class="tp-hint" style="margin-bottom:.6rem">Followers brand di akhir setiap bulan.</p>${tpFollowersChart()}
    ${tpCan('followers') ? `<div style="margin-top:.8rem">${tpSecondary('followers', 'Catat followers bulan ini', 'Plus')}</div>` : ''}</section>
  </details>`
}

/* ---------- Laporan Live ---------- */
function tpPanelLive() {
  const cur = tpAggLive(tpLive('cur'))
  const list = tpLiveList()
  const { page, items } = tpPageSlice(list)
  const size = tpPageSize()
  const tools = []
  if (tpCan('live')) tools.push(tpPrimary('new', 'Tambah siaran', 'Plus', 'data-col="liveSessions"'), tpFileBtn('live', 'Impor Excel'))
  if (tpCan('export')) tools.push(tpSecondary('export', 'Unduh Excel', 'Download', 'data-id="live"'))
  if (tpCan('live')) tools.push(tpSecondary('template', 'Template', 'FileUp', 'data-id="live"'))
  const tableRows = items.map((s, i) => `<tr><td>${(page - 1) * size + i + 1}</td><td>${tpDayShort(s.date)}</td><td>${esc(s.brand)}</td><td>${esc(s.platform)}</td><td>${tpNum(s.views)}</td><td>${tpNum(s.productClicks)}</td><td>${tpNum(s.orders)}</td><td>${s.hasIncident ? tpChip('warn', 'AlertTriangle', 'Ada') : '—'}</td><td>${tpRowActions('liveSessions', s)}</td></tr>`)
  return `
  ${tools.length ? tpToolbar(tools) : ''}
  <div class="tp-filters" style="margin-bottom:1rem">
    <label>Platform live
      <select id="tp-f-platform" data-tp-filter="platform">
        ${[['ALL', 'Semua platform'], ...TP_LIVE_PLAT.map((p) => [p, p])].map(([v, l]) => `<option value="${esc(v)}" ${TP_UI.platform === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}
      </select></label>
  </div>
  <div class="tp-stats-row tp-stats-row--3">
    ${tpStatCard('blue1', 'Total penonton', tpCompact(cur.views), tpChange(cur.views, tpAggLive(tpLive('prev')).views, 'pct').txt, 'Eye', 'live')}
    ${tpStatCard('blue2', 'Klik produk', tpCompact(cur.clicks), 'penonton yang membuka produk', 'MousePointerClick', 'live')}
    ${tpStatCard('blue3', 'Pesanan', tpCompact(cur.orders), 'pesanan dari siaran', 'ShoppingBag', 'live')}
  </div>
  <section class="tp-card tp-table-card">
    <div class="tp-table-head"><h2 class="tp-section-t">Daftar siaran</h2><p class="tp-hint">${tpNum(list.length)} siaran</p></div>
    ${list.length ? `<div class="tp-table-wrap"><table class="tp-table tp-table--main"><thead><tr><th>No</th><th>Tanggal</th><th>Brand</th><th>Platform</th><th>Penonton</th><th>Klik produk</th><th>Pesanan</th><th>Insiden</th><th>Tindakan</th></tr></thead><tbody>${tableRows.join('')}</tbody></table></div>${tpPager(list.length, page)}` : tpEmpty('Belum ada siaran pada filter ini.')}
  </section>
  <details class="tp-fold"><summary>${ic('BarChart3', 18)} Lihat grafik dan corong penjualan</summary>
    <section class="tp-card tp-charts" style="margin-top:0"><div>${tpLineChart()}</div><div>${tpFunnelHtml()}</div></section>
  </details>`
}

/* ---------- Kalender interaktif: kiri = bulan, kanan = detail tanggal ---------- */
function tpPanelKalender() {
  const m = TP_UI.calMonth
  const first = new Date(m + '-01T00:00:00')
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const lead = (first.getDay() + 6) % 7
  const items = tpCalItems(m)
  const byDay = {}
  items.forEach((s) => { (byDay[s.date] ||= []).push(s) })
  const todayIso = tpIso(new Date())
  if (!TP_UI.calDay || TP_UI.calDay.slice(0, 7) !== m) TP_UI.calDay = m === todayIso.slice(0, 7) ? todayIso : m + '-01'
  const sel = TP_UI.calDay
  const head = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => `<div class="tp-cal-h" role="columnheader">${d}</div>`).join('')
  let cells = ''
  for (let i = 0; i < lead; i++) cells += '<div class="tp-cal-d tp-cal-out" aria-hidden="true"></div>'
  for (let d = 1; d <= days; d++) {
    const iso = `${m}-${String(d).padStart(2, '0')}`
    const list = byDay[iso] || []
    const cls = ['tp-cal-day', iso === sel ? 'is-sel' : '', iso === todayIso ? 'is-today' : ''].join(' ')
    cells += `<button type="button" class="${cls}" data-tp-day="${iso}" data-tp-act="cal-day" data-id="${iso}" aria-pressed="${iso === sel}" aria-label="${tpDayLong(iso)}, ${list.length} jadwal">
      <span class="tp-cal-n">${d}</span>
      <span class="tp-cal-dots" aria-hidden="true">${list.slice(0, 3).map((s) => `<span class="tp-dot2 tp-dot2--${s.status}"></span>`).join('')}${list.length > 3 ? `<small>+${list.length - 3}</small>` : ''}</span>
    </button>`
  }
  const dayItems = byDay[sel] || []
  const detail = dayItems.length ? dayItems.map((s) => {
    const isKol = s._col === 'kolCampaigns'
    const matChip = isKol ? '' : (s.material
      ? tpChip('ok', 'Check', 'Materi: ' + esc(s.material.name))
      : tpChip('warn', 'AlertTriangle', 'Materi belum diunggah'))
    const acts = isKol
      ? `${tpBtn('view', 'Lihat', 'Eye', `data-col="kolCampaigns" data-id="${esc(s.id)}"`)}<span class="tp-hint">Diatur di menu KOL per Produk.</span>`
      : `${tpBtn('edit', 'Ubah', 'Pencil', `data-col="scheduledPosts" data-id="${esc(s.id)}"`)}
        <form class="tp-move" data-tp-form="move" data-id="${esc(s.id)}">
          <label class="tp-sr" for="mv-${esc(s.id)}">Pindahkan ke tanggal lain</label>
          <input type="date" id="mv-${esc(s.id)}" name="date" value="${s.date}" class="tp-input" style="min-height:2.3rem;width:auto">
          <button type="submit" class="tp-ib tp-ib--ghost">${ic('ArrowLeftRight', 16)}<span>Pindahkan</span></button>
        </form>`
    return `
    <li class="tp-cal-item">
      <div class="tp-cal-item-h"><strong>${esc(s.time || 'Tanpa jam')}</strong> ${tpChip(s.status === 'tayang' ? 'ok' : s.status === 'terjadwal' ? 'info' : 'mute', '', TP_CAL_STATUS[s.status])}</div>
      <p class="tp-cal-item-t">${esc(s.title)}</p>
      <p class="tp-hint">${esc(s.brand)} · ${esc(s.format)} · ${esc(s.platform)}</p>
      ${matChip ? `<div style="margin:.3rem 0">${matChip}</div>` : ''}
      <div class="tp-row-actions">${tpCan('kalender') || isKol ? acts : ''}</div>
      ${isKol ? '' : tpAccBlock(s)}
    </li>`
  }).join('') : ''
  return `
  <div class="tp-cal-layout">
    <section class="tp-card tp-cal-left" aria-labelledby="cal-h">
      <div class="tp-cal-nav">
        <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="cal-prev" aria-label="Bulan sebelumnya">${ic('ChevronLeft', 18)}</button>
        <h2 id="cal-h" class="tp-section-t" aria-live="polite">${first.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</h2>
        <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="cal-next" aria-label="Bulan berikutnya">${ic('ChevronRight', 18)}</button>
        <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="cal-today">Hari ini</button>
      </div>
      <div class="tp-cal-scroll"><div class="tp-cal" role="grid" aria-label="Kalender bulan ini">
        <div class="tp-cal-row" role="row">${head}</div>
        <div class="tp-cal-grid">${cells}</div>
      </div></div>
      <p class="tp-hint" style="margin-top:.7rem">Ketuk tanggal untuk melihat jadwal di sebelah kanan. Titik berwarna menunjukkan jumlah jadwal.</p>
    </section>
    <aside class="tp-card tp-cal-right" aria-labelledby="day-h">
      <p class="tp-kicker-sm">Tanggal dipilih</p>
      <h2 id="day-h" class="tp-section-t">${tpDayLong(sel)}</h2>
      <p class="tp-hint" style="margin:.2rem 0 .8rem">${dayItems.length ? tpNum(dayItems.length) + ' jadwal' : 'Belum ada jadwal di tanggal ini'}</p>
      ${dayItems.length ? `<ul class="tp-cal-list">${detail}</ul>` : ''}
      ${tpCan('kalender') ? `<div style="margin-top:.8rem">${tpPrimary('new', 'Tambah jadwal di tanggal ini', 'Plus', `data-col="scheduledPosts" data-id="" data-day="${sel}"`)}</div>` : ''}
      ${tpHelp([['Cara memindahkan', 'Pilih tanggal, lalu isi tanggal baru di kolom Pindahkan dan tekan tombolnya.'], ['Status', 'Draf belum pasti tayang. Terjadwal akan tayang sesuai jam. Sudah tayang berarti sudah dipublikasikan.']])}
    </aside>
  </div>`
}

/* ---------- Analisis (Performa Brand & Analisis Live Talent) di dalam dashboard ---------- */
function tpPanelAnalysis(kind) {
  const html = picSection(kind).replace(/<section class="bg-gradient-to-b[\s\S]*?<\/section>/, '')
  if (kind !== 'portofolio') return html
  return `<div class="pic-compact">
    <div class="pic-tools" role="toolbar" aria-label="Unduh laporan cakupan">
      <button type="button" data-act="pic-export" class="pic-btn">Unduh Excel</button>
      <button type="button" data-tp-act="pic-print" class="pic-btn pic-btn--ghost">Cetak / simpan PDF</button>
    </div>${html}</div>`
}
function tpAnalysisPage(slug) {
  TP_UI.tab = slug === 'performa' ? 'performa' : slug === 'portofolio' ? 'portofolio' : 'livetalent'
  return tpDashboard()
}

/* ---------- Pengaturan ---------- */
function tpPanelPengaturan() {
  const opt = (name, value, label, current) => `<label class="tp-opt"><input type="radio" name="${name}" value="${value}" data-tp-pref="${name}" ${String(current) === String(value) ? 'checked' : ''}><span>${label}</span></label>`
  const navAll = tpNavIds().filter((id) => id !== 'pengaturan')
  return `
  <div class="tp-set">
    <section class="tp-card tp-set-card" aria-labelledby="s-text">
      <h2 id="s-text" class="tp-section-t">Tulisan & tampilan</h2>
      <p class="tp-hint">Perubahan langsung berlaku. Tidak perlu tekan Simpan.</p>
      <fieldset class="tp-fs"><legend>Ukuran tulisan</legend>
        ${opt('size', 'md', 'Biasa', TP_PREFS.size)}${opt('size', 'lg', 'Besar', TP_PREFS.size)}${opt('size', 'xl', 'Sangat besar', TP_PREFS.size)}
      </fieldset>
      <fieldset class="tp-fs"><legend>Jenis huruf</legend>
        ${opt('font', 'jakarta', 'Plus Jakarta & DM Sans (standar)', TP_PREFS.font)}${opt('font', 'rounded', 'Plus Jakarta Bold (tebal)', TP_PREFS.font)}${opt('font', 'sys', 'Sistem (Sans-serif)', TP_PREFS.font)}
      </fieldset>
      <fieldset class="tp-fs"><legend>Kontras</legend>
        ${opt('contrast', 'off', 'Normal', TP_PREFS.contrast)}${opt('contrast', 'on', 'Kontras tinggi', TP_PREFS.contrast)}
      </fieldset>
    </section>
    <section class="tp-card tp-set-card" aria-labelledby="s-col">
      <h2 id="s-col" class="tp-section-t">Warna & tata letak</h2>
      <fieldset class="tp-fs"><legend>Warna aksen biru</legend>
        ${opt('accent', 'tua', 'Navy Ink (standar)', TP_PREFS.accent)}${opt('accent', 'laut', 'Biru laut', TP_PREFS.accent)}${opt('accent', 'langit', 'Biru azure', TP_PREFS.accent)}
      </fieldset>
      <fieldset class="tp-fs"><legend>Kepadatan tabel</legend>
        ${opt('density', 'nyaman', 'Lega (mudah dibaca)', TP_PREFS.density)}${opt('density', 'ringkas', 'Ringkas (lebih banyak baris)', TP_PREFS.density)}
      </fieldset>
      <fieldset class="tp-fs"><legend>Baris per halaman</legend>
        ${opt('rows', 5, '5 baris', TP_PREFS.rows)}${opt('rows', 10, '10 baris', TP_PREFS.rows)}${opt('rows', 20, '20 baris', TP_PREFS.rows)}
      </fieldset>
      <fieldset class="tp-fs"><legend>Animasi</legend>
        ${opt('motion', 'normal', 'Normal', TP_PREFS.motion)}${opt('motion', 'kurang', 'Kurangi animasi', TP_PREFS.motion)}
      </fieldset>
    </section>
    <section class="tp-card tp-set-card" aria-labelledby="s-pers">
      <h2 id="s-pers" class="tp-section-t">Personalisasi</h2>
      <div class="tp-field"><label for="set-nama">Nama panggilan (tampil di menu)</label>
        <input id="set-nama" class="tp-input" data-tp-pref-text="nama" value="${esc(TP_PREFS.nama)}" maxlength="40" placeholder="Contoh: Bu Rina"></div>
      <div class="tp-field"><label for="set-start">Halaman yang dibuka pertama kali</label>
        <select id="set-start" class="tp-input" data-tp-pref-text="start">
          ${navAll.map((id) => `<option value="${id}" ${TP_PREFS.start === id ? 'selected' : ''}>${TP_TITLES[id]}</option>`).join('')}
        </select></div>
      <div class="tp-form-actions" style="justify-content:flex-start">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="pref-reset">${ic('RotateCcw', 18)} Kembalikan ke pengaturan awal</button>
      </div>
    </section>
  </div>`
}

/* ---------- KOL per produk: perbandingan ringkas + rincian dalam slide ---------- */
const TP_KOL_TOP = 5
function tpPanelKol() {
  const scope = TP.kolCampaigns.filter((k) => !k.isDeleted && tpBrandOk(k) && tpMayView(k))
  const products = [...new Set(scope.map((k) => k.productName))].sort()
  if (TP_UI.product !== 'ALL' && !products.includes(TP_UI.product)) TP_UI.product = 'ALL'
  TP_UI.kolStatus = TP_UI.kolStatus || 'ALL'
  TP_UI.kolPrio = TP_UI.kolPrio || 'ALL'
  TP_UI.kolQ = TP_UI.kolQ || ''
  TP_UI.kolSlide = TP_UI.kolSlide || 0
  const q = TP_UI.kolQ.trim().toLowerCase()
  const match = (k) => !q || [k.kreator, k.kolName, k.productName].some((x) => String(x || '').toLowerCase().includes(q))
  const all = tpKol('cur').sort((a, b) => b.views - a.views)
  const rows = all.filter(match)
  const a = tpAggKol(all)
  const maxR = Math.max(1, ...all.map((r) => r.views))
  const bars = rows.map((r) => `<div class="tp-bar-row">
      <div class="top"><span><strong>${esc(r.kreator || r.kolName)}</strong> <small>${esc(r.kolName)}</small>${r.isPriorityProduct ? ' ★' : ''}</span><small>${tpCompact(r.views)} reach · ${tpNum(r.productLinkClicks)} klik</small></div>
      <div class="tp-bar${r.isPriorityProduct ? ' star' : ''}" role="img" aria-label="${esc(r.kreator || r.kolName)}: ${tpNum(r.views)} reach"><span style="width:${((r.views / maxR) * 100).toFixed(1)}%"></span></div>
    </div>`).join('')
  const list = scope
    .filter((k) => TP_UI.product === 'ALL' || k.productName === TP_UI.product)
    .filter(match)
    .filter((k) => TP_UI.kolStatus === 'ALL' || (TP_UI.kolStatus === 'locked' ? k.isLocked : !k.isLocked))
    .filter((k) => TP_UI.kolPrio === 'ALL' || k.isPriorityProduct)
    .sort((x, y) => y.postDate.localeCompare(x.postDate))
  if (TP_UI.kolSlide >= list.length) TP_UI.kolSlide = Math.max(0, list.length - 1)
  const idx = TP_UI.kolSlide
  const k = list[idx]
  const slide = k ? `
    <article class="tp-item tp-slide-card${k.isPriorityProduct ? ' tp-item--alert' : ''}" aria-roledescription="slide" aria-label="${idx + 1} dari ${list.length}">
      <header class="tp-item-h"><div><p class="tp-date" style="font-size:1.12rem">${esc(k.kreator || k.kolName)} <small style="font-weight:700;color:#3d5468">${esc(k.kolName)}</small></p><p class="tp-plat">${esc(k.productName)} · ${esc(k.brand)} · ${tpDayLong(k.postDate)}</p></div>
        ${k.isPriorityProduct ? tpChip('warn', 'Star', 'Prioritas') : ''}${k.isLocked ? tpChip('ok', 'Lock', 'Terkunci') : tpChip('warn', 'Clock', 'Proses rekap')}</header>
      <dl class="tp-stats"><div><dt>Reach</dt><dd>${tpNum(k.views)}</dd></div><div><dt>Klik tautan</dt><dd>${tpNum(k.productLinkClicks)}</dd></div><div><dt>Skor awareness</dt><dd>${k.awarenessScore} / 10</dd></div><div><dt>Prioritas</dt><dd style="font-size:1rem">${k.isPriorityProduct ? 'Ya' : 'Tidak'}</dd></div></dl>
      <div class="tp-note"><p><strong>Catatan PIC:</strong> ${esc(k.picNote || 'Belum ada catatan.')}</p><p><strong>Penilaian klien:</strong> ${esc(k.clientFeedback || 'Belum ada penilaian.')}</p></div>
      ${tpActions('kolCampaigns', k)}
    </article>` : tpEmpty('Tidak ada kampanye yang cocok dengan filter ini.')
  return `
  <div class="tp-head">
    <div><h2 class="tp-h2">Kampanye KOL per produk</h2><p class="tp-sub">Semua kreator dan rincian kampanye.</p></div>
    ${tpCan('kol') ? `<button type="button" class="tp-btn tp-btn--primary" data-tp-act="new" data-col="kolCampaigns">${ic('Plus', 18)} Tambah data KOL</button>` : ''}
  </div>
  <div class="tp-filters">
    <label>Produk
      <select id="tp-f-product" data-tp-filter="product">
        <option value="ALL" ${TP_UI.product === 'ALL' ? 'selected' : ''}>Semua produk (${products.length})</option>
        ${products.map((p) => `<option value="${esc(p)}" ${TP_UI.product === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}
      </select></label>
  </div>
  <div class="tp-stats-row tp-stats-row--3">
    ${tpStatCard('blue1', 'Total reach', tpCompact(a.reach), tpNum(a.n) + ' kampanye', 'Users', 'kol')}
    ${tpStatCard('blue2', 'Klik tautan', tpCompact(a.clicks), 'klik dari konten KOL', 'MousePointerClick', 'kol')}
    ${tpStatCard('blue3', 'Skor rata-rata', a.score == null ? '—' : a.score.toFixed(1).replace('.', ',') + ' / 10', tpNum(a.prio) + ' produk prioritas', 'Star', 'kol')}
  </div>
  <section class="tp-card" aria-labelledby="h-kolbar">
    <div class="tp-table-head" style="padding:0 0 .6rem;border:0"><h2 id="h-kolbar" class="tp-section-t">Semua kreator</h2>
      <p class="tp-hint">${tpNum(rows.length)} dari ${tpNum(all.length)} kreator · urut reach tertinggi · gulir untuk melihat semua</p></div>
    <div class="tp-bars tp-scroll">${bars || tpEmpty('Tidak ada kreator yang cocok dengan pencarian.')}</div>
  </section>
  <h2 class="tp-h2" style="margin:1.4rem 0 .6rem">Rincian kampanye</h2>
  <section class="tp-card tp-kol-filter" aria-label="Filter rincian kampanye">
    <label class="tp-kol-search">Cari kreator atau produk
      <input id="tp-search-kol" type="search" class="tp-input" data-tp-search="kolQ" value="${esc(TP_UI.kolQ)}" placeholder="Contoh: nama kreator atau produk" autocomplete="off" /></label>
    <label>Status<select data-tp-filter="kolStatus"><option value="ALL" ${TP_UI.kolStatus === 'ALL' ? 'selected' : ''}>Semua</option><option value="locked" ${TP_UI.kolStatus === 'locked' ? 'selected' : ''}>Terkunci</option><option value="open" ${TP_UI.kolStatus === 'open' ? 'selected' : ''}>Proses rekap</option></select></label>
    <label>Prioritas<select data-tp-filter="kolPrio"><option value="ALL" ${TP_UI.kolPrio === 'ALL' ? 'selected' : ''}>Semua</option><option value="prio" ${TP_UI.kolPrio === 'prio' ? 'selected' : ''}>Prioritas saja</option></select></label>
  </section>
  <div class="tp-slider" role="region" aria-label="Rincian kampanye, geser dengan tombol">
    <div class="tp-slider-nav">
      <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="kol-slide" data-id="prev" ${idx <= 0 ? 'disabled' : ''} aria-label="Kampanye sebelumnya">${ic('ChevronLeft', 18)} Sebelumnya</button>
      <p class="tp-slider-count" aria-live="polite">${list.length ? (idx + 1) + ' / ' + list.length : '0 / 0'}</p>
      <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="kol-slide" data-id="next" ${idx >= list.length - 1 ? 'disabled' : ''} aria-label="Kampanye berikutnya">Berikutnya ${ic('ChevronRight', 18)}</button>
    </div>
    ${slide}
  </div>`
}
Object.assign(TP_ACTS, {
  'kol-all': () => { TP_UI.kolAll = !TP_UI.kolAll; tpRefresh() },
  'kol-slide': (el) => { TP_UI.kolSlide = Math.max(0, (TP_UI.kolSlide || 0) + (el.dataset.id === 'next' ? 1 : -1)); tpRefresh() },
})

/* ---------- Detail laporan (hanya baca) ---------- */
function tpViewItem(col, id) {
  const it = tpFind(col, id); if (!it) return
  const skip = ['id', 'isLocked', 'isDeleted', 'status', 'hasIncident', 'isPriorityProduct', 'owner']
  const label = (k) => (TP_FIELDS[col] || []).find((f) => f.k === k)?.l || k
  const rows = Object.entries(it).filter(([k, v]) => !skip.includes(k) && v !== '' && v != null)
  tpOpen(`<p class="tp-kicker" style="color:var(--ocean)">Detail ${TP_LABEL[col]}</p>
    <h2 id="tp-ov-title">${esc(it.title || it.productName || it.kolName || it.platform)}</h2>
    <p class="tp-hint" style="margin:.2rem 0 .8rem">${it.isLocked ? 'Sudah disetujui dan dikunci.' : 'Belum dikunci. Angka masih bisa diubah.'}</p>
    <dl class="tp-dl">${rows.map(([k, v]) => `<div><dt>${esc(label(k))}</dt><dd>${typeof v === 'number' ? tpNum(v) : esc(String(v))}</dd></div>`).join('')}</dl>
    <div class="tp-form-actions"><button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Tutup</button>
    <button type="button" class="tp-btn tp-btn--primary" data-tp-act="discuss" data-mod="${TP_MOD[col]}" data-id="${esc(id)}">${ic('MessageSquare', 18)} Buka diskusi</button></div>`)
}

/* ---------- Asisten bantuan ---------- */
const TP_FLOW = {
  direktur: ['Buka Dashboard untuk melihat ringkasan semua brand.', 'Buka Laporan Konten dan Laporan Live untuk melihat detail.', 'Buka Performa Brand untuk membandingkan brand.', 'Buka Risiko & Insiden untuk memantau status akun.'],
  manajer: ['Buka Kalender Posting, lalu ketuk tanggal di sebelah kiri.', 'Lihat jadwal di sebelah kanan. Tekan Ubah atau Pindahkan untuk mengatur ulang.', 'Pantau status akun di Risiko & Insiden.', 'Lihat Performa Brand untuk tren brand.'],
  pic_konten: ['Buka Laporan Konten dan pilih jenis unggahan: Video, Foto/Feed Instagram, atau Story.', 'Tekan Tambah unggahan atau Impor Excel dari template.', 'Catat followers brand di akhir bulan lewat grafik followers.', 'Klien akan meninjau dan menyetujui laporan.'],
  pic_live: ['Buka Laporan Live, lalu tekan Tambah siaran atau Impor Excel.', 'Bila platform memberi peringatan, buka Risiko & Insiden lalu Catat insiden baru.', 'Buka Analisis Live Talent untuk melihat performa talent.'],
  pic_kol: ['Buka KOL per Produk dan pilih produk.', 'Tekan Tambah data KOL, lalu isi reach, klik tautan, dan skor awareness.'],
  pic_desain: ['Buka Performa Brand untuk melihat tren brand.', 'Halaman Anda hanya untuk melihat. Angka diubah oleh PIC masing-masing.'],
  klien: ['Buka Dashboard untuk melihat hasil brand Anda.', 'Di Laporan Live atau Konten, tekan Arahan atau Isi target & promo untuk menulis masukan.', 'Setelah sesuai, tekan Setujui & kunci. Laporan lalu terkunci.', 'Di Risiko & Insiden, setujui jeda platform bila diajukan.'],
}
const TP_BTN_GUIDE = [
  ['Kartu biru', 'Ketuk untuk membuka halaman laporan terkait.', null],
  ['Lihat', 'Membuka detail satu laporan tanpa mengubah apa pun.', null],
  ['Ubah', 'Mengubah angka atau catatan. Tidak bisa setelah laporan dikunci.', 'konten'],
  ['Hapus', 'Menyembunyikan laporan dari daftar. Bisa dipulihkan dengan Batalkan.', 'konten'],
  ['Arahan', 'Klien menulis target, promo, atau masukan untuk laporan ini.', 'client'],
  ['Setujui & kunci', 'Klien menyetujui laporan. Angka lalu dikunci.', 'approve'],
  ['Diskusi', 'Percakapan pada satu laporan. Pesan tersimpan di riwayat.', null],
  ['Tambah', 'Membuat laporan baru secara manual.', 'konten'],
  ['Impor Excel', 'Mengunggah file dari template. Baris yang salah tidak disimpan.', 'konten'],
  ['Unduh Excel', 'Mengunduh laporan dalam format Excel.', 'export'],
  ['Template', 'Mengunduh format kosong untuk diisi sebelum diimpor.', 'konten'],
  ['Catat followers', 'Mencatat jumlah followers brand di akhir bulan.', 'followers'],
  ['Catat insiden', 'Mencatat peringatan dari platform beserta buktinya.', 'incident'],
  ['Pindahkan', 'Memindahkan jadwal posting ke tanggal lain di kalender.', 'kalender'],
  ['Batalkan / Ulangi', 'Membatalkan atau mengulang aksi terakhir Anda sendiri.', null],
  ['Pengaturan', 'Mengatur ukuran dan jenis huruf, warna, kontras, dan jumlah baris.', null],
]
const TP_QA = [
  { k: ['impor', 'import', 'excel', 'unggah'], a: 'Tekan Impor Excel di Laporan Konten atau Laporan Live. Pilih file dari template, periksa pratinjau, lalu tekan Simpan. Baris yang salah ditandai dan tidak ikut disimpan.' },
  { k: ['ekspor', 'unduh', 'download'], a: 'Tekan Unduh Excel di halaman laporan. File berisi data sesuai periode dan brand yang dipilih.' },
  { k: ['setujui', 'kunci', 'approve', 'lock'], a: 'Setujui & kunci hanya bisa dilakukan klien. Setelah dikunci, angka tidak bisa diubah dan tidak bisa dibatalkan.' },
  { k: ['kalender', 'jadwal', 'pindah'], a: 'Kalender Posting hanya untuk Manajer Operasional. Ketuk tanggal di sebelah kiri, lalu lihat detailnya di sebelah kanan. Untuk memindahkan, isi tanggal baru dan tekan Pindahkan.' },
  { k: ['insiden', 'jeda', 'peringatan', 'banned'], a: 'Buka Risiko & Insiden, lalu Catat insiden baru. Bila diajukan, klien perlu menyetujui jeda platform.' },
  { k: ['batalkan', 'undo', 'salah', 'keliru'], a: 'Batalkan membatalkan aksi terakhir Anda sendiri. Aksi yang sudah dikunci tidak bisa dibatalkan.' },
  { k: ['followers', 'follower', 'awareness'], a: 'Followers dicatat di akhir setiap bulan. Grafiknya ada di Laporan Konten, bagian lihat grafik.' },
  { k: ['huruf', 'tulisan', 'font', 'besar', 'warna', 'kontras'], a: 'Buka menu Pengaturan di sebelah kiri bawah. Di sana Anda bisa mengubah ukuran dan jenis huruf, warna, dan kontras.' },
  { k: ['bagikan', 'link', 'tautan', 'share', 'kirim'], a: 'Buka tab Bagikan di Bantuan ini untuk menyalin tautan atau mengirimnya lewat WhatsApp. Data tersimpan di browser masing-masing.' },
  { k: ['login', 'password', 'sandi', 'akun'], a: 'Masuk dengan email (klien) atau username (PIC) dan kata sandi. Akun PIC mendapat jabatan dari Direktur.' },
  { k: ['hilang', 'reset', 'tidak muncul', 'kosong'], a: 'Data tersimpan di browser yang sama. Membuka browser lain atau mode samaran tidak menampilkan data yang sama.' },
]
const TP_AI_CHIPS = {
  direktur: ['Ringkas pekerjaan hari ini', 'Cara verifikasi PPh 21', 'Cara cetak invoice', 'Mulai panduan layar'],
  manajer: ['Ringkas jadwal & tugas saya', 'Cara pindah jadwal kalender', 'Cara setujui pembayaran', 'Mulai panduan layar'],
  pic_konten: ['Apa tugas PIC Konten?', 'Cara impor Excel konten', 'Kenapa data tidak bisa diubah?', 'Mulai panduan layar'],
  pic_live: ['Apa tugas PIC Live?', 'Cara catat insiden platform', 'Cara baca Analisis Live Talent', 'Mulai panduan layar'],
  pic_kol: ['Apa tugas PIC KOL?', 'Cara tambah kampanye KOL', 'Arti skor awareness & prioritas', 'Mulai panduan layar'],
  pic_desain: ['Apa tugas PIC Desain?', 'Cara kelola Aset Desain', 'Cara cek Performa Brand', 'Mulai panduan layar'],
  klien: ['Cara setujui & kunci laporan', 'Cara memberi arahan tim', 'Kapan setujui jeda platform?', 'Mulai panduan layar'],
}
function tpFmtAiText(raw) {
  const safe = esc(String(raw || ''))
  return safe
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n{2,}/g, '<br><br>')
    .replace(/\n/g, '<br>')
}
function tpPortalContext() {
  const rk = tpRoleKey()
  const nav = tpNavIds()
  const safeLen = (fn) => { try { return fn() } catch { return 0 } }
  const summary = {
    brandFilter: tpScope(),
    periodFilter: TP_UI.period,
    kontenCount: safeLen(() => tpPosts('cur').length),
    liveCount: safeLen(() => tpLive('cur').length),
    kolCount: safeLen(() => tpKol('cur').length),
    unresolvedDiscussions: safeLen(() => tpUnresolved().length),
    pendingApprovals: safeLen(() => [...TP.liveSessions, ...TP.postMetrics, ...TP.kolCampaigns].filter((x) => !x.isDeleted && !x.isLocked && x.status === 'recap' && tpBrandOk(x) && tpMayView(x)).length),
    accountRisk: TP && TP.accountRisk ? TP_RISK[TP.accountRisk.level].label : 'Aman',
  }
  return {
    roleId: rk,
    roleLabel: tpIsKlien() ? 'Klien · Brand Owner' : tpJobLabel(),
    activeTab: TP_TITLES[TP_UI.tab] || TP_UI.tab,
    availableTabs: nav,
    metricsSummary: summary,
  }
}
const TP_HELP_UI = { open: false, tab: 'tanya', msgs: [], loading: false }
const TP_TOUR = { i: 0, steps: [] }
function tpMountHelp() {
  if ($('#tp-help')) return
  const wrap = document.createElement('div')
  wrap.id = 'tp-help'
  wrap.className = 'tp tp-help-wrap'
  wrap.innerHTML = `<button type="button" id="tp-help-btn" class="tp-help-fab" data-tp-act="help-toggle" aria-expanded="false" aria-controls="tp-help-panel">${ic('Sparkles', 20)}<span>Asisten AI</span></button>
    <section id="tp-help-panel" class="tp-help-panel" role="dialog" aria-modal="false" aria-label="Asisten AI dan Panduan Dashboard" hidden></section>`
  document.body.appendChild(wrap)
}
function tpHelpRender() {
  const p = $('#tp-help-panel'); if (!p) return
  const tabs = [['tanya', 'Tanya AI', 'Sparkles'], ['panduan', 'Panduan PIC', 'Compass'], ['tombol', 'Arti tombol', 'HelpCircle'], ['bagikan', 'Bagikan', 'Share2']]
  const role = tpRoleKey()
  const name = tpIsKlien() ? 'Klien' : tpJobLabel()
  const chips = TP_AI_CHIPS[role] || TP_AI_CHIPS.klien
  const allowedTabs = tpNavIds()
  let body = ''
  if (TP_HELP_UI.tab === 'panduan') {
    body = `<h3 class="tp-h3">Alur kerja: ${esc(name)}</h3>
      <ol class="tp-help-steps">${(TP_FLOW[role] || []).map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
      <div class="tp-share-btns">
        <button type="button" class="tp-btn tp-btn--primary tp-btn--block" data-tp-act="tour-start">${ic('Compass', 18)} Mulai panduan interaktif</button>
        <button type="button" class="tp-btn tp-btn--ghost tp-btn--block" data-tp-act="help-ask-summary">${ic('Sparkles', 18)} Minta AI ringkas tugas saya</button>
      </div>
      <p class="tp-hint" style="margin-top:.6rem">Panduan interaktif menyorot tombol satu per satu langsung di layar.</p>`
  } else if (TP_HELP_UI.tab === 'tombol') {
    body = `<h3 class="tp-h3">Arti tombol</h3><dl class="tp-help-dl">${TP_BTN_GUIDE.filter(([, , c]) => c === null || tpHelpCan(c)).map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>`
  } else if (TP_HELP_UI.tab === 'tanya') {
    const msgsHtml = TP_HELP_UI.msgs.map((m) => {
      if (m.who === 'me') return `<div class="tp-msg-b tp-msg-b--me">${esc(m.text)}</div>`
      if (m.who === 'err') return `<div class="tp-msg-b tp-msg-b--err">${esc(m.text)}</div>`
      const navBtns = (m.tabs || []).filter((id) => allowedTabs.includes(id)).map((id) =>
        `<button type="button" class="tp-ai-act" data-tp-act="tab" data-id="${esc(id)}">${ic(TP_NAV_ICON[id] || 'ArrowRight', 14)} Buka ${esc(TP_TITLES[id] || id)}</button>`).join('')
      const tourBtn = m.tour ? `<button type="button" class="tp-ai-act tp-ai-act--accent" data-tp-act="tour-start">${ic('Compass', 14)} Mulai panduan layar</button>` : ''
      const acts = navBtns || tourBtn ? `<div class="tp-ai-acts">${navBtns}${tourBtn}</div>` : ''
      return `<div class="tp-msg-b tp-msg-b--bot"><div>${tpFmtAiText(m.text)}</div>${acts}</div>`
    }).join('')
    const loadingHtml = TP_HELP_UI.loading ? `<div class="tp-msg-b tp-msg-b--bot tp-msg-b--loading">${ic('Loader2', 15, 'animate-spin')} <span>Menyiapkan panduan untuk ${esc(name)}...</span></div>` : ''
    body = `<div class="tp-ai-ctx"><span>Peran: <strong>${esc(name)}</strong> · Tab: <strong>${esc(TP_TITLES[TP_UI.tab] || TP_UI.tab)}</strong></span>${TP_HELP_UI.msgs.length ? `<button type="button" class="tp-ai-clear" data-tp-act="help-clear">Reset</button>` : ''}</div>
      <div class="tp-chips">${chips.map((q) => `<button type="button" class="tp-chip-btn" data-tp-act="ask" data-q="${esc(q)}" ${TP_HELP_UI.loading ? 'disabled' : ''}>${esc(q)}</button>`).join('')}</div>
      <div class="tp-msgs" aria-live="polite">${msgsHtml || '<p class="tp-hint">Tanyakan apa saja tentang alur kerja, cara impor Excel, arti metrik, atau navigasi dashboard Anda.</p>'}${loadingHtml}</div>
      <form data-tp-form="help-q" class="tp-ask"><label for="tp-ask-in" class="tp-sr">Pertanyaan</label>
        <input id="tp-ask-in" name="q" class="tp-input" placeholder="Tanya Asisten AI..." ${TP_HELP_UI.loading ? 'disabled' : ''} required>
        <button type="submit" class="tp-btn tp-btn--primary tp-btn--sm" ${TP_HELP_UI.loading ? 'disabled' : ''}>${TP_HELP_UI.loading ? '...' : 'Kirim'}</button></form>`
  } else {
    const url = location.href.split('#')[0] + location.hash
    body = `<h3 class="tp-h3">Bagikan dashboard</h3>
      <p class="tp-help-p">Dashboard ini dapat diakses melalui tautan berikut:</p>
      <ol class="tp-help-steps">
        <li>Salin tautan lalu kirim lewat WhatsApp atau email.</li>
        <li>Jabatan PIC ditetapkan Direktur. Klien dihubungkan ke brand oleh tim Muda Group.</li>
      </ol>
      <div class="tp-share-btns">
        <button type="button" class="tp-btn tp-btn--primary tp-btn--sm" data-tp-act="share-copy" data-text="${esc(url)}">${ic('Copy', 16)} Salin tautan</button>
        <a class="tp-btn tp-btn--ghost tp-btn--sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Dashboard transparansi: ' + url)}">${ic('Send', 16)} Kirim via WhatsApp</a>
        <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="share-copy" data-text="${esc(['Panduan singkat — ' + name, ...(TP_FLOW[role] || []).map((s, i) => (i + 1) + '. ' + s)].join('\n'))}">${ic('Copy', 16)} Salin panduan</button>
      </div>
      <p class="tp-hint" style="margin-top:.8rem"><strong>Catatan:</strong> data transaksi contoh disimpan di browser masing-masing.</p>`
  }
  p.innerHTML = `<header class="tp-help-h"><strong>${ic('Sparkles', 18)} Asisten AI &amp; Panduan PIC</strong>
      <button type="button" class="tp-x-sm" data-tp-act="help-toggle" aria-label="Tutup bantuan">${ic('X', 18)}</button></header>
    <nav class="tp-help-tabs" aria-label="Bagian bantuan">${tabs.map(([id, l, i]) => `<button type="button" class="tp-help-tab" aria-selected="${TP_HELP_UI.tab === id}" data-tp-act="help-tab" data-id="${id}">${ic(i, 16)} ${l}</button>`).join('')}</nav>
    <div class="tp-help-body" id="tp-help-body">${body}</div>`
  const hb = $('#tp-help-body')
  if (hb && TP_HELP_UI.tab === 'tanya') hb.scrollTop = hb.scrollHeight
}
function tpHelpCan(c) {
  if (c === 'konten') return tpCan('konten')
  if (c === 'client') return tpIsKlien()
  if (c === 'approve') return tpCan('approve')
  if (c === 'export') return tpCan('export')
  if (c === 'followers') return tpCan('followers')
  if (c === 'incident') return tpCan('incident')
  if (c === 'kalender') return tpCan('kalender')
  return true
}
function tpHelpToggle(force) {
  TP_HELP_UI.open = typeof force === 'boolean' ? force : !TP_HELP_UI.open
  const p = $('#tp-help-panel'), b = $('#tp-help-btn')
  if (!p) return
  p.hidden = !TP_HELP_UI.open
  b && b.setAttribute('aria-expanded', String(TP_HELP_UI.open))
  if (TP_HELP_UI.open) { tpHelpRender(); const t = p.querySelector('.tp-help-tab[aria-selected="true"]'); t && t.focus() }
}
async function tpCopy(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text)
    else {
      const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.left = '-9999px'
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove()
    }
    toast('Tersalin ke papan klip.')
  } catch (e) { toast('Gagal menyalin. Salin manual dari kotak teks.') }
}
/* Panduan interaktif (spotlight) */
function tpTourSteps() {
  const role = tpRoleKey()
  const all = [
    ['.tp-nav', 'Menu utama', 'Pindah antarhalaman lewat menu ini. Di layar kecil, tekan Menu di atas untuk membukanya.'],
    ['.tp-stats-row', 'Kartu ringkasan', 'Kartu biru menunjukkan angka utama. Ketuk kartu untuk langsung membuka halamannya.'],
    ['.tp-table-wrap', 'Tabel laporan', 'Setiap baris adalah satu laporan. Gunakan tombol di kolom Tindakan.'],
    ['.tp-pager', 'Halaman tabel', 'Pilih nomor 1 sampai 5, atau gunakan panah ‹ dan › untuk pindah halaman.'],
    ['[data-tp-act="undo"]', 'Batalkan', 'Membatalkan aksi terakhir Anda. Tidak mengubah data pihak lain.'],
    ['#tp-help-btn', 'Bantuan', 'Tombol ini membuka asisten: panduan, arti tombol, tanya-jawab, dan cara berbagi.'],
  ]
  const roleSteps = {
    klien: [['[data-tp-act="approve"]', 'Setujui & kunci', 'Setelah sesuai, tekan tombol ini. Laporan akan dikunci.']],
    manajer: [['.tp-cal-grid', 'Kalender posting', 'Ketuk tanggal untuk melihat jadwalnya di sebelah kanan.']],
  }[role] || []
  return [all[0], ...roleSteps, ...all.slice(1)].filter(([sel]) => document.querySelector(sel))
}
function tpTourShow() {
  const step = TP_TOUR.steps[TP_TOUR.i]
  let t = $('#tp-tour')
  if (!step) return tpTourStop()
  if (!t) {
    t = document.createElement('div'); t.id = 'tp-tour'; t.className = 'tp tp-tour'
    t.innerHTML = `<div class="tp-spot" aria-hidden="true"></div><div class="tp-tcard" role="dialog" aria-modal="false" aria-labelledby="tp-t-h"><p class="tp-tstep"></p><h3 id="tp-t-h"></h3><p class="tp-tbody"></p>
      <div class="tp-tbtns"><button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="tour-stop">Tutup</button>
      <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="tour-prev">Kembali</button>
      <button type="button" class="tp-btn tp-btn--primary tp-btn--sm" data-tp-act="tour-next">Lanjut</button></div></div>`
    document.body.appendChild(t)
  }
  const el = document.querySelector(step[0])
  if (el) el.scrollIntoView({ block: 'center', behavior: 'instant' })
  const r = el ? el.getBoundingClientRect() : { left: innerWidth / 2 - 40, top: innerHeight / 2 - 40, width: 80, height: 80, right: innerWidth / 2 + 40, bottom: innerHeight / 2 + 40 }
  const spot = t.querySelector('.tp-spot'), pad = 8
  Object.assign(spot.style, { left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px' })
  t.querySelector('.tp-tstep').textContent = `Langkah ${TP_TOUR.i + 1} dari ${TP_TOUR.steps.length}`
  t.querySelector('h3').textContent = step[1]
  t.querySelector('.tp-tbody').textContent = step[2]
  t.querySelector('[data-tp-act="tour-prev"]').disabled = TP_TOUR.i === 0
  t.querySelector('[data-tp-act="tour-next"]').textContent = TP_TOUR.i === TP_TOUR.steps.length - 1 ? 'Selesai' : 'Lanjut'
  const card = t.querySelector('.tp-tcard'), cw = card.offsetWidth, ch = card.offsetHeight
  if (r.height > innerHeight * 0.5 || r.width > innerWidth * 0.6) {
    card.style.left = (r.right + 16 + cw < innerWidth ? r.right + 16 : Math.max(12, r.left + 16)) + 'px'
    card.style.top = Math.min(Math.max(12, r.top + 24), innerHeight - ch - 12) + 'px'
  } else {
    card.style.top = (r.bottom + 16 + ch < innerHeight ? r.bottom + 16 : Math.max(12, r.top - ch - 16)) + 'px'
    card.style.left = Math.min(Math.max(12, r.left), innerWidth - cw - 12) + 'px'
  }
  t.querySelector('[data-tp-act="tour-next"]').focus({ preventScroll: true })
}
function tpTourStart() {
  TP_TOUR.steps = tpTourSteps(); TP_TOUR.i = 0
  tpHelpToggle(false)
  if (innerWidth <= 900) { const s = $('#tp-side'); s && s.classList.add('is-open') }
  if (!TP_TOUR.steps.length) return toast('Tidak ada tombol yang bisa disorot di halaman ini.')
  tpTourShow()
}
function tpTourStop() { const t = $('#tp-tour'); t && t.remove(); TP_TOUR.steps = [] }

/* ---------- Penangan aksi ---------- */
Object.assign(TP_ACTS, {
  tab: (el) => {
    const id = el.dataset.id
    if (id === 'performa' || id === 'livetalent' || id === 'portofolio') { TP_UI.tab = id; location.hash = id === 'performa' ? '#/pic/performa' : id === 'portofolio' ? '#/pic/portofolio' : '#/pic/live'; return }
    const onAnalysis = /^#\/pic\/(performa|live)$/.test(location.hash)
    TP_UI.tab = id; TP_UI.pg = 1
    if (onAnalysis) { location.hash = '#/pic'; return }
    tpRefresh(); tpScrollPanel()
  },
  menu: (el) => { const s = $('#tp-side'); const open = s.classList.toggle('is-open'); el.setAttribute('aria-expanded', String(open)) },
  view: (el) => tpViewItem(el.dataset.col, el.dataset.id),
  pg: (el) => { const n = +el.dataset.id; if (!n || el.disabled) return; TP_UI.pg = n; tpRefresh(); const p = $('#tp-panel'); p && p.scrollIntoView({ block: 'start' }) },
  'cal-day': (el) => { TP_UI.calDay = el.dataset.id; tpRefresh() },
  logout: () => { setAccount(null); TP_SESS = null; localStorage.removeItem(TP_SESSION_KEY); location.hash = '#beranda' },
  'help-toggle': () => tpHelpToggle(),
  'help-ai': () => { TP_HELP_UI.tab = 'tanya'; tpHelpToggle(true) },
  'help-clear': () => { TP_HELP_UI.msgs = []; tpHelpRender() },
  'help-ask-summary': () => { TP_HELP_UI.tab = 'tanya'; tpAsk('Berdasarkan data dan jabatan saya saat ini, ringkas apa fokus pekerjaan utama dan langkah pertama yang harus saya lakukan di dashboard.') },
  'help-tab': (el) => { TP_HELP_UI.tab = el.dataset.id; tpHelpRender(); const t = $(`.tp-help-tab[data-id="${el.dataset.id}"]`); t && t.focus() },
  'tour-start': () => tpTourStart(),
  'tour-next': () => { if (TP_TOUR.i >= TP_TOUR.steps.length - 1) return tpTourStop(); TP_TOUR.i++; tpTourShow() },
  'tour-prev': () => { if (TP_TOUR.i > 0) { TP_TOUR.i--; tpTourShow() } },
  'tour-stop': () => tpTourStop(),
  ask: (el) => tpAsk(el.dataset.q),
  'share-copy': (el) => tpCopy(el.dataset.text),
  size: (el) => { TP_PREFS.size = el.dataset.id; tpSavePrefs(); tpApplyPrefs(); tpRefresh() },
  'pref-reset': () => { TP_PREFS = { ...TP_PREF_DEFAULT }; tpSavePrefs(); tpApplyPrefs(); tpRefresh(); toast('Pengaturan dikembalikan ke awal.') },
})
async function tpAsk(q) {
  const query = String(q || '').trim()
  if (!query || TP_HELP_UI.loading) return
  TP_HELP_UI.tab = 'tanya'
  if (!TP_HELP_UI.open) tpHelpToggle(true)
  TP_HELP_UI.msgs.push({ who: 'me', text: query })
  TP_HELP_UI.msgs = TP_HELP_UI.msgs.slice(-12)
  TP_HELP_UI.loading = true
  tpHelpRender()

  try {
    const history = TP_HELP_UI.msgs.filter((m) => m.who === 'me' || m.who === 'bot')
    const res = await fetch('/api/assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'portal',
        messages: history,
        context: tpPortalContext(),
      }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      TP_HELP_UI.msgs.push({ who: 'err', text: data.error || 'Terjadi gangguan pada layanan AI. Silakan coba lagi.' })
    } else {
      TP_HELP_UI.msgs.push({
        who: 'bot',
        text: data.answer || 'Maaf, belum ada respons dari asisten.',
        tabs: Array.isArray(data.suggestedTabs) ? data.suggestedTabs : [],
        tour: !!data.suggestTour,
      })
    }
  } catch {
    TP_HELP_UI.msgs.push({ who: 'err', text: 'Gagal terhubung ke server AI. Periksa koneksi lalu coba lagi.' })
  } finally {
    TP_HELP_UI.loading = false
    TP_HELP_UI.msgs = TP_HELP_UI.msgs.slice(-12)
    tpHelpRender()
  }
}
/* Pengaturan: pilihan dan teks langsung berlaku */
document.addEventListener('change', (e) => {
  const t = e.target
  if (!(t instanceof HTMLElement)) return
  if (t.matches('[data-tp-pref]')) {
    const k = t.dataset.tpPref
    TP_PREFS[k] = k === 'rows' ? Number(t.value) : t.value
    tpSavePrefs(); tpApplyPrefs()
    if (k === 'size' || k === 'rows') tpRefresh()
    else tpApplyPrefs()
  } else if (t.matches('[data-tp-pref-text]')) {
    TP_PREFS[t.dataset.tpPrefText] = t.value.trim()
    tpSavePrefs(); tpRefresh()
  }
})
document.addEventListener('submit', (e) => {
  const f = e.target
  if (!(f instanceof HTMLFormElement) || f.dataset.tpForm !== 'help-q') return
  e.preventDefault()
  const q = String(f.elements.q.value || '').trim()
  if (q) tpAsk(q)
}, true)
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return
  if ($('#tp-tour')) return tpTourStop()
  if (TP_HELP_UI.open && !$('#tp-overlay')) tpHelpToggle(false)
})
document.addEventListener('click', (e) => {
  if (!TP_HELP_UI.open) return
  const wrap = $('#tp-help')
  if (wrap && !wrap.contains(e.target) && !$('#tp-overlay') && !$('#tp-tour')) tpHelpToggle(false)
}, true)
tpMountHelp()

/* =====================================================================
   v9: cetak invoice, aset desain, analisis video, template dokumen, kalkulator
   ===================================================================== */

/* ---------- Helper bersama ---------- */
const TP_MONTHS_OF = { ALL: 0, '3M': 3, '6M': 6 }
const tpIsoDate = (d) => d.toISOString().slice(0, 10)
function tpInRange(dateStr, months) {
  if (!dateStr) return false
  if (!months) return true
  const end = new Date()
  const start = new Date(end)
  start.setMonth(start.getMonth() - months)
  return dateStr > tpIsoDate(start) && dateStr <= tpIsoDate(end)
}
const tpInPeriod = (dateStr) => tpInRange(dateStr, TP_MONTHS_OF[TP_UI.period] || 0)
const tpMetricRow = (m) => `<span class="tp-m" title="Views">${ic('Eye', 16)} ${tpCompact(m.views)}</span>
  <span class="tp-m" title="Suka">${ic('Heart', 16)} ${tpCompact(m.likes)}</span>
  <span class="tp-m" title="Komentar">${ic('MessageCircle', 16)} ${tpCompact(m.comments)}</span>
  <span class="tp-m" title="Bagikan">${ic('Share2', 16)} ${tpCompact(m.shares)}</span>`
const tpEngagement = (m) => (m.views ? ((m.likes + m.comments + m.shares) / m.views) * 100 : 0)
const tpThumb = (id, title) => `<img class="tp-thumb-img" src="https://picsum.photos/seed/${encodeURIComponent(id)}/480/300" alt="Gambar dummy: ${esc(title)}" loading="lazy" width="480" height="300">`

/* ---------- Aset desain (PIC Desain) ---------- */
function tpDesignGrid(list) {
  if (!list.length) return tpEmpty('Belum ada aset untuk filter ini.')
  return `<div class="tp-grid">${list.map((d) => `
    <article class="tp-card tp-media-card">
      <div class="tp-media">${tpThumb(d.id, d.title)}<span class="tp-badge">${esc(d.type)}</span></div>
      <div class="tp-media-b">
        <p class="tp-media-t">${esc(d.title)}</p>
        <p class="tp-plat">${esc(d.brand)} · ${tpDayLong(d.date)}</p>
        <div class="tp-metrics">${tpMetricRow(d)}</div>
        <p class="tp-er">Engagement ${tpEngagement(d).toFixed(1).replace('.', ',')}%</p>
      </div>
    </article>`).join('')}</div>`
}
function tpPanelAset() {
  const scope = TP.designAssets.filter((d) => !d.isDeleted && tpMayView(d) && tpBrandOk(d) && tpInPeriod(d.date))
  TP_UI.dType = TP_UI.dType || 'ALL'
  const list = scope.filter((d) => TP_UI.dType === 'ALL' || d.type === TP_UI.dType).sort((a, b) => b.date.localeCompare(a.date))
  const tot = list.reduce((s, d) => ({ v: s.v + d.views, l: s.l + d.likes, c: s.c + d.comments, s: s.s + d.shares }), { v: 0, l: 0, c: 0, s: 0 })
  const types = ['Reels', 'Post Feed', 'Story', 'Carousel']
  return `
  <div class="tp-head"><div><h2 class="tp-h2">Aset desain</h2><p class="tp-sub">Visual yang dibuat tim desain beserta performanya.</p></div></div>
  <div class="tp-stats-row tp-stats-row--3">
    <div class="tp-stat tp-stat--blue1"><span class="tp-stat-l">Jumlah aset</span><span class="tp-stat-v">${tpNum(list.length)}</span><span class="tp-stat-s">sesuai filter</span></div>
    <div class="tp-stat tp-stat--blue2"><span class="tp-stat-l">Total views</span><span class="tp-stat-v">${tpCompact(tot.v)}</span><span class="tp-stat-s">${tpCompact(tot.l)} suka · ${tpCompact(tot.c)} komentar</span></div>
    <div class="tp-stat tp-stat--blue3"><span class="tp-stat-l">Total bagikan</span><span class="tp-stat-v">${tpCompact(tot.s)}</span><span class="tp-stat-s">dari semua aset</span></div>
  </div>
  <div class="tp-filters"><label>Jenis
    <select data-tp-filter="dType">
      <option value="ALL" ${TP_UI.dType === 'ALL' ? 'selected' : ''}>Semua jenis</option>
      ${types.map((t) => `<option value="${t}" ${TP_UI.dType === t ? 'selected' : ''}>${t}</option>`).join('')}
    </select></label></div>
  ${tpDesignGrid(list)}`
}

/* ---------- Analisis video (PIC Konten) ---------- */
function tpPanelVideo() {
  const scope = TP.postMetrics.filter((p) => !p.isDeleted && p.format === 'Video' && tpMayView(p) && tpBrandOk(p) && tpInPeriod(p.date))
  const list = scope.slice().sort((a, b) => b.date.localeCompare(a.date))
  const shownList = TP_UI.videoMore ? list : list.slice(0, 12)
  const n = list.length || 1
  const avgV = list.reduce((s, p) => s + p.views, 0) / n
  const avgE = list.reduce((s, p) => s + tpEngagement(p), 0) / n
  const subs = list.reduce((s, p) => s + p.subscribes, 0)
  const top = list.slice().sort((a, b) => b.views - a.views).slice(0, 3)
  const card = (p) => {
    const e = tpEngagement(p)
    const note = e >= avgE
      ? 'Engagement di atas rata-rata. Pertahankan hook dan durasi serupa.'
      : 'Engagement di bawah rata-rata. Coba hook dalam 3 detik pertama dan ajakan yang lebih jelas di caption.'
    return `<article class="tp-card tp-media-card">
      <div class="tp-media">${tpThumb(p.id, p.title)}<span class="tp-badge">${esc(p.contentPillar)}</span></div>
      <div class="tp-media-b">
        <p class="tp-media-t">${esc(p.title)}</p>
        <p class="tp-plat">${esc(p.brand)} · ${esc(p.platform)} · ${tpDayLong(p.date)}</p>
        <div class="tp-metrics">${tpMetricRow(p)}<span class="tp-m" title="Subscribe">${ic('UserPlus', 16)} ${tpCompact(p.subscribes)}</span></div>
        <p class="tp-er">Engagement ${e.toFixed(1).replace('.', ',')}% · ${esc(note)}</p>
      </div></article>`
  }
  return `
  ${tpCan('uploadVideo') ? tpVideoUploadHtml() : ''}
  <div class="tp-head"><div><h2 class="tp-h2">Analisis video</h2><p class="tp-sub">Performa konten video dibandingkan rata-rata periode ini.</p></div></div>
  <div class="tp-stats-row tp-stats-row--3">
    <div class="tp-stat tp-stat--blue1"><span class="tp-stat-l">Jumlah video</span><span class="tp-stat-v">${tpNum(list.length)}</span><span class="tp-stat-s">sesuai filter</span></div>
    <div class="tp-stat tp-stat--blue2"><span class="tp-stat-l">Rata-rata views</span><span class="tp-stat-v">${tpCompact(Math.round(avgV))}</span><span class="tp-stat-s">per video</span></div>
    <div class="tp-stat tp-stat--blue3"><span class="tp-stat-l">Rata-rata engagement</span><span class="tp-stat-v">${avgE.toFixed(1).replace('.', ',')}%</span><span class="tp-stat-s">${tpNum(subs)} subscribe</span></div>
  </div>
  <h2 class="tp-h2" style="margin:1.2rem 0 .6rem">Video terbaik</h2>
  <div class="tp-grid">${top.map(card).join('') || tpEmpty('Belum ada video untuk filter ini.')}</div>
  <h2 class="tp-h2" style="margin:1.2rem 0 .6rem">Semua video</h2>
  <div class="tp-grid">${shownList.map(card).join('') || tpEmpty('Belum ada video untuk filter ini.')}</div>
  ${list.length > 12 ? `<div style="margin-top:.8rem"><button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="video-more" aria-expanded="${!!TP_UI.videoMore}">${TP_UI.videoMore ? 'Tampilkan lebih ringkas' : 'Tampilkan lagi (' + (list.length - 12) + ' video)'}</button></div>` : ''}`
}

/* ---------- Cetak invoice / laporan ---------- */
const TP_JOB_LABEL = { pic_konten: 'PIC Konten', pic_live: 'PIC Live', pic_kol: 'KOL', pic_desain: 'PIC Desain', manajer: 'Manajer Operasional', all: 'Direktur (semua PIC)' }
const TP_JOB_CODE = { pic_konten: 'KNT', pic_live: 'LIV', pic_kol: 'KOL', pic_desain: 'DSN', manajer: 'MOP', all: 'DIR' }
function tpPeriodLabel(months) {
  const end = new Date(); const start = new Date(end)
  if (!months) return 'Keseluruhan (semua data)'
  start.setMonth(start.getMonth() - months)
  return `${tpDayLong(tpIsoDate(start))} s.d. ${tpDayLong(tpIsoDate(end))}`
}
function tpInvoiceData(job, months) {
  const want = (owner) => job === 'all' || job === owner
  const inR = (d) => tpInRange(d, months)
  const pick = (arr, dk, owner) => arr.filter((x) => !x.isDeleted && want(owner) && inR(x[dk])).sort((a, b) => a[dk].localeCompare(b[dk]))
  return [
    { owner: 'pic_konten', title: 'Laporan Konten', rows: pick(TP.postMetrics, 'date', 'pic_konten') },
    { owner: 'pic_live', title: 'Laporan Live', rows: pick(TP.liveSessions, 'date', 'pic_live') },
    { owner: 'pic_live', title: 'Insiden Live', rows: TP.incidentTickets.filter((t) => want('pic_live') && inR(t.sessionDate)) },
    { owner: 'pic_kol', title: 'KOL per Produk', rows: pick(TP.kolCampaigns, 'postDate', 'pic_kol') },
    { owner: 'pic_desain', title: 'Aset Desain', rows: pick(TP.designAssets, 'date', 'pic_desain') },
    { owner: 'manajer', title: 'Kalender Posting', rows: pick(TP.scheduledPosts, 'date', 'manajer') },
  ].filter((s) => want(s.owner) && s.rows.length)
}
function tpInvoiceTable(sec) {
  const r = sec.rows
  const sum = (k) => r.reduce((s, x) => s + (Number(x[k]) || 0), 0)
  let head, body, totals
  if (sec.title === 'Laporan Konten') {
    head = ['No', 'Tanggal', 'Brand', 'Platform', 'Format', 'Judul', 'Views', 'Suka', 'Komentar', 'Bagikan', 'Subscribe']
    body = r.map((x, i) => [i + 1, x.date, x.brand, x.platform, x.format, x.title, x.views, x.likes, x.comments, x.shares, x.subscribes])
    totals = `Views ${tpNum(sum('views'))} · Suka ${tpNum(sum('likes'))} · Komentar ${tpNum(sum('comments'))} · Bagikan ${tpNum(sum('shares'))}`
  } else if (sec.title === 'Laporan Live') {
    head = ['No', 'Tanggal', 'Brand', 'Platform', 'Durasi (menit)', 'Penonton', 'Penonton terbanyak', 'Klik produk', 'Pesanan', 'Status']
    body = r.map((x, i) => [i + 1, x.date, x.brand, x.platform, x.durationMinutes, x.views, x.peakViewers, x.productClicks, x.orders, x.isLocked ? 'Terkunci' : 'Proses rekap'])
    totals = `Penonton ${tpNum(sum('views'))} · Klik ${tpNum(sum('productClicks'))} · Pesanan ${tpNum(sum('orders'))}`
  } else if (sec.title === 'Insiden Live') {
    head = ['No', 'Tanggal', 'Platform', 'Kategori', 'Sesi', 'Status handover']
    body = r.map((x, i) => [i + 1, x.sessionDate, x.platform, x.category, x.sessionId, x.handoverApprovedByClient ? 'Disetujui klien' : x.handoverRequested ? 'Menunggu' : '-'])
    totals = `${tpNum(r.length)} insiden tercatat`
  } else if (sec.title === 'KOL per Produk') {
    head = ['No', 'Tanggal', 'Brand', 'Produk', 'Kreator', 'Akun', 'Reach', 'Klik tautan', 'Skor awareness']
    body = r.map((x, i) => [i + 1, x.postDate, x.brand, x.productName, x.kreator || '', x.kolName, x.views, x.productLinkClicks, x.awarenessScore])
    totals = `Reach ${tpNum(sum('views'))} · Klik tautan ${tpNum(sum('productLinkClicks'))}`
  } else if (sec.title === 'Aset Desain') {
    head = ['No', 'Tanggal', 'Brand', 'Jenis', 'Judul', 'Views', 'Suka', 'Komentar', 'Bagikan']
    body = r.map((x, i) => [i + 1, x.date, x.brand, x.type, x.title, x.views, x.likes, x.comments, x.shares])
    totals = `Views ${tpNum(sum('views'))} · Aset ${tpNum(r.length)}`
  } else {
    head = ['No', 'Tanggal', 'Waktu', 'Brand', 'Platform', 'Format', 'Judul', 'Status']
    body = r.map((x, i) => [i + 1, x.date, x.time, x.brand, x.platform, x.format, x.title, x.status])
    totals = `${tpNum(r.length)} jadwal posting`
  }
  return `<h3 class="inv-h3">${esc(sec.title)}</h3>
    <div class="inv-tw"><table class="inv-t"><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>${body.map((row) => `<tr>${row.map((c) => `<td>${esc(String(c ?? ''))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="inv-tot">Ringkasan: ${esc(totals)}</p>`
}
const TP_INV_SECTIONS = ['Laporan Konten', 'Laporan Live', 'Insiden Live', 'KOL per Produk', 'Aset Desain', 'Kalender Posting']
function tpInvoiceHtml(job, months, opt = {}) {
  const all = tpInvoiceData(job, months)
  const secs = opt.only ? all.filter((x) => opt.only.includes(x.title)) : all
  const code = `${TP_JOB_CODE[job]}/${months ? months + 'B' : 'ALL'}/${tpIsoDate(new Date()).replace(/-/g, '')}`
  const from = job === 'all' ? 'Direktur' : TP_JOB_LABEL[job]
  const signer = (opt.signer || '').trim() || from
  const kpis = secs.map((x) => `<div class="inv-kpi"><span>${esc(x.title)}</span><b>${tpNum(x.rows.length)}</b><small>baris data</small></div>`).join('')
  return `
  <article class="inv-doc">
    <header class="inv-head">
      <div class="inv-brandbox"><span class="inv-mark" aria-hidden="true">MG</span>
        <div><p class="inv-brand">Muda Group · PT Muda Utama Teknologi</p><h1>Invoice Laporan</h1></div></div>
      <dl class="inv-meta"><div><dt>Nomor</dt><dd>INV/${esc(code)}</dd></div><div><dt>Tanggal cetak</dt><dd>${tpDayLong(tpIsoDate(new Date()))}</dd></div></dl>
    </header>
    <div class="inv-info">
      <div><p class="inv-l">Dari</p><p>${esc(from)}</p></div>
      <div><p class="inv-l">Kepada</p><p>Direktur, Muda Group</p></div>
      <div><p class="inv-l">Periode</p><p>${esc(tpPeriodLabel(months))}</p></div>
    </div>
    ${kpis ? `<div class="inv-kpis">${kpis}</div>` : ''}
    ${secs.length ? secs.map(tpInvoiceTable).join('') : '<p class="inv-empty">Tidak ada laporan pada periode ini.</p>'}
    ${opt.note ? `<div class="inv-catatan"><p class="inv-l">Catatan</p><p>${esc(opt.note)}</p></div>` : ''}
    <div class="inv-sign"><div><p>Dibuat oleh</p><div class="inv-line"></div><p>${esc(from)}</p></div><div><p>Diketahui</p><div class="inv-line"></div><p>${esc(signer)}</p></div></div>
    <p class="inv-note">Angka dihitung dari data yang tercatat di portal pada periode di atas.</p>
  </article>`
}
function tpPrintHtml(html) {
  const old = $('#tp-print'); if (old) old.remove()
  const sheet = document.createElement('div')
  sheet.id = 'tp-print'; sheet.className = 'tp-print-sheet'; sheet.innerHTML = html
  document.body.appendChild(sheet)
  document.body.classList.add('tp-print-on')
  const done = () => { document.body.classList.remove('tp-print-on'); sheet.remove(); window.removeEventListener('afterprint', done) }
  window.addEventListener('afterprint', done)
  setTimeout(() => window.print(), 150)
}
function tpInvoiceOpen() {
  const isDir = tpIsDirektur()
  const st = { job: isDir ? 'all' : TP_SESS.id, months: 1, only: null, note: '', signer: '' }
  const periods = [[1, '1 bulan terakhir'], [3, '3 bulan terakhir'], [6, '6 bulan terakhir']].concat(isDir ? [[0, 'Keseluruhan']] : [])
  const bg = document.createElement('div')
  bg.className = 'tp-modal-bg inv-bg'; bg.id = 'tp-inv-bg'
  bg.innerHTML = `
  <div class="inv-modal" role="dialog" aria-modal="true" aria-labelledby="inv-h">
    <div class="inv-studio">
      <aside class="inv-ctl">
        <h2 id="inv-h" class="inv-title">Cetak invoice</h2>
        <p class="inv-sub">Atur isi dokumen. Pratinjau di sebelah kanan langsung berubah.</p>
        ${isDir
          ? `<label class="inv-field">Jabatan<select data-inv="job">
              <option value="all">Semua PIC (rekap direktur)</option>
              ${Object.keys(TP_JOB_LABEL).filter((k) => k !== 'all').map((k) => `<option value="${k}">${TP_JOB_LABEL[k]}</option>`).join('')}
            </select></label>`
          : `<p class="inv-field"><span>Jabatan</span><strong>${esc(TP_JOB_LABEL[st.job] || st.job)}</strong></p>`}
        <fieldset class="inv-field"><legend>Periode</legend>
          <div class="inv-chips">${periods.map(([v, l], i) => `<label class="inv-chip"><input type="radio" name="inv-p" data-inv="period" value="${v}" ${i === 0 ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>
        </fieldset>
        <fieldset class="inv-field"><legend>Bagian yang dicetak</legend>
          <div class="inv-checks">${TP_INV_SECTIONS.map((t) => `<label class="inv-check"><input type="checkbox" data-inv="sec" value="${esc(t)}" checked><span>${esc(t)}</span></label>`).join('')}</div>
          <button type="button" class="inv-link" data-inv="secall">Pilih semua bagian</button>
        </fieldset>
        <label class="inv-field">Nama penandatangan<input class="inv-input" data-inv="signer" placeholder="${esc(TP_JOB_LABEL[st.job] || '')}" autocomplete="off"></label>
        <label class="inv-field">Catatan (opsional)<textarea class="inv-input" data-inv="note" rows="3" placeholder="Contoh: laporan sudah ditinjau bersama klien."></textarea></label>
      </aside>
      <section class="inv-stage" aria-label="Pratinjau dokumen">
        <div class="inv-stage-bar"><span>Pratinjau · A4</span><span>Tinjau sebelum mencetak</span></div>
        <div class="inv-desk"><div class="inv-paper" id="inv-preview"></div></div>
      </section>
    </div>
    <div class="inv-foot">
      <button type="button" class="tp-btn tp-btn--ghost" data-inv="close">Batal</button>
      <button type="button" class="tp-btn tp-btn--primary" data-inv="print">${ic('Printer', 18)} Cetak / Simpan PDF</button>
    </div>
  </div>`
  document.body.appendChild(bg)
  const refresh = () => { bg.querySelector('#inv-preview').innerHTML = tpInvoiceHtml(st.job, st.months, { only: st.only, note: st.note, signer: st.signer }) }
  const close = () => { bg.remove(); document.removeEventListener('keydown', onKey) }
  const onKey = (e) => { if (e.key === 'Escape') close() }
  document.addEventListener('keydown', onKey)
  bg.addEventListener('input', (e) => {
    const k = e.target.dataset.inv
    if (k === 'note') st.note = e.target.value
    if (k === 'signer') st.signer = e.target.value
    if (k === 'sec') syncSections()
    refresh()
  })
  bg.addEventListener('change', (e) => {
    const k = e.target.dataset.inv
    if (k === 'job') { st.job = e.target.value; bg.querySelector('[data-inv="signer"]').placeholder = TP_JOB_LABEL[st.job] || '' }
    if (k === 'period') st.months = Number(e.target.value)
    if (k === 'sec') syncSections()
    refresh()
  })
  function syncSections() {
    const on = [...bg.querySelectorAll('[data-inv="sec"]:checked')].map((x) => x.value)
    st.only = on.length === TP_INV_SECTIONS.length ? null : on
  }
  bg.addEventListener('click', (e) => {
    if (e.target === bg) return close()
    const b = e.target.closest('[data-inv]')
    if (!b) return
    if (b.dataset.inv === 'close') return close()
    if (b.dataset.inv === 'secall') { bg.querySelectorAll('[data-inv="sec"]').forEach((x) => { x.checked = true }); syncSections(); return refresh() }
    if (b.dataset.inv === 'print') { const html = tpInvoiceHtml(st.job, st.months, { only: st.only, note: st.note, signer: st.signer }); close(); tpPrintHtml(html) }
  })
  refresh()
  bg.querySelector('[data-inv="print"]').focus()
}

/* ---------- Template dokumen (Manajer Operasional) ---------- */
const TP_TPL = [
  { id: 'kerjasama', title: 'Surat Perjanjian Kerja Sama', desc: 'Kerja sama pengelolaan media sosial dan live antara Muda Group dan brand.',
    f: [['nomor', 'Nomor surat', 'text', '001/MG-KS/XII/2026'], ['tanggal', 'Tanggal surat', 'date', '2026-12-02'], ['brand', 'Nama brand (pihak kedua)', 'text', 'Neabeauty'], ['pemilik', 'Nama pemilik brand', 'text', ''], ['ruang', 'Ruang lingkup', 'textarea', 'Pengelolaan konten media sosial, live commerce, dan pelaporan performa bulanan.'], ['mulai', 'Mulai berlaku', 'date', '2026-12-01'], ['selesai', 'Berakhir', 'date', '2027-05-31'], ['nilai', 'Nilai kerja sama (Rp)', 'text', '']],
    doc: (v) => `
      <h1>Surat Perjanjian Kerja Sama</h1><p class="tpl-c">Nomor: ${esc(v.nomor)}</p>
      <p>Pada tanggal ${tpDayLong(v.tanggal)}, yang bertanda tangan di bawah ini:</p>
      <ol><li><strong>PT Muda Utama Teknologi</strong> (Muda Group), selanjutnya disebut <strong>Pihak Pertama</strong>.</li>
      <li><strong>${esc(v.brand)}</strong>, diwakili oleh ${esc(v.pemilik || '…')}, selanjutnya disebut <strong>Pihak Kedua</strong>.</li></ol>
      <p>Pihak Pertama dan Pihak Kedua sepakat mengadakan kerja sama dengan ruang lingkup sebagai berikut:</p>
      <p class="tpl-q">${esc(v.ruang)}</p>
      <p><strong>Pasal 1 — Jangka waktu.</strong> Kerja sama berlaku mulai ${tpDayLong(v.mulai)} sampai ${tpDayLong(v.selesai)}.</p>
      <p><strong>Pasal 2 — Nilai.</strong> Nilai kerja sama sebesar Rp ${esc(v.nilai || '…')} sesuai kesepakatan terpisah.</p>
      <p><strong>Pasal 3 — Pelaporan.</strong> Pihak Pertama menyampaikan laporan performa secara berkala melalui portal transparansi.</p>
      <p><strong>Pasal 4 — Perizinan.</strong> Setiap konten, klaim produk, dan jadwal tayang wajib disetujui Pihak Kedua sebelum dipublikasikan.</p>`,
  },
  { id: 'jeda', title: 'Surat Izin Jeda Platform', desc: 'Permohonan persetujuan klien untuk menjeda aktivitas di satu platform.',
    f: [['nomor', 'Nomor surat', 'text', '002/MG-JP/XII/2026'], ['tanggal', 'Tanggal surat', 'date', '2026-12-02'], ['brand', 'Nama brand', 'text', 'Alto'], ['platform', 'Platform', 'text', 'TikTok Live'], ['alasan', 'Alasan jeda', 'textarea', 'Terdapat insiden konten yang perlu ditinjau sebelum tayang kembali.'], ['mulai', 'Jeda mulai', 'date', '2026-12-03'], ['selesai', 'Jeda sampai', 'date', '2026-12-07']],
    doc: (v) => `
      <h1>Permohonan Izin Jeda Platform</h1><p class="tpl-c">Nomor: ${esc(v.nomor)}</p>
      <p>Kepada Yth. ${esc(v.brand)}, di tempat.</p>
      <p>Dengan hormat, kami mengajukan permohonan izin untuk menjeda aktivitas di <strong>${esc(v.platform)}</strong> selama periode ${tpDayLong(v.mulai)} sampai ${tpDayLong(v.selesai)}.</p>
      <p><strong>Alasan:</strong> ${esc(v.alasan)}</p>
      <p>Selama jeda, seluruh jadwal pada platform tersebut dihentikan dan akan dilaporkan kembali setelah berlanjut. Mohon persetujuan Bapak/Ibu dengan membubuhkan tanda tangan di bawah ini.</p>
      <p>Hormat kami,<br>Manajer Operasional, Muda Group</p>
      <div class="tpl-sign"><div><div class="tpl-line"></div><p>Menyetujui (${esc(v.brand)})</p></div></div>`,
  },
  { id: 'berita', title: 'Berita Acara Persetujuan Laporan', desc: 'Catatan persetujuan klien atas laporan performa periode tertentu.',
    f: [['nomor', 'Nomor', 'text', 'BA/MG/XII/2026/01'], ['tanggal', 'Tanggal', 'date', '2026-12-02'], ['brand', 'Brand', 'text', 'Milkypedia'], ['periode', 'Periode laporan', 'text', 'November 2026'], ['catatan', 'Catatan persetujuan', 'textarea', 'Laporan konten dan live periode ini telah ditinjau dan disetujui.']],
    doc: (v) => `
      <h1>Berita Acara Persetujuan Laporan</h1><p class="tpl-c">Nomor: ${esc(v.nomor)}</p>
      <p>Pada hari ini, ${tpDayLong(v.tanggal)}, telah dilakukan peninjauan laporan performa untuk brand <strong>${esc(v.brand)}</strong> periode <strong>${esc(v.periode)}</strong>.</p>
      <p>${esc(v.catatan)}</p>
      <p>Berita acara ini dibuat sebagai dasar persetujuan dan penguncian data laporan pada portal transparansi.</p>
      <div class="tpl-sign"><div><div class="tpl-line"></div><p>Manajer Operasional</p></div><div><div class="tpl-line"></div><p>Perwakilan ${esc(v.brand)}</p></div></div>`,
  },
  { id: 'klaim', title: 'Surat Permohonan Persetujuan Klaim Produk', desc: 'Pengajuan klaim produk untuk ditinjau dan disetujui klien sebelum tayang.',
    f: [['nomor', 'Nomor surat', 'text', '004/MG-KP/XII/2026'], ['tanggal', 'Tanggal', 'date', '2026-12-02'], ['brand', 'Brand', 'text', 'Trily'], ['produk', 'Nama produk', 'text', 'Trily Teh Daun Kelor'], ['klaim', 'Klaim yang diajukan', 'textarea', 'Membantu menjaga daya tahan tubuh sebagai bagian dari pola hidup sehat.'], ['bukti', 'Dasar atau bukti pendukung', 'textarea', 'Lampirkan hasil uji atau izin edar yang relevan.']],
    doc: (v) => `
      <h1>Permohonan Persetujuan Klaim Produk</h1><p class="tpl-c">Nomor: ${esc(v.nomor)}</p>
      <p>Kepada Yth. Tim ${esc(v.brand)}, di tempat.</p>
      <p>Mohon persetujuan atas klaim produk <strong>${esc(v.produk)}</strong> yang akan digunakan dalam konten:</p>
      <p class="tpl-q">${esc(v.klaim)}</p>
      <p><strong>Dasar/bukti pendukung:</strong> ${esc(v.bukti)}</p>
      <p>Klaim ini tidak akan dipublikasikan sebelum mendapat persetujuan tertulis dari brand.</p>
      <p>Hormat kami,<br>Manajer Operasional, Muda Group</p>
      <div class="tpl-sign"><div><div class="tpl-line"></div><p>Disetujui (${esc(v.brand)})</p></div></div>`,
  },
]
const tpTplVals = (t) => {
  TP_UI.tplVals = TP_UI.tplVals || {}
  if (!TP_UI.tplVals[t.id]) TP_UI.tplVals[t.id] = Object.fromEntries(t.f.map(([k, , , d]) => [k, d]))
  return TP_UI.tplVals[t.id]
}
function tpPanelTemplate() {
  const t = TP_TPL.find((x) => x.id === TP_UI.tpl) || TP_TPL[0]
  TP_UI.tpl = t.id
  const v = tpTplVals(t)
  const field = ([k, l, type]) => {
    const id = `tpl-${t.id}-${k}`
    const input = type === 'textarea'
      ? `<textarea id="${id}" rows="3" data-tp-tpl="${k}">${esc(v[k])}</textarea>`
      : `<input id="${id}" type="${type === 'date' ? 'date' : 'text'}" value="${esc(v[k])}" data-tp-tpl="${k}">`
    return `<label class="tp-field" for="${id}">${esc(l)}${input}</label>`
  }
  return `
  <div class="tp-head"><div><h2 class="tp-h2">Template dokumen</h2><p class="tp-sub">Dokumen kerja sama dan perizinan yang sering dipakai. Isi kolom, lalu cetak.</p></div></div>
  <div class="tp-tpl-pick" role="tablist" aria-label="Pilih template">
    ${TP_TPL.map((x) => `<button type="button" class="tp-tpl-btn${x.id === t.id ? ' is-on' : ''}" role="tab" aria-selected="${x.id === t.id}" data-tp-act="tpl" data-id="${x.id}">${ic('FileText', 18)}<span><strong>${esc(x.title)}</strong><small>${esc(x.desc)}</small></span></button>`).join('')}
  </div>
  <div class="tp-tpl-wrap">
    <section class="tp-card tp-tpl-form" aria-label="Isi data template">
      <h2 class="tp-section-t">1. Isi data</h2>
      ${t.f.map(field).join('')}
      <div class="tp-modal-foot"><button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="tpl-reset">Kembalikan contoh</button>
        <button type="button" class="tp-btn tp-btn--primary" data-tp-act="tpl-print">${ic('Printer', 18)} Cetak dokumen</button></div>
    </section>
    <section class="tp-card tp-tpl-prev" aria-label="Pratinjau dokumen">
      <h2 class="tp-section-t">2. Pratinjau</h2>
      <div id="tpl-preview" class="tp-doc">${t.doc(v)}</div>
    </section>
  </div>`
}

/* ---------- Pemasangan: menu, panel, dan aksi ---------- */
Object.assign(TP_TITLES, { aset: 'Aset Desain', video: 'Analisis Video', template: 'Template Dokumen' })
Object.assign(TP_NAV_ICON, { aset: 'Image', video: 'Play', template: 'FileText' })
Object.assign(TP_NAV_BY_ROLE, {
  direktur: ['ringkasan', 'konten', 'live', 'kol', 'performa', 'risiko', 'riwayat'],
  manajer: ['ringkasan', 'konten', 'live', 'kol', 'kalender', 'template', 'performa', 'risiko', 'riwayat'],
  pic_konten: ['ringkasan', 'konten', 'video', 'performa', 'riwayat'],
  pic_desain: ['ringkasan', 'aset', 'performa', 'riwayat'],
})
TP_NAV_GROUPS.splice(0, TP_NAV_GROUPS.length, ['Menu utama', ['ringkasan']], ['Laporan', ['konten', 'video', 'live', 'kol', 'kalender', 'aset']], ['Analisis', ['performa', 'livetalent']], ['Dokumen', ['template']], ['Pengawasan', ['risiko', 'riwayat']])

Object.assign(TP_ACTS, {
  invoice: () => tpInvoiceOpen(),
  tpl: (el) => { TP_UI.tpl = el.dataset.id; tpRefresh() },
  'tpl-reset': () => { TP_UI.tplVals = {}; tpRefresh() },
  'video-more': () => { TP_UI.videoMore = !TP_UI.videoMore; tpRefresh() },
  'tpl-print': () => { const t = TP_TPL.find((x) => x.id === TP_UI.tpl) || TP_TPL[0]; tpPrintHtml(t.doc(tpTplVals(t))) },
})

document.addEventListener('input', (e) => {
  const t = e.target
  if (!t || !t.matches) return
  if (t.matches('[data-tp-tpl]')) {
    const tpl = TP_TPL.find((x) => x.id === TP_UI.tpl) || TP_TPL[0]
    tpTplVals(tpl)[t.dataset.tpTpl] = t.value
    const pv = $('#tpl-preview'); if (pv) pv.innerHTML = tpl.doc(tpTplVals(tpl))
  }
})


/* ---------- v10: beranda ringkas, fokus per jabatan, dan slider kampanye ---------- */
const TP_TIPS = {
  direktur: ['Tinjau kampanye KOL terbaru pada slider di bawah.', 'Periksa status akun di menu Risiko & Insiden.', 'Cetak invoice bila laporan periode sudah siap.'],
  manajer: ['Susun jadwal posting minggu ini di Kalender Posting.', 'Perbarui status kesehatan akun setelah tinjauan.', 'Tinjau pengajuan jeda platform yang menunggu klien.'],
  pic_konten: ['Isi unggahan Video, Foto/Feed, dan Story yang baru tayang.', 'Cek engagement unggahan terbaru.', 'Catat followers brand di akhir bulan.'],
  pic_live: ['Siapkan siaran berikutnya dan cek naskah.', 'Catat insiden dari platform beserta bukti tangkapan.', 'Pastikan ucapan host sesuai batas klaim produk.'],
  pic_desain: ['Periksa aset dengan views terendah untuk perbaikan visual.', 'Pastikan aset baru sudah tercatat di Aset Desain.', 'Bandingkan performa visual lewat Performa Brand.'],
  pic_kol: ['Lengkapi data kampanye KOL yang masih proses rekap.', 'Tandai produk prioritas sesuai arahan klien.', 'Pantau kreator dengan reach paling rendah.'],
  klien: ['Tinjau laporan yang menunggu persetujuan Anda.', 'Setujui aturan klaim produk yang masih tertunda.', 'Tulis arahan untuk konten berikutnya.'],
}
const tpTodoKey = () => 'tp_todo_' + tpRoleKey()
function tpTodoState() { try { return JSON.parse(localStorage.getItem(tpTodoKey()) || '{}') } catch (e) { return {} } }

function tpRoleExtraBody(rk) {
  const today = tpIso(new Date())
  const minggu = tpIso(new Date(Date.now() + 7 * 864e5))
  if (rk === 'direktur') return `<div class="tp-mini"><span>Status kesehatan akun</span><b>${TP_RISK[TP.accountRisk.level].label}</b></div>`
  if (rk === 'manajer') {
    const n = TP.scheduledPosts.filter((s) => !s.isDeleted && tpMayView(s) && s.status !== 'tayang' && s.date >= today && s.date <= minggu).length
    return `<div class="tp-mini"><span>Jadwal posting 7 hari ke depan</span><b>${tpNum(n)}</b></div>`
  }
  if (rk === 'pic_konten') {
    const vids = tpPosts('cur', 'Video')
    return `<div class="tp-mini"><span>Jumlah video periode ini</span><b>${tpNum(vids.length)}</b></div>
            <div class="tp-mini"><span>Engagement video</span><b>${vids.length ? tpRate(tpEr(vids)) : '—'}</b></div>`
  }
  if (rk === 'pic_live') {
    const next = TP.liveSessions.filter((s) => !s.isDeleted && tpMayView(s) && tpBrandOk(s) && s.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0]
    return next
      ? `<div class="tp-mini"><span>Siaran berikutnya · ${tpDayLong(next.date)}</span><b>${esc(next.brand)}</b><span>${esc(next.platform)} · ${next.status === 'scheduled' ? 'Terjadwal' : 'Proses rekap'}</span></div>`
      : '<p class="tp-hint">Belum ada siaran terjadwal.</p>'
  }
  if (rk === 'pic_desain') {
    const aset = TP.designAssets.filter((d) => !d.isDeleted && tpMayView(d) && tpBrandOk(d))
    const v = aset.reduce((x, d) => x + d.views, 0)
    return `<div class="tp-mini"><span>Jumlah aset</span><b>${tpNum(aset.length)}</b></div>
            <div class="tp-mini"><span>Total views aset</span><b>${tpCompact(v)}</b></div>`
  }
  if (rk === 'pic_kol') {
    const top = tpKol('cur').slice().sort((a, b) => b.views - a.views).slice(0, 3)
    return top.length
      ? top.map((r) => `<div class="tp-mini"><span>${esc(r.productName)}</span><b>${esc(r.kreator || r.kolName)}</b><span>${tpCompact(r.views)} reach · ${tpNum(r.productLinkClicks)} klik</span></div>`).join('')
      : '<p class="tp-hint">Belum ada data KOL periode ini.</p>'
  }
  if (rk === 'klien') return `<div class="tp-mini"><span>Brand Anda</span><b>${esc(TP_SESS.brand || '-')}</b></div>`
  return ''
}
function tpRoleExtra() {
  const rk = tpRoleKey()
  const tips = TP_TIPS[rk] || []
  if (!tips.length) return ''
  const st = tpTodoState()
  const todo = tips.map((t, i) => `<li><button type="button" data-tp-act="todo" data-id="${i}" aria-pressed="${!!st[i]}">
      <span class="tp-todo-box" aria-hidden="true">${st[i] ? '✓' : ''}</span><span>${esc(t)}</span></button></li>`).join('')
  const body = tpRoleExtraBody(rk)
  const shortcuts = tpNavIds().filter((id) => !['ringkasan', 'riwayat', 'pengaturan'].includes(id)).slice(0, 4)
    .map((id) => `<button type="button" class="tp-shortcut" data-tp-act="tab" data-id="${id}">${ic(TP_NAV_ICON[id] || 'LayoutDashboard', 20)}<span>${TP_TITLES[id]}</span></button>`).join('')
  return `
  <div class="tp-role-grid">
    <section class="tp-card" aria-labelledby="h-fokus">
      <h2 id="h-fokus" class="tp-section-t">Fokus saya</h2>
      <p class="tp-hint">Centang saat selesai. Disimpan di browser ini.</p>
      <ul class="tp-todo">${todo}</ul>
    </section>
    ${body ? `<section class="tp-card" aria-labelledby="h-ring"><h2 id="h-ring" class="tp-section-t">Ringkasan ${esc(tpJobLabel() || 'Anda')}</h2>${body}</section>` : ''}
    ${shortcuts ? `<section class="tp-card" aria-labelledby="h-short"><h2 id="h-short" class="tp-section-t">Pintasan</h2><div class="tp-shortcuts">${shortcuts}</div></section>` : ''}
  </div>`
}

function tpHomeSlider() {
  if (!tpNavVisible('kol')) return ''
  const list = TP.kolCampaigns.filter((k) => !k.isDeleted && tpBrandOk(k) && tpMayView(k)).sort((a, b) => b.postDate.localeCompare(a.postDate))
  if (!list.length) return ''
  const n = list.length
  const anim = !!TP_UI.homeAnim
  TP_UI.homeAnim = false
  const start = (((TP_UI.homeSlide || 0) % n) + n) % n
  TP_UI.homeSlide = start
  const shown = Array.from({ length: Math.min(3, n) }, (_, o) => list[(start + o) % n])
  const cards = shown.map((k) => `
    <button type="button" class="tp-h-card" data-tp-act="view" data-col="kolCampaigns" data-id="${esc(k.id)}">
      <span class="tp-h-top"><strong>${esc(k.kreator || k.kolName)}</strong>${k.isLocked ? tpChip('ok', '', 'Terkunci') : tpChip('warn', '', 'Proses rekap')}</span>
      <span class="tp-h-sub">${esc(k.productName)} · ${esc(k.brand)}</span>
      <span class="tp-h-kpi"><span><small>Reach</small><b>${tpCompact(k.views)}</b></span><span><small>Klik</small><b>${tpNum(k.productLinkClicks)}</b></span></span>
    </button>`).join('')
  const dots = list.slice(0, 10).map((_, i) => `<button type="button" data-tp-act="home-go" data-id="${i}" aria-label="Kampanye ${i + 1}" aria-current="${i === start}"></button>`).join('')
  const trackCls = 'tp-h-track' + (anim ? ' anim' : '') + (TP_UI.homeDir === 'prev' ? ' from-left' : '')
  return `
  <section class="tp-card" aria-labelledby="h-camp" style="margin-top:1rem">
    <div class="tp-table-head" style="border:0;padding:0 0 .8rem">
      <div><h2 id="h-camp" class="tp-section-t">Rincian kampanye KOL</h2><p class="tp-hint">${tpNum(n)} kampanye · geser dengan panah atau titik</p></div>
      <div class="tp-h-nav">
        <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="home-prev" aria-label="Kampanye sebelumnya">${ic('ChevronLeft', 18)}</button>
        <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="home-next" aria-label="Kampanye berikutnya">${ic('ChevronRight', 18)}</button>
      </div>
    </div>
    <div class="${trackCls}" aria-live="polite">${cards}</div>
    <div class="tp-dots">${dots}</div>
  </section>`
}
function tpHomeStep(d) { TP_UI.homeDir = d > 0 ? 'next' : 'prev'; TP_UI.homeSlide = (TP_UI.homeSlide || 0) + d; TP_UI.homeAnim = true; tpRefresh() }
Object.assign(TP_ACTS, {
  todo: (el) => { const s = tpTodoState(); s[el.dataset.id] = !s[el.dataset.id]; localStorage.setItem(tpTodoKey(), JSON.stringify(s)); tpRefresh() },
  'home-prev': () => tpHomeStep(-1),
  'home-next': () => tpHomeStep(1),
  'home-go': (el) => { const i = Number(el.dataset.id) || 0; TP_UI.homeDir = i >= (TP_UI.homeSlide || 0) ? 'next' : 'prev'; TP_UI.homeSlide = i; TP_UI.homeAnim = true; tpRefresh() },
})

/* Kolom pencarian tanpa kehilangan fokus saat tampilan diperbarui */
document.addEventListener('input', (e) => {
  const t = e.target
  if (!t || !t.matches || !t.matches('[data-tp-search]')) return
  TP_UI[t.dataset.tpSearch] = t.value
  const pos = t.selectionStart
  tpRefresh()
  const again = document.getElementById(t.id)
  if (again) { again.focus(); try { again.setSelectionRange(pos, pos) } catch (err) { /* abaikan */ } }
})
