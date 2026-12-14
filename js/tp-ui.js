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
  ExternalLink: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  RefreshCw: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  Link2: '<path d="M9 17H7A5 5 0 0 1 7 7h2"/><path d="M15 7h2a5 5 0 1 1 0 10h-2"/><line x1="8" x2="16" y1="12" y2="12"/>',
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
const TP_TITLES = { ringkasan: 'Dashboard', konten: 'Laporan Konten', live: 'Laporan Live', kol: 'KOL', kalender: 'Kalender', risiko: 'Risiko & Insiden', performa: 'Performa Klien', livetalent: 'Analisis Live Talent', riwayat: 'Riwayat', admin: 'Admin & Akses', pengaturan: 'Pengaturan' }
const TP_NAV_ICON = { ringkasan: 'LayoutDashboard', konten: 'Image', live: 'Radio', kol: 'Users', kalender: 'Calendar', risiko: 'ShieldCheck', performa: 'TrendingUp', livetalent: 'Video', riwayat: 'Clock', admin: 'ShieldCheck', pengaturan: 'Settings' }
const TP_NAV_BY_ROLE = {
  direktur: ['ringkasan', 'konten', 'live', 'kol', 'performa', 'risiko', 'riwayat', 'admin'],
  manajer: ['ringkasan', 'kalender', 'performa', 'risiko', 'riwayat'],
  pic_konten: ['ringkasan', 'konten', 'performa', 'riwayat'],
  pic_live: ['ringkasan', 'live', 'risiko', 'livetalent', 'performa', 'riwayat'],
  pic_kol: ['ringkasan', 'kol', 'kalender', 'performa', 'riwayat'],
  pic_desain: ['ringkasan', 'performa', 'riwayat'],
  klien: ['ringkasan', 'konten', 'live', 'kol', 'kalender', 'risiko', 'riwayat'],
}
const TP_NAV_GROUPS = [
  ['Menu utama', ['ringkasan']],
  ['Laporan', ['konten', 'live', 'kol', 'kalender']],
  ['Analisis', ['performa', 'livetalent']],
  ['Informasi', ['risiko', 'riwayat']],
  ['Sistem', ['admin']],
]
const tpRoleKey = () => (tpIsKlien() ? 'klien' : TP_SESS ? TP_SESS.id : '')
const tpIsDirektur = () => !!TP_SESS && (TP_SESS.id === 'direktur' || String(TP_SESS.rbacRole || '').toUpperCase() === 'SUPER_ADMIN')
function tpTitleOf(id) {
  const cfg = typeof TP !== 'undefined' && TP && TP.systemConfigs ? TP.systemConfigs : null
  if (cfg && cfg.navOverrides && cfg.navOverrides[id] && cfg.navOverrides[id].label) return cfg.navOverrides[id].label
  if (cfg && Array.isArray(cfg.customSubmenus)) {
    const cs = cfg.customSubmenus.find((x) => x && x.id === id)
    if (cs && cs.label) return cs.label
  }
  return TP_TITLES[id] || id
}
function tpNavIds() {
  const base = [...(TP_NAV_BY_ROLE[tpRoleKey()] || []), 'pengaturan']
  const cfg = typeof TP !== 'undefined' && TP ? TP.systemConfigs : null
  const em = typeof tpCurrentEmail === 'function' ? tpCurrentEmail() : ((TP_SESS && TP_SESS.email) || '')
  const userRec = (typeof TP !== 'undefined' && TP && Array.isArray(TP.appUsers) && em)
    ? TP.appUsers.find((u) => String(u.email || '').toLowerCase() === em.toLowerCase())
    : null
  if (window.PortalSchema && typeof window.PortalSchema.resolveDynamicNav === 'function') {
    const resolved = window.PortalSchema.resolveDynamicNav(base, cfg, userRec, TP_SESS)
    if (!resolved.includes('pengaturan')) resolved.push('pengaturan')
    return resolved
  }
  return base
}
const tpNavVisible = (id) => tpNavIds().includes(id)
function tpLoadMoreBtn(feedKey, remaining) {
  if (!remaining || remaining <= 0) return ''
  return `<div class="tp-load-more-wrap"><button type="button" class="tp-btn tp-btn--ghost tp-load-more" data-tp-act="feed-more" data-id="${esc(feedKey)}">↓ Muat 5 Lainnya (${tpNum(remaining)} tersisa)</button></div>`
}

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
    const subLocked = typeof tpIsPicSubmissionLocked === 'function' && tpIsPicSubmissionLocked()
    if (tpCan(TP_EDIT_CAP[col])) {
      if (subLocked) {
        out.push(`<span class="tp-ib tp-ib--lock">${ic('Lock', 16)}<span>Terkunci batas waktu</span></span>`)
      } else {
        out.push(tpBtn('edit', 'Ubah', 'Pencil', at, 'edit'))
        out.push(tpBtn('delete', 'Hapus', 'Trash2', at, 'bad'))
      }
    } else if (tpCan('client') && TP_CLIENT_COLS.includes(col)) {
      out.push(tpBtn('edit', 'Arahan', 'Pencil', at, 'edit'))
    }
    if (tpCan('approve') && item.status !== 'scheduled') out.push(tpBtn('approve', 'Setujui & kunci', 'Lock', at, 'ok'))
  }
  if (typeof tpRenderMediaChip === 'function') {
    const mc = tpRenderMediaChip(item)
    if (mc) out.push(mc)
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
  const rawIds = tpNavIds()
  const ids = window.PortalSchema && typeof window.PortalSchema.canRoleAccessMenu === 'function'
    ? rawIds.filter((id) => window.PortalSchema.canRoleAccessMenu(TP_SESS, id))
    : rawIds
  if (!ids.includes(TP_UI.tab)) TP_UI.tab = ids.includes('ringkasan') ? 'ringkasan' : (ids.includes('bayar') ? 'bayar' : (ids[0] || 'pengaturan'))
  const klien = tpIsKlien()
  const who = TP_PREFS.nama || (klien ? (TP_SESS.brand || 'Klien') : tpJobLabel())
  const role = klien ? 'Klien · Pemilik Klien' : tpJobLabel()
  const em = typeof tpCurrentEmail === 'function' ? tpCurrentEmail() : ((TP_SESS && TP_SESS.email) || '')
  const userRec = (typeof TP !== 'undefined' && TP && Array.isArray(TP.appUsers) && em)
    ? TP.appUsers.find((u) => String(u.email || '').toLowerCase() === em.toLowerCase())
    : null
  const curated = window.PortalSchema && typeof window.PortalSchema.formatCuratedHeaderHighlights === 'function'
    ? window.PortalSchema.formatCuratedHeaderHighlights(userRec, { ...(TP_SESS || {}), name: who, roleLabel: role })
    : { avatarUrl: '', name: who, roleOrNik: role, nik: '' }
  const displayName = curated.name || who
  const displaySub = curated.roleOrNik || role
  const initials = displayName.split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase() || 'MG'
  const avatarHtml = curated.avatarUrl
    ? `<img class="tp-avatar tp-avatar-img" src="${esc(curated.avatarUrl)}" alt="${esc(displayName)}">`
    : `<span class="tp-avatar" aria-hidden="true">${esc(initials)}</span>`
  const headerAvatarHtml = curated.avatarUrl
    ? `<img class="tp-avatar tp-avatar--sm tp-avatar-img" src="${esc(curated.avatarUrl)}" alt="${esc(displayName)}">`
    : `<span class="tp-avatar tp-avatar--sm" aria-hidden="true">${esc(initials)}</span>`
  const item = (id) => `<button type="button" class="tp-tab tp-nav-item" id="tab-${esc(id)}" aria-selected="${TP_UI.tab === id}" ${TP_UI.tab === id ? 'aria-current="page"' : ''} data-tp-act="tab" data-id="${esc(id)}">${ic(TP_NAV_ICON[id] || 'FileText', 18)}<span>${esc(tpTitleOf(id))}</span></button>`
  const groupedIds = new Set(TP_NAV_GROUPS.flatMap(([, list]) => list))
  const extraIds = ids.filter((id) => id !== 'pengaturan' && !groupedIds.has(id))
  const allGroups = extraIds.length ? [...TP_NAV_GROUPS, ['Menu Kustom', extraIds]] : TP_NAV_GROUPS
  const metaBizUrl = (window.PortalSchema && window.PortalSchema.META_BUSINESS_URL) || 'https://share.google/flwRBKmxvJe3GqpjE'
  const groups = allGroups.map(([g, list]) => {
    const items = list.filter((id) => ids.includes(id)).map(item).join('')
    return items ? `<p class="tp-nav-h">${esc(g)}</p>${items}` : ''
  }).join('') + `<p class="tp-nav-h">Integrasi</p><a class="tp-tab tp-nav-item tp-nav-ext" href="${esc(metaBizUrl)}" target="_blank" rel="noopener noreferrer">${ic('ExternalLink', 18)}<span>Meta Business</span></a>`
  const h = TP_HIST[TP_SESS.id] || { undo: [], redo: [] }
  const panels = { ...(typeof TP_EXT_PANELS !== 'undefined' ? TP_EXT_PANELS : {}), ringkasan: tpPanelHome, materi: tpPanelMateri, uploads: typeof tpPanelUploads === 'function' ? tpPanelUploads : () => tpEmpty('Memuat galeri unggahan...'), konten: tpPanelKonten, video: tpPanelVideo, live: tpPanelLive, kol: tpPanelKol, kalender: tpPanelKalender, visit: tpPanelVisit, aset: tpPanelAset, template: tpPanelTemplate, risiko: tpPanelRisk, performa: () => tpPanelAnalysis('performa'), livetalent: () => tpPanelAnalysis('live'), portofolio: () => tpPanelAnalysis('portofolio'), chat: tpPanelChat, validasi: tpPanelValidasi, riwayat: tpPanelLog, admin: tpPanelAdmin, pengaturan: tpPanelPengaturan }
  const menuAllowed = !window.PortalSchema || typeof window.PortalSchema.canRoleAccessMenu !== 'function' || window.PortalSchema.canRoleAccessMenu(TP_SESS, TP_UI.tab)
  const activePanelFn = menuAllowed ? (panels[TP_UI.tab] || (() => tpPanelCustomSub(TP_UI.tab))) : (panels[ids[0]] || tpPanelPengaturan)
  const noFilterTabs = ['pengaturan', 'performa', 'livetalent', 'kalender', 'visit', 'template', 'admin', 'chat', 'validasi', 'infoclient', 'dataklien', 'pantau', 'bayar', 'pph', 'surat', 'karyawan']
  const curTitle = tpTitleOf(TP_UI.tab)
  if (TP_UI.tab === 'validasi' && typeof window.tpInitSignaturePad === 'function') {
    setTimeout(() => window.tpInitSignaturePad(), 0)
  }
  return `
  <div class="tp-app">
    <aside class="tp-side" id="tp-side" aria-label="Menu utama">
      <div class="tp-user">${avatarHtml}
        <div><strong>${esc(displayName)}</strong><small>${esc(displaySub)}</small></div></div>
      <nav class="tp-nav" aria-label="Navigasi dashboard">${groups}</nav>
      <div class="tp-side-foot">
        ${item('pengaturan')}
        <a class="tp-nav-item" href="#beranda">${ic('Globe', 18)}<span>Lihat Landing Page</span></a>
        <a class="tp-nav-item" href="#/peran">${ic('ArrowLeftRight', 18)}<span>Ganti peran</span></a>
        <button type="button" class="tp-nav-item" data-tp-act="logout">${ic('LogOut', 18)}<span>Keluar</span></button>
      </div>
    </aside>
    <div class="tp-col">
      <header class="tp-top">
        <button type="button" class="tp-menu-btn" data-tp-act="menu" aria-controls="tp-side" aria-expanded="false">${ic('Menu', 22)}<span>Menu</span></button>
        <p class="tp-crumb">${esc(role)} <span aria-hidden="true">/</span> <strong>${esc(curTitle)}</strong></p>
        <div class="tp-top-r">
          <button type="button" class="tp-header-profile" data-tp-act="tab" data-id="pengaturan" title="Pengaturan Profil">
            ${headerAvatarHtml}
            <span class="tp-header-profile-txt"><strong>${esc(displayName)}</strong><small>${esc(displaySub)}</small></span>
          </button>
          <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="help-ai">${ic('Sparkles', 16)} Panduan AI</button>
          ${klien ? '' : '<button type="button" class="tp-btn tp-btn--primary tp-btn--sm" data-tp-act="invoice">' + ic('FileText', 16) + ' Report</button>'}
          <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="undo" ${h.undo.length ? '' : 'disabled'}>${ic('Undo2', 16)} Batalkan (${h.undo.length})</button>
          <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="redo" ${h.redo.length ? '' : 'disabled'}>${ic('Redo2', 16)} Ulangi (${h.redo.length})</button>
        </div>
      </header>
      <main class="tp-content" id="tp-panel">
        <p class="tp-page-kicker">${TP_UI.tab === 'ringkasan' ? 'Dashboard ' + esc(klien ? 'klien' : tpJobLabel()) : 'Halaman ' + esc(curTitle)}</p>
        ${typeof tpAnnualNoticeHtml === 'function' ? tpAnnualNoticeHtml() : ''}
        ${((typeof TP_EXT_NOFILTER !== 'undefined' && TP_EXT_NOFILTER.includes(TP_UI.tab)) || noFilterTabs.includes(TP_UI.tab) || String(TP_UI.tab).startsWith('sub-')) ? '' : tpGlobalFilters()}
        ${activePanelFn()}
      </main>
    </div>
  </div>`
}

/* ---------- Timeline Tetap Bulanan Kalender (Terintegrasi di Kalender) ---------- */
function tpDeadlineNoticeHtml() {
  return ''
}

function tpPlannerInfoBannerHtml() {
  return ''
}

function tpCalendarTimelineHtml() {
  const items = (window.PortalSchema && Array.isArray(window.PortalSchema.FIXED_MONTHLY_TIMELINE) && window.PortalSchema.FIXED_MONTHLY_TIMELINE.length)
    ? window.PortalSchema.FIXED_MONTHLY_TIMELINE
    : [
        { dateLabel: 'Tanggal 1–5', text: 'Content Planner dikirim ke client (serentak atau berkala sesuai kebutuhan client).' },
        { dateLabel: 'Tanggal 6', text: 'Proses revisi Content Planner berdasarkan feedback client.' },
        { dateLabel: 'Tanggal 7', text: 'Content Planner final diupload ke Grup DIV Kreatif sebagai acuan produksi.' },
        { dateLabel: 'Tanggal 8', text: 'Mulai proses produksi konten.' },
        { dateLabel: 'Tanggal 8–13', text: 'Pengambilan konten (visit area), shooting, dan pengumpulan aset pendukung.' },
        { dateLabel: 'Tanggal 15', text: 'Mulai upload konten sesuai jadwal yang telah ditentukan.' }
      ]
  return `
  <section class="tp-cal-timeline tp-cal-timeline--bottom" aria-label="Timeline Fix Tiap Bulan">
    <div class="tp-cal-timeline-head">
      <strong>${ic('Calendar', 16)} TIMELINE FIX TIAP BULAN</strong>
    </div>
    <ul class="tp-cal-timeline-grid">
      ${items.map((item) => `
        <li class="tp-cal-timeline-item">
          <span class="tp-cal-timeline-date">${ic('Calendar', 14)} ${esc(item.dateLabel)}</span>
          <p class="tp-cal-timeline-desc">${esc(item.text)}</p>
        </li>`).join('')}
    </ul>
  </section>`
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
  if (showKol) cards.push(tpStatCard('blue3', 'KOL', tpNum(tpKol('cur').length), 'kampanye periode ini', 'Users', 'kol'))
  if (showAset) cards.push(tpStatCard('blue1', 'Aset desain', tpNum(TP.designAssets.filter((d) => !d.isDeleted && tpMayView(d) && tpBrandOk(d)).length), 'aset yang tercatat', 'Image', 'aset'))
  if (showCal) {
    const allCal = tpCalItems(tpIso(new Date()).slice(0, 7), 'ALL')
    cards.push(tpStatCard('blue2', 'Kalender', tpNum(allCal.length), tpIsKlien() ? 'jadwal kalender bulan ini' : 'live, konten & jadwal bulan ini', 'Calendar', 'kalender'))
  }
  const filteredInc = window.PortalSchema && typeof window.PortalSchema.filterIncidentsByClient === 'function'
    ? window.PortalSchema.filterIncidentsByClient(TP.incidentTickets, TP_SESS, TP_UI.brand, { liveSessions: TP.liveSessions })
    : TP.incidentTickets.filter((x) => !x.isDeleted && tpBrandOk(x) && tpMayView(x))
  const riskScopeLabel = tpIsKlien() ? (TP_SESS.brand || 'Klien Anda') : (TP_UI.brand && TP_UI.brand !== 'ALL' ? TP_UI.brand : 'Semua Klien')
  if (showRisk) cards.push(tpStatCard('blue3', 'Risiko & Insiden', TP_RISK[TP.accountRisk.level].label, `${tpNum(filteredInc.length)} tiket · ${riskScopeLabel}`, 'ShieldCheck', 'risiko'))
  if (!showCal && (showKonten || showLive || showKol)) cards.push(tpStatCard('blue1', 'Menunggu persetujuan', tpNum(pending), tpIsKlien() ? 'laporan perlu Anda tinjau' : 'laporan belum dikunci klien', 'Clock', showRisk ? 'risiko' : 'konten'))

  const widgetDefs = {
    kpi: () => `<div class="tp-stats-row">${cards.join('') || tpEmpty('Belum ada ringkasan untuk jabatan ini.')}</div>`,
    alerts: () => tpAlertList(),
    roleExtra: () => tpRoleExtra(),
    kolSlider: () => tpHomeSlider(),
  }
  const sysWidgets = TP && TP.systemConfigs && Array.isArray(TP.systemConfigs.dashboardWidgets) && TP.systemConfigs.dashboardWidgets.length
    ? TP.systemConfigs.dashboardWidgets
    : [
        { id: 'kpi', enabled: true },
        { id: 'alerts', enabled: true },
        { id: 'roleExtra', enabled: true },
        { id: 'kolSlider', enabled: true },
      ]
  const renderedBlocks = sysWidgets
    .filter((w) => w && w.enabled !== false && typeof widgetDefs[w.id] === 'function')
    .map((w) => widgetDefs[w.id]())
    .join('')

  return `
  ${renderedBlocks}
  ${tpHelp([['Kartu ringkasan', 'Angka singkat. Ketuk kartu untuk membuka halaman detailnya.'], ['Fokus saya', 'Daftar tugas pribadi di browser ini. Centang saat selesai.'], ['Terkunci', 'Laporan sudah disetujui klien dan tidak bisa diubah lagi.']])}`
}
function tpAlertList() {
  const items = []
  const u = tpUnresolved().length
  if (u) items.push(`<li><button type="button" class="tp-alert-row" data-tp-act="open-unresolved">${ic('MessageSquare', 18)} ${u} diskusi belum selesai</button></li>`)
  const incList = window.PortalSchema && typeof window.PortalSchema.filterIncidentsByClient === 'function'
    ? window.PortalSchema.filterIncidentsByClient(TP.incidentTickets, TP_SESS, TP_UI.brand, { liveSessions: TP.liveSessions })
    : TP.incidentTickets.filter((x) => tpMayView(x) && tpBrandOk(x))
  const j = incList.filter((x) => x.handoverRequested && !x.handoverApprovedByClient).length
  if (j && tpNavVisible('risiko')) items.push(`<li><button type="button" class="tp-alert-row tp-alert-row--bad" data-tp-act="tab" data-id="risiko">${ic('ShieldCheck', 18)} ${j} pengajuan jeda platform ${tpIsKlien() ? 'menunggu Anda' : 'menunggu klien'}</button></li>`)
  if (!items.length) return ''
  return `<section class="tp-card tp-alerts" aria-label="Perlu perhatian"><h2 class="tp-h3">Perlu perhatian</h2><ul>${items.join('')}</ul></section>`
}

/* ---------- Laporan Konten ---------- */
function tpPanelKonten() {
  const fmt = TP_UI.fmt
  const rows = tpPosts('cur', fmt), prev = tpPosts('prev', fmt)
  const list = tpPostList(fmt)
  const feed = window.PortalSchema
    ? window.PortalSchema.paginateFeed(list, (TP_UI.feedLimits && TP_UI.feedLimits.konten) || 5)
    : { visible: list.slice(0, 5), remaining: Math.max(0, list.length - 5) }
  const items = feed.visible
  const seg = TP_FORMATS.map((f) => `<button type="button" class="tp-seg" role="tab" aria-selected="${f === fmt}" data-tp-act="fmt" data-id="${esc(f)}">${f}</button>`).join('')
  const latestDay = list[0]?.date || tpIso(new Date())
  const subLocked = typeof tpIsPicSubmissionLocked === 'function' && tpIsPicSubmissionLocked()
  const tools = []
  if (tpCan('konten') && !subLocked) tools.push(tpPrimary('new', 'Tambah unggahan', 'Plus', 'data-col="postMetrics"'), tpFileBtn('konten', 'Impor Excel'), tpSecondary('gs-import-tp', 'Impor Google Sheets', 'FileUp', 'data-id="konten"'))
  if (tpCan('export')) tools.push(tpSecondary('export', 'Unduh Excel', 'Download', 'data-id="konten"'), tpSecondary('gs-export-tp', 'Ekspor Google Sheets', 'FileSpreadsheet', 'data-id="konten"'), tpSecondary('gs-periodic', 'Berkala -> Google Sheets', 'FileSpreadsheet'))
  if (tpCan('konten')) tools.push(tpSecondary('template', 'Template', 'FileUp', 'data-id="konten"'))
  if (tpNavVisible('kalender')) tools.push(tpSecondary('cal-jump', 'Lihat di Kalender', 'Calendar', `data-day="${esc(latestDay)}" data-cal-type="postMetrics"`))
  const dayCell = (d) => tpNavVisible('kalender')
    ? `<button type="button" class="tp-link-date" data-tp-act="cal-jump" data-day="${esc(d)}" data-cal-type="postMetrics" title="Buka tanggal ini di Kalender">${tpDayShort(d)}</button>`
    : tpDayShort(d)
  const tableRows = items.map((p, i) => `<tr><td>${i + 1}</td><td>${dayCell(p.date)}</td><td>${esc(p.brand)}</td><td>${esc(p.platform)}</td><td class="tp-wrapcell">${esc(p.title)}</td><td>${tpNum(p.views)}</td><td>${tpNum(p.likes)}</td><td>${tpNum(p.comments)}</td><td>${tpNum(p.shares)}</td><td>${fmt === 'Video' ? tpNum(p.subscribes) : '0'}</td><td>${tpRate(tpEr([p]))}</td><td>${tpRowActions('postMetrics', p)}</td></tr>`)
  return `
  ${tpDeadlineNoticeHtml()}
  ${tools.length ? tpToolbar(tools) : ''}
  <div class="tp-seg-wrap" role="tablist" aria-label="Jenis unggahan">${seg}</div>
  <div class="tp-stats-row tp-stats-row--3">
    ${tpStatCard('blue1', 'Unggahan ' + fmt, tpNum(rows.length), tpChange(rows.length, prev.length, 'pct').txt, 'Image', 'konten')}
    ${tpStatCard('blue2', 'Total views', tpCompact(tpSumBy(rows, 'views')), 'dibanding periode sebelumnya', 'Eye', 'konten')}
    ${tpStatCard('blue3', 'Engagement', tpRate(tpEr(rows)), 'like + comment + share dibanding views', 'Share2', 'konten')}
  </div>
  <section class="tp-card tp-table-card">
    <div class="tp-table-head"><h2 class="tp-section-t">Daftar unggahan ${fmt}</h2><p class="tp-hint">Menampilkan ${tpNum(items.length)} dari ${tpNum(list.length)} unggahan${tpNavVisible('kalender') ? ' · ketuk tanggal untuk membuka di Kalender' : ''}</p></div>
    ${list.length ? `<div class="tp-table-wrap"><table class="tp-table tp-table--main"><thead><tr><th>No</th><th>Tanggal</th><th>Klien</th><th>Platform</th><th>Judul</th><th>Views</th><th>Like</th><th>Comment</th><th>Share</th><th>Subscribe</th><th>Engagement</th><th>Tindakan</th></tr></thead><tbody>${tableRows.join('')}</tbody></table></div>${tpLoadMoreBtn('konten', feed.remaining)}` : tpEmpty('Belum ada unggahan ' + fmt + ' pada klien ini.')}
  </section>
  <details class="tp-fold"><summary>${ic('BarChart3', 18)} Lihat grafik peningkatan followers</summary>
    <section class="tp-card"><p class="tp-hint" style="margin-bottom:.6rem">Followers klien di akhir setiap bulan.</p>${tpFollowersChart()}
    ${tpCan('followers') && !subLocked ? `<div style="margin-top:.8rem">${tpSecondary('followers', 'Catat followers bulan ini', 'Plus')}</div>` : ''}</section>
  </details>`
}

/* ---------- Laporan Live ---------- */
function tpPanelLive() {
  const cur = tpAggLive(tpLive('cur'))
  const list = tpLiveList()
  const feed = window.PortalSchema
    ? window.PortalSchema.paginateFeed(list, (TP_UI.feedLimits && TP_UI.feedLimits.live) || 5)
    : { visible: list.slice(0, 5), remaining: Math.max(0, list.length - 5) }
  const items = feed.visible
  const latestDay = list[0]?.date || tpIso(new Date())
  const subLocked = typeof tpIsPicSubmissionLocked === 'function' && tpIsPicSubmissionLocked()
  const tools = []
  if (tpCan('live') && !subLocked) tools.push(tpPrimary('new', 'Tambah siaran', 'Plus', 'data-col="liveSessions"'), tpFileBtn('live', 'Impor Excel'), tpSecondary('gs-import-tp', 'Impor Google Sheets', 'FileUp', 'data-id="live"'))
  if (tpCan('export')) tools.push(tpSecondary('export', 'Unduh Excel', 'Download', 'data-id="live"'), tpSecondary('gs-export-tp', 'Ekspor Google Sheets', 'FileSpreadsheet', 'data-id="live"'))
  if (tpCan('live')) tools.push(tpSecondary('template', 'Template', 'FileUp', 'data-id="live"'))
  if (tpNavVisible('kalender')) tools.push(tpSecondary('cal-jump', 'Lihat di Kalender', 'Calendar', `data-day="${esc(latestDay)}" data-cal-type="liveSessions"`))
  const dayCell = (d) => tpNavVisible('kalender')
    ? `<button type="button" class="tp-link-date" data-tp-act="cal-jump" data-day="${esc(d)}" data-cal-type="liveSessions" title="Buka tanggal ini di Kalender">${tpDayShort(d)}</button>`
    : tpDayShort(d)
  const tableRows = items.map((s, i) => `<tr><td>${i + 1}</td><td>${dayCell(s.date)}</td><td>${esc(s.brand)}</td><td>${esc(s.platform)}</td><td>${tpNum(s.views)}</td><td>${tpNum(s.productClicks)}</td><td>${tpNum(s.orders)}</td><td>${s.hasIncident ? tpChip('warn', 'AlertTriangle', 'Ada') : 'Aman'}</td><td>${tpRowActions('liveSessions', s)}</td></tr>`)
  return `
  ${tpDeadlineNoticeHtml()}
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
    <div class="tp-table-head"><h2 class="tp-section-t">Daftar siaran</h2><p class="tp-hint">Menampilkan ${tpNum(items.length)} dari ${tpNum(list.length)} siaran${tpNavVisible('kalender') ? ' · ketuk tanggal untuk membuka di Kalender' : ''}</p></div>
    ${list.length ? `<div class="tp-table-wrap"><table class="tp-table tp-table--main"><thead><tr><th>No</th><th>Tanggal</th><th>Klien</th><th>Platform</th><th>Penonton</th><th>Klik produk</th><th>Pesanan</th><th>Insiden</th><th>Tindakan</th></tr></thead><tbody>${tableRows.join('')}</tbody></table></div>${tpLoadMoreBtn('live', feed.remaining)}` : tpEmpty('Belum ada siaran pada filter ini.')}
  </section>
  <details class="tp-fold"><summary>${ic('BarChart3', 18)} Lihat grafik dan corong penjualan</summary>
    <section class="tp-card tp-charts" style="margin-top:0"><div>${tpLineChart()}</div><div>${tpFunnelHtml()}</div></section>
  </details>`
}

function tpCalPostDetailHtml(s) {
  const rawPillar = s.content_pillar || s.contentPillar || ''
  const pillar = rawPillar && window.PortalSchema && typeof window.PortalSchema.normalizeContentPillar === 'function'
    ? window.PortalSchema.normalizeContentPillar(rawPillar)
    : rawPillar
  const ctype = s.content_type || (s.title && s.format && s.format !== s.title ? s.format : '')
  const refUrl = window.PortalSchema && typeof window.PortalSchema.safeExternalUrl === 'function'
    ? window.PortalSchema.safeExternalUrl(s.reference_link)
    : (/^https?:\/\//i.test(s.reference_link || '') ? s.reference_link : '')
  const refMedia = s.reference_media_url || s.hd_file_url || (s.material && s.material.url) || s.mediaUrl || ''
  const safeMedia = /^https?:\/\/|^\/uploads\//i.test(refMedia) ? refMedia : ''
  const plats = Array.isArray(s.platforms) && s.platforms.length
    ? s.platforms
    : (s.platform ? String(s.platform).split(',').map((x) => x.trim()).filter(Boolean) : [])
  const platBadges = plats.map((pl) => `<span class="tp-chip tp-chip--info">${esc(pl)}</span>`).join('')
  const badges = [
    pillar ? `<span class="tp-cal-pillar-badge">${esc(pillar)}</span>` : '',
    ctype ? `<span class="tp-cal-type-badge">${esc(ctype)}</span>` : '',
    platBadges,
  ].filter(Boolean).join('')
  const conceptFlow = s.concept_flow || s.concept || ''
  const mgrRef = s.manager_reference || ''
  const blocks = [
    conceptFlow ? `<p><strong>Contoh Konsep / Alur Konten:</strong> ${esc(conceptFlow)}</p>` : '',
    mgrRef ? `<p><strong>Referensi dari Manajer Operasional:</strong> ${esc(mgrRef)}</p>` : '',
    s.caption ? `<p><strong>Caption:</strong> ${esc(s.caption)}</p>` : '',
    s.hashtags ? `<p class="tp-cal-hashtags">${esc(s.hashtags)}</p>` : '',
    refUrl ? `<p><a class="tp-cal-ref-link" href="${esc(refUrl)}" target="_blank" rel="noopener noreferrer">${ic('ExternalLink', 13)} URL</a></p>` : '',
    !s.mediaUrl && safeMedia ? `<p><a class="tp-cal-ref-link" href="${esc(safeMedia)}" target="_blank" rel="noopener noreferrer" download>${ic('Download', 13)} Unduh Media / HD</a></p>` : '',
  ].filter(Boolean).join('')
  return `${badges ? `<div class="tp-cal-badges">${badges}</div>` : ''}${blocks ? `<div class="tp-cal-meta-block">${blocks}</div>` : ''}`
}

/* ---------- Tampilan Kalender Khusus Klien (hanya jadwal kalender & catatan revisi) ---------- */
function tpClientCalendarBody(brandName, opts = {}) {
  const m = TP_UI.calMonth
  const first = new Date(m + '-01T00:00:00')
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const lead = (first.getDay() + 6) % 7
  const items = tpCalItems(m, 'ALL', 'ALL', { clientOnly: true, brand: brandName })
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
    cells += `<button type="button" class="${cls}" data-tp-act="cal-day" data-id="${iso}" aria-pressed="${iso === sel}" aria-label="${tpDayLong(iso)}, ${list.length} jadwal">
      <span class="tp-cal-n">${d}</span>
      <span class="tp-cal-dots" aria-hidden="true">${list.slice(0, 3).map((s) => {
        const meta = window.PortalSchema ? window.PortalSchema.calStatusMeta(s, todayIso) : { dotClass: 'tp-dot2--YELLOW', color: '#F59E0B' }
        return `<span class="tp-dot2 ${meta.dotClass}" style="background:${meta.color};border-color:${meta.color}"></span>`
      }).join('')}${list.length > 3 ? `<small>+${list.length - 3}</small>` : ''}</span>
    </button>`
  }
  const dayItems = byDay[sel] || []
  const detail = dayItems.map((s, idx) => {
    const itemTitle = s.title || s.format || 'Jadwal Unggahan'
    const itemMeta = [s.brand, s.platform].filter(Boolean).join(' · ')
    const timeLabel = s.time || s._typeLabel || 'Jadwal'
    const meta = window.PortalSchema ? window.PortalSchema.calStatusMeta(s, todayIso) : { code: 'YELLOW', color: '#F59E0B', label: 'Tertunda / Terjadwal', chipClass: 'tp-chip--cal-yellow', itemClass: 'tp-cal-item--YELLOW' }
    const deadlineBadge = s.deadline ? `<span class="tp-cal-deadline">${ic('Clock', 13)} Batas Waktu: ${tpDayLong(s.deadline)}</span>` : ''
    const noteText = s.client_revision_note || s.client_feedback_note || ''
    const savedFeedback = noteText
      ? `<div class="tp-client-feedback-box">
          <strong>${ic('MessageSquare', 14)} Catatan Klien Sebelumnya</strong>
          <p>${esc(noteText)}</p>
          <small>Dari: ${esc(s.client_feedback_brand || s.brand || brandName)}${s.client_feedback_email ? ' (' + esc(s.client_feedback_email) + ')' : ''}</small>
        </div>`
      : ''
    return `
    <li class="tp-cal-item ${meta.itemClass}">
      <div class="tp-cal-item-h">
        <span class="tp-post-num">Post #${idx + 1}</span>
        <strong>${esc(timeLabel)}</strong>
        <span class="tp-chip ${meta.chipClass}">${esc(meta.label)}</span>
        ${s._typeLabel ? `<span class="tp-cal-src tp-cal-src--${esc(s._pic)}">${esc(s._typeLabel)}</span>` : ''}
        ${deadlineBadge}
      </div>
      <p class="tp-cal-item-t">${esc(itemTitle)}</p>
      ${itemMeta ? `<p class="tp-hint">${esc(itemMeta)}</p>` : ''}
      ${tpCalPostDetailHtml(s)}
      ${s.note ? `<div class="tp-cal-note"><strong>Catatan produksi:</strong> ${esc(s.note)}</div>` : ''}
      ${savedFeedback}
    </li>`
  }).join('')
  const postChoices = []
  const seenPosts = new Set()
  ;[...dayItems, ...items].forEach((p, idx) => {
    if (!p || !p.id || seenPosts.has(p.id)) return
    if (p._col !== 'scheduledPosts' && !String(p.id).startsWith('sp')) return
    seenPosts.add(p.id)
    const dayTag = p.date === sel ? ` · Post #${idx + 1}` : ''
    postChoices.push({
      id: p.id,
      label: `${tpDayShort(p.date)}${dayTag} · ${p.title || p.format || 'Jadwal Unggahan'} (${p.platform || 'Media Sosial'})`
    })
  })
  const clientNames = typeof tpClientNames === 'function' ? tpClientNames() : TP_BRANDS
  const defEmail = (TP_SESS && TP_SESS.email) || ''
  const feedbackFormHtml = `
    <form class="tp-feedback-form" data-tp-form="planner-feedback" aria-labelledby="pf-h">
      <h3 id="pf-h" class="tp-h3">Kirim Catatan Revisi Klien</h3>
      <p class="tp-hint" style="margin-bottom:.65rem">Tulis masukan per postingan lalu tekan Simpan agar langsung tersimpan ke Content Planner tim.</p>
      <div class="tp-field">
        <label for="pf-email">Email Klien <span class="tp-req">(wajib)</span></label>
        <input id="pf-email" type="email" name="email" class="tp-input" required value="${esc(defEmail)}" placeholder="nama@perusahaan.com">
      </div>
      <div class="tp-field">
        <label for="pf-brand">Dari Klien <span class="tp-req">(wajib)</span></label>
        <select id="pf-brand" name="client_brand" class="tp-input" required>
          ${clientNames.map((b) => `<option value="${esc(b)}" ${b === brandName ? 'selected' : ''}>${esc(b)}</option>`).join('')}
        </select>
      </div>
      <div class="tp-field">
        <label for="pf-post">Postingan yang Dikomentari <span class="tp-req">(1 post = 1 catatan)</span></label>
        ${postChoices.length
          ? `<select id="pf-post" name="post_id" class="tp-input" required>
              ${postChoices.map((o) => `<option value="${esc(o.id)}">${esc(o.label)}</option>`).join('')}
            </select>`
          : `<input id="pf-post" name="post_id" class="tp-input" readonly value="" placeholder="Belum ada postingan pada bulan ini">`}
      </div>
      <div class="tp-field">
        <label for="pf-note">Catatan Revisi <span class="tp-req">(wajib)</span></label>
        <textarea id="pf-note" name="revision_note" class="tp-input" rows="3" required maxlength="1000" placeholder="Contoh: Mohon sesuaikan CTA di akhir video agar mengarah ke keranjang promo."></textarea>
      </div>
      <div class="tp-form-actions" style="justify-content:flex-start;margin-top:.25rem">
        <button type="submit" class="tp-btn tp-btn--primary" ${postChoices.length ? '' : 'disabled'}>${ic('Check', 16)} Simpan</button>
      </div>
    </form>`
  return `
  ${opts.embedded ? `<div class="tp-head">
    <div>
      <h2 class="tp-h2">Kalender</h2>
    </div>
  </div>` : ''}
  <div class="tp-cal-layout">
    <section class="tp-card tp-cal-left" aria-labelledby="cal-h">
      <div class="tp-cal-nav">
        <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="cal-prev" aria-label="Bulan sebelumnya">${ic('ChevronLeft', 18)}</button>
        <h2 id="cal-h" class="tp-section-t" aria-live="polite">${first.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</h2>
        <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="cal-next" aria-label="Bulan berikutnya">${ic('ChevronRight', 18)}</button>
        <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="cal-today">Hari ini</button>
      </div>
      <div class="tp-cal-scroll"><div class="tp-cal" role="grid" aria-label="Kalender content planner klien">
        <div class="tp-cal-row" role="row">${head}</div>
        <div class="tp-cal-grid">${cells}</div>
      </div></div>
    </section>
    <aside class="tp-card tp-cal-right" aria-labelledby="day-h">
      <p class="tp-kicker-sm">Tanggal dipilih</p>
      <h2 id="day-h" class="tp-section-t">${tpDayLong(sel)}</h2>
      <p class="tp-hint" style="margin:.2rem 0 .8rem">${dayItems.length ? tpNum(dayItems.length) + ' jadwal unggahan (1 post = 1 baris)' : 'Belum ada jadwal di tanggal ini'}</p>
      ${dayItems.length ? `<ul class="tp-cal-list">${detail}</ul>` : tpEmpty('Tidak ada jadwal yang dipublikasikan untuk tanggal ini.')}
      ${feedbackFormHtml}
    </aside>
  </div>`
}

function tpClientPlannerPage(slug) {
  if (typeof tpCloseOverlay === 'function') tpCloseOverlay(true)
  if (!TP_UI._fbFetched && window.SBDB && typeof window.SBDB.fetchPlannerFeedback === 'function') {
    TP_UI._fbFetched = true
    window.SBDB.fetchPlannerFeedback().catch(() => {})
  }
  const clientNames = typeof tpClientNames === 'function' ? tpClientNames() : TP_BRANDS
  const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '')
  let brand = clientNames[0]
  if (tpIsKlien() && TP_SESS && TP_SESS.brand) {
    brand = window.PortalSchema ? window.PortalSchema.normalizeClientName(TP_SESS.brand) : TP_SESS.brand
  } else if (slug) {
    const found = clientNames.find((b) => norm(b) === norm(slug))
    if (found) brand = found
  }
  const backHref = tpIsKlien() ? '#/klien' : (TP_SESS ? '#/pic' : '#beranda')
  const backLabel = TP_SESS ? 'Kembali ke Dashboard' : 'Kembali ke Beranda'
  return `
  <div class="tp tp-client-planner" id="tp-root" data-tp-client-planner="${esc(slug || '')}" ${tpPrefAttrs()}>
    <header class="tp-hero">
      <div class="tp-wrap">
        <p class="tp-kicker">Muda Group · Akses Klien</p>
        <h1>Content Planner · ${esc(brand)}</h1>
        <p class="tp-lead">Tampilan jadwal kalender khusus klien lengkap dengan rincian per postingan dan kolom catatan revisi.</p>
        <div class="tp-row-actions" style="margin-top:1rem">
          <a class="tp-btn tp-btn--light tp-btn--sm" href="${esc(backHref)}">${ic('ChevronLeft', 16)} ${backLabel}</a>
        </div>
      </div>
    </header>
    <main class="tp-wrap tp-main" style="padding-top:1.5rem">
      ${tpClientCalendarBody(brand, { embedded: false })}
    </main>
  </div>`
}

/* ---------- Kalender terintegrasi dengan Laporan Live, Laporan Konten & semua PIC ---------- */
function tpPanelKalender() {
  if (tpIsKlien()) {
    return tpClientCalendarBody(TP_SESS && TP_SESS.brand ? TP_SESS.brand : TP_BRANDS[0], { embedded: true })
  }
  const m = TP_UI.calMonth
  const picF = TP_UI.calPic || 'ALL'
  const typeF = TP_UI.calType || 'ALL'
  const gwsOn = typeof tpGwsReady === 'function' && tpGwsReady()
  const subLocked = typeof tpIsPicSubmissionLocked === 'function' && tpIsPicSubmissionLocked()
  if (gwsOn && window.GWS && (!GWS.calCache.lastSync || GWS.calCache.month !== m) && !GWS.calCache.loading && !GWS.calCache.error) {
    setTimeout(() => tpGcalEnsureMonth(m).catch(() => {}), 0)
  }
  const first = new Date(m + '-01T00:00:00')
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const lead = (first.getDay() + 6) % 7
  const allMonth = tpCalItems(m, 'ALL', 'ALL')
  const byPicOnly = picF === 'ALL' ? allMonth : allMonth.filter((x) => x._pic === picF)
  const items = typeF === 'ALL' ? byPicOnly : byPicOnly.filter((x) => x._col === typeF)
  const picCounts = { manajer: 0, direktur: 0, pic_konten: 0, pic_live: 0, talent_video: 0, pic_kol: 0, pic_desain: 0, pic_mc: 0, admin_handling: 0, gcal: 0 }
  const typeCounts = { liveSessions: 0, postMetrics: 0, scheduledPosts: 0, kolCampaigns: 0, designAssets: 0, visitSchedules: 0, gcal: 0 }
  allMonth.forEach((x) => { if (picCounts[x._pic] !== undefined) picCounts[x._pic]++ })
  byPicOnly.forEach((x) => { if (typeCounts[x._col] !== undefined) typeCounts[x._col]++ })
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
    cells += `<button type="button" class="${cls}" data-tp-day="${iso}" data-tp-act="cal-day" data-id="${iso}" aria-pressed="${iso === sel}" aria-label="${tpDayLong(iso)}, ${list.length} aktivitas">
      <span class="tp-cal-n">${d}</span>
      <span class="tp-cal-dots" aria-hidden="true">${list.slice(0, 3).map((s) => {
        const meta = window.PortalSchema ? window.PortalSchema.calStatusMeta(s, todayIso) : { dotClass: 'tp-dot2--YELLOW', color: '#F59E0B' }
        return `<span class="tp-dot2 ${meta.dotClass}" style="background:${meta.color};border-color:${meta.color}"></span>`
      }).join('')}${list.length > 3 ? `<small>+${list.length - 3}</small>` : ''}</span>
    </button>`
  }
  const dayItems = byDay[sel] || []
  const picSrcOpts = [
    ['ALL', `Semua PIC (${allMonth.length})`],
    ['manajer', `Manajer Operasional (${picCounts.manajer})`],
    ['pic_konten', `PIC Konten (${picCounts.pic_konten})`],
    ['pic_live', `PIC Live (${picCounts.pic_live})`],
    ['talent_video', `Talent Video (${picCounts.talent_video})`],
    ['pic_kol', `PIC KOL (${picCounts.pic_kol})`],
    ['pic_desain', `PIC Desain (${picCounts.pic_desain})`],
    ['pic_mc', `PIC Marketing Comm. (${picCounts.pic_mc})`],
    ['admin_handling', `Admin Handling (${picCounts.admin_handling})`],
  ]
  if (picCounts.direktur > 0) picSrcOpts.push(['direktur', `Direktur Utama (${picCounts.direktur})`])
  if (gwsOn || picCounts.gcal > 0) picSrcOpts.push(['gcal', `Google Calendar (${picCounts.gcal})`])
  const typeOpts = [
    ['ALL', `Semua jenis (${byPicOnly.length})`],
    ['liveSessions', `Laporan Live (${typeCounts.liveSessions})`],
    ['postMetrics', `Laporan Konten (${typeCounts.postMetrics})`],
    ['scheduledPosts', `Jadwal (${typeCounts.scheduledPosts})`],
    ['kolCampaigns', `KOL per Produk (${typeCounts.kolCampaigns})`],
    ['designAssets', `Aset Desain (${typeCounts.designAssets})`],
    ['visitSchedules', `Kalender Visit (${typeCounts.visitSchedules})`],
  ]
  if (gwsOn || typeCounts.gcal > 0) typeOpts.push(['gcal', `Google Calendar (${typeCounts.gcal})`])
  const calFilterCard = (tone, label, value, sub, icon, typeId) => `
    <button type="button" class="tp-stat tp-stat--${tone}" data-tp-act="cal-type" data-id="${typeId}" aria-pressed="${typeF === typeId}">
      <span class="tp-stat-ic" aria-hidden="true">${ic(icon, 54)}</span>
      <span class="tp-stat-l">${label}</span>
      <span class="tp-stat-v">${value}</span>
      <span class="tp-stat-s">${sub}</span>
    </button>`
  const gUser = window.GWS && GWS.getUser ? GWS.getUser() : null
  const gCache = (window.GWS && GWS.calCache) || {}
  const gwsBarHtml = gwsOn
    ? `<section class="tp-gws-bar" aria-label="Integrasi Google Calendar">
        <div class="tp-gws-meta">
          <strong>${ic('Calendar', 17)} Terhubung ke Google Calendar (${esc((gUser && gUser.email) || 'Akun Google')})</strong>
          <span>${gCache.loading ? 'Memuat acara bulan ini...' : gCache.error ? 'Gagal memuat: ' + esc(gCache.error) : gCache.lastSync ? `Tersinkron ${esc(gCache.lastSync)} · ${tpNum(picCounts.gcal)} acara bulan ini` : 'Siap menyinkronkan jadwal ke Google Calendar.'}</span>
        </div>
        <div class="tp-gws-actions">
          <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="gcal-sync" ${gCache.loading ? 'disabled' : ''}>${ic('RefreshCw', 16)} Muat ulang</button>
          <button type="button" class="tp-btn tp-btn--primary tp-btn--sm" data-tp-act="gcal-new" data-day="${esc(sel)}">${ic('Plus', 16)} Acara Google Calendar</button>
          <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="gcal-push-month">${ic('Calendar', 16)} Sinkronkan bulan ini ke Google Calendar</button>
          <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="gws-signout">${ic('LogOut', 16)} Putuskan</button>
        </div>
      </section>`
    : `<section class="tp-gws-bar" aria-label="Hubungkan Google Calendar">
        <div class="tp-gws-meta">
          <strong>${ic('Calendar', 17)} Integrasi Google Calendar &amp; Google Sheets</strong>
          <span>Hubungkan akun Google Anda untuk melihat acara Google Calendar di sini dan menyinkronkan jadwal portal secara langsung.</span>
        </div>
        <div class="tp-gws-actions">
          ${window.GWS && typeof GWS.renderSignInButton === 'function' ? GWS.renderSignInButton('Sign in with Google', 'data-tp-act="gws-signin"') : '<button type="button" class="tp-btn tp-btn--primary tp-btn--sm" data-tp-act="gws-signin">Sign in with Google</button>'}
        </div>
      </section>`
  const detail = dayItems.length ? dayItems.map((s, idx) => {
    const isGcal = s._col === 'gcal'
    const isSched = s._col === 'scheduledPosts'
    const isLive = s._col === 'liveSessions'
    const isKonten = s._col === 'postMetrics'
    const isDesain = s._col === 'designAssets'
    const isVisit = s._col === 'visitSchedules'
    const canManageSched = !subLocked && isSched && tpCan('kalender') && (TP_SESS.id === 'direktur' || TP_SESS.id === 'manajer' || s.owner === TP_SESS.id)
    const canManageReport = !subLocked && (isLive || isKonten) && !s.isLocked && tpCan(TP_EDIT_CAP[s._col])
    const canDrag = canManageSched || canManageReport
    const matUrl = (s.material && s.material.url) || s.mediaUrl || ''
    const matChip = isSched
      ? (s.material ? tpChip('ok', 'Check', 'Materi Desain: ' + esc(s.material.name)) : (s.mediaUrl ? tpChip('ok', 'Check', 'Lampiran: ' + esc(s.mediaName || 'Media')) : tpChip('warn', 'AlertTriangle', 'Materi Desain belum diunggah')))
      : (matUrl ? tpChip('info', 'FileUp', 'Ada lampiran media') : '')
    const deadlineChip = s.deadline ? `<span class="tp-cal-deadline">${ic('Clock', 13)} Batas Waktu: ${tpDayLong(s.deadline)}</span>` : ''
    const extraChips = [
      s.isLocked ? tpChip('ok', 'Lock', 'Terkunci') : '',
      subLocked && (isSched || isLive || isKonten) ? tpChip('warn', 'Lock', 'Terkunci batas waktu') : '',
      isLive && s.hasIncident ? tpChip('warn', 'AlertTriangle', 'Ada insiden') : '',
      s.gcalEventId ? tpChip('info', 'Calendar', 'Di Google Calendar') : '',
      deadlineChip,
    ].filter(Boolean).join('')
    let metricsHtml = ''
    if (isLive) {
      metricsHtml = `<div class="tp-cal-metrics">
        <span>${ic('Eye', 14)} ${tpNum(s.views)} penonton</span>
        <span>${ic('MousePointerClick', 14)} ${tpNum(s.productClicks)} klik produk</span>
        <span>${ic('ShoppingBag', 14)} ${tpNum(s.orders)} pesanan</span>
      </div>`
    } else if (isKonten) {
      const er = s.views ? (((Number(s.likes || 0) + Number(s.comments || 0) + Number(s.shares || 0)) / Number(s.views)) * 100) : null
      metricsHtml = `<div class="tp-cal-metrics">
        <span>${ic('Eye', 14)} ${tpNum(s.views)} views</span>
        <span>${ic('Heart', 14)} ${tpNum(s.likes)} like</span>
        <span>${ic('MessageCircle', 14)} ${tpNum(s.comments)} komentar</span>
        <span>${ic('Share2', 14)} ${tpNum(s.shares)} share</span>
        ${er != null ? `<span>ER ${tpRate(er)}</span>` : ''}
      </div>`
    } else if (isVisit) {
      metricsHtml = `<div class="tp-cal-metrics">
        ${s.location ? `<span>${ic('MapPin', 14)} ${esc(s.location)}</span>` : ''}
        ${s.pic_name ? `<span>${ic('Users', 14)} ${esc(s.pic_name)}</span>` : ''}
      </div>`
    }
    const viewCols = ['postMetrics', 'liveSessions', 'kolCampaigns']
    const actList = []
    if (isGcal) {
      actList.push(tpBtn('gcal-edit', 'Ubah', 'Pencil', `data-id="${esc(s.gcalId)}"`))
      actList.push(tpBtn('gcal-delete', 'Hapus', 'Trash2', `data-id="${esc(s.gcalId)}"`, 'bad'))
      if (s.htmlLink) {
        actList.push(`<a class="tp-ib tp-ib--ghost" href="${esc(s.htmlLink)}" target="_blank" rel="noopener noreferrer">${ic('ExternalLink', 16)}<span>Buka di Google Calendar</span></a>`)
      }
    } else if (isVisit) {
      if (tpNavVisible('visit')) actList.push(tpBtn('tab', 'Buka Kalender Visit', 'MapPin', 'data-id="visit"', 'ghost'))
      if (tpCan('visit')) {
        actList.push(tpBtn('visit-toggle', s.visitStatus === 'SELESAI' ? 'Tandai Terjadwal' : 'Tandai Selesai', 'Check', `data-id="${esc(s.id)}"`, s.visitStatus === 'SELESAI' ? 'ghost' : 'ok'))
        actList.push(tpBtn('visit-edit', 'Ubah', 'Pencil', `data-id="${esc(s.id)}"`, 'edit'))
        actList.push(tpBtn('visit-del', 'Hapus', 'Trash2', `data-id="${esc(s.id)}"`, 'bad'))
      }
    } else if (canManageSched) {
      actList.push(tpBtn('edit', 'Ubah', 'Pencil', `data-col="scheduledPosts" data-id="${esc(s.id)}"`))
      actList.push(tpBtn('delete', 'Hapus', 'Trash2', `data-col="scheduledPosts" data-id="${esc(s.id)}"`, 'bad'))
    } else if (viewCols.includes(s._col)) {
      actList.push(tpBtn('view', 'Lihat', 'Eye', `data-col="${s._col}" data-id="${esc(s.id)}"`, 'view'))
      if (canManageReport) {
        actList.push(tpBtn('edit', 'Ubah', 'Pencil', `data-col="${s._col}" data-id="${esc(s.id)}"`, 'edit'))
        actList.push(tpBtn('delete', 'Hapus', 'Trash2', `data-col="${s._col}" data-id="${esc(s.id)}"`, 'bad'))
      } else if (!s.isLocked && tpCan('client') && TP_CLIENT_COLS.includes(s._col)) {
        actList.push(tpBtn('edit', 'Arahan', 'Pencil', `data-col="${s._col}" data-id="${esc(s.id)}"`, 'edit'))
      }
      if (!s.isLocked && tpCan('approve') && s.rawStatus !== 'scheduled') {
        actList.push(tpBtn('approve', 'Setujui & kunci', 'Lock', `data-col="${s._col}" data-id="${esc(s.id)}"`, 'ok'))
      }
      const mod = TP_MOD[s._col]
      const tn = tpThreadCount(mod, s.id)
      const open = tpThreadOpen(mod, s.id)
      actList.push(tpBtn('discuss', `Diskusi (${tn})${open ? ' •' : ''}`, 'MessageSquare', `data-mod="${mod}" data-id="${esc(s.id)}"`, 'ghost'))
      if (isLive && tpNavVisible('live')) actList.push(tpBtn('tab', 'Buka Laporan Live', 'Radio', 'data-id="live"', 'ghost'))
      if (isKonten && tpNavVisible('konten')) actList.push(tpBtn('tab', 'Buka Laporan Konten', 'Image', 'data-id="konten"', 'ghost'))
      else if (isKonten && tpNavVisible('video')) actList.push(tpBtn('tab', 'Buka Analisis Video', 'Video', 'data-id="video"', 'ghost'))
    } else if (isDesain) {
      actList.push(`<span class="tp-hint">${tpCompact(s.views)} views · Dikelola oleh ${esc(s._picLabel)}.</span>`)
    }
    if (['scheduledPosts', 'liveSessions', 'postMetrics', 'kolCampaigns'].includes(s._col)) {
      actList.push(tpBtn('gcal-push-one', s.gcalEventId ? 'Update di Google Calendar' : 'Kirim ke Google Calendar', 'Calendar', `data-col="${s._col}" data-id="${esc(s.id)}"`, 'ghost'))
      if (s.gcalLink) {
        actList.push(`<a class="tp-ib tp-ib--ghost" href="${esc(s.gcalLink)}" target="_blank" rel="noopener noreferrer">${ic('ExternalLink', 16)}<span>Lihat di Google Calendar</span></a>`)
      }
    }
    if (canDrag) {
      actList.push(`<form class="tp-move" data-tp-form="move" data-col="${esc(s._col)}" data-id="${esc(s.id)}">
        <label class="tp-sr" for="mv-${esc(s._col)}-${esc(s.id)}">Pindahkan ke tanggal lain</label>
        <input type="date" id="mv-${esc(s._col)}-${esc(s.id)}" name="date" value="${s.date}" class="tp-input" style="min-height:2.3rem;width:auto">
        <button type="submit" class="tp-ib tp-ib--ghost">${ic('ArrowLeftRight', 16)}<span>Pindahkan</span></button>
      </form>`)
    }
    const dragAttr = canDrag ? `draggable="true" data-tp-drag="${esc(s._col)}:${esc(s.id)}"` : ''
    const itemTitle = s.title || s.format || 'Jadwal Unggahan'
    const itemMeta = isGcal
      ? [s.location, s.endTime && !s.allDay ? `s.d. ${s.endTime} WIB` : ''].filter(Boolean).join(' · ')
      : isVisit
        ? [s.brand, s.location].filter(Boolean).join(' · ')
        : [s.brand, s.platform].filter(Boolean).join(' · ')
    const clientMsg = isLive ? s.clientTargetPromo : isKonten ? s.clientFeedback : ''
    const mergedClientNote = s.client_revision_note || s.client_feedback_note || (!isLive && !isKonten ? clientMsg : '')
    const plannerRevisionMsg = mergedClientNote
      ? `<div class="tp-client-feedback-box">
          <strong>${ic('MessageSquare', 14)} Catatan Klien Sebelumnya (${esc(s.client_feedback_brand || s.brand || 'Klien')})</strong>
          <p>${esc(mergedClientNote)}</p>
          ${s.client_feedback_email ? `<small>Dikirim oleh ${esc(s.client_feedback_email)}</small>` : ''}
        </div>`
      : ''
    const timeLabel = isGcal ? (s.allDay ? 'Seharian' : (s.time ? s.time + ' WIB' : 'Google Calendar')) : (s.time || s._typeLabel || 'Harian')
    const meta = window.PortalSchema ? window.PortalSchema.calStatusMeta(s, todayIso) : { code: 'YELLOW', color: '#F59E0B', label: 'Tertunda / Terjadwal', chipClass: 'tp-chip--cal-yellow', itemClass: 'tp-cal-item--YELLOW' }
    return `
    <li class="tp-cal-item ${meta.itemClass}" ${dragAttr}>
      <div class="tp-cal-item-h">
        <span class="tp-post-num">Post #${idx + 1}</span>
        <strong>${esc(timeLabel)}</strong>
        <span class="tp-chip ${meta.chipClass}">${esc(meta.label)}</span>
        <span class="tp-cal-src tp-cal-src--${esc(s._pic)}">${esc(s._typeLabel || s._picLabel)}</span>
        ${extraChips}
      </div>
      <p class="tp-cal-item-t">${esc(itemTitle)}</p>
      ${itemMeta ? `<p class="tp-hint">${esc(itemMeta)}</p>` : ''}
      ${isGcal || isVisit ? '' : tpCalPostDetailHtml(s)}
      ${metricsHtml}
      ${s.note ? `<div class="tp-cal-note"><strong>${isGcal ? 'Deskripsi Google Calendar:' : isVisit ? 'Catatan Visit:' : `Catatan (${esc(s._picLabel)}):`}</strong> ${esc(s.note)}</div>` : ''}
      ${(isLive || isKonten) && clientMsg ? `<div class="tp-cal-note"><strong>${isLive ? 'Target & promo klien' : 'Arahan klien'}:</strong> ${esc(clientMsg)}</div>` : ''}
      ${plannerRevisionMsg}
      ${matChip ? `<div style="margin:.3rem 0">${matChip}</div>` : ''}
      ${typeof tpRenderMediaChip === 'function' && matUrl ? `<div style="margin:.3rem 0">${tpRenderMediaChip(s)}</div>` : ''}
      ${actList.length ? `<div class="tp-row-actions">${actList.join('')}</div>` : ''}
      ${isSched ? tpAccBlock(s) : ''}
    </li>`
  }).join('') : ''
  const dayAddButtons = []
  if (tpCan('kalender') && !subLocked) dayAddButtons.push(tpPrimary('new', 'Tambah jadwal minggu ini', 'Plus', `data-col="scheduledPosts" data-id="" data-day="${sel}"`))
  if (tpCan('plannerShare')) dayAddButtons.push(tpSecondary('planner-share', 'Bagikan Planner Klien', 'Share2'))
  if (tpCan('visit')) dayAddButtons.push(tpSecondary('visit-new', 'Tambah Jadwal Visit', 'MapPin', `data-day="${sel}"`))
  if (tpCan('live') && !subLocked) dayAddButtons.push(tpSecondary('new', 'Tambah Laporan Live', 'Radio', `data-col="liveSessions" data-id="" data-day="${sel}"`))
  if (tpCan('konten') && !subLocked) dayAddButtons.push(tpSecondary('new', 'Tambah Laporan Konten', 'Image', `data-col="postMetrics" data-id="" data-day="${sel}"`))
  if (gwsOn) dayAddButtons.push(tpSecondary('gcal-new', '+ Acara Google Calendar', 'Calendar', `data-day="${sel}"`))
  return `
  <div class="tp-head">
    <div>
      <h2 class="tp-h2">Kalender</h2>
    </div>
  </div>
  ${gwsBarHtml}
  <div class="tp-stats-row" style="margin-bottom:1rem">
    ${calFilterCard('blue1', 'Semua di Kalender', tpNum(byPicOnly.length), 'total aktivitas bulan ini', 'Calendar', 'ALL')}
    ${calFilterCard('blue2', 'Laporan Live', tpNum(typeCounts.liveSessions), 'siaran live tercatat', 'Radio', 'liveSessions')}
    ${calFilterCard('blue3', 'Laporan Konten', tpNum(typeCounts.postMetrics), 'unggahan konten tercatat', 'Image', 'postMetrics')}
    ${calFilterCard('blue1', gwsOn ? 'Google Calendar' : 'Jadwal', tpNum(gwsOn ? typeCounts.gcal : typeCounts.scheduledPosts), gwsOn ? 'acara dari Google Calendar' : 'jadwal koordinasi PIC', gwsOn ? 'Calendar' : 'Clock', gwsOn ? 'gcal' : 'scheduledPosts')}
  </div>
  <div class="tp-filters" role="group" aria-label="Filter kalender" style="margin-bottom:1rem">
    <label>Jenis data
      <select id="tp-f-caltype" data-tp-filter="calType">
        ${typeOpts.map(([v, l]) => `<option value="${esc(v)}" ${typeF === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}
      </select>
    </label>
    <label>Sumber PIC
      <select id="tp-f-calpic" data-tp-filter="calPic">
        ${picSrcOpts.map(([v, l]) => `<option value="${esc(v)}" ${picF === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}
      </select>
    </label>
    ${tpIsKlien() ? '' : `<label>Klien
      <select id="tp-f-brand" data-tp-filter="brand">
        <option value="ALL" ${TP_UI.brand === 'ALL' ? 'selected' : ''}>Semua klien</option>
        ${(typeof tpClientNames === 'function' ? tpClientNames() : TP_BRANDS).map((b) => `<option value="${esc(b)}" ${TP_UI.brand === b ? 'selected' : ''}>${esc(b)}</option>`).join('')}
      </select>
    </label>`}
  </div>
  <div class="tp-cal-layout">
    <section class="tp-card tp-cal-left" aria-labelledby="cal-h">
      <div class="tp-cal-nav">
        <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="cal-prev" aria-label="Bulan sebelumnya">${ic('ChevronLeft', 18)}</button>
        <h2 id="cal-h" class="tp-section-t" aria-live="polite">${first.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</h2>
        <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="cal-next" aria-label="Bulan berikutnya">${ic('ChevronRight', 18)}</button>
        <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="cal-today">Hari ini</button>
        ${tpCan('plannerShare') ? `<button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="planner-share" style="margin-left:auto">${ic('Share2', 15)} Bagikan Planner Klien</button>` : ''}
      </div>
      <div class="tp-cal-scroll"><div class="tp-cal" role="grid" aria-label="Kalender bulan ini">
        <div class="tp-cal-row" role="row">${head}</div>
        <div class="tp-cal-grid">${cells}</div>
      </div></div>
    </section>
    <aside class="tp-card tp-cal-right" aria-labelledby="day-h">
      <p class="tp-kicker-sm">Tanggal dipilih</p>
      <h2 id="day-h" class="tp-section-t">${tpDayLong(sel)}</h2>
      <p class="tp-hint" style="margin:.2rem 0 .8rem">${dayItems.length ? tpNum(dayItems.length) + ' aktivitas &amp; laporan' : 'Belum ada data di tanggal ini'}</p>
      ${dayItems.length ? `<ul class="tp-cal-list">${detail}</ul>` : ''}
      ${dayAddButtons.length ? `<div class="tp-row-actions" style="margin-top:.8rem">${dayAddButtons.join('')}</div>` : ''}
      ${(() => {
        const calMsgs = (typeof TP !== 'undefined' && Array.isArray(TP.commentThreads))
          ? TP.commentThreads.filter((c) => c.targetModule === 'calDay' && c.targetId === sel)
          : []
        const listHtml = calMsgs.length
          ? (typeof tpMsgHtml === 'function' ? calMsgs.map(tpMsgHtml).join('') : calMsgs.map((m) => `<p class="tp-hint"><strong>${esc(m.senderName || 'Tim')}:</strong> ${esc(m.message)}</p>`).join(''))
          : '<p class="tp-hint">Belum ada diskusi koordinasi pada tanggal ini.</p>'
        return `
        <section class="tp-cal-inline-chat" aria-label="Diskusi jadwal tanggal ini">
          <h3 class="tp-h3">${ic('MessageSquare', 16)} Diskusi Jadwal (${tpDayShort(sel)})</h3>
          <div class="tp-cal-inline-list">${listHtml}</div>
          <form class="tp-reply tp-cal-inline-form" data-tp-form="cal-discuss" data-mod="calDay" data-id="${esc(sel)}">
            <label for="cal-discuss-msg" class="tp-sr">Tulis pesan diskusi jadwal</label>
            <textarea id="cal-discuss-msg" name="msg" class="tp-input" rows="2" required placeholder="Tulis koordinasi atau catatan produksi untuk tanggal ini..."></textarea>
            <div class="tp-form-actions" style="justify-content:flex-end;margin-top:.45rem">
              <button type="submit" class="tp-btn tp-btn--primary tp-btn--sm">${ic('Send', 15)} Kirim Pesan</button>
            </div>
          </form>
        </section>`
      })()}
    </aside>
  </div>
  ${tpCalendarTimelineHtml()}`
}

/* ---------- Kalender Visit (Jadwal Kunjungan Lokasi Klien) ---------- */
function tpPanelVisit() {
  const all = (Array.isArray(TP.visitSchedules) ? TP.visitSchedules : []).filter((v) => v && !v.isDeleted)
  const stF = TP_UI.visitStatus || 'ALL'
  const brF = TP_UI.visitBrand || (TP_UI.brand && TP_UI.brand !== 'ALL' ? TP_UI.brand : 'ALL')
  const mF = TP_UI.visitMonth || TP_UI.calMonth || ''
  const clients = typeof tpClientNames === 'function' ? tpClientNames() : TP_BRANDS
  const filtered = all
    .filter((v) => stF === 'ALL' || String(v.status || 'TERJADWAL').toUpperCase() === stF)
    .filter((v) => brF === 'ALL' || (typeof tpNormClientName === 'function' ? tpNormClientName(v.brand) : v.brand) === brF)
    .filter((v) => !mF || String(v.visit_date || v.date || '').slice(0, 7) === mF)
    .slice()
    .sort((a, b) => (String(a.visit_date || a.date || '') + String(a.visit_time || '')).localeCompare(String(b.visit_date || b.date || '') + String(b.visit_time || '')))

  const totalScheduled = all.filter((v) => String(v.status || 'TERJADWAL').toUpperCase() !== 'SELESAI').length
  const totalDone = all.filter((v) => String(v.status || '').toUpperCase() === 'SELESAI').length
  const monthCount = all.filter((v) => String(v.visit_date || v.date || '').slice(0, 7) === (mF || tpIso(new Date()).slice(0, 7))).length

  const cardsHtml = filtered.length ? filtered.map((v) => {
    const dIso = String(v.visit_date || v.date || '').slice(0, 10)
    const done = String(v.status || '').toUpperCase() === 'SELESAI'
    return `
    <article class="tp-card tp-visit-card">
      <div class="tp-cal-item-h">
        <strong>${dIso ? tpDayLong(dIso) : 'Tanggal belum ditentukan'}${v.visit_time ? ' · ' + esc(v.visit_time) + ' WIB' : ''}</strong>
        <span class="tp-chip ${done ? 'tp-chip--ok' : 'tp-chip--warn'}">${ic(done ? 'Check' : 'Clock', 14)} ${done ? 'Selesai' : 'Terjadwal'}</span>
        ${v.brand ? `<span class="tp-chip tp-chip--info">${esc(v.brand)}</span>` : ''}
      </div>
      <h3 class="tp-h3" style="margin:.45rem 0 .25rem">${esc(v.location || 'Lokasi Visit')}</h3>
      <p class="tp-hint" style="margin:0 0 .35rem">${ic('Users', 14)} PIC Visit: <strong>${esc(v.pic_name || v.pic_email || 'Tim Produksi')}</strong></p>
      ${v.purpose ? `<p style="margin:.25rem 0"><strong>Tujuan:</strong> ${esc(v.purpose)}</p>` : ''}
      ${v.notes ? `<p class="tp-hint" style="margin:.25rem 0"><strong>Catatan:</strong> ${esc(v.notes)}</p>` : ''}
      <div class="tp-row-actions" style="margin-top:.65rem">
        ${dIso ? `<button type="button" class="tp-ib tp-ib--ghost" data-tp-act="cal-jump" data-day="${esc(dIso)}" data-cal-type="visitSchedules">${ic('Calendar', 14)}<span>Buka di Kalender</span></button>` : ''}
        ${tpCan('visit') ? `
          <button type="button" class="tp-ib ${done ? 'tp-ib--ghost' : 'tp-ib--ok'}" data-tp-act="visit-toggle" data-id="${esc(v.id)}">${ic('Check', 14)}<span>${done ? 'Tandai Terjadwal' : 'Tandai Selesai'}</span></button>
          <button type="button" class="tp-ib tp-ib--edit" data-tp-act="visit-edit" data-id="${esc(v.id)}">${ic('Pencil', 14)}<span>Ubah</span></button>
          <button type="button" class="tp-ib tp-ib--bad" data-tp-act="visit-del" data-id="${esc(v.id)}">${ic('Trash2', 14)}<span>Hapus</span></button>
        ` : ''}
      </div>
    </article>`
  }).join('') : tpEmpty('Belum ada jadwal visit lokasi untuk filter ini. Klik "+ Tambah Jadwal Visit" untuk membuat jadwal baru.')

  return `
  <div class="tp-head">
    <div>
      <h2 class="tp-h2">Kalender Visit Lokasi</h2>
      <p class="tp-sub">Jadwal kunjungan lapangan, shooting, pengambilan konten, dan pengumpulan aset klien yang terintegrasi ke Kalender utama.</p>
    </div>
    ${tpCan('visit') ? `<button type="button" class="tp-btn tp-btn--primary" data-tp-act="visit-new">${ic('Plus', 18)} Tambah Jadwal Visit</button>` : ''}
  </div>
  <div class="tp-stats-row" style="margin-bottom:1rem">
    ${tpStatCard('blue1', 'Total Jadwal Visit', tpNum(all.length), 'seluruh kunjungan tercatat', 'MapPin', 'visit')}
    ${tpStatCard('blue2', 'Jadwal Aktif', tpNum(totalScheduled), 'menunggu pelaksanaan visit', 'Clock', 'visit')}
    ${tpStatCard('blue3', 'Visit Selesai', tpNum(totalDone), 'kunjungan telah terlaksana', 'Check', 'visit')}
    ${tpStatCard('blue1', 'Visit Bulan Dipilih', tpNum(monthCount), 'jadwal di bulan ini', 'Calendar', 'visit')}
  </div>
  <div class="tp-filters" role="group" aria-label="Filter Kalender Visit" style="margin-bottom:1rem">
    <label>Status Visit
      <select data-tp-filter="visitStatus">
        <option value="ALL" ${stF === 'ALL' ? 'selected' : ''}>Semua Status</option>
        <option value="TERJADWAL" ${stF === 'TERJADWAL' ? 'selected' : ''}>Terjadwal</option>
        <option value="SELESAI" ${stF === 'SELESAI' ? 'selected' : ''}>Selesai</option>
      </select>
    </label>
    <label>Klien
      <select data-tp-filter="visitBrand">
        <option value="ALL" ${brF === 'ALL' ? 'selected' : ''}>Semua Klien</option>
        ${clients.map((b) => `<option value="${esc(b)}" ${brF === b ? 'selected' : ''}>${esc(b)}</option>`).join('')}
      </select>
    </label>
    <label>Bulan
      <input type="month" class="tp-input tp-input--sm" data-tp-filter="visitMonth" value="${esc(mF)}">
    </label>
  </div>
  <div style="display:grid;gap:.85rem">${cardsHtml}</div>`
}

/* ---------- Analisis (Performa Brand & Analisis Live Talent) di dalam dashboard ---------- */
function tpPanelAnalysis(kind) {
  const pKind = kind === 'livetalent' ? 'live' : kind
  if (typeof window.picSyncFromPortal === 'function' && window.PortalSchema && typeof window.PortalSchema.buildAnalysisRowsFromPortal === 'function') {
    window.picSyncFromPortal(pKind, window.PortalSchema.buildAnalysisRowsFromPortal(TP, pKind, TP_SESS))
  }
  const html = picSection(pKind).replace(/<section class="bg-gradient-to-b[\s\S]*?<\/section>/, '')
  if (pKind !== 'portofolio') return html
  return `<div class="pic-compact">
    <div class="pic-tools" role="toolbar" aria-label="Unduh laporan cakupan">
      <button type="button" data-act="pic-export" class="pic-btn">Unduh Excel</button>
      <button type="button" data-act="pic-gs-export" class="pic-btn">Ekspor Google Sheets</button>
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
  const isSA = typeof tpIsSuperAdmin === 'function' && tpIsSuperAdmin()
  const em = typeof tpCurrentEmail === 'function' ? tpCurrentEmail() : ((TP_SESS && TP_SESS.email) || '')
  const dirRec = typeof TP !== 'undefined' && Array.isArray(TP.appUsers)
    ? (TP.appUsers.find((u) => String(u.email || '').toLowerCase() === em.toLowerCase()) || (isSA ? TP.appUsers.find((u) => String(u.portal_role_id || '') === 'direktur' || String(u.role || '').toUpperCase() === 'SUPER_ADMIN') : null))
    : null
  const profileCard = (() => {
    const pName = (dirRec && (dirRec.full_name || dirRec.name)) || (TP_SESS && (TP_SESS.full_name || TP_SESS.name)) || TP_PREFS.nama || (isSA ? 'Ariqoh' : tpJobLabel())
    const pNik = (dirRec && dirRec.employee_id) || (TP_SESS && TP_SESS.employee_id) || (isSA ? 'DIR-001' : '')
    const pEmail = (dirRec && dirRec.email) || em || ''
    const pAvatar = (dirRec && dirRec.avatar_url) || (TP_SESS && TP_SESS.avatar_url) || ''
    const pWa = (dirRec && dirRec.wa_number) || (TP_SESS && TP_SESS.wa_number) || ''
    const pBio = (dirRec && dirRec.bio) || (TP_SESS && TP_SESS.bio) || ''
    return `
    <section class="tp-card tp-set-card tp-set-card--full" aria-labelledby="s-dir-prof">
      <h2 id="s-dir-prof" class="tp-section-t">${isSA ? 'Profil Direktur Utama' : 'Profil Akun &amp; Foto'} (<code>app_users</code>)</h2>
      <p class="tp-hint">Atur atau hapus foto profil Anda; perubahan langsung tersinkron ke header, sidebar, dan komentar chat secara global.</p>
      <form data-tp-form="director-profile" class="tp-dir-prof-form">
        <div class="tp-dir-prof-avatar">
          ${pAvatar
            ? `<img id="dp-avatar-img" class="tp-avatar tp-avatar--lg tp-avatar-img" src="${esc(pAvatar)}" alt="${esc(pName)}">`
            : `<img id="dp-avatar-img" class="tp-avatar tp-avatar--lg tp-avatar-img" src="" alt="" hidden>`}
          <div style="flex:1;min-width:200px">
            <label for="dp-avatar-file" class="tp-label-b">Unggah Foto Profil</label>
            <div class="tp-row-actions" style="align-items:center">
              <input id="dp-avatar-file" type="file" class="tp-input" style="flex:1;min-width:180px" accept="image/*" data-tp-avatar-file>
              <button type="button" id="dp-avatar-del" class="tp-btn tp-btn--bad tp-btn--sm" data-tp-act="profile-avatar-clear" ${pAvatar ? '' : 'hidden'}>${ic('Trash2', 16)} Hapus Foto</button>
            </div>
            <p id="dp-avatar-status" class="tp-hint" style="margin:.25rem 0 0">Format JPG, PNG, atau WEBP.</p>
          </div>
        </div>
        <div class="tp-dir-prof-grid">
          <div class="tp-field">
            <label for="dp-fullname">Nama Lengkap <span class="tp-req">(wajib)</span></label>
            <input id="dp-fullname" name="full_name" class="tp-input" required maxlength="80" value="${esc(pName)}" placeholder="Contoh: Ariqoh">
          </div>
          ${isSA ? `<div class="tp-field">
            <label for="dp-nik">ID Karyawan / NIK</label>
            <input id="dp-nik" name="employee_id" class="tp-input" maxlength="40" value="${esc(pNik)}" placeholder="Contoh: DIR-001">
          </div>` : ''}
          <div class="tp-field">
            <label for="dp-email">Email <span class="tp-req">(wajib)</span></label>
            <input id="dp-email" type="email" name="email" class="tp-input" required maxlength="120" value="${esc(pEmail)}" ${isSA ? '' : 'readonly'} placeholder="nama@perusahaan.id">
          </div>
          <div class="tp-field">
            <label for="dp-wa">No. WhatsApp (opsional)</label>
            <input id="dp-wa" name="wa_number" class="tp-input" maxlength="30" value="${esc(pWa)}" placeholder="Contoh: 62812xxxxxxxx">
          </div>
          <div class="tp-field">
            <label for="dp-avatar">URL Foto Profil (opsional)</label>
            <input id="dp-avatar" name="avatar_url" class="tp-input" maxlength="400" value="${esc(pAvatar)}" placeholder="https://... atau /uploads/...">
          </div>
          <div class="tp-field" style="grid-column:1 / -1">
            <label for="dp-bio">Bio Singkat</label>
            <textarea id="dp-bio" name="bio" class="tp-input" rows="2" maxlength="300" placeholder="Deskripsi tugas atau catatan profil">${esc(pBio)}</textarea>
          </div>
        </div>
        <div class="tp-form-actions" style="justify-content:flex-start;margin-top:.25rem">
          <button type="submit" class="tp-btn tp-btn--primary">${ic('Check', 18)} Simpan Profil</button>
        </div>
      </form>
    </section>`
  })()
  return `
  <div class="tp-set">
    ${profileCard}
    <section class="tp-card tp-set-card" aria-labelledby="s-text">
      <h2 id="s-text" class="tp-section-t">Tulisan &amp; tampilan</h2>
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
      <h2 id="s-col" class="tp-section-t">Warna &amp; tata letak</h2>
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
        <input id="set-nama" class="tp-input" data-tp-pref-text="nama" value="${esc(TP_PREFS.nama)}" maxlength="40" placeholder="Contoh: Ariqoh"></div>
      <div class="tp-field"><label for="set-start">Halaman yang dibuka pertama kali</label>
        <select id="set-start" class="tp-input" data-tp-pref-text="start">
          ${navAll.map((id) => `<option value="${esc(id)}" ${TP_PREFS.start === id ? 'selected' : ''}>${esc(tpTitleOf(id))}</option>`).join('')}
        </select></div>
      <div class="tp-form-actions" style="justify-content:flex-start">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="pref-reset">${ic('RotateCcw', 18)} Kembalikan ke pengaturan awal</button>
      </div>
    </section>
    <section class="tp-card tp-set-card tp-set-card--full" aria-labelledby="s-cloud">
      <h2 id="s-cloud" class="tp-section-t">Sinkronisasi Database Supabase &amp; Backend</h2>
      ${(() => {
        const sb = window.SBDB && typeof window.SBDB.getState === 'function' ? window.SBDB.getState() : null
        if (!sb) {
          return '<p class="tp-hint">Menyiapkan koneksi Supabase...</p>'
        }
        const statusTxt = sb.configured
          ? (sb.user ? `Terhubung ke Supabase (${esc(sb.user.email || 'Authenticated')})` : 'Client Supabase aktif (menunggu login email Supabase Auth)')
          : 'Kunci Supabase masih placeholder · berjalan dalam mode penyimpanan lokal dan server Express.'
        const srvSb = sb.serverHealth && sb.serverHealth.supabase ? sb.serverHealth.supabase : null
        const srvMsg = srvSb ? srvSb.message : ''
        const schemaHint = srvSb && !srvSb.schemaReady && srvSb.configured
          ? `<p class="tp-hint" style="margin-top:.25rem;color:#B45309">Jalankan script <code>supabase/schema.sql</code> di SQL Editor Supabase agar seluruh 7 tabel &amp; RLS aktif penuh.</p>`
          : ''
        return `<p class="tp-hint">Endpoint: <code>${esc(sb.url)}</code> &middot; Status: <strong>${statusTxt}</strong>${sb.lastSyncAt ? ` &middot; Sinkron terakhir: ${esc(sb.lastSyncAt)}` : ''}.</p>
          ${srvMsg ? `<p class="tp-hint" style="margin-top:.35rem">Backend Server: <strong>${esc(srvMsg)}</strong></p>` : ''}${schemaHint}
          <div class="tp-form-actions" style="justify-content:flex-start;flex-wrap:wrap;gap:.6rem;margin-top:.75rem">
            <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="sb-health">${ic('ShieldCheck', 18)} Cek Koneksi Backend</button>
            <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="sb-pull" ${sb.syncState === 'connecting' ? 'disabled' : ''}>${ic('RefreshCw', 18)} Tarik Data dari Supabase</button>
            <button type="button" class="tp-btn tp-btn--primary" data-tp-act="sb-push" ${sb.syncState === 'connecting' ? 'disabled' : ''}>${ic('Upload', 18)} Simpan Portal ke Supabase</button>
          </div>`
      })()}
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
  const kolFeed = window.PortalSchema
    ? window.PortalSchema.paginateFeed(rows, (TP_UI.feedLimits && TP_UI.feedLimits.kolBars) || 5)
    : { visible: rows.slice(0, 5), remaining: Math.max(0, rows.length - 5) }
  const bars = kolFeed.visible.map((r) => `<div class="tp-bar-row">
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
      ${typeof tpRenderMediaChip === 'function' && k.mediaUrl ? `<div style="margin:.45rem 0">${tpRenderMediaChip(k)}</div>` : ''}
      ${tpActions('kolCampaigns', k)}
    </article>` : tpEmpty('Tidak ada kampanye yang cocok dengan filter ini.')
  const subLocked = typeof tpIsPicSubmissionLocked === 'function' && tpIsPicSubmissionLocked()
  const canKolEdit = !subLocked && (tpCan('kol') || (typeof tpIsSuperAdmin === 'function' && tpIsSuperAdmin()))
  const kolDetails = (Array.isArray(TP.kolDetails) ? TP.kolDetails : [])
    .filter((d) => tpBrandOk(d))
    .filter((d) => !q || [d.kol_name, d.platform, d.brand, d.status].some((x) => String(x || '').toLowerCase().includes(q)))
  const clientOpts = (typeof tpClientNames === 'function' ? tpClientNames() : TP_BRANDS)
  const fmtFee = (val) => (window.PortalSchema && typeof window.PortalSchema.formatIdrCurrency === 'function')
    ? window.PortalSchema.formatIdrCurrency(val)
    : ('Rp ' + Number(val || 0).toLocaleString('id-ID'))
  const kolUploadSection = `
  <section class="tp-card" style="margin-top:1.2rem" aria-labelledby="h-kol-upload">
    <div class="tp-head">
      <div>
        <h2 id="h-kol-upload" class="tp-h2">Upload Data KOL (Manual &amp; Excel / CSV)</h2>
        <p class="tp-sub">Tambahkan daftar kreator KOL beserta tautan profil, nomor kontak, dan fee kerjasama (tersinkron ke tabel <code>kol_details</code>).</p>
      </div>
      ${canKolEdit ? `<div class="tp-row-actions">
        <label class="tp-btn tp-btn--ghost tp-btn--sm" style="cursor:pointer">
          ${ic('FileUp', 16)} Impor Excel / CSV KOL
          <input type="file" accept=".xlsx,.xls,.csv" data-tp-kol-file style="display:none">
        </label>
      </div>` : ''}
    </div>
    ${canKolEdit ? `
    <form class="tp-form" data-tp-form="kol-manual" style="margin:.8rem 0 1.1rem">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:.65rem">
        <div class="tp-field"><label for="km-name">Nama KOL <span class="tp-req">(wajib)</span></label>
          <input id="km-name" name="kol_name" class="tp-input" required placeholder="Contoh: @nabilarahma"></div>
        <div class="tp-field"><label for="km-brand">Klien <span class="tp-req">(wajib)</span></label>
          <select id="km-brand" name="brand" class="tp-input" required><option value="">Pilih klien...</option>${clientOpts.map((c) => `<option value="${esc(c)}" ${(TP_UI.brand === c || (typeof tpIsKlien === 'function' && tpIsKlien() && TP_SESS && TP_SESS.brand === c)) ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
        <div class="tp-field"><label for="km-plat">Platform</label>
          <select id="km-plat" name="platform" class="tp-input">
            ${['Instagram', 'TikTok', 'YouTube', 'Facebook', 'Threads', 'X', 'LinkedIn'].map((pl) => `<option value="${pl}">${pl}</option>`).join('')}
          </select></div>
        <div class="tp-field"><label for="km-link">Tautan Profil</label>
          <input id="km-link" name="profile_link" class="tp-input" placeholder="https://instagram.com/..."></div>
        <div class="tp-field"><label for="km-contact">No. Kontak / WA</label>
          <input id="km-contact" name="contact_number" class="tp-input" placeholder="0812xxxxxxxx"></div>
        <div class="tp-field"><label for="km-fee">Fee KOL (Rp)</label>
          <input id="km-fee" name="fee" class="tp-input tabular-nums" type="text" inputmode="numeric" placeholder="1500000"></div>
        <div class="tp-field"><label for="km-status">Status</label>
          <select id="km-status" name="status" class="tp-input">
            <option value="Aktif">Aktif</option>
            <option value="Proses Konten">Proses Konten</option>
            <option value="Selesai">Selesai</option>
            <option value="Dibatalkan">Dibatalkan</option>
          </select></div>
      </div>
      <div class="tp-form-actions" style="justify-content:flex-start;margin-top:.35rem">
        <button type="submit" class="tp-btn tp-btn--primary tp-btn--sm">${ic('Plus', 16)} Simpan Data KOL</button>
      </div>
    </form>` : ''}
    <div class="tp-table-wrap">
      <table class="tp-table tp-table--main">
        <thead><tr><th>No</th><th>Nama KOL</th><th>Klien</th><th>Platform &amp; Profil</th><th>Kontak</th><th>Fee</th><th>Status</th><th>Aksi</th></tr></thead>
        <tbody>${kolDetails.length ? kolDetails.map((d, i) => `
          <tr>
            <td>${i + 1}</td>
            <td><strong>${esc(d.kol_name)}</strong></td>
            <td>${esc(d.brand || 'Umum')}</td>
            <td>${esc(d.platform || 'Instagram')}${d.profile_link ? ` · <a href="${esc(tpSafeUrl(d.profile_link) || '#')}" target="_blank" rel="noopener noreferrer" style="color:var(--ocean);text-decoration:underline">Buka Profil</a>` : ''}</td>
            <td class="tabular-nums">${esc(d.contact_number || 'Belum diisi')}</td>
            <td class="tabular-nums"><strong>${esc(fmtFee(d.fee))}</strong></td>
            <td>${tpChip(d.status === 'Selesai' || d.status === 'Aktif' ? 'ok' : d.status === 'Dibatalkan' ? 'bad' : 'warn', '', d.status || 'Aktif')}</td>
            <td>${canKolEdit ? `<button type="button" class="tp-ib tp-ib--bad" data-tp-act="kol-detail-del" data-id="${esc(d.id)}">${ic('Trash2', 14)}<span>Hapus</span></button>` : '<span class="tp-hint">Baca saja</span>'}</td>
          </tr>`).join('') : '<tr><td colspan="8">Belum ada data detail KOL. Gunakan form manual atau impor Excel di atas.</td></tr>'}</tbody>
      </table>
    </div>
  </section>`
  return `
  ${tpDeadlineNoticeHtml()}
  <div class="tp-head">
    <div><h2 class="tp-h2">Kampanye KOL</h2><p class="tp-sub">Semua kreator, data upload KOL, dan rincian kampanye.</p></div>
    ${canKolEdit ? `<button type="button" class="tp-btn tp-btn--primary" data-tp-act="new" data-col="kolCampaigns">${ic('Plus', 18)} Tambah performa KOL</button>` : ''}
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
    ${tpStatCard('blue3', 'Skor rata-rata', a.score == null ? 'Belum ada' : a.score.toFixed(1).replace('.', ',') + ' / 10', tpNum(a.prio) + ' produk prioritas', 'Star', 'kol')}
  </div>
  <section class="tp-card" aria-labelledby="h-kolbar">
    <div class="tp-table-head" style="padding:0 0 .6rem;border:0"><h2 id="h-kolbar" class="tp-section-t">Semua kreator</h2>
      <p class="tp-hint">Menampilkan ${tpNum(kolFeed.visible.length)} dari ${tpNum(rows.length)} kreator · urut reach tertinggi</p></div>
    <div class="tp-bars">${bars || tpEmpty('Tidak ada kreator yang cocok dengan pencarian.')}</div>
    ${tpLoadMoreBtn('kolBars', kolFeed.remaining)}
  </section>
  ${kolUploadSection}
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
  const skip = ['id', 'isLocked', 'isDeleted', 'status', 'hasIncident', 'isPriorityProduct', 'owner', 'mediaUrl', 'mediaName', 'mediaType', 'mediaSize', 'mediaDurationSec', 'material', 'file']
  const label = (k) => (TP_FIELDS[col] || []).find((f) => f.k === k)?.l || k
  const rows = Object.entries(it).filter(([k, v]) => !skip.includes(k) && v !== '' && v != null)
  const mediaHtml = typeof tpMediaCardThumbHtml === 'function' && (it.mediaUrl || (it.material && it.material.url))
    ? `<div style="margin-bottom:.9rem;border-radius:12px;overflow:hidden;border:1px solid var(--line);max-height:320px">${tpMediaCardThumbHtml({ ...it, mediaUrl: it.mediaUrl || it.material.url, mediaType: it.mediaType || (it.material && it.material.type) })}</div>`
    : ''
  tpOpen(`<p class="tp-kicker" style="color:var(--ocean)">Detail ${TP_LABEL[col]}</p>
    <h2 id="tp-ov-title">${esc(it.title || it.productName || it.kolName || it.platform)}</h2>
    <p class="tp-hint" style="margin:.2rem 0 .8rem">${it.isLocked ? 'Sudah disetujui dan dikunci.' : 'Belum dikunci. Angka masih bisa diubah.'}</p>
    ${mediaHtml}
    <dl class="tp-dl">${rows.map(([k, v]) => `<div><dt>${esc(label(k))}</dt><dd>${typeof v === 'number' ? tpNum(v) : esc(String(v))}</dd></div>`).join('')}</dl>
    <div class="tp-form-actions">${typeof tpRenderMediaChip === 'function' ? tpRenderMediaChip(it) : ''}<button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Tutup</button>
    <button type="button" class="tp-btn tp-btn--primary" data-tp-act="discuss" data-mod="${TP_MOD[col]}" data-id="${esc(id)}">${ic('MessageSquare', 18)} Buka diskusi</button></div>`)
}

/* ---------- Asisten bantuan ---------- */
const TP_FLOW = {
  direktur: ['Buka Dashboard atau Kalender untuk melihat jadwal, Timeline Fix Tiap Bulan, Laporan Live, Laporan Konten, dan Catatan seluruh PIC bersama Manajer Operasional.', 'Buka Data Karyawan untuk memperbarui nama karyawan yang handle setiap posisi serta memantau rekap gaji otomatis, dan klik klien di Data Klien untuk melihat rincian alokasi gaji per posisi.', 'Klik tanggal pada Kalender untuk menambahkan jadwal atau meninjau catatan koordinasi tim.'],
  manajer: ['Buka Kalender untuk memantau Timeline Fix Tiap Bulan, Laporan Live, Laporan Konten, dan Catatan PIC.', 'Buka Data Karyawan untuk memperbarui nama karyawan per posisi dan mengelola rekap gaji otomatis, serta klik nama klien di Data Klien untuk mengatur alokasi gaji per posisi.', 'Gunakan tombol Report di kanan atas untuk mencetak atau Unduh PDF Report.'],
  pic_konten: ['Periksa Timeline Fix Tiap Bulan di menu Kalender sebagai acuan pengiriman & produksi konten tiap bulan.', 'Buka Analisis Video atau Kalender untuk mengisi jadwal minggu ini, Laporan Konten, dan Catatan bagi Direktur/Manajer.', 'Gunakan menu Report di kanan atas bila perlu mencetak atau mengunduh PDF rekap laporan.'],
  pic_live: ['Periksa Timeline Fix Tiap Bulan di Kalender dan kelola laporan melalui Laporan Live.', 'Buka Laporan Live lalu tekan Tambah siaran atau Impor Excel, atau isi jadwal di Kalender.', 'Bila platform memberi peringatan, buka Risiko & Insiden lalu Catat insiden baru.'],
  talent_video: ['Buka Kalender untuk melihat Timeline Fix Tiap Bulan dan jadwal syuting/tayang video per klien.', 'Buka Analisis Video untuk memantau performa konten video.', 'Pilih tanggal di Kalender lalu tekan "Tambah jadwal minggu ini" untuk mencatat jadwal atau catatan produksi video.'],
  pic_kol: ['Buka menu KOL dan pilih produk atau unggah data KOL.', 'Tekan Tambah performa KOL atau isi form data KOL.', 'Isi jadwal minggu ini & Catatan di Kalender bila ada koordinasi dengan Direktur/Manajer.'],
  pic_desain: ['Buka Unggah Materi atau Performa Klien dan perhatikan Timeline Fix Tiap Bulan di Kalender.', 'Isi jadwal minggu ini & Catatan kendala/rincian desain di Kalender agar terbaca Direktur dan Manajer.'],
  klien: ['Buka Dashboard untuk melihat laporan klien Anda (Konten, Live, KOL) serta menu Kalender yang menampilkan Timeline Fix Tiap Bulan dan jadwal postingan PIC khusus klien Anda saja.', 'Di Laporan Live, Laporan Konten, atau KOL, tekan Arahan untuk menulis masukan lalu Setujui & kunci jika sudah sesuai.', 'Gunakan tautan Content Planner Klien (#/planner-klien) bila ingin meninjau jadwal kalender atau mengirim catatan revisi.', 'Di Risiko & Insiden, pantau dan setujui jeda platform khusus klien Anda bila diajukan.'],
}
const TP_BTN_GUIDE = [
  ['Kartu biru', 'Ketuk untuk membuka halaman laporan terkait.', null],
  ['Lihat', 'Membuka detail satu laporan tanpa mengubah apa pun.', null],
  ['Ubah', 'Mengubah angka atau catatan. Tidak bisa setelah laporan dikunci klien.', 'konten'],
  ['Hapus', 'Menyembunyikan laporan dari daftar. Bisa dipulihkan dengan Batalkan.', 'konten'],
  ['Arahan', 'Klien menulis target, promo, atau masukan untuk laporan ini.', 'client'],
  ['Setujui & kunci', 'Klien menyetujui laporan. Angka lalu dikunci.', 'approve'],
  ['Diskusi', 'Percakapan pada satu laporan. Pesan tersimpan di riwayat.', null],
  ['Report & Unduh PDF', 'Menyiapkan pratinjau Report perusahaan dan mengunduhnya dalam format file PDF atau mencetaknya.', null],
  ['Tambah jadwal minggu ini', 'Menambahkan jadwal berisi Klien, Tanggal, Jam, Pilar Konten, Konsep, Caption, Hashtag, Link Referensi, dan Status.', 'kalender'],
  ['Impor Excel', 'Mengunggah file dari template. Baris yang salah tidak disimpan.', 'konten'],
  ['Unduh Excel', 'Mengunduh laporan dalam format Excel.', 'export'],
  ['Template', 'Mengunduh format kosong untuk diisi sebelum diimpor.', 'konten'],
  ['Catat followers', 'Mencatat jumlah followers klien di akhir bulan.', 'followers'],
  ['Catat insiden', 'Mencatat peringatan dari platform per klien beserta buktinya.', 'incident'],
  ['Pindahkan', 'Memindahkan jadwal atau laporan ke tanggal lain di Kalender.', 'kalender'],
  ['Batalkan / Ulangi', 'Membatalkan atau mengulang aksi terakhir Anda sendiri.', null],
  ['Pengaturan', 'Mengatur profil akun, ukuran dan jenis huruf, warna, kontras, dan jumlah baris.', null],
]
const TP_QA = [
  { k: ['impor', 'import', 'excel', 'unggah'], a: 'Tekan Impor Excel di Laporan Konten atau Laporan Live. Pilih file dari template, periksa pratinjau, lalu tekan Simpan. Baris yang salah ditandai dan tidak ikut disimpan.' },
  { k: ['ekspor', 'unduh', 'download', 'pdf', 'surat', 'report'], a: 'Buka menu Report di kanan atas untuk mengunduh file PDF Laporan Kinerja ("Unduh PDF"). Untuk surat resmi, Direktur Utama dapat mengunduh PDF lewat Template Dokumen atau Surat & Spreadsheet.' },
  { k: ['karyawan', 'gaji', 'upah', 'pic', 'handle', 'rincian', 'rekap'], a: 'Buka menu Data Karyawan untuk memperbarui nama karyawan yang handle tiap posisi serta kirim slip rekap via Fonnte WhatsApp. Di menu Data Klien, klik nama klien untuk mengatur rincian gaji per posisi.' },
  { k: ['talent', 'video'], a: 'Posisi Talent Video tersedia sebagai peran khusus produksi video klien melengkapi Talent Live. Talent Video dapat melihat Analisis Video dan mengisi jadwal serta catatan di Kalender.' },
  { k: ['setujui', 'kunci', 'approve', 'lock'], a: 'Setujui & kunci hanya bisa dilakukan klien. Setelah dikunci, angka tidak bisa diubah dan tidak bisa dibatalkan.' },
  { k: ['deadline', 'batas waktu', 'timeline', 'jadwal bulanan', 'planner'], a: 'Menu Kalender menampilkan Timeline Fix Tiap Bulan di atas grid tanggal (Tanggal 1–5 pengiriman Content Planner ke client, Tanggal 6 revisi, Tanggal 7 upload final ke Grup DIV Kreatif, Tanggal 8 mulai produksi, Tanggal 8–13 visit area/shooting/aset, Tanggal 15 mulai upload sesuai jadwal).' },
  { k: ['klien', 'akses klien', 'kalender', 'jadwal', 'pindah', 'catatan'], a: 'Untuk Klien, tampilan Content Planner (tab Kalender dan tautan #/planner-klien) menampilkan Timeline Fix Tiap Bulan beserta jadwal per postingan khusus sesuai klien tersebut saja serta form catatan revisi yang langsung tersimpan.' },
  { k: ['insiden', 'jeda', 'peringatan', 'banned'], a: 'Menu Risiko & Insiden menampilkan tiket insiden secara dinamis per klien. Catat insiden baru lalu ajukan persetujuan jeda platform kepada klien terkait.' },
  { k: ['batalkan', 'undo', 'salah', 'keliru'], a: 'Batalkan membatalkan aksi terakhir Anda sendiri. Aksi yang sudah dikunci tidak bisa dibatalkan.' },
  { k: ['followers', 'follower', 'awareness'], a: 'Followers dicatat di akhir setiap bulan. Grafiknya ada di Laporan Konten, bagian lihat grafik.' },
  { k: ['huruf', 'tulisan', 'font', 'besar', 'warna', 'kontras'], a: 'Buka menu Pengaturan di sebelah kiri bawah. Di sana Anda bisa mengubah ukuran dan jenis huruf, warna, dan kontras.' },
  { k: ['bagikan', 'link', 'tautan', 'share', 'kirim'], a: 'Gunakan tab Bagikan di Bantuan ini untuk menyalin tautan masuk portal sesuai peran, atau bagikan tautan #/planner-klien kepada klien terkait.' },
  { k: ['login', 'password', 'sandi', 'akun'], a: 'Masuk dengan email (klien) atau username (PIC) dan kata sandi. Pendaftaran umum hanya untuk akun Klien; akun PIC dikelola secara internal oleh Direktur.' },
  { k: ['hilang', 'reset', 'tidak muncul', 'kosong'], a: 'Data disinkronkan melalui Supabase dan penyimpanan browser. Pastikan Anda masuk menggunakan akun yang sesuai.' },
]
const TP_AI_CHIPS = {
  direktur: ['Cara kelola Data Karyawan & Gaji', 'Cara lihat rincian gaji per klien', 'Cara bagikan planner khusus klien', 'Mulai panduan layar'],
  manajer: ['Cara update nama PIC & rekap gaji', 'Cara atur rincian gaji di Data Klien', 'Cara bagikan planner khusus klien', 'Mulai panduan layar'],
  pic_konten: ['Lihat Timeline Fix Tiap Bulan', 'Cara tambah jadwal minggu ini', 'Cara tulis catatan untuk Direktur', 'Mulai panduan layar'],
  pic_live: ['Apa tugas PIC Live?', 'Lihat Timeline Fix Tiap Bulan', 'Cara isi jadwal & catatan kalender', 'Mulai panduan layar'],
  talent_video: ['Apa tugas Talent Video?', 'Cara cek jadwal syuting/tayang di Kalender', 'Di mana lihat Analisis Video?', 'Mulai panduan layar'],
  pic_kol: ['Apa tugas PIC KOL?', 'Cara tambah kampanye KOL', 'Cara isi jadwal & catatan kalender', 'Mulai panduan layar'],
  pic_desain: ['Apa tugas PIC Desain?', 'Lihat Timeline Fix Tiap Bulan', 'Cara isi jadwal & catatan kalender', 'Mulai panduan layar'],
  klien: ['Apa yang tampil di Kalender klien?', 'Cara kirim catatan revisi planner', 'Cara setujui & kunci laporan', 'Mulai panduan layar'],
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
    roleLabel: tpIsKlien() ? 'Klien · Pemilik Klien' : tpJobLabel(),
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
        <li>Jabatan PIC ditetapkan Direktur. Klien dihubungkan ke portofolio klien oleh tim Muda Group.</li>
      </ol>
      <div class="tp-share-btns">
        <button type="button" class="tp-btn tp-btn--primary tp-btn--sm" data-tp-act="share-copy" data-text="${esc(url)}">${ic('Copy', 16)} Salin tautan</button>
        <a class="tp-btn tp-btn--ghost tp-btn--sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Dashboard transparansi: ' + url)}">${ic('Send', 16)} Kirim via WhatsApp</a>
        <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="share-copy" data-text="${esc(['Panduan singkat · ' + name, ...(TP_FLOW[role] || []).map((s, i) => (i + 1) + '. ' + s)].join('\n'))}">${ic('Copy', 16)} Salin panduan</button>
      </div>
      <p class="tp-hint" style="margin-top:.8rem"><strong>Catatan:</strong> perubahan tersimpan di Supabase dan sinkron di perangkat Anda.</p>`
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
  if (c === 'plannerConfig') return tpCan('plannerConfig')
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
    manajer: [['.tp-cal-grid', 'Kalender', 'Ketuk tanggal untuk melihat Laporan Live, Laporan Konten, dan jadwal gabungan seluruh PIC di sebelah kanan.']],
    direktur: [['.tp-cal-grid', 'Kalender', 'Pantau Laporan Live, Laporan Konten, dan jadwal gabungan seluruh PIC bersama Manajer Operasional.'], ['[data-tp-act="invoice"]', 'Report Perusahaan', 'Buka menu Report untuk meninjau dan mencetak Laporan Kinerja Bulanan resmi.']],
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
    tpRefresh()
  },
  menu: (el) => { const s = $('#tp-side'); const open = s.classList.toggle('is-open'); el.setAttribute('aria-expanded', String(open)) },
  view: (el) => tpViewItem(el.dataset.col, el.dataset.id),
  pg: (el) => { const n = +el.dataset.id; if (!n || el.disabled) return; TP_UI.pg = n; tpRefresh() },
  'cal-day': (el) => { TP_UI.calDay = el.dataset.id; tpRefresh() },
  logout: () => {
    const prevEmail = (typeof tpCurrentEmail === 'function' ? tpCurrentEmail() : '') || (TP_SESS && (TP_SESS.email || TP_SESS.username)) || ''
    setAccount(null)
    TP_SESS = null
    localStorage.removeItem(TP_SESSION_KEY)
    if (window.SBDB) {
      if (typeof window.SBDB.releasePortalSession === 'function' && prevEmail) window.SBDB.releasePortalSession(prevEmail, false).catch(() => {})
      if (typeof window.SBDB.signOut === 'function') window.SBDB.signOut().catch(() => {})
    }
    location.hash = '#beranda'
  },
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
  const s = $('#tp-side')
  if (s && s.classList.contains('is-open') && e.target instanceof Element && !s.contains(e.target) && !e.target.closest('[data-tp-act="menu"]')) {
    s.classList.remove('is-open')
    const mb = $('[data-tp-act="menu"]')
    if (mb) mb.setAttribute('aria-expanded', 'false')
  }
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
const tpThumb = (_id, _title) => `<div class="tp-mat-thumb tp-mat-thumb--none tp-thumb-empty">${ic('Image', 28)}<span>Belum ada pratinjau</span></div>`

/* ---------- Aset desain (PIC Desain) ---------- */
function tpDesignGrid(list, feedKey = 'aset') {
  if (!list.length) return tpEmpty('Belum ada aset untuk filter ini.')
  const canEdit = TP_SESS && ['pic_desain', 'manajer', 'direktur'].includes(TP_SESS.id)
  const subLocked = typeof tpIsPicSubmissionLocked === 'function' && tpIsPicSubmissionLocked()
  const feed = window.PortalSchema
    ? window.PortalSchema.paginateFeed(list, (TP_UI.feedLimits && TP_UI.feedLimits[feedKey]) || 5)
    : { visible: list.slice(0, 5), remaining: Math.max(0, list.length - 5) }
  return `<div class="tp-grid">${feed.visible.map((d) => {
    const customThumb = (d.thumbnail_url || d.mediaUrl) && typeof tpMediaCardThumbHtml === 'function' ? tpMediaCardThumbHtml(d) : ''
    const mediaHtml = customThumb || tpThumb(d.id, d.title)
    const chipHtml = typeof tpRenderMediaChip === 'function' ? tpRenderMediaChip(d) : ''
    const delBtn = canEdit && !d.isLocked && !subLocked && d.mediaUrl
      ? `<button type="button" class="tp-ib tp-ib--bad" data-tp-act="design-del" data-id="${esc(d.id)}">${ic('Trash2', 15)}<span>Hapus</span></button>`
      : ''
    return `
    <article class="tp-card tp-media-card">
      <div class="tp-media">${mediaHtml}<span class="tp-badge">${esc(d.type)}</span></div>
      <div class="tp-media-b">
        <p class="tp-media-t">${esc(d.title)}</p>
        <p class="tp-plat">${esc(d.brand)} · ${tpDayLong(d.date)}</p>
        ${d.picNote ? `<p class="tp-hint" style="margin:0">${esc(d.picNote)}</p>` : ''}
        <div class="tp-metrics">${tpMetricRow(d)}</div>
        <p class="tp-er">Engagement ${tpEngagement(d).toFixed(1).replace('.', ',')}%</p>
        ${(chipHtml || delBtn) ? `<div class="tp-row-actions" style="margin-top:.35rem">${chipHtml}${delBtn}</div>` : ''}
      </div>
    </article>`
  }).join('')}</div>${tpLoadMoreBtn(feedKey, feed.remaining)}`
}
function tpPanelAset() {
  const scope = TP.designAssets.filter((d) => !d.isDeleted && tpMayView(d) && tpBrandOk(d) && tpInPeriod(d.date))
  TP_UI.dType = TP_UI.dType || 'ALL'
  const list = scope.filter((d) => TP_UI.dType === 'ALL' || d.type === TP_UI.dType).sort((a, b) => b.date.localeCompare(a.date))
  const tot = list.reduce((s, d) => ({ v: s.v + d.views, l: s.l + d.likes, c: s.c + d.comments, s: s.s + d.shares }), { v: 0, l: 0, c: 0, s: 0 })
  const types = ['Poster', 'Post Feed', 'Story', 'Carousel', 'Reels']
  const canUp = TP_SESS && ['pic_desain', 'manajer', 'direktur'].includes(TP_SESS.id)
  const subLocked = typeof tpIsPicSubmissionLocked === 'function' && tpIsPicSubmissionLocked()
  const clientList = typeof tpClientNames === 'function' ? tpClientNames() : TP_BRANDS
  const defBrand = tpScope() !== 'ALL' ? tpScope() : clientList[0]
  const uploadFormHtml = canUp && !subLocked
    ? `<section class="tp-card" aria-labelledby="up-ds-h" style="margin-bottom:1.1rem">
        <h3 id="up-ds-h" class="tp-h2" style="font-size:1.02rem">Unggah Poster / Foto / Desain Baru</h3>
        <p class="tp-hint">Unggah poster, feed, story, carousel, atau video reels (JPG, PNG, WEBP, MP4 · maks 25 MB).</p>
        <form data-tp-form="design-asset" style="display:grid;gap:.75rem;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));margin-top:.75rem">
          <label style="grid-column:1/-1">Judul aset / poster <span class="tp-req">(wajib)</span>
            <input name="title" class="tp-input" required maxlength="160" placeholder="Contoh: Poster Promo Payday Desember">
          </label>
          <label>Jenis desain
            <select name="type" class="tp-input">${types.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join('')}</select>
          </label>
          <label>Klien
            <select name="brand" class="tp-input">${clientList.map((b) => `<option value="${esc(b)}" ${b === defBrand ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select>
          </label>
          <label>Tanggal
            <input type="date" name="date" class="tp-input" required value="${tpIso(new Date())}">
          </label>
          <label style="grid-column:1/-1">Berkas gambar / poster / video <span class="tp-req">(wajib)</span>
            <input type="file" name="file" class="tp-input" required accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime,application/pdf">
          </label>
          <label style="grid-column:1/-1">Catatan desain (opsional)
            <input name="notes" class="tp-input" maxlength="400" placeholder="Keterangan ukuran, revisi, atau arahan warna">
          </label>
          <div style="grid-column:1/-1">
            <button type="submit" class="tp-btn tp-btn--primary" data-tp-ds-btn>${ic('FileUp', 18)} Unggah Aset Desain</button>
          </div>
        </form>
      </section>`
    : ''
  return `
  ${tpDeadlineNoticeHtml()}
  <div class="tp-head"><div><h2 class="tp-h2">Aset desain</h2><p class="tp-sub">Visual, poster, dan foto yang dibuat tim desain beserta performanya.</p></div></div>
  ${uploadFormHtml}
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
  ${tpDesignGrid(list, 'aset')}`
}

/* ---------- Analisis video (PIC Konten & Talent Video) ---------- */
function tpPanelVideo() {
  const scope = TP.postMetrics.filter((p) => !p.isDeleted && p.format === 'Video' && tpMayView(p) && tpBrandOk(p) && tpInPeriod(p.date))
  const list = scope.slice().sort((a, b) => b.date.localeCompare(a.date))
  const feed = window.PortalSchema
    ? window.PortalSchema.paginateFeed(list, (TP_UI.feedLimits && TP_UI.feedLimits.video) || 5)
    : { visible: list.slice(0, 5), remaining: Math.max(0, list.length - 5) }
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
    const vidDate = tpNavVisible('kalender')
      ? `<button type="button" class="tp-link-date" data-tp-act="cal-jump" data-day="${esc(p.date)}" data-cal-type="postMetrics" title="Buka tanggal ini di Kalender">${tpDayLong(p.date)}</button>`
      : tpDayLong(p.date)
    const vidMedia = (p.thumbnail_url || p.mediaUrl) && typeof tpMediaCardThumbHtml === 'function'
      ? tpMediaCardThumbHtml(p)
      : tpThumb(p.id, p.title)
    return `<article class="tp-card tp-media-card">
      <div class="tp-media">${vidMedia}<span class="tp-badge">${esc(p.contentPillar)}</span></div>
      <div class="tp-media-b">
        <p class="tp-media-t">${esc(p.title)}</p>
        <p class="tp-plat">${esc(p.brand)} · ${esc(p.platform)} · ${vidDate}</p>
        <div class="tp-metrics">${tpMetricRow(p)}<span class="tp-m" title="Subscribe">${ic('UserPlus', 16)} ${tpCompact(p.subscribes)}</span></div>
        <p class="tp-er">Engagement ${e.toFixed(1).replace('.', ',')}% · ${esc(note)}</p>
        ${typeof tpRenderMediaChip === 'function' && (p.mediaUrl || (p.file && p.file.name)) ? `<div class="tp-row-actions" style="margin-top:.35rem">${tpRenderMediaChip(p)}</div>` : ''}
      </div></article>`
  }
  const latestVidDay = list[0]?.date || tpIso(new Date())
  return `
  ${tpCan('uploadVideo') ? tpVideoUploadHtml() : ''}
  <div class="tp-head"><div><h2 class="tp-h2">Analisis video</h2><p class="tp-sub">Performa konten video dibandingkan rata-rata periode ini.</p></div>
  ${tpNavVisible('kalender') ? tpSecondary('cal-jump', 'Lihat di Kalender', 'Calendar', `data-day="${esc(latestVidDay)}" data-cal-type="postMetrics"`) : ''}</div>
  <div class="tp-stats-row tp-stats-row--3">
    <div class="tp-stat tp-stat--blue1"><span class="tp-stat-l">Jumlah video</span><span class="tp-stat-v">${tpNum(list.length)}</span><span class="tp-stat-s">sesuai filter</span></div>
    <div class="tp-stat tp-stat--blue2"><span class="tp-stat-l">Rata-rata views</span><span class="tp-stat-v">${tpCompact(Math.round(avgV))}</span><span class="tp-stat-s">per video</span></div>
    <div class="tp-stat tp-stat--blue3"><span class="tp-stat-l">Rata-rata engagement</span><span class="tp-stat-v">${avgE.toFixed(1).replace('.', ',')}%</span><span class="tp-stat-s">${tpNum(subs)} subscribe</span></div>
  </div>
  <h2 class="tp-h2" style="margin:1.2rem 0 .6rem">Video terbaik</h2>
  <div class="tp-grid">${top.map(card).join('') || tpEmpty('Belum ada video untuk filter ini.')}</div>
  <h2 class="tp-h2" style="margin:1.2rem 0 .6rem">Semua video</h2>
  <div class="tp-grid">${feed.visible.map(card).join('') || tpEmpty('Belum ada video untuk filter ini.')}</div>
  ${tpLoadMoreBtn('video', feed.remaining)}`
}

/* ---------- Report Perusahaan (Laporan Kinerja & Aktivitas Resmi) ---------- */
const TP_JOB_LABEL = { pic_konten: 'PIC Konten', pic_live: 'PIC Live', talent_video: 'Talent Video', pic_kol: 'PIC KOL', pic_desain: 'PIC Desain', pic_mc: 'PIC Marketing Communication', admin_handling: 'Admin Handling', manajer: 'Manajer Operasional', direktur: 'Direktur Utama', all: 'Semua Divisi / PIC (Rekap Terintegrasi)' }
const TP_JOB_CODE = { pic_konten: 'KNT', pic_live: 'LIV', talent_video: 'TVD', pic_kol: 'KOL', pic_desain: 'DSN', pic_mc: 'MKC', admin_handling: 'ADM', manajer: 'MOP', direktur: 'DIR', all: 'DIR' }
function tpPeriodLabel(months) {
  const end = new Date(); const start = new Date(end)
  if (!months) return 'Keseluruhan Periode Tercatat'
  start.setMonth(start.getMonth() - months)
  return `${tpDayLong(tpIsoDate(start))} s.d. ${tpDayLong(tpIsoDate(end))}`
}
function tpInvoiceData(job, months) {
  const want = (owner) => job === 'all' || job === owner
  const inR = (d) => tpInRange(d, months)
  const pick = (arr, dk, owner) => arr.filter((x) => !x.isDeleted && want(owner) && inR(x[dk])).sort((a, b) => a[dk].localeCompare(b[dk]))
  const calRows = TP.scheduledPosts
    .filter((x) => !x.isDeleted && inR(x.date) && (job === 'all' || (x.owner || 'manajer') === job))
    .sort((a, b) => a.date.localeCompare(b.date))
  return [
    { owner: 'pic_konten', title: 'Laporan Konten', rows: pick(TP.postMetrics, 'date', 'pic_konten') },
    { owner: 'pic_live', title: 'Laporan Live', rows: pick(TP.liveSessions, 'date', 'pic_live') },
    { owner: 'pic_live', title: 'Insiden Live', rows: TP.incidentTickets.filter((t) => want('pic_live') && inR(t.sessionDate)) },
    { owner: 'pic_kol', title: 'KOL', rows: pick(TP.kolCampaigns, 'postDate', 'pic_kol') },
    { owner: 'pic_desain', title: 'Aset Desain', rows: pick(TP.designAssets, 'date', 'pic_desain') },
    { owner: job === 'all' ? 'manajer' : job, title: 'Kalender', rows: calRows },
  ].filter((s) => want(s.owner) && s.rows.length)
}
function tpReportKpiRow(sec) {
  const r = sec.rows
  const sum = (k) => r.reduce((s, x) => s + (Number(x[k]) || 0), 0)
  if (sec.title === 'Laporan Konten') {
    const er = sum('views') ? ((sum('likes') + sum('comments') + sum('shares')) / sum('views')) * 100 : 0
    return ['Divisi Konten (PIC Konten)', 'Publikasi Konten, Views & Engagement', `${tpNum(r.length)} unggahan · ${tpCompact(sum('views'))} views (ER ${er.toFixed(1).replace('.', ',')}%)`, 'Aktif / On Track']
  }
  if (sec.title === 'Laporan Live') {
    const conv = sum('views') ? (sum('orders') / sum('views')) * 100 : 0
    return ['Divisi Live Commerce (PIC Live)', 'Siaran Live, Klik Produk & Pesanan', `${tpNum(r.length)} siaran · ${tpCompact(sum('views'))} penonton · ${tpNum(sum('orders'))} pesanan`, conv >= 0.3 ? 'Achieved' : 'On Track']
  }
  if (sec.title === 'Insiden Live') {
    const appr = r.filter((x) => x.handoverApprovedByClient).length
    return ['Mitigasi Risiko Live', 'Pemantauan Insiden & Jeda Platform', `${tpNum(r.length)} insiden tercatat (${tpNum(appr)} disetujui klien)`, 'Termonitor']
  }
  if (sec.title === 'KOL' || sec.title === 'KOL per Produk') {
    const avgScore = r.length ? (sum('awarenessScore') / r.length).toFixed(1).replace('.', ',') : '0'
    return ['Divisi KOL (PIC KOL)', 'Jangkauan Kreator & Awareness Produk', `${tpNum(r.length)} kampanye · ${tpCompact(sum('views'))} reach · skor ${avgScore}/10`, 'Achieved']
  }
  if (sec.title === 'Aset Desain') {
    return ['Divisi Kreatif & Desain (PIC Desain)', 'Produksi Materi Visual & Performa Aset', `${tpNum(r.length)} aset visual · ${tpCompact(sum('views'))} total views`, 'Achieved']
  }
  const tayang = r.filter((x) => x.status === 'tayang').length
  return ['Manajer Operasional & PIC Lintas Divisi', 'Kalender & Catatan Jadwal', `${tpNum(r.length)} jadwal (${tpNum(tayang)} tayang, ${tpNum(r.length - tayang)} terjadwal/draf)`, 'Terkoordinasi']
}
function tpInvoiceTableParts(sec) {
  const r = sec.rows
  const sum = (k) => r.reduce((s, x) => s + (Number(x[k]) || 0), 0)
  let head, body, totals
  if (sec.title === 'Laporan Konten') {
    head = ['No', 'Tanggal', 'Klien', 'Platform', 'Format', 'Judul', 'Views', 'Suka', 'Komentar', 'Bagikan', 'Subscribe']
    body = r.map((x, i) => [i + 1, x.date, x.brand, x.platform, x.format, x.title, tpNum(x.views), tpNum(x.likes), tpNum(x.comments), tpNum(x.shares), tpNum(x.subscribes)])
    totals = `Total Realisasi: ${tpNum(r.length)} konten · Views ${tpNum(sum('views'))} · Suka ${tpNum(sum('likes'))} · Komentar ${tpNum(sum('comments'))} · Bagikan ${tpNum(sum('shares'))}`
  } else if (sec.title === 'Laporan Live') {
    head = ['No', 'Tanggal', 'Klien', 'Platform', 'Durasi (mnt)', 'Penonton', 'Peak', 'Klik Produk', 'Pesanan', 'Status']
    body = r.map((x, i) => [i + 1, x.date, x.brand, x.platform, x.durationMinutes, tpNum(x.views), tpNum(x.peakViewers), tpNum(x.productClicks), tpNum(x.orders), x.isLocked ? 'Terkunci' : 'Proses rekap'])
    totals = `Total Realisasi: ${tpNum(r.length)} siaran · Penonton ${tpNum(sum('views'))} · Klik ${tpNum(sum('productClicks'))} · Pesanan ${tpNum(sum('orders'))}`
  } else if (sec.title === 'Insiden Live') {
    head = ['No', 'Tanggal', 'Platform', 'Kategori', 'Sesi', 'Status Handover']
    body = r.map((x, i) => [i + 1, x.sessionDate, x.platform, x.category, x.sessionId, x.handoverApprovedByClient ? 'Disetujui klien' : x.handoverRequested ? 'Menunggu klien' : 'Belum diajukan'])
    totals = `Total Insiden Tercatat: ${tpNum(r.length)} tiket`
  } else if (sec.title === 'KOL' || sec.title === 'KOL per Produk') {
    head = ['No', 'Tanggal', 'Klien', 'Produk', 'Kreator', 'Akun', 'Reach', 'Klik Tautan', 'Awareness']
    body = r.map((x, i) => [i + 1, x.postDate, x.brand, x.productName, x.kreator || '', x.kolName, tpNum(x.views), tpNum(x.productLinkClicks), x.awarenessScore])
    totals = `Total Realisasi: ${tpNum(r.length)} kampanye · Reach ${tpNum(sum('views'))} · Klik tautan ${tpNum(sum('productLinkClicks'))}`
  } else if (sec.title === 'Aset Desain') {
    head = ['No', 'Tanggal', 'Klien', 'Jenis', 'Judul', 'Views', 'Suka', 'Komentar', 'Bagikan']
    body = r.map((x, i) => [i + 1, x.date, x.brand, x.type, x.title, tpNum(x.views), tpNum(x.likes), tpNum(x.comments), tpNum(x.shares)])
    totals = `Total Realisasi: ${tpNum(r.length)} aset · Views ${tpNum(sum('views'))}`
  } else {
    head = ['No', 'Tanggal', 'Jam', 'PIC', 'Jenis Unggahan', 'Status', 'Catatan']
    body = r.map((x, i) => {
      const picId = x.owner || 'manajer'
      const picLbl = TP_JOB_LABEL[picId] || (typeof PIC_JOBS !== 'undefined' ? (PIC_JOBS.find((j) => j.id === picId)?.label || picId) : picId)
      return [i + 1, x.date, x.time || 'Belum diatur', picLbl, x.format || x.title || 'Jadwal', TP_CAL_STATUS[x.status] || x.status, x.note || x.title || 'Belum ada catatan']
    })
    totals = `Total Realisasi: ${tpNum(r.length)} jadwal`
  }
  return { head, body, totals }
}
function tpInvoiceTable(sec, idx = 0) {
  const { head, body, totals } = tpInvoiceTableParts(sec)
  return `<h3 class="inv-h3">${idx + 1}. ${esc(sec.title)}</h3>
    <div class="inv-tw"><table class="inv-t"><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>${body.map((row) => `<tr>${row.map((c) => `<td>${esc(String(c ?? ''))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="inv-tot">${esc(totals)}</p>`
}
const TP_INV_SECTIONS = ['Laporan Konten', 'Laporan Live', 'Insiden Live', 'KOL', 'Aset Desain', 'Kalender']
function tpUserSignaturePool() {
  const myEmail = typeof tpCurrentEmail === 'function' ? tpCurrentEmail() : ''
  const raw = Array.isArray(TP.userSignatures) ? TP.userSignatures.slice() : []
  const mine = myEmail
    ? raw.filter((s) => s && (!s.owner_email || String(s.owner_email || '').toLowerCase() === myEmail))
    : raw
  if (mine.length) return mine
  try {
    const legacy = localStorage.getItem('muda_saved_sig_' + (myEmail || (TP_SESS && TP_SESS.id) || ''))
    if (legacy) {
      return [{
        id: 'legacy-sig',
        owner_email: myEmail,
        label: 'TTD Tersimpan',
        signer_name: (TP_SESS && (TP_SESS.full_name || TP_SESS.name)) || tpJobLabel(),
        signer_role: tpJobLabel(),
        signature_data_url: legacy,
        is_default: true,
      }]
    }
  } catch { /* ignore */ }
  return []
}
function tpResolveActiveSignature(sigId) {
  if (sigId === '__none__') return null
  const pool = tpUserSignaturePool()
  if (!pool.length) return null
  if (sigId && sigId !== '__auto__') {
    const found = pool.find((s) => s && s.id === sigId)
    if (found) return found
  }
  const myEmail = typeof tpCurrentEmail === 'function' ? tpCurrentEmail() : ''
  if (window.PortalSchema && typeof window.PortalSchema.pickDefaultSignature === 'function') {
    return window.PortalSchema.pickDefaultSignature(pool, myEmail)
  }
  return pool.find((s) => s && s.is_default) || pool[0] || null
}
function tpInvoiceHtml(job, months, opt = {}) {
  const all = tpInvoiceData(job, months)
  const secs = opt.only ? all.filter((x) => opt.only.includes(x.title)) : all
  const todayIso = tpIsoDate(new Date())
  const code = `${TP_JOB_CODE[job]}/${months ? months + 'B' : 'ALL'}/${todayIso.replace(/-/g, '')}`
  const from = job === 'all' ? 'Direktur Utama & Manajer Operasional' : TP_JOB_LABEL[job]
  const recipient = (opt.recipient || '').trim() || 'Direksi & Manajemen PT Muda Utama Teknologi / Klien'
  const activeSig = opt.signature !== undefined ? opt.signature : tpResolveActiveSignature(opt.signatureId || '__auto__')
  const signer = (opt.signer || '').trim() || (activeSig && activeSig.signer_name) || (job === 'all' ? 'Direktur Utama' : TP_JOB_LABEL[job])
  const sigImgHtml = activeSig && activeSig.signature_data_url
    ? `<img class="inv-sig-img" src="${esc(activeSig.signature_data_url)}" alt="TTD ${esc(signer)}">`
    : ''
  const totalRows = secs.reduce((s, x) => s + x.rows.length, 0)
  const sumSec = (title, field) => {
    const s = secs.find((x) => x.title === title)
    return s ? s.rows.reduce((a, r) => a + (Number(r[field]) || 0), 0) : 0
  }
  const totalReach = sumSec('Laporan Konten', 'views') + sumSec('Laporan Live', 'views') + sumSec('KOL', 'views') + sumSec('KOL per Produk', 'views') + sumSec('Aset Desain', 'views')
  const totalOrders = sumSec('Laporan Live', 'orders')
  const riskObj = TP.accountRisk || { level: 'green', score: 94, reason: '' }
  const riskLabel = (TP_RISK[riskObj.level] || TP_RISK.green).label
  const highlights = [
    ['Total Aktivitas Tercatat', tpNum(totalRows), `${secs.length} divisi/seksi`],
    ['Akumulasi Jangkauan', tpCompact(totalReach), 'views & reach gabungan'],
    ['Pesanan Live Terkonversi', tpNum(totalOrders), 'dari sesi siaran live'],
    ['Kesehatan Akun', riskLabel, `Skor ${riskObj.score}/100`],
  ]
  const kpiRows = secs.map((sec, i) => [i + 1, ...tpReportKpiRow(sec)])
  const periodTxt = tpPeriodLabel(months)
  return `
  <article class="inv-doc rpt-doc">
    <header class="inv-head">
      <div class="inv-brandbox"><span class="inv-mark" aria-hidden="true">MG</span>
        <div>
          <p class="inv-brand">PT MUDA UTAMA TEKNOLOGI (MUDA GROUP)</p>
          <p class="rpt-addr">Jl. Bandarasri No. 33 (Urspace), Ngoro, Kab. Mojokerto · Surabaya · Malang · hallomuda@gmail.com</p>
        </div>
      </div>
      <dl class="inv-meta"><div><dt>No. Dokumen</dt><dd>RPT/${esc(code)}</dd></div><div><dt>Tanggal Terbit</dt><dd>${tpDayLong(todayIso)}</dd></div><div><dt>Status</dt><dd>Final · Terverifikasi</dd></div></dl>
    </header>
    <div class="rpt-titleblock">
      <h1>LAPORAN KINERJA &amp; AKTIVITAS PERUSAHAAN</h1>
      <p>PERIODE PELAPORAN: ${esc(periodTxt.toUpperCase())}</p>
    </div>
    <table class="rpt-meta-table">
      <tbody>
        <tr><th>Unit / Pelapor</th><td>${esc(from)}</td><th>Periode Data</th><td>${esc(periodTxt)}</td></tr>
        <tr><th>Ditujukan Kepada</th><td>${esc(recipient)}</td><th>Cakupan Data</th><td>${secs.length} Seksi Operasional</td></tr>
      </tbody>
    </table>

    <section class="rpt-sec">
      <h2 class="rpt-h2">I. RINGKASAN EKSEKUTIF (EXECUTIVE SUMMARY)</h2>
      <p class="rpt-p">Sepanjang periode <strong>${esc(periodTxt)}</strong>, operasional tim menghasilkan total <strong>${tpNum(totalRows)}</strong> catatan aktivitas terverifikasi dengan akumulasi jangkauan sebesar <strong>${tpCompact(totalReach)}</strong> tayangan/reach dan <strong>${tpNum(totalOrders)}</strong> pesanan dari kanal live commerce. Status keamanan akun berada pada kategori <strong>${esc(riskLabel)}</strong> (skor ${riskObj.score}/100).</p>
      <div class="inv-kpis">${highlights.map(([l, v, s]) => `<div class="inv-kpi"><span>${esc(l)}</span><b>${esc(String(v))}</b><small>${esc(s)}</small></div>`).join('')}</div>
    </section>

    <section class="rpt-sec">
      <h2 class="rpt-h2">II. PENCAPAIAN KEY PERFORMANCE INDICATORS (KPI) LINTAS DIVISI</h2>
      ${kpiRows.length ? `<div class="inv-tw"><table class="inv-t"><thead><tr><th>No</th><th>Divisi / PIC</th><th>Indikator Utama</th><th>Realisasi Periode</th><th>Status</th></tr></thead>
        <tbody>${kpiRows.map((row) => `<tr>${row.map((c) => `<td>${esc(String(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="inv-empty">Belum ada capaian KPI untuk seksi dan periode ini.</p>'}
    </section>

    <section class="rpt-sec">
      <h2 class="rpt-h2">III. RINCIAN REALISASI PROGRAM &amp; DATA OPERASIONAL</h2>
      ${secs.length ? secs.map((s, i) => tpInvoiceTable(s, i)).join('') : '<p class="inv-empty">Tidak ada data aktivitas pada periode dan seksi yang dipilih.</p>'}
    </section>

    <section class="rpt-sec">
      <h2 class="rpt-h2">IV. EVALUASI KENDALA &amp; RENCANA TINDAK LANJUT (ACTION PLAN)</h2>
      <div class="inv-catatan">
        <p class="inv-l">Status Kesehatan Akun &amp; Catatan Manajemen</p>
        <p>Kondisi akun saat ini: <strong>${esc(riskLabel)}</strong> · ${esc(riskObj.reason || 'Berjalan sesuai standar operasional.')}</p>
        ${opt.note ? `<p style="margin-top:.45rem"><strong>Evaluasi &amp; Rencana Tindak Lanjut:</strong> ${esc(opt.note)}</p>` : ''}
      </div>
    </section>

    <section class="rpt-sec">
      <p class="rpt-place">Mojokerto, ${tpDayLong(todayIso)}</p>
      <div class="inv-sign">
        <div><p>Disusun oleh,</p><div class="inv-line"></div><p><strong>${esc(from)}</strong></p><p class="rpt-role-sub">Muda Group</p></div>
        <div><p>Mengetahui / Disetujui oleh,</p>${sigImgHtml}<div class="inv-line"></div><p><strong>${esc(signer)}</strong></p><p class="rpt-role-sub">${esc((activeSig && activeSig.signer_role) || 'PT Muda Utama Teknologi')}</p></div>
      </div>
    </section>
    <p class="inv-note">Dokumen laporan ini dihasilkan otomatis berdasarkan catatan terverifikasi pada Portal Transparansi Muda Group.</p>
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
async function tpDownloadPdf(payload, fallbackName, btnEl) {
  const prevHtml = btnEl ? btnEl.innerHTML : ''
  if (btnEl) {
    btnEl.disabled = true
    btnEl.innerHTML = `${ic('Loader2', 16, 'animate-spin')} Menyiapkan PDF...`
  }
  try {
    const res = await fetch('/api/report-pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Gagal mengunduh file PDF.')
    }
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fallbackName || payload.filename || 'dokumen-muda-group.pdf'
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1500)
    toast('File PDF berhasil diunduh.')
  } catch (err) {
    toast((err && err.message) || 'Gagal mengunduh PDF.')
  } finally {
    if (btnEl) {
      btnEl.disabled = false
      btnEl.innerHTML = prevHtml
    }
  }
}
function tpReportPdfPayload(st) {
  const all = tpInvoiceData(st.job, st.months)
  const secs = st.only ? all.filter((x) => st.only.includes(x.title)) : all
  const todayIso = tpIsoDate(new Date())
  const code = `${TP_JOB_CODE[st.job] || 'DIR'}/${st.months ? st.months + 'B' : 'ALL'}/${todayIso.replace(/-/g, '')}`
  const from = st.job === 'all' ? 'Direktur Utama & Manajer Operasional' : (TP_JOB_LABEL[st.job] || st.job)
  const recipient = (st.recipient || '').trim() || 'Direksi & Manajemen PT Muda Utama Teknologi / Klien'
  const activeSig = tpResolveActiveSignature(st.signatureId || '__auto__')
  const signer = (st.signer || '').trim() || (activeSig && activeSig.signer_name) || (st.job === 'all' ? 'Direktur Utama' : (TP_JOB_LABEL[st.job] || st.job))
  const totalRows = secs.reduce((s, x) => s + x.rows.length, 0)
  const sumSec = (title, field) => {
    const s = secs.find((x) => x.title === title)
    return s ? s.rows.reduce((a, r) => a + (Number(r[field]) || 0), 0) : 0
  }
  const totalReach = sumSec('Laporan Konten', 'views') + sumSec('Laporan Live', 'views') + sumSec('KOL', 'views') + sumSec('KOL per Produk', 'views') + sumSec('Aset Desain', 'views')
  const totalOrders = sumSec('Laporan Live', 'orders')
  const riskObj = TP.accountRisk || { level: 'green', score: 94, reason: '' }
  const riskLabel = (TP_RISK[riskObj.level] || TP_RISK.green).label
  const periodTxt = tpPeriodLabel(st.months)
  return {
    kind: 'report',
    filename: `Laporan-Kinerja-${TP_JOB_CODE[st.job] || 'MG'}-${todayIso}.pdf`,
    title: 'LAPORAN KINERJA & AKTIVITAS PERUSAHAAN',
    docNumber: `RPT/${code}`,
    issuedDate: tpDayLong(todayIso),
    period: periodTxt,
    from,
    recipient,
    signer,
    scopeCount: `${secs.length} Seksi Operasional`,
    summaryText: `Sepanjang periode ${periodTxt}, operasional tim menghasilkan total ${tpNum(totalRows)} catatan aktivitas terverifikasi dengan akumulasi jangkauan sebesar ${tpCompact(totalReach)} tayangan/reach dan ${tpNum(totalOrders)} pesanan dari kanal live commerce. Status keamanan akun berada pada kategori ${riskLabel} (skor ${riskObj.score}/100).`,
    highlights: [
      ['Total Aktivitas Tercatat', tpNum(totalRows), `${secs.length} divisi/seksi`],
      ['Akumulasi Jangkauan', tpCompact(totalReach), 'views & reach gabungan'],
      ['Pesanan Live Terkonversi', tpNum(totalOrders), 'dari sesi siaran live'],
      ['Kesehatan Akun', riskLabel, `Skor ${riskObj.score}/100`],
    ],
    kpiRows: secs.map((sec, i) => [i + 1, ...tpReportKpiRow(sec)]),
    sections: secs.map((sec) => {
      const parts = tpInvoiceTableParts(sec)
      return { title: sec.title, head: parts.head, body: parts.body, totals: parts.totals }
    }),
    riskText: `${riskLabel} · ${riskObj.reason || 'Berjalan sesuai standar operasional.'}`,
    note: st.note || '',
    placeDate: `Mojokerto, ${tpDayLong(todayIso)}`,
    signature: activeSig ? {
      id: activeSig.id,
      label: activeSig.label || 'TTD Digital',
      signer_name: signer,
      signer_role: activeSig.signer_role || '',
      data_url: activeSig.signature_data_url,
    } : null,
  }
}
function tpTemplateRenderHtml(tpl, vals, sigId) {
  const baseHtml = tpl.doc(vals)
  const activeSig = tpResolveActiveSignature(sigId !== undefined ? sigId : (TP_UI.tplSigId || '__auto__'))
  if (!activeSig || !activeSig.signature_data_url) return baseHtml
  const wrap = document.createElement('div')
  wrap.innerHTML = baseHtml
  const signBoxes = [...wrap.querySelectorAll('.tpl-sign > div')]
  const targetBox = signBoxes[0]
  if (targetBox) {
    const img = document.createElement('img')
    img.className = 'inv-sig-img'
    img.src = activeSig.signature_data_url
    img.alt = 'TTD Digital'
    const line = targetBox.querySelector('.tpl-line')
    if (line) targetBox.insertBefore(img, line)
    else targetBox.prepend(img)
  } else {
    const extra = document.createElement('div')
    extra.className = 'tpl-sign'
    extra.innerHTML = `<div><img class="inv-sig-img" src="${esc(activeSig.signature_data_url)}" alt="TTD Digital"><div class="tpl-line"></div><p>${esc(activeSig.signer_name || 'Penanda Tangan')}</p></div>`
    wrap.appendChild(extra)
  }
  return wrap.innerHTML
}
function tpTemplatePdfPayload(tpl, vals, sigId) {
  const wrap = document.createElement('div')
  wrap.innerHTML = tpl.doc(vals)
  const title = (wrap.querySelector('h1') && wrap.querySelector('h1').textContent.trim()) || tpl.title
  const blocks = []
  ;[...wrap.children].forEach((node) => {
    const tag = node.tagName ? node.tagName.toLowerCase() : ''
    if (tag === 'h1' || node.classList.contains('tpl-c') || node.classList.contains('tpl-sign')) return
    if (tag === 'ol' || tag === 'ul') {
      node.querySelectorAll('li').forEach((li) => {
        const txt = li.textContent.trim()
        if (txt) blocks.push({ type: 'list', text: txt })
      })
    } else {
      const txt = node.textContent.trim()
      if (txt) blocks.push({ type: node.classList.contains('tpl-q') ? 'quote' : 'p', text: txt })
    }
  })
  const signatures = [...wrap.querySelectorAll('.tpl-sign p')].map((p) => p.textContent.trim()).filter(Boolean)
  const slug = String(tpl.id || 'surat').replace(/[^a-z0-9-]+/gi, '-').toLowerCase()
  const activeSig = tpResolveActiveSignature(sigId !== undefined ? sigId : (TP_UI.tplSigId || '__auto__'))
  return {
    kind: 'letter',
    filename: `${slug}-${tpIsoDate(new Date())}.pdf`,
    title,
    docNumber: vals.nomor || '',
    issuedDate: vals.tanggal ? tpDayLong(vals.tanggal) : tpDayLong(tpIsoDate(new Date())),
    blocks,
    signatures,
    signature: activeSig ? {
      id: activeSig.id,
      label: activeSig.label || 'TTD Digital',
      signer_name: activeSig.signer_name || '',
      signer_role: activeSig.signer_role || '',
      data_url: activeSig.signature_data_url,
    } : null,
  }
}
function tpInvoiceOpen() {
  const isDir = tpIsDirektur()
  const sigPool = tpUserSignaturePool()
  const defSig = tpResolveActiveSignature('__auto__')
  const st = { job: isDir ? 'all' : TP_SESS.id, months: 1, only: null, note: '', signer: (defSig && defSig.signer_name) || '', recipient: '', signatureId: defSig ? defSig.id : '__auto__' }
  const periods = [[1, '1 bulan terakhir'], [3, '3 bulan terakhir'], [6, '6 bulan terakhir']].concat(isDir ? [[0, 'Keseluruhan']] : [])
  const bg = document.createElement('div')
  bg.className = 'tp-modal-bg inv-bg'; bg.id = 'tp-inv-bg'
  bg.innerHTML = `
  <div class="inv-modal" role="dialog" aria-modal="true" aria-labelledby="inv-h">
    <div class="inv-studio">
      <aside class="inv-ctl">
        <h2 id="inv-h" class="inv-title">Report Perusahaan</h2>
        <p class="inv-sub">Susun Laporan Kinerja Bulanan resmi (Executive Summary, KPI Divisi, Rincian &amp; Pengesahan).</p>
        ${isDir
          ? `<label class="inv-field">Cakupan Divisi / PIC<select data-inv="job">
              <option value="all">Semua Divisi / PIC (Rekap Terintegrasi)</option>
              ${Object.keys(TP_JOB_LABEL).filter((k) => k !== 'all').map((k) => `<option value="${k}">${TP_JOB_LABEL[k]}</option>`).join('')}
            </select></label>`
          : `<p class="inv-field"><span>Divisi / Jabatan</span><strong>${esc(TP_JOB_LABEL[st.job] || st.job)}</strong></p>`}
        <fieldset class="inv-field"><legend>Periode Laporan</legend>
          <div class="inv-chips">${periods.map(([v, l], i) => `<label class="inv-chip"><input type="radio" name="inv-p" data-inv="period" value="${v}" ${i === 0 ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>
        </fieldset>
        <fieldset class="inv-field"><legend>Lampiran Seksi Laporan</legend>
          <div class="inv-checks">${TP_INV_SECTIONS.map((t) => `<label class="inv-check"><input type="checkbox" data-inv="sec" value="${esc(t)}" checked><span>${esc(t)}</span></label>`).join('')}</div>
          <button type="button" class="inv-link" data-inv="secall">Pilih semua seksi</button>
        </fieldset>
        <label class="inv-field">Ditujukan kepada<input class="inv-input" data-inv="recipient" placeholder="Direksi &amp; Manajemen / Nama Klien" autocomplete="off"></label>
        <label class="inv-field">Nama penandatangan (Mengetahui)<input class="inv-input" data-inv="signer" value="${esc(st.signer)}" placeholder="${esc(isDir ? 'Direktur Utama' : TP_JOB_LABEL[st.job] || '')}" autocomplete="off"></label>
        <label class="inv-field">Tanda Tangan Digital (TTD)<select class="inv-input" data-inv="sigId">
          ${sigPool.map((s) => `<option value="${esc(s.id)}" ${st.signatureId === s.id ? 'selected' : ''}>${esc(s.label || 'TTD')} — ${esc(s.signer_name || '')}${s.is_default ? ' (Default)' : ''}</option>`).join('')}
          <option value="__none__" ${!sigPool.length ? 'selected' : ''}>Tanpa gambar TTD (garis saja)</option>
        </select>
        ${!sigPool.length ? '<button type="button" class="inv-link" data-inv="open-validasi">Belum ada TTD tersimpan — Buat di menu Validasi TTD</button>' : ''}</label>
        <label class="inv-field">Evaluasi &amp; Rencana Tindak Lanjut<textarea class="inv-input" data-inv="note" rows="3" placeholder="Contoh: Fokus bulan depan pada akselerasi siaran live &amp; review naskah klaim aman."></textarea></label>
      </aside>
      <section class="inv-stage" aria-label="Pratinjau Report">
        <div class="inv-stage-bar"><span>Pratinjau Report · Format A4 Perusahaan</span><span>Tinjau sebelum mencetak atau mengunduh PDF</span></div>
        <div class="inv-desk"><div class="inv-paper" id="inv-preview"></div></div>
      </section>
    </div>
    <div class="inv-foot">
      <button type="button" class="tp-btn tp-btn--ghost" data-inv="close">Batal</button>
      <button type="button" class="tp-btn tp-btn--ghost" data-inv="pdf">${ic('Download', 18)} Unduh PDF</button>
      <button type="button" class="tp-btn tp-btn--primary" data-inv="print">${ic('Printer', 18)} Cetak Report</button>
    </div>
  </div>`
  document.body.appendChild(bg)
  const refresh = () => { bg.querySelector('#inv-preview').innerHTML = tpInvoiceHtml(st.job, st.months, { only: st.only, note: st.note, signer: st.signer, recipient: st.recipient, signatureId: st.signatureId }) }
  const close = () => { bg.remove(); document.removeEventListener('keydown', onKey) }
  const onKey = (e) => { if (e.key === 'Escape') close() }
  document.addEventListener('keydown', onKey)
  bg.addEventListener('input', (e) => {
    const k = e.target.dataset.inv
    if (k === 'note') st.note = e.target.value
    if (k === 'signer') st.signer = e.target.value
    if (k === 'recipient') st.recipient = e.target.value
    if (k === 'sec') syncSections()
    refresh()
  })
  bg.addEventListener('change', (e) => {
    const k = e.target.dataset.inv
    if (k === 'job') { st.job = e.target.value; bg.querySelector('[data-inv="signer"]').placeholder = st.job === 'all' ? 'Direktur Utama' : (TP_JOB_LABEL[st.job] || '') }
    if (k === 'period') st.months = Number(e.target.value)
    if (k === 'sigId') {
      st.signatureId = e.target.value
      const picked = tpResolveActiveSignature(st.signatureId)
      if (picked && picked.signer_name && !bg.querySelector('[data-inv="signer"]').value.trim()) {
        st.signer = picked.signer_name
        bg.querySelector('[data-inv="signer"]').value = st.signer
      }
    }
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
    if (b.dataset.inv === 'open-validasi') { close(); TP_UI.tab = 'validasi'; return tpRefresh() }
    if (b.dataset.inv === 'secall') { bg.querySelectorAll('[data-inv="sec"]').forEach((x) => { x.checked = true }); syncSections(); return refresh() }
    if (b.dataset.inv === 'pdf') { const payload = tpReportPdfPayload(st); return tpDownloadPdf(payload, payload.filename, b) }
    if (b.dataset.inv === 'print') { const html = tpInvoiceHtml(st.job, st.months, { only: st.only, note: st.note, signer: st.signer, recipient: st.recipient, signatureId: st.signatureId }); close(); tpPrintHtml(html) }
  })
  refresh()
  bg.querySelector('[data-inv="pdf"]').focus()
}

/* ---------- Template dokumen (Manajer Operasional) ---------- */
const TP_TPL = [
  { id: 'kerjasama', title: 'Surat Perjanjian Kerja Sama', desc: 'Kerja sama pengelolaan media sosial dan live antara Muda Group dan klien.',
    f: [['nomor', 'Nomor surat', 'text', '001/MG-KS/XII/2026'], ['tanggal', 'Tanggal surat', 'date', '2026-12-02'], ['brand', 'Nama klien (pihak kedua)', 'text', 'Nea Beauty'], ['pemilik', 'Nama pemilik klien', 'text', ''], ['ruang', 'Ruang lingkup', 'textarea', 'Pengelolaan konten media sosial, live commerce, dan pelaporan performa bulanan.'], ['mulai', 'Mulai berlaku', 'date', '2026-12-01'], ['selesai', 'Berakhir', 'date', '2027-05-31'], ['nilai', 'Nilai kerja sama (Rp)', 'text', '']],
    doc: (v) => `
      <h1>Surat Perjanjian Kerja Sama</h1><p class="tpl-c">Nomor: ${esc(v.nomor)}</p>
      <p>Pada tanggal ${tpDayLong(v.tanggal)}, yang bertanda tangan di bawah ini:</p>
      <ol><li><strong>PT Muda Utama Teknologi</strong> (Muda Group), selanjutnya disebut <strong>Pihak Pertama</strong>.</li>
      <li><strong>${esc(v.brand)}</strong>, diwakili oleh ${esc(v.pemilik || '…')}, selanjutnya disebut <strong>Pihak Kedua</strong>.</li></ol>
      <p>Pihak Pertama dan Pihak Kedua sepakat mengadakan kerja sama dengan ruang lingkup sebagai berikut:</p>
      <p class="tpl-q">${esc(v.ruang)}</p>
      <p><strong>Pasal 1 · Jangka waktu.</strong> Kerja sama berlaku mulai ${tpDayLong(v.mulai)} sampai ${tpDayLong(v.selesai)}.</p>
      <p><strong>Pasal 2 · Nilai.</strong> Nilai kerja sama sebesar Rp ${esc(v.nilai || '…')} sesuai kesepakatan terpisah.</p>
      <p><strong>Pasal 3 · Pelaporan.</strong> Pihak Pertama menyampaikan laporan performa secara berkala melalui portal transparansi.</p>
      <p><strong>Pasal 4 · Perizinan.</strong> Setiap konten, klaim produk, dan jadwal tayang wajib disetujui Pihak Kedua sebelum dipublikasikan.</p>`,
  },
  { id: 'jeda', title: 'Surat Izin Jeda Platform', desc: 'Permohonan persetujuan klien untuk menjeda aktivitas di satu platform.',
    f: [['nomor', 'Nomor surat', 'text', '002/MG-JP/XII/2026'], ['tanggal', 'Tanggal surat', 'date', '2026-12-02'], ['brand', 'Nama klien', 'text', 'Alto'], ['platform', 'Platform', 'text', 'TikTok Live'], ['alasan', 'Alasan jeda', 'textarea', 'Terdapat insiden konten yang perlu ditinjau sebelum tayang kembali.'], ['mulai', 'Jeda mulai', 'date', '2026-12-03'], ['selesai', 'Jeda sampai', 'date', '2026-12-07']],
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
    f: [['nomor', 'Nomor', 'text', 'BA/MG/XII/2026/01'], ['tanggal', 'Tanggal', 'date', '2026-12-02'], ['brand', 'Klien', 'text', 'Milkypedia'], ['periode', 'Periode laporan', 'text', 'November 2026'], ['catatan', 'Catatan persetujuan', 'textarea', 'Laporan konten dan live periode ini telah ditinjau dan disetujui.']],
    doc: (v) => `
      <h1>Berita Acara Persetujuan Laporan</h1><p class="tpl-c">Nomor: ${esc(v.nomor)}</p>
      <p>Pada hari ini, ${tpDayLong(v.tanggal)}, telah dilakukan peninjauan laporan performa untuk klien <strong>${esc(v.brand)}</strong> periode <strong>${esc(v.periode)}</strong>.</p>
      <p>${esc(v.catatan)}</p>
      <p>Berita acara ini dibuat sebagai dasar persetujuan dan penguncian data laporan pada portal transparansi.</p>
      <div class="tpl-sign"><div><div class="tpl-line"></div><p>Manajer Operasional</p></div><div><div class="tpl-line"></div><p>Perwakilan ${esc(v.brand)}</p></div></div>`,
  },
  { id: 'klaim', title: 'Surat Permohonan Persetujuan Klaim Produk', desc: 'Pengajuan klaim produk untuk ditinjau dan disetujui klien sebelum tayang.',
    f: [['nomor', 'Nomor surat', 'text', '004/MG-KP/XII/2026'], ['tanggal', 'Tanggal', 'date', '2026-12-02'], ['brand', 'Klien', 'text', 'Trily'], ['produk', 'Nama produk', 'text', 'Trily Teh Daun Kelor'], ['klaim', 'Klaim yang diajukan', 'textarea', 'Membantu menjaga daya tahan tubuh sebagai bagian dari pola hidup sehat.'], ['bukti', 'Dasar atau bukti pendukung', 'textarea', 'Lampirkan hasil uji atau izin edar yang relevan.']],
    doc: (v) => `
      <h1>Permohonan Persetujuan Klaim Produk</h1><p class="tpl-c">Nomor: ${esc(v.nomor)}</p>
      <p>Kepada Yth. Tim ${esc(v.brand)}, di tempat.</p>
      <p>Mohon persetujuan atas klaim produk <strong>${esc(v.produk)}</strong> yang akan digunakan dalam konten:</p>
      <p class="tpl-q">${esc(v.klaim)}</p>
      <p><strong>Dasar/bukti pendukung:</strong> ${esc(v.bukti)}</p>
      <p>Klaim ini tidak akan dipublikasikan sebelum mendapat persetujuan tertulis dari klien.</p>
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
  const sigPool = tpUserSignaturePool()
  const curSig = TP_UI.tplSigId || (sigPool.length ? '__auto__' : '__none__')
  const field = ([k, l, type]) => {
    const id = `tpl-${t.id}-${k}`
    const input = type === 'textarea'
      ? `<textarea id="${id}" rows="3" data-tp-tpl="${k}">${esc(v[k])}</textarea>`
      : `<input id="${id}" type="${type === 'date' ? 'date' : 'text'}" value="${esc(v[k])}" data-tp-tpl="${k}">`
    return `<label class="tp-field" for="${id}">${esc(l)}${input}</label>`
  }
  return `
  <div class="tp-head"><div><h2 class="tp-h2">Template dokumen</h2><p class="tp-sub">Dokumen kerja sama dan perizinan yang sering dipakai. Isi kolom, pilih TTD digital, lalu cetak atau unduh PDF.</p></div></div>
  <div class="tp-tpl-pick" role="tablist" aria-label="Pilih template">
    ${TP_TPL.map((x) => `<button type="button" class="tp-tpl-btn${x.id === t.id ? ' is-on' : ''}" role="tab" aria-selected="${x.id === t.id}" data-tp-act="tpl" data-id="${x.id}">${ic('FileText', 18)}<span><strong>${esc(x.title)}</strong><small>${esc(x.desc)}</small></span></button>`).join('')}
  </div>
  <div class="tp-tpl-wrap">
    <section class="tp-card tp-tpl-form" aria-label="Isi data template">
      <h2 class="tp-section-t">1. Isi data</h2>
      ${t.f.map(field).join('')}
      <label class="tp-field" for="tpl-sig-pick">Tanda Tangan Digital (otomatis terpasang)
        <select id="tpl-sig-pick" class="tp-input" data-tp-tpl-sig>
          ${sigPool.map((s) => `<option value="${esc(s.id)}" ${curSig === s.id || (curSig === '__auto__' && s.is_default) ? 'selected' : ''}>${esc(s.label || 'TTD')} — ${esc(s.signer_name || '')}${s.is_default ? ' (Default)' : ''}</option>`).join('')}
          <option value="__none__" ${curSig === '__none__' || !sigPool.length ? 'selected' : ''}>Tanpa gambar TTD</option>
        </select>
      </label>
      <div class="tp-modal-foot"><button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="tpl-reset">Kembalikan contoh</button>
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="tpl-pdf">${ic('Download', 18)} Unduh Surat (PDF)</button>
        <button type="button" class="tp-btn tp-btn--primary" data-tp-act="tpl-print">${ic('Printer', 18)} Cetak dokumen</button></div>
    </section>
    <section class="tp-card tp-tpl-prev" aria-label="Pratinjau dokumen">
      <h2 class="tp-section-t">2. Pratinjau</h2>
      <div id="tpl-preview" class="tp-doc">${tpTemplateRenderHtml(t, v, curSig)}</div>
    </section>
  </div>`
}

/* ---------- Pemasangan: menu, panel, dan aksi ---------- */
Object.assign(TP_TITLES, { aset: 'Aset Desain', video: 'Analisis Video', visit: 'Kalender Visit', template: 'Template Dokumen', admin: 'Admin & Akses', chat: 'Room Chat', validasi: 'Validasi TTD' })
Object.assign(TP_NAV_ICON, { aset: 'Image', video: 'Play', visit: 'MapPin', template: 'FileText', admin: 'ShieldCheck', chat: 'MessageSquare', validasi: 'ShieldCheck' })
Object.assign(TP_NAV_BY_ROLE, {
  direktur: ['ringkasan', 'konten', 'video', 'live', 'kol', 'kalender', 'visit', 'aset', 'uploads', 'performa', 'risiko', 'riwayat', 'pantau', 'infoclient', 'dataklien', 'karyawan', 'bayar', 'pph', 'surat', 'validasi', 'template', 'chat', 'admin'],
  sekretaris: ['bayar', 'karyawan', 'pph', 'surat', 'chat'],
  manajer: ['ringkasan', 'konten', 'video', 'live', 'kol', 'kalender', 'visit', 'aset', 'uploads', 'risiko', 'riwayat', 'chat'],
  pic_konten: ['ringkasan', 'kalender', 'visit', 'uploads', 'riwayat', 'risiko', 'chat'],
  talent_video: ['ringkasan', 'kalender', 'visit', 'uploads', 'riwayat', 'risiko', 'chat'],
  pic_desain: ['ringkasan', 'kalender', 'visit', 'uploads', 'riwayat', 'risiko', 'chat'],
  pic_live: ['ringkasan', 'live', 'kalender', 'visit', 'riwayat', 'risiko', 'chat'],
  pic_kol: ['ringkasan', 'kol', 'kalender', 'visit', 'riwayat', 'risiko', 'chat'],
  admin_handling: ['ringkasan', 'kalender', 'visit', 'uploads', 'risiko', 'riwayat', 'pantau', 'chat'],
  pic_mc: ['ringkasan', 'kalender', 'visit', 'pantau', 'risiko', 'riwayat', 'chat', 'konten', 'infoclient'],
})
TP_NAV_GROUPS.splice(0, TP_NAV_GROUPS.length, ['Menu utama', ['ringkasan']], ['Laporan', ['konten', 'video', 'live', 'kol', 'kalender', 'visit', 'aset', 'uploads']], ['Kolaborasi & TTD', ['chat', 'validasi']], ['Analisis', ['performa', 'livetalent']], ['Dokumen', ['template']], ['Informasi', ['risiko', 'riwayat']], ['Monitoring', ['pantau', 'infoclient', 'dataklien']], ['SDM & Keuangan', ['karyawan', 'bayar', 'pph']], ['Surat', ['surat']], ['Sistem', ['admin']])

Object.assign(TP_ACTS, {
  invoice: () => tpInvoiceOpen(),
  tpl: (el) => { TP_UI.tpl = el.dataset.id; tpRefresh() },
  'tpl-reset': () => { TP_UI.tplVals = {}; tpRefresh() },
  'video-more': () => { TP_UI.videoMore = !TP_UI.videoMore; tpRefresh() },
  'tpl-pdf': (el) => { const t = TP_TPL.find((x) => x.id === TP_UI.tpl) || TP_TPL[0]; const payload = tpTemplatePdfPayload(t, tpTplVals(t), TP_UI.tplSigId || '__auto__'); tpDownloadPdf(payload, payload.filename, el) },
  'tpl-print': () => { const t = TP_TPL.find((x) => x.id === TP_UI.tpl) || TP_TPL[0]; tpPrintHtml(tpTemplateRenderHtml(t, tpTplVals(t), TP_UI.tplSigId || '__auto__')) },
})

document.addEventListener('input', (e) => {
  const t = e.target
  if (!t || !t.matches) return
  if (t.matches('[data-tp-tpl]')) {
    const tpl = TP_TPL.find((x) => x.id === TP_UI.tpl) || TP_TPL[0]
    tpTplVals(tpl)[t.dataset.tpTpl] = t.value
    const pv = $('#tpl-preview'); if (pv) pv.innerHTML = tpTemplateRenderHtml(tpl, tpTplVals(tpl), TP_UI.tplSigId || '__auto__')
  }
})
document.addEventListener('change', (e) => {
  const t = e.target
  if (!t || !t.matches) return
  if (t.matches('[data-tp-tpl-sig]')) {
    TP_UI.tplSigId = t.value
    const tpl = TP_TPL.find((x) => x.id === TP_UI.tpl) || TP_TPL[0]
    const pv = $('#tpl-preview'); if (pv) pv.innerHTML = tpTemplateRenderHtml(tpl, tpTplVals(tpl), TP_UI.tplSigId)
  }
})


/* ---------- v10: beranda ringkas, fokus per jabatan, dan slider kampanye ---------- */
const TP_TIPS = {
  direktur: ['Pantau Laporan Live, Laporan Konten, Kalender Visit, dan jadwal gabungan semua PIC di Kalender.', 'Perbarui daftar PIC/karyawan & pantau akumulasi gaji otomatis di menu Data Karyawan.', 'Klik setiap klien di menu Data Klien untuk melihat & mengatur rincian gaji per posisi.'],
  manajer: ['Susun jadwal minggu ini, jadwal Kalender Visit, dan pantau Laporan Live/Konten di Kalender.', 'Koordinasikan jadwal pengambilan konten bersama PIC Konten Kreator di Kalender Visit.', 'Tinjau pengajuan jeda platform yang menunggu klien.'],
  pic_konten: ['Atur dan pantau jadwal kunjungan shooting & visit lokasi klien di menu Kalender Visit.', 'Isi unggahan Video, Foto/Feed, dan Story di Unggah Media serta pantau jadwal di Kalender.', 'Catat kendala produksi di Risiko & Insiden serta koordinasi tim di Room Chat.'],
  pic_live: ['Siapkan siaran berikutnya dan cek jadwal Kalender & Kalender Visit.', 'Catat insiden dari platform beserta bukti tangkapan.', 'Pastikan ucapan host sesuai batas klaim produk.'],
  talent_video: ['Periksa jadwal syuting, Kalender Visit lokasi, dan tayang video di Kalender sebelum tenggat berakhir.', 'Unggah materi & video terbaru di Unggah Media.', 'Tambahkan catatan produksi video di Kalender bila perlu koordinasi dengan Manajer Operasional.'],
  pic_desain: ['Periksa jadwal desain di Kalender & jadwal produksi di Kalender Visit.', 'Unggah materi visual baru melalui menu Unggah Media.', 'Bandingkan dan selesaikan revisi melalui Room Chat & Kalender.'],
  pic_kol: ['Lengkapi data kampanye KOL yang masih proses rekap.', 'Tandai produk prioritas sesuai arahan klien.', 'Pantau jadwal KOL & Kalender Visit yang terintegrasi di Kalender.'],
  klien: ['Tinjau laporan yang menunggu persetujuan Anda.', 'Setujui aturan klaim produk yang masih tertunda.', 'Tulis arahan untuk konten berikutnya di Kalender.'],
}
const tpTodoKey = () => 'tp_todo_' + tpRoleKey()
function tpTodoState() { try { return JSON.parse(localStorage.getItem(tpTodoKey()) || '{}') } catch (e) { return {} } }

function tpRoleExtraBody(rk) {
  const today = tpIso(new Date())
  const minggu = tpIso(new Date(Date.now() + 7 * 864e5))
  if (rk === 'direktur') {
    const scopeLbl = TP_UI.brand && TP_UI.brand !== 'ALL' ? TP_UI.brand : 'Global Klien'
    const incCnt = window.PortalSchema && typeof window.PortalSchema.filterIncidentsByClient === 'function'
      ? window.PortalSchema.filterIncidentsByClient(TP.incidentTickets, TP_SESS, TP_UI.brand, { liveSessions: TP.liveSessions }).length
      : TP.incidentTickets.length
    return `<div class="tp-mini"><span>Status kesehatan akun (${esc(scopeLbl)})</span><b>${TP_RISK[TP.accountRisk.level].label} · ${tpNum(incCnt)} insiden</b></div>`
  }
  if (rk === 'manajer') {
    const n = TP.scheduledPosts.filter((s) => !s.isDeleted && tpMayView(s) && s.status !== 'tayang' && s.date >= today && s.date <= minggu).length
    return `<div class="tp-mini"><span>Jadwal posting 7 hari ke depan</span><b>${tpNum(n)}</b></div>`
  }
  if (rk === 'pic_konten' || rk === 'talent_video') {
    const vids = tpPosts('cur', 'Video')
    return `<div class="tp-mini"><span>Jumlah video periode ini</span><b>${tpNum(vids.length)}</b></div>
            <div class="tp-mini"><span>Engagement video</span><b>${vids.length ? tpRate(tpEr(vids)) : '0%'}</b></div>`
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
  if (rk === 'klien') return `<div class="tp-mini"><span>Klien Anda</span><b>${esc(TP_SESS.brand || 'Belum ditentukan')}</b></div>`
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

/* ---------- Pengingat Pemeliharaan Tahunan, Panel Admin RBAC & Dynamic Config (SUPER_ADMIN) ---------- */
function tpAnnualNoticeHtml() {
  if (typeof tpIsSuperAdmin !== 'function' || !tpIsSuperAdmin()) return ''
  const exp = window.PortalSchema && typeof TP !== 'undefined'
    ? window.PortalSchema.findExpiredAnnualAssets(TP.uploads)
    : []
  if (!exp.length) return ''
  const sampleTitle = exp[0] ? (exp[0].title || exp[0].fileName || 'Aset lama') : ''
  return `
  <section class="tp-annual-banner" aria-label="Pengingat pemeliharaan database tahunan">
    <div class="tp-lock-banner-main">
      ${ic('AlertTriangle', 20)}
      <div>
        <strong>Pengingat Pemeliharaan Tahunan Database (${tpNum(exp.length)} Aset &ge; 1 Tahun)</strong>
        <p>Terdapat ${tpNum(exp.length)} berkas media berat yang mencapai usia 1 tahun (termasuk "${esc(sampleTitle)}"). Persetujuan eksplisit Direktur (<code>annual_refresh_acc</code>) diperlukan sebelum file dibersihkan dari Supabase Storage &amp; Database.</p>
      </div>
    </div>
    <div class="tp-row-actions">
      <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="annual-review">${ic('ShieldCheck', 16)} Tinjau di Admin</button>
      <button type="button" class="tp-btn tp-btn--primary tp-btn--sm" data-tp-act="annual-approve-all">${ic('Check', 16)} ACC &amp; Bersihkan (${tpNum(exp.length)})</button>
    </div>
  </section>`
}

function tpPanelCustomSub(tabId) {
  const cfg = typeof tpEnsureSysCfg === 'function' ? tpEnsureSysCfg() : (TP && TP.systemConfigs) || {}
  const sub = Array.isArray(cfg.customSubmenus) ? cfg.customSubmenus.find((s) => s && s.id === tabId) : null
  if (!sub) return tpEmpty('Halaman atau sub-menu belum tersedia.')
  return `
  <section class="tp-card">
    <div class="tp-head">
      <div>
        <h2 class="tp-h2">${esc(sub.label)}</h2>
        <p class="tp-sub">Sub-menu dinamis yang dikonfigurasi melalui pengaturan sistem (<code>system_configs</code>).</p>
      </div>
      ${sub.url ? `<a class="tp-btn tp-btn--primary tp-btn--sm" href="${esc(sub.url)}" target="_blank" rel="noopener noreferrer">${ic('ExternalLink', 16)} Buka Tautan Referensi</a>` : ''}
    </div>
    <div class="tp-note" style="margin-top:.85rem">
      <p>${esc(sub.note || 'Belum ada keterangan tambahan pada sub-menu ini.')}</p>
    </div>
  </section>`
}

function tpPanelAdmin() {
  if (typeof tpIsSuperAdmin !== 'function' || !tpIsSuperAdmin()) {
    return tpEmpty('Halaman Admin & Pengaturan Sistem hanya dapat diakses oleh Direktur Utama.')
  }
  const users = Array.isArray(TP.appUsers) ? TP.appUsers : (typeof tpDefaultAppUsers === 'function' ? tpDefaultAppUsers() : [])
  const cfg = typeof tpEnsureSysCfg === 'function' ? tpEnsureSysCfg() : (TP.systemConfigs || { navOrder: [], navOverrides: {}, dashboardWidgets: [], customSubmenus: [] })
  const exp = window.PortalSchema ? window.PortalSchema.findExpiredAnnualAssets(TP.uploads) : []
  const navPool = [...new Set([...(cfg.navOrder || []), 'ringkasan', 'konten', 'video', 'live', 'kol', 'aset', 'kalender', 'visit', 'pantau', 'infoclient', 'dataklien', 'karyawan', 'bayar', 'pph', 'surat', 'uploads', ...(cfg.customSubmenus || []).map((c) => c.id)])]

  const userRows = users.map((u, idx) => {
    const posLbl = window.PortalSchema && typeof window.PortalSchema.positionLabelOf === 'function'
      ? window.PortalSchema.positionLabelOf(u)
      : (u.position_title || 'Tim Muda Group')
    const isDir = String(u.role || '').toUpperCase() === 'SUPER_ADMIN'
    const isCli = String(u.role || '').toUpperCase() === 'CLIENT'
    const detailTxt = u.brand ? ('Klien: ' + u.brand) : (u.wa_number ? ('WA: ' + u.wa_number) : 'Tim Internal')
    return `
    <tr>
      <td>${idx + 1}</td>
      <td><strong>${esc(u.email)}</strong></td>
      <td>${esc(u.name)}</td>
      <td>${tpChip(isDir ? 'ok' : isCli ? 'info' : 'mute', '', posLbl)}</td>
      <td>${esc(detailTxt)}</td>
      <td>${Array.isArray(u.allowed_submenus) && u.allowed_submenus.length ? u.allowed_submenus.map((s) => esc(tpTitleOf(s))).join(', ') : '<span class="tp-hint">Bawaan jabatan</span>'}</td>
      <td>${u.active !== false ? tpChip('ok', 'Check', 'Aktif') : tpChip('warn', 'Lock', 'Nonaktif')}</td>
      <td><div class="tp-row-actions tp-actions--tight">
        <button type="button" class="tp-ib tp-ib--edit" data-tp-act="admin-user-edit" data-id="${esc(u.email)}">${ic('Pencil', 14)}<span>Ubah</span></button>
        <button type="button" class="tp-ib tp-ib--ghost" data-tp-act="admin-user-toggle" data-id="${esc(u.email)}"><span>${u.active !== false ? 'Nonaktif' : 'Aktifkan'}</span></button>
        ${u.email.toLowerCase() !== tpCurrentEmail() ? `<button type="button" class="tp-ib tp-ib--bad" data-tp-act="admin-user-del" data-id="${esc(u.email)}">${ic('Trash2', 14)}<span>Hapus</span></button>` : ''}
      </div></td>
    </tr>`
  }).join('')

  const widgetRows = (cfg.dashboardWidgets || []).filter((w) => w && w.id !== 'planner').map((w) => `
    <div class="tp-cfg-row">
      <div><strong>${esc(w.label || w.id)}</strong> <small class="tp-hint">(${esc(w.id)})</small></div>
      <div class="tp-row-actions">
        <button type="button" class="tp-ib tp-ib--ghost" data-tp-act="cfg-widget-up" data-id="${esc(w.id)}" title="Geser naik">↑</button>
        <button type="button" class="tp-ib tp-ib--ghost" data-tp-act="cfg-widget-dn" data-id="${esc(w.id)}" title="Geser turun">↓</button>
        <button type="button" class="tp-ib ${w.enabled !== false ? 'tp-ib--ok' : 'tp-ib--bad'}" data-tp-act="cfg-widget-toggle" data-id="${esc(w.id)}">${w.enabled !== false ? 'Tampil' : 'Disembunyikan'}</button>
      </div>
    </div>`).join('')

  const navRows = navPool.map((id) => {
    const ov = (cfg.navOverrides && cfg.navOverrides[id]) || {}
    const isHidden = ov.visible === false || ov.hidden === true
    const isCustom = String(id).startsWith('sub-')
    return `
    <div class="tp-cfg-row">
      <div><strong>${esc(tpTitleOf(id))}</strong> <small class="tp-hint">(${esc(id)})</small></div>
      <div class="tp-row-actions">
        <button type="button" class="tp-ib tp-ib--ghost" data-tp-act="cfg-nav-up" data-id="${esc(id)}">↑</button>
        <button type="button" class="tp-ib tp-ib--ghost" data-tp-act="cfg-nav-dn" data-id="${esc(id)}">↓</button>
        <button type="button" class="tp-ib tp-ib--edit" data-tp-act="cfg-nav-rename" data-id="${esc(id)}">${ic('Pencil', 14)}<span>Label</span></button>
        ${id !== 'ringkasan' && id !== 'admin' ? `<button type="button" class="tp-ib ${isHidden ? 'tp-ib--bad' : 'tp-ib--ok'}" data-tp-act="cfg-nav-toggle" data-id="${esc(id)}">${isHidden ? 'Disembunyikan' : 'Aktif'}</button>` : ''}
        ${isCustom ? `<button type="button" class="tp-ib tp-ib--bad" data-tp-act="cfg-sub-del" data-id="${esc(id)}">${ic('Trash2', 14)}<span>Hapus</span></button>` : ''}
      </div>
    </div>`
  }).join('')

  const expRows = exp.map((a) => {
    const ageDays = Math.max(365, Math.floor((Date.now() - Date.parse(a.created_at || a.at || '')) / 86400000))
    return `
    <div class="tp-cfg-row">
      <div>
        <strong>${esc(a.title || a.fileName)}</strong>
        <p class="tp-hint" style="margin:.15rem 0 0">${esc(a.brand || 'Semua klien')} · ${esc(a.fileName || '')} · Usia ${tpNum(ageDays)} hari (${esc(String(a.created_at || '').slice(0, 10))})</p>
      </div>
      <div class="tp-row-actions">
        ${a.hd_file_url || a.mediaUrl ? `<a class="tp-ib tp-ib--ghost" href="${esc(a.hd_file_url || a.mediaUrl)}" target="_blank" rel="noopener noreferrer">${ic('Download', 14)}<span>Download HD</span></a>` : ''}
        <button type="button" class="tp-ib tp-ib--ok" data-tp-act="annual-approve-one" data-id="${esc(a.id)}">${ic('Check', 14)}<span>ACC &amp; Hapus Permanen</span></button>
      </div>
    </div>`
  }).join('')

  if (!TP_UI.fonnteLoaded && !TP_UI.fonnteLoading) {
    TP_UI.fonnteLoading = true
    const hdrs = window.SBDB && typeof window.SBDB.buildAuthHeaders === 'function' ? window.SBDB.buildAuthHeaders() : {}
    fetch('/api/fonnte/config', { headers: hdrs })
      .then((r) => r.json().catch(() => null))
      .then((d) => {
        TP_UI.fonnteLoading = false
        TP_UI.fonnteLoaded = true
        if (d && !d.error) {
          TP_UI.fonnteStatus = d
          if (TP_UI.tab === 'admin') tpRefresh()
        }
      })
      .catch(() => { TP_UI.fonnteLoading = false; TP_UI.fonnteLoaded = true })
  }
  const fCfg = typeof mgFrontConfig === 'function' ? mgFrontConfig() : {}
  const subs = typeof mgSubsidiaries === 'function' ? mgSubsidiaries() : []
  const fonnteSt = TP_UI.fonnteStatus || { configured: false, masked: '', waPayrollTemplate: (window.PortalSchema && window.PortalSchema.DEFAULT_WA_PAYROLL_TEMPLATE) || '' }

  const subRows = subs.map((s) => `
    <div class="tp-cfg-row">
      <div>
        <strong>${esc(s.mark ? s.mark + ' · ' : '')}${esc(s.name)}</strong> ${s.is_active === false ? tpChip('mute', '', 'Nonaktif') : tpChip('ok', 'Check', 'Aktif')}
        <p class="tp-hint" style="margin:.15rem 0 0">${esc(s.description || '')}${s.href ? ' · ' + esc(s.href) : ''}</p>
      </div>
      <div class="tp-row-actions">
        <button type="button" class="tp-ib tp-ib--edit" data-tp-act="adm-sub-edit" data-id="${esc(s.id)}">${ic('Pencil', 14)}<span>Ubah</span></button>
        <button type="button" class="tp-ib tp-ib--bad" data-tp-act="adm-sub-del" data-id="${esc(s.id)}">${ic('Trash2', 14)}<span>Hapus</span></button>
      </div>
    </div>`).join('')

  return `
  <div class="tp-head">
    <div>
      <h2 class="tp-h2">Admin &amp; Pengaturan Sistem (Direktur Utama)</h2>
      <p class="tp-sub">Kelola whitelist login, posisi tim, CMS Beranda (thumbnail &amp; logo klien berjalan), Anak Perusahaan, urutan dashboard, serta Gateway WhatsApp Fonnte.</p>
    </div>
  </div>
  <div class="tp-admin-grid">
    <section class="tp-card tp-table-card" aria-labelledby="adm-u-h">
      <div class="tp-table-head">
        <div>
          <h3 id="adm-u-h" class="tp-section-t">1. Whitelist Login &amp; Akses Posisi Tim</h3>
          <p class="tp-hint">Tambahkan, ubah, atau nonaktifkan email anggota tim &amp; klien beserta posisi dan sub-menu opsional.</p>
        </div>
        <button type="button" class="tp-btn tp-btn--primary tp-btn--sm" data-tp-act="admin-user-add">${ic('Plus', 16)} Tambah User</button>
      </div>
      <div class="tp-table-wrap">
        <table class="tp-table tp-table--main tp-table--admin">
          <thead><tr><th>No</th><th>Email Login</th><th>Nama</th><th>Posisi</th><th>Klien / Keterangan</th><th>Sub-menu Opsional</th><th>Status</th><th>Tindakan</th></tr></thead>
          <tbody>${userRows}</tbody>
        </table>
      </div>
    </section>

    <section class="tp-card" aria-labelledby="adm-cfg-h">
      <div class="tp-table-head" style="padding:0 0 .8rem;border:0">
        <div>
          <h3 id="adm-cfg-h" class="tp-section-t">2. Konfigurasi Dashboard &amp; Sub-menu Dinamis (<code>system_configs</code>)</h3>
          <p class="tp-hint">Perubahan susunan widget dan sub-menu otomatis disinkronkan ke seluruh tampilan tim.</p>
        </div>
        <button type="button" class="tp-btn tp-btn--primary tp-btn--sm" data-tp-act="cfg-sub-add">${ic('Plus', 16)} Tambah Sub-menu Kustom</button>
      </div>
      <div style="display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
        <div>
          <h4 class="tp-h3">Urutan &amp; Visibilitas Widget Dashboard</h4>
          <div style="display:grid;gap:.5rem">${widgetRows}</div>
        </div>
        <div>
          <h4 class="tp-h3">Urutan &amp; Label Sub-menu Navigasi</h4>
          <div style="display:grid;gap:.5rem">${navRows}</div>
        </div>
      </div>
    </section>

    <section class="tp-card" aria-labelledby="adm-cms-h">
      <div class="tp-table-head" style="padding:0 0 .8rem;border:0">
        <div>
          <h3 id="adm-cms-h" class="tp-section-t">3. CMS Halaman Depan (Beranda, Thumbnail &amp; Logo Klien Berjalan)</h3>
          <p class="tp-hint">Sunting teks hero, tombol aksi, thumbnail Beranda/Tentang, visi perusahaan, serta logo klien yang tampil pada animasi seamless di halaman depan.</p>
        </div>
      </div>
      <form data-tp-form="front-config" class="tp-dir-prof-grid">
        <div class="tp-field"><label for="fc-kicker">Kicker Hero</label><input id="fc-kicker" name="heroKicker" class="tp-input" value="${esc(fCfg.heroKicker || '')}"></div>
        <div class="tp-field"><label for="fc-headline">Judul Utama Hero</label><input id="fc-headline" name="heroHeadline" class="tp-input" value="${esc(fCfg.heroHeadline || '')}"></div>
        <div class="tp-field" style="grid-column:1 / -1"><label for="fc-sub">Sub-judul Hero</label><textarea id="fc-sub" name="heroSubtitle" class="tp-input" rows="2">${esc(fCfg.heroSubtitle || '')}</textarea></div>
        <div class="tp-field"><label for="fc-cta1">Label Tombol Utama</label><input id="fc-cta1" name="ctaPrimary" class="tp-input" value="${esc(fCfg.ctaPrimary || '')}"></div>
        <div class="tp-field"><label for="fc-cta2">Label Tombol Sekunder</label><input id="fc-cta2" name="ctaSecondary" class="tp-input" value="${esc(fCfg.ctaSecondary || '')}"></div>
        <div class="tp-field"><label for="fc-hero-thumb">Thumbnail Hero Beranda (URL / Unggah)</label>
          <input id="fc-hero-thumb" name="heroThumb" class="tp-input" value="${esc(fCfg.heroThumb || 'hero-team-transparent.png')}" placeholder="hero-team-transparent.png atau https://...">
          <div style="display:flex;gap:.5rem;align-items:center;margin-top:.35rem;flex-wrap:wrap">
            <label class="tp-btn tp-btn--ghost tp-btn--sm" style="cursor:pointer">${ic('FileUp', 15)} Unggah Thumbnail Hero<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" data-tp-front-img="heroThumb" style="display:none"></label>
            <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="front-img-reset" data-key="heroThumb">Reset Bawaan</button>
          </div>
          <span id="fc-heroThumb-status" class="tp-hint"></span>
        </div>
        <div class="tp-field"><label for="fc-about-thumb">Thumbnail Seksi Tentang (URL / Unggah)</label>
          <input id="fc-about-thumb" name="aboutThumb" class="tp-input" value="${esc(fCfg.aboutThumb || '/src/assets/images/about_creative_team_1796360889479.jpg')}" placeholder="/src/assets/images/about_creative_team_1796360889479.jpg atau https://...">
          <div style="display:flex;gap:.5rem;align-items:center;margin-top:.35rem;flex-wrap:wrap">
            <label class="tp-btn tp-btn--ghost tp-btn--sm" style="cursor:pointer">${ic('FileUp', 15)} Unggah Thumbnail Tentang<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" data-tp-front-img="aboutThumb" style="display:none"></label>
            <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="front-img-reset" data-key="aboutThumb">Reset Bawaan</button>
          </div>
          <span id="fc-aboutThumb-status" class="tp-hint"></span>
        </div>
        <div class="tp-field"><label for="fc-abt">Judul Seksi Tentang</label><input id="fc-abt" name="aboutTitle" class="tp-input" value="${esc(fCfg.aboutTitle || '')}"></div>
        <div class="tp-field"><label for="fc-asub">Sub-judul Tentang</label><input id="fc-asub" name="aboutSubtitle" class="tp-input" value="${esc(fCfg.aboutSubtitle || '')}"></div>
        <div class="tp-field" style="grid-column:1 / -1"><label for="fc-visi">Visi Perusahaan</label><textarea id="fc-visi" name="visi" class="tp-input" rows="2">${esc(fCfg.visi || '')}</textarea></div>
        <div class="tp-form-actions" style="grid-column:1 / -1;justify-content:flex-start"><button type="submit" class="tp-btn tp-btn--primary tp-btn--sm">${ic('Check', 16)} Simpan Konfigurasi Halaman Depan</button></div>
      </form>
      <div style="border-top:1px solid var(--border);margin-top:1rem;padding-top:1rem">
        <div class="tp-table-head" style="padding:0 0 .7rem;border:0">
          <div>
            <h4 class="tp-h3" style="margin:0">Logo Klien Animasi Berjalan (Seamless Marquee)</h4>
            <p class="tp-hint" style="margin:.15rem 0 0">Ubah, tambah, nonaktifkan, atau hapus logo klien yang berjalan di bawah banner Beranda.</p>
          </div>
          <div class="tp-row-actions">
            <button type="button" class="tp-btn tp-btn--primary tp-btn--sm" data-tp-act="mq-add">${ic('Plus', 15)} Tambah Logo Klien</button>
            <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="mq-reset">${ic('RotateCcw', 15)} Reset Bawaan</button>
          </div>
        </div>
        <div class="tp-marquee-admin-list">
          ${(() => {
            const mqs = typeof mgMarqueeClients === 'function' ? mgMarqueeClients() : []
            return mqs.length ? mqs.map((m) => `
              <div class="tp-cfg-row">
                <div style="display:flex;align-items:center;gap:.65rem;min-width:0">
                  ${m.logo ? `<img class="tp-marquee-admin-thumb" src="${esc(typeof mgResolveFrontImg === 'function' ? mgResolveFrontImg(m.logo, m.logo) : m.logo)}" alt="${esc(m.name)}">` : `<span class="tp-marquee-admin-thumb" style="display:grid;place-items:center;font-weight:700">${esc((m.name || 'K').slice(0, 2).toUpperCase())}</span>`}
                  <div style="min-width:0">
                    <strong>${esc(m.name)}</strong> ${m.active === false ? tpChip('mute', '', 'Nonaktif') : tpChip('ok', 'Check', 'Tampil')}
                    <p class="tp-hint" style="margin:.1rem 0 0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(m.logo || '')}</p>
                  </div>
                </div>
                <div class="tp-row-actions">
                  <button type="button" class="tp-ib tp-ib--ghost" data-tp-act="mq-toggle" data-id="${esc(m.id)}"><span>${m.active === false ? 'Tampilkan' : 'Sembunyikan'}</span></button>
                  <button type="button" class="tp-ib tp-ib--edit" data-tp-act="mq-edit" data-id="${esc(m.id)}">${ic('Pencil', 14)}<span>Ubah</span></button>
                  <button type="button" class="tp-ib tp-ib--bad" data-tp-act="mq-del" data-id="${esc(m.id)}">${ic('Trash2', 14)}<span>Hapus</span></button>
                </div>
              </div>`).join('') : tpEmpty('Belum ada logo klien untuk animasi berjalan.')
          })()}
        </div>
      </div>
    </section>

    <section class="tp-card" aria-labelledby="adm-sub-h">
      <div class="tp-table-head" style="padding:0 0 .8rem;border:0">
        <div>
          <h3 id="adm-sub-h" class="tp-section-t">4. Kelola Anak Perusahaan (<code>subsidiaries</code>)</h3>
          <p class="tp-hint">Entitas di bawah naungan Muda Group yang tampil di Beranda, Tentang, dan Portal Login.</p>
        </div>
        <button type="button" class="tp-btn tp-btn--primary tp-btn--sm" data-tp-act="adm-sub-add">${ic('Plus', 16)} Tambah Anak Perusahaan</button>
      </div>
      <div style="display:grid;gap:.55rem">${subRows || tpEmpty('Belum ada data anak perusahaan.')}</div>
    </section>

    <section class="tp-card tp-fonnte-box" aria-labelledby="adm-wa-h">
      <div class="tp-table-head" style="padding:0 0 .8rem;border:0">
        <div>
          <h3 id="adm-wa-h" class="tp-section-t">5. Gateway WhatsApp Fonnte (Token &amp; Template Gaji)</h3>
          <p class="tp-hint">Token Fonnte disimpan aman di server dan tidak pernah ditampilkan kembali secara mentah.</p>
        </div>
        <span class="tp-chip ${fonnteSt.configured ? 'tp-chip--ok' : 'tp-chip--warn'}">${ic(fonnteSt.configured ? 'Check' : 'Clock', 15)} ${fonnteSt.configured ? 'Terkonfigurasi (' + esc(fonnteSt.masked) + ')' : 'Belum dikonfigurasi'}</span>
      </div>
      <div style="display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
        <form data-tp-form="fonnte-config" class="tp-form">
          <div class="tp-field">
            <label for="fn-tok">Token API Fonnte (isi untuk mengatur/mengganti)</label>
            <input id="fn-tok" type="password" name="token" class="tp-input" autocomplete="new-password" placeholder="${fonnteSt.configured ? 'Token tersimpan — isi hanya jika ingin mengganti' : 'Tempel Token Fonnte dari fonnte.com'}">
          </div>
          <label class="tp-check" style="margin-bottom:.4rem"><input type="checkbox" name="clearToken"> <span>Hapus token tersimpan dari server</span></label>
          <div class="tp-field">
            <label for="fn-tpl">Template Pesan Slip Gaji WhatsApp</label>
            <textarea id="fn-tpl" name="waPayrollTemplate" class="tp-input" rows="4" placeholder="Placeholder: {nama}, {posisi}, {gajiPokok}, {rincianKlien}, {subtotalKlien}, {total}">${esc(fonnteSt.waPayrollTemplate || '')}</textarea>
          </div>
          <div class="tp-form-actions" style="justify-content:flex-start">
            <button type="submit" class="tp-btn tp-btn--primary tp-btn--sm">${ic('Check', 16)} Simpan Konfigurasi Fonnte</button>
          </div>
        </form>
        <form data-tp-form="fonnte-test" class="tp-form">
          <h4 class="tp-h3" style="margin:0 0 .35rem">Uji Pengiriman Pesan WhatsApp</h4>
          <div class="tp-field">
            <label for="fn-test-num">Nomor WhatsApp Tujuan</label>
            <input id="fn-test-num" name="target" class="tp-input" required placeholder="Contoh: 62812xxxxxxxx">
          </div>
          <div class="tp-field">
            <label for="fn-test-msg">Isi Pesan Tes</label>
            <textarea id="fn-test-msg" name="message" class="tp-input" rows="3" required>Halo, ini pesan uji coba integrasi Fonnte dari Portal Muda Group.</textarea>
          </div>
          <div class="tp-form-actions" style="justify-content:flex-start">
            <button type="submit" class="tp-btn tp-btn--ok tp-btn--sm">${ic('Send', 16)} Kirim Tes WhatsApp</button>
          </div>
        </form>
      </div>
    </section>

    <section class="tp-card" aria-labelledby="adm-ret-h">
      <div class="tp-table-head" style="padding:0 0 .8rem;border:0">
        <div>
          <h3 id="adm-ret-h" class="tp-section-t">6. Pemeliharaan Tahunan Database &amp; Storage (<code>annual_refresh_acc</code>)</h3>
          <p class="tp-hint">Berkas media berat berumur &ge; 365 hari menunggu persetujuan Direktur sebelum dihapus dari bucket <code>content-media</code> &amp; tabel media.</p>
        </div>
        ${exp.length ? `<button type="button" class="tp-btn tp-btn--primary tp-btn--sm" data-tp-act="annual-approve-all">${ic('Check', 16)} ACC Refresh Semua (${tpNum(exp.length)})</button>` : ''}
      </div>
      ${exp.length ? `<div style="display:grid;gap:.55rem">${expRows}</div>` : tpEmpty('Belum ada berkas media yang mencapai usia retensi 1 tahun (365 hari).')}
    </section>
    <section class="tp-card" aria-labelledby="adm-logo-h">
      <div class="tp-table-head" style="padding:0 0 .8rem;border:0">
        <div>
          <h3 id="adm-logo-h" class="tp-section-t">7. Logo Perusahaan &amp; Kop Dokumen PDF (<code>document_settings</code>)</h3>
          <p class="tp-hint">Logo ini tampil di header, footer halaman depan, serta menjadi Kop Resmi pada seluruh PDF Report &amp; Invoice.</p>
        </div>
      </div>
      ${(() => {
        const docCfg = typeof mgDocumentSettings === 'function' ? mgDocumentSettings() : { company_name: 'PT Muda Karya Group', letterhead_logo_url: '' }
        const logoUrl = docCfg.letterhead_logo_url || ''
        return `<form data-tp-form="admin-doc-settings" class="tp-dir-prof-grid">
          <div class="tp-field" style="grid-column:1 / -1">
            <label for="adm-logo-url">URL / Berkas Logo Perusahaan</label>
            <div style="display:flex;gap:.8rem;align-items:center;flex-wrap:wrap">
              <img id="adm-logo-prev" src="${esc(logoUrl)}" alt="Preview Logo" ${logoUrl ? '' : 'hidden'} style="height:48px;width:48px;object-fit:contain;border-radius:10px;border:1px solid var(--border);padding:4px;background:#fff">
              <input id="adm-logo-url" name="letterhead_logo_url" class="tp-input" style="flex:1 1 240px" value="${esc(logoUrl)}" placeholder="https://... atau unggah PNG/SVG">
              <label class="tp-btn tp-btn--ghost tp-btn--sm" style="cursor:pointer">${ic('FileUp', 15)} Unggah Logo
                <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" data-tp-logo-file style="display:none">
              </label>
              ${logoUrl ? `<button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="admin-logo-clear">${ic('Trash2', 15)} Reset Logo</button>` : ''}
            </div>
            <span id="adm-logo-status" class="tp-hint"></span>
          </div>
          <div class="tp-field"><label for="adm-co-name">Nama Perusahaan</label><input id="adm-co-name" name="company_name" class="tp-input" value="${esc(docCfg.company_name || 'PT Muda Karya Group')}"></div>
          <div class="tp-field"><label for="adm-co-tag">Tagline</label><input id="adm-co-tag" name="company_tagline" class="tp-input" value="${esc(docCfg.company_tagline || '')}"></div>
          <div class="tp-field"><label for="adm-co-dir">Nama Direktur (Penanda Tangan PDF)</label><input id="adm-co-dir" name="director_name" class="tp-input" value="${esc(docCfg.director_name || 'Ariqoh Salma')}"></div>
          <div class="tp-field"><label for="adm-co-addr">Alamat Resmi</label><input id="adm-co-addr" name="company_address" class="tp-input" value="${esc(docCfg.company_address || '')}"></div>
          <div class="tp-form-actions" style="grid-column:1 / -1;justify-content:flex-start">
            <button type="submit" class="tp-btn tp-btn--primary tp-btn--sm">${ic('Check', 16)} Simpan Logo &amp; Identitas</button>
          </div>
        </form>`
      })()}
    </section>

    <section class="tp-card" aria-labelledby="adm-port-h">
      <div class="tp-table-head" style="padding:0 0 .8rem;border:0">
        <div>
          <h3 id="adm-port-h" class="tp-section-t">8. Kelola Portofolio Halaman Depan (<code>landing_portfolios</code>)</h3>
          <p class="tp-hint">Karya dan studi kasus aktif di sini langsung muncul pada bagian Portofolio di halaman depan website.</p>
        </div>
        <button type="button" class="tp-btn tp-btn--primary tp-btn--sm" data-tp-act="adm-port-add">${ic('Plus', 16)} Tambah Portofolio</button>
      </div>
      ${(() => {
        const plist = typeof mgPortfolios === 'function' ? mgPortfolios() : []
        return `<div style="display:grid;gap:.55rem">${plist.map((p) => `
          <div class="tp-cfg-row">
            <div>
              <strong>${esc(p.title)}</strong> ${(p.client_name || p.client_brand) ? tpChip('info', '', p.client_name || p.client_brand) : ''} ${p.is_active === false ? tpChip('mute', '', 'Disembunyikan') : tpChip('ok', 'Check', 'Tampil')}
              <p class="tp-hint" style="margin:.15rem 0 0">${esc(p.category || 'Portofolio')}${p.summary ? ' · ' + esc(String(p.summary).slice(0, 90)) : ''}</p>
            </div>
            <div class="tp-row-actions">
              <button type="button" class="tp-ib tp-ib--edit" data-tp-act="adm-port-edit" data-id="${esc(p.id)}">${ic('Pencil', 14)}<span>Ubah</span></button>
              <button type="button" class="tp-ib tp-ib--bad" data-tp-act="adm-port-del" data-id="${esc(p.id)}">${ic('Trash2', 14)}<span>Hapus</span></button>
            </div>
          </div>`).join('') || tpEmpty('Belum ada item portofolio. Klik Tambah Portofolio untuk menampilkan karya di beranda.')}</div>`
      })()}
    </section>
  </div>`
}

/* ---------- Room Chat Internal & Klien ---------- */
function tpPanelChat() {
  const rooms = tpIsKlien()
    ? [{ id: '#klien-' + String((TP_SESS && TP_SESS.brand) || 'umum').toLowerCase().replace(/[^a-z0-9]+/g, '-'), label: `Room ${TP_SESS && TP_SESS.brand ? TP_SESS.brand : 'Klien'}` }]
    : [
        { id: '#global-tim', label: 'Ruang Utama Tim (#global-tim)' },
        ...((typeof tpClientNames === 'function' ? tpClientNames() : TP_BRANDS).map((c) => ({
          id: '#klien-' + String(c).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          label: `Klien · ${c}`,
        }))),
      ]
  if (!TP_UI.chatRoom || !rooms.some((r) => r.id === TP_UI.chatRoom)) TP_UI.chatRoom = rooms[0].id
  const activeRoom = TP_UI.chatRoom
  const msgs = (Array.isArray(TP.workspaceChats) ? TP.workspaceChats : [])
    .filter((m) => String(m.room_id || '#global-tim') === activeRoom)
  const myEmail = tpCurrentEmail()
  const activeObj = rooms.find((r) => r.id === activeRoom) || rooms[0]
  const usersList = Array.isArray(TP.appUsers) ? TP.appUsers : []
  const empsList = (typeof EXT !== 'undefined' && EXT && Array.isArray(EXT.employees)) ? EXT.employees : []
  const jobsList = typeof PIC_JOBS !== 'undefined' ? PIC_JOBS : []
  const candidates = window.PortalSchema && typeof window.PortalSchema.buildChatMentionCandidates === 'function'
    ? window.PortalSchema.buildChatMentionCandidates(usersList, empsList, jobsList)
    : []
  const isAdmin = typeof tpIsSuperAdmin === 'function' && tpIsSuperAdmin()
  const highlightMentions = (raw) => {
    const safe = esc(raw || '')
    return safe.replace(/@([A-Za-z0-9][A-Za-z0-9 ._-]{0,40}(?:\s*\([^)]{1,40}\))?)/g, '<mark class="tp-chat-mention-hi">@$1</mark>')
  }
  const tagItemsHtml = candidates.length
    ? candidates.map((c) => `
        <button type="button" class="tp-chat-tag-item" data-tp-act="chat-tag-pick" data-name="${esc(c.name)}" data-pos="${esc(c.position)}">
          <strong>@${esc(c.name)}</strong>
          <span>${esc(c.position)}</span>
        </button>`).join('')
    : '<p class="tp-hint" style="padding:.4rem .6rem;margin:0">Belum ada anggota tim untuk ditag.</p>'

  return `
  <div class="tp-head">
    <div>
      <h2 class="tp-h2">Room Chat</h2>
      <p class="tp-sub">Komunikasi real-time antar tim internal dan koordinasi per klien tersinkron otomatis melalui Supabase. Ketik <code>@</code> untuk menyebut anggota berdasarkan posisi.</p>
    </div>
  </div>
  <div class="tp-chat-shell">
    <aside class="tp-card tp-chat-rooms" aria-label="Daftar channel chat">
      <h3 class="tp-h3">Saluran Diskusi</h3>
      <div class="tp-chat-room-list">
        ${rooms.map((r) => `<button type="button" class="tp-chat-room-btn${r.id === activeRoom ? ' is-active' : ''}" data-tp-act="chat-room" data-id="${esc(r.id)}">${ic('MessageSquare', 16)}<span>${esc(r.label)}</span></button>`).join('')}
      </div>
    </aside>
    <section class="tp-card tp-chat-main" aria-label="Percakapan aktif">
      <header class="tp-chat-head">
        <div><strong>${esc(activeObj.label)}</strong><p class="tp-hint">${tpNum(msgs.length)} pesan tersimpan</p></div>
        <div class="tp-row-actions">
          ${tpChip('info', 'Clock', 'Realtime Sync')}
          ${msgs.length && (isAdmin || !tpIsKlien()) ? `<button type="button" class="tp-ib tp-ib--bad" data-tp-act="chat-clear" data-room="${esc(activeRoom)}">${ic('Trash2', 14)}<span>Bersihkan Semua Chat</span></button>` : ''}
        </div>
      </header>
      <div id="tp-chat-stream" class="tp-chat-stream" aria-live="polite">
        ${msgs.length ? msgs.map((m) => {
          const mine = myEmail && String(m.sender_email || '').toLowerCase() === myEmail
          const senderRec = usersList.find((u) => u && String(u.email || '').toLowerCase() === String(m.sender_email || '').toLowerCase()) || null
          const posLabel = window.PortalSchema && typeof window.PortalSchema.positionLabelOf === 'function'
            ? window.PortalSchema.positionLabelOf(senderRec || { position_title: m.sender_role, role: m.sender_role }, m.sender_role)
            : (m.sender_role || 'Tim PIC')
          const avRaw = (senderRec && senderRec.avatar_url) || m.sender_avatar || m.avatar_url || ''
          const av = avRaw && window.PortalSchema && window.PortalSchema.safeProfileImageUrl ? window.PortalSchema.safeProfileImageUrl(avRaw) : ''
          const ini = String(m.sender_name || 'MG').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
          const editing = TP_UI.chatEditId === m.id
          const canManageMsg = mine || isAdmin
          return `<article class="tp-chat-bubble${mine ? ' is-me' : ''}">
            <div class="tp-chat-meta">
              ${av ? `<img class="tp-avatar tp-avatar--sm tp-avatar-img" src="${esc(av)}" alt="${esc(m.sender_name)}">` : `<span class="tp-avatar tp-avatar--sm">${esc(ini)}</span>`}
              <strong>${esc(m.sender_name || 'Anggota Tim')}</strong>
              <span class="tp-chip tp-chip--mute">${esc(posLabel)}</span>
              <small class="tp-hint">${esc(String(m.created_at || '').slice(11, 16) || '')}${m.is_edited ? ' · (diedit)' : ''}</small>
              ${canManageMsg ? `<span class="tp-chat-actions">
                <button type="button" class="tp-chat-act-btn" data-tp-act="chat-edit" data-id="${esc(m.id)}">${ic('Pencil', 13)} Edit</button>
                <button type="button" class="tp-chat-act-btn tp-chat-act-btn--bad" data-tp-act="chat-del" data-id="${esc(m.id)}">${ic('Trash2', 13)} Hapus</button>
              </span>` : ''}
            </div>
            ${editing
              ? `<form class="tp-chat-edit-form" data-tp-form="chat-edit-save" data-id="${esc(m.id)}">
                  <input type="text" name="message" class="tp-input tp-input--sm" required value="${esc(m.message || '')}" aria-label="Sunting pesan chat">
                  <button type="submit" class="tp-btn tp-btn--primary tp-btn--sm">Simpan</button>
                  <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="chat-edit-cancel">Batal</button>
                </form>`
              : `<p class="tp-chat-text">${highlightMentions(m.message)}</p>`}
          </article>`
        }).join('') : '<p class="tp-empty">Belum ada pesan pada saluran ini. Mulai diskusi dengan menulis pesan di bawah.</p>'}
      </div>
      <div class="tp-chat-compose">
        <div id="tp-chat-tag-menu" class="tp-chat-tag-menu" hidden role="listbox" aria-label="Tag anggota tim">
          <div class="tp-chat-tag-head"><strong>Tag Anggota Tim (Nama &amp; Posisi)</strong></div>
          <div class="tp-chat-tag-list">${tagItemsHtml}</div>
        </div>
        <form class="tp-chat-form" data-tp-form="chat-send" data-room="${esc(activeRoom)}">
          <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="chat-tag-toggle" title="Tag anggota tim">@ Tag Anggota</button>
          <label class="tp-sr" for="tp-chat-input">Tulis pesan</label>
          <input id="tp-chat-input" name="message" class="tp-input" required autocomplete="off" placeholder="Ketik pesan atau @nama untuk tag anggota di ${esc(activeObj.label)}...">
          <button type="submit" class="tp-btn tp-btn--primary">${ic('Send', 16)} Kirim</button>
        </form>
      </div>
    </section>
  </div>`
}

/* ---------- Validasi Dokumen & Tanda Tangan Online (Canvas Signature Pad) ---------- */
function tpPanelValidasi() {
  const docChoices = ['Laporan Bulanan Klien', 'Berita Acara Persetujuan Laporan', 'Surat Izin Jeda Platform', 'Invoice Penagihan Klien', 'Surat Penawaran Resmi']
  const list = Array.isArray(TP.documentValidations) ? TP.documentValidations : []
  const sigPool = tpUserSignaturePool()
  const savedKey = 'muda_saved_sig_' + (tpCurrentEmail() || (TP_SESS && TP_SESS.id) || '')
  let hasSaved = sigPool.length > 0
  try { if (!hasSaved) hasSaved = !!localStorage.getItem(savedKey) } catch {}
  return `
  <div class="tp-head">
    <div>
      <h2 class="tp-h2">Validasi Dokumen &amp; Koleksi TTD Online</h2>
      <p class="tp-sub">Simpan beberapa tanda tangan digital (TTD Utama, Paraf, dll.) untuk otomatis diterapkan di Report, Surat &amp; PDF, atau bubuhkan langsung ke dokumen.</p>
    </div>
  </div>
  <section class="tp-card" aria-labelledby="h-sig-lib" style="margin-bottom:1.1rem">
    <div class="tp-table-head" style="padding:0 0 .85rem;border:0">
      <div>
        <h3 id="h-sig-lib" class="tp-section-t">Koleksi Tanda Tangan Tersimpan (${tpNum(sigPool.length)})</h3>
        <p class="tp-hint">Tambahkan dari kanvas di bawah atau unggah gambar PNG/JPG transparan, jadikan Default agar otomatis menempel di Report &amp; Surat PDF, atau hapus TTD yang tidak dipakai.</p>
      </div>
    </div>
    <div class="tp-sig-lib-grid">
      ${sigPool.length ? sigPool.map((s) => `
        <article class="tp-sig-lib-card${s.is_default ? ' is-default' : ''}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:.4rem;flex-wrap:wrap">
            <strong>${esc(s.label || 'TTD Utama')}</strong>
            ${s.is_default ? tpChip('ok', 'Check', 'Default Aktif') : tpChip('mute', '', 'Tersimpan')}
          </div>
          <p class="tp-hint" style="margin:.15rem 0 0">${esc(s.signer_name || 'Penandatangan')}${s.signer_role ? ' · ' + esc(s.signer_role) : ''}</p>
          <div class="tp-sig-lib-preview">
            ${s.signature_data_url ? `<img src="${esc(s.signature_data_url)}" alt="${esc(s.label || 'TTD')}">` : '<span class="tp-hint">Kosong</span>'}
          </div>
          <div class="tp-row-actions" style="max-width:none;justify-content:flex-start;flex-wrap:wrap">
            <button type="button" class="tp-ib tp-ib--ghost" data-tp-act="sig-lib-use" data-id="${esc(s.id)}">${ic('Pencil', 13)}<span>Pakai di Kanvas</span></button>
            ${!s.is_default ? `<button type="button" class="tp-ib tp-ib--edit" data-tp-act="sig-lib-default" data-id="${esc(s.id)}">${ic('Check', 13)}<span>Jadikan Default</span></button>` : ''}
            <button type="button" class="tp-ib tp-ib--bad" data-tp-act="sig-lib-del" data-id="${esc(s.id)}">${ic('Trash2', 13)}<span>Hapus</span></button>
          </div>
        </article>`).join('') : tpEmpty('Belum ada TTD tersimpan. Gambar TTD di kanvas bawah lalu klik "Simpan ke Koleksi TTD" atau unggah file gambar TTD.')}
    </div>
  </section>
  <div class="tp-val-grid">
    <section class="tp-card" aria-labelledby="h-val-pad">
      <h3 id="h-val-pad" class="tp-section-t" style="margin-bottom:.85rem">1. Kanvas Tanda Tangan &amp; Stempel Validasi</h3>
      <form class="tp-form" data-tp-form="validasi-sign">
        <div class="tp-field"><label for="val-title">Nama / Judul Dokumen <span class="tp-req">(wajib untuk arsip validasi)</span></label>
          <input id="val-title" name="document_title" class="tp-input" list="val-doc-list" required placeholder="Pilih atau ketik judul dokumen resmi">
          <datalist id="val-doc-list">${docChoices.map((d) => `<option value="${esc(d)}">`).join('')}</datalist>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:.75rem">
          <div class="tp-field"><label for="val-ref">Nomor Referensi / Surat</label>
            <input id="val-ref" name="document_ref" class="tp-input" placeholder="Mis. 005/MG-INV/XII/2026"></div>
          <div class="tp-field"><label for="val-status">Keputusan Validasi</label>
            <select id="val-status" name="status" class="tp-input">
              <option value="TERVALIDASI">TERVALIDASI (Disetujui)</option>
              <option value="PERLU REVISI">PERLU REVISI</option>
            </select></div>
        </div>
        <div class="tp-field">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:.5rem;flex-wrap:wrap;margin-bottom:.45rem">
            <span class="tp-label-b">Kanvas Tanda Tangan Digital</span>
            <div class="tp-row-actions" style="max-width:none;flex-wrap:wrap">
              <label class="tp-btn tp-btn--ghost tp-btn--sm" style="cursor:pointer">${ic('FileUp', 14)} Unggah Gambar TTD
                <input type="file" accept="image/png,image/jpeg,image/webp" data-tp-sig-upload style="display:none">
              </label>
              ${hasSaved ? `<button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="val-use-saved">${ic('Check', 14)} Pakai TTD Default</button>` : ''}
              <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="val-clear-pad">${ic('RefreshCw', 14)} Bersihkan Kanvas</button>
            </div>
          </div>
          <div class="tp-sig-wrap">
            <canvas id="tp-sig-canvas" class="tp-sig-canvas" width="520" height="170" aria-label="Area tanda tangan digital"></canvas>
          </div>
          <div style="display:flex;gap:.5rem;align-items:center;flex-wrap:wrap;margin-top:.55rem">
            <input id="val-sig-label" class="tp-input tp-input--sm" style="flex:1 1 180px;max-width:260px" placeholder="Label TTD (mis. TTD Utama / Paraf)" value="TTD Utama">
            <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="sig-lib-save">${ic('Plus', 14)} Simpan ke Koleksi TTD</button>
          </div>
          <p class="tp-hint" style="margin-top:.35rem">Gambar dengan mouse/layar sentuh atau unggah PNG TTD, lalu simpan ke koleksi atau langsung bubuhkan validasi dokumen.</p>
        </div>
        <div class="tp-field"><label for="val-note">Catatan Verifikator (opsional)</label>
          <input id="val-note" name="note" class="tp-input" placeholder="Keterangan pengesahan atau revisi"></div>
        <div class="tp-form-actions" style="justify-content:flex-start">
          <button type="submit" class="tp-btn tp-btn--primary">${ic('ShieldCheck', 18)} Validasi &amp; Bubuhkan TTD Online</button>
        </div>
      </form>
    </section>
    <section class="tp-card" aria-labelledby="h-val-hist">
      <h3 id="h-val-hist" class="tp-section-t" style="margin-bottom:.85rem">2. Arsip Dokumen Tervalidasi (${tpNum(list.length)})</h3>
      <div class="tp-val-list">
        ${list.length ? list.map((v) => {
          const hash = v.verification_hash || ('MG-TTD-' + String(v.id || 'VAL').toUpperCase())
          const qrPayload = v.qr_payload || ['MUDAGROUP', 'TTD', hash, v.signer_name || 'Tim', v.signer_role || 'PIC', v.document_title || v.doc_title || 'Dokumen'].join('|')
          const qrSvg = window.PortalSchema && typeof window.PortalSchema.renderSignatureQrSvg === 'function'
            ? window.PortalSchema.renderSignatureQrSvg(qrPayload, 78)
            : ''
          const posLbl = window.PortalSchema && typeof window.PortalSchema.positionLabelOf === 'function'
            ? window.PortalSchema.positionLabelOf({ position_title: v.signer_role, role: v.signer_role }, v.signer_role)
            : (v.signer_role || 'Tim')
          return `
          <article class="tp-val-card">
            <div class="tp-val-card-top">
              <div>
                <strong>${esc(v.document_title || v.doc_title)}</strong>
                <p class="tp-hint" style="margin:.15rem 0 0">${esc(v.document_ref || v.doc_number || 'DOC')} · Penanda tangan: <strong>${esc(v.signer_name)}</strong> (${esc(posLbl)})</p>
              </div>
              ${tpChip(v.status === 'TERVALIDASI' ? 'ok' : 'warn', v.status === 'TERVALIDASI' ? 'ShieldCheck' : 'Clock', v.status || 'TERVALIDASI')}
            </div>
            ${(v.signature_data_url || qrSvg) ? `<div class="tp-val-sig-box" style="display:flex;align-items:center;gap:.85rem;flex-wrap:wrap">
              ${qrSvg ? `<div class="tp-sig-qr" style="border:0;padding:0;background:transparent">${qrSvg}</div>` : ''}
              ${v.signature_data_url ? `<img src="${esc(v.signature_data_url)}" alt="TTD ${esc(v.signer_name)}">` : ''}
            </div>` : ''}
            <div class="tp-val-foot">
              <code class="tp-val-hash">QR HASH: ${esc(hash)}</code>
              <span class="tp-hint">${esc(String(v.validated_at || '').slice(0, 16).replace('T', ' '))}</span>
              <button type="button" class="tp-ib tp-ib--bad" data-tp-act="validasi-del" data-id="${esc(v.id)}">${ic('Trash2', 14)}<span>Hapus TTD</span></button>
            </div>
            ${v.note ? `<p class="tp-hint" style="margin-top:.3rem">Catatan: ${esc(v.note)}</p>` : ''}
          </article>`
        }).join('') : tpEmpty('Belum ada dokumen yang divalidasi dengan TTD online.')}
      </div>
    </section>
  </div>`
}

window.tpInitSignaturePad = function () {
  const c = document.getElementById('tp-sig-canvas')
  if (!c || c.dataset.bound === '1') return
  c.dataset.bound = '1'
  const ctx = c.getContext('2d')
  if (!ctx) return
  ctx.lineWidth = 2.4
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = '#0f172a'
  let drawing = false
  c._hasStroke = false
  const pt = (e) => {
    const r = c.getBoundingClientRect()
    const scaleX = c.width / Math.max(1, r.width)
    const scaleY = c.height / Math.max(1, r.height)
    const cx = e.touches && e.touches[0] ? e.touches[0].clientX : e.clientX
    const cy = e.touches && e.touches[0] ? e.touches[0].clientY : e.clientY
    return { x: (cx - r.left) * scaleX, y: (cy - r.top) * scaleY }
  }
  const start = (e) => {
    drawing = true
    c._hasStroke = true
    const p = pt(e)
    ctx.beginPath()
    ctx.moveTo(p.x, p.y)
    if (e.cancelable) e.preventDefault()
  }
  const move = (e) => {
    if (!drawing) return
    const p = pt(e)
    ctx.lineTo(p.x, p.y)
    ctx.stroke()
    if (e.cancelable) e.preventDefault()
  }
  const stop = () => { drawing = false }
  c.addEventListener('pointerdown', start)
  c.addEventListener('pointermove', move)
  window.addEventListener('pointerup', stop)
}
window.tpClearSignaturePad = function () {
  const c = document.getElementById('tp-sig-canvas')
  if (!c) return
  const ctx = c.getContext('2d')
  if (ctx) ctx.clearRect(0, 0, c.width, c.height)
  c._hasStroke = false
}
window.tpGetSignaturePadDataUrl = function () {
  const c = document.getElementById('tp-sig-canvas')
  if (!c || !c._hasStroke) return ''
  try { return c.toDataURL('image/png') } catch { return '' }
}
window.tpLoadSavedSignatureToPad = function () {
  const c = document.getElementById('tp-sig-canvas')
  if (!c) return toast('Kanvas tidak ditemukan.')
  const key = 'muda_saved_sig_' + (tpCurrentEmail() || (TP_SESS && TP_SESS.id) || '')
  let saved = ''
  try { saved = localStorage.getItem(key) || '' } catch {}
  if (!saved) return toast('Belum ada tanda tangan tersimpan.')
  const img = new Image()
  img.onload = () => {
    const ctx = c.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, c.width, c.height)
    ctx.drawImage(img, 0, 0, c.width, c.height)
    c._hasStroke = true
  }
  img.src = saved
}

/* Kolom pencarian tanpa kehilangan fokus dan dengan debounce agar ringan */
let tpSearchTimer = null
document.addEventListener('input', (e) => {
  const t = e.target
  if (!t || !t.matches) return
  if (t.matches('[data-tp-search]')) {
    const key = t.dataset.tpSearch
    const id = t.id
    const val = t.value
    const pos = t.selectionStart
    TP_UI[key] = val
    clearTimeout(tpSearchTimer)
    tpSearchTimer = setTimeout(() => {
      tpRefresh()
      const again = id ? document.getElementById(id) : null
      if (again) { again.focus({ preventScroll: true }); try { again.setSelectionRange(pos, pos) } catch (err) { /* abaikan */ } }
    }, 150)
  }
})
