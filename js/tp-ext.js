/* ============================================================
   MUDA GROUP v16 - modul tambahan (dimuat setelah tp-ui.js)
   1. Pemantauan konten: rentang tanggal, status, cek bukti otomatis + konfirmasi manual, log
   2. Data klien (PIC): impor rekomendasi & monitoring dengan pratinjau, sumber, dan waktu impor
   3. Pembayaran: daftar dan riwayat; persetujuan oleh Manajer Operasional
   4. PPh 21 & keuangan: parameter dikosongkan, verifikasi Direktur, ekspor CSV
   5. Surat & Excel: impor/ekspor massal, pratinjau, validasi, duplikat tanpa penimpaan diam-diam
   Data disimpan di localStorage 'muda_ext_v1' (terpisah dari muda_tp_v5).
   Semua aturan contoh (kriteria konten, metode PPh, alur bayar) belum disahkan.
   ============================================================ */

const EXT_KEY = 'muda_ext_v1'
const EXT_CAPS = {
  pantauSet: ['direktur', 'manajer'],
  dataImpor: ['direktur', 'manajer', 'pic_mc'],
  empView: ['direktur', 'sekretaris'],
  empEdit: ['direktur', 'sekretaris'],
  gajiInput: ['direktur', 'sekretaris'],
  bayarAjukan: ['direktur', 'sekretaris'],
  bayarPutus: ['direktur', 'sekretaris'],
  pphUbah: ['direktur', 'sekretaris'],
  pphVerif: ['direktur', 'sekretaris'],
  suratImpor: ['direktur', 'sekretaris'],
  clientManage: ['direktur'],
  payrollAcc: ['direktur'],
}
const EXT_POSITIONS = [
  { roleId: 'direktur', position: 'Direktur Utama', defaultName: 'Ariqoh', username: 'ariqoh@direktur' },
  { roleId: 'sekretaris', position: 'Sekretaris', defaultName: 'Sekretaris', username: 'sekretaris@upsociety' },
  { roleId: 'manajer', position: 'Manajer Operasional', defaultName: 'Okta', username: 'okta@manajemen' },
  { roleId: 'pic_konten', position: 'Content Creator (PIC Konten)', defaultName: 'Samudra', username: 'samudra@konten' },
  { roleId: 'pic_desain', position: 'Graphic Design (PIC Desain)', defaultName: 'Arofi', username: 'arofi@desain' },
  { roleId: 'pic_live', position: 'PIC Live', defaultName: 'Rizky', username: 'rizky@live' },
  { roleId: 'talent_live', position: 'Talent Live', defaultName: 'Raka Pratama', username: '' },
  { roleId: 'talent_video', position: 'Talent Video', defaultName: 'Dinda', username: 'dinda@talentvideo' },
  { roleId: 'pic_kol', position: 'PIC KOL', defaultName: 'Faiza', username: 'faiza@kol' },
  { roleId: 'pic_mc', position: 'PIC Marketing Communication', defaultName: 'Nadia', username: 'pic.mc' },
  { roleId: 'admin_handling', position: 'Admin Handling', defaultName: 'Bagas', username: 'pic.admin' },
]
const EXT_ST = { terunggah: 'Terunggah', belum_terunggah: 'Belum terunggah', perlu_diperbarui: 'Perlu diperbarui', menunggu_persetujuan: 'Menunggu persetujuan' }
const EXT_ST_ICON = { terunggah: 'Check', belum_terunggah: 'Clock', perlu_diperbarui: 'AlertTriangle', menunggu_persetujuan: 'ShieldCheck' }
const EXT_CRIT = { feed: { rasio: ['1:1', '4:5'] }, video: { rasio: ['9:16'], maxDetik: 60 }, story: { rasio: ['9:16'] } }
const EXT_JENIS = { feed: 'Feed Instagram', video: 'Video', story: 'Story' }
const EXT_FMT = { 'Video': 'video', 'Foto/Feed Instagram': 'feed', 'Story': 'story' }
const EXT_PAY = { diajukan: 'Diajukan', disetujui: 'Disetujui', ditolak: 'Ditolak', dibayar: 'Dibayar' }
const EXT_PAY_NEXT = { diajukan: ['disetujui', 'ditolak'], disetujui: ['dibayar'] }
const EXT_LETTERS = {
  penawaran: { label: 'Surat penawaran', key: 'nomor', cols: [['nomor', 1], ['tanggal', 1, 'date'], ['klien', 1], ['email', 0, 'email'], ['perihal', 1], ['nilai', 0, 'num']] },
  perjalanan: { label: 'Surat perjalanan dinas', key: 'nomor', cols: [['nomor', 1], ['tanggal', 1, 'date'], ['nama', 1], ['tujuan', 1], ['mulai', 1, 'date'], ['selesai', 1, 'date']],
    cross: (d) => (d.selesai < d.mulai ? 'selesai harus sama atau sesudah mulai' : null) },
  invoice: { label: 'Invoice', key: 'nomor', cols: [['nomor', 1], ['tanggal', 1, 'date'], ['klien', 1], ['jumlah', 1, 'num'], ['jatuh_tempo', 0, 'date']],
    cross: (d) => (d.jatuh_tempo && d.tanggal && d.jatuh_tempo < d.tanggal ? 'jatuh tempo sebelum tanggal invoice' : null) },
  klien: { label: 'Data klien', key: 'id', cols: [['id', 1], ['nama', 1], ['email', 0, 'email'], ['telepon', 0], ['alamat', 0]] },
}
const EXT_DATA = {
  rekomendasi: { label: 'Rekomendasi klien', cols: [['klien', 1], ['rekomendasi', 1], ['tanggal', 1, 'date']] },
  monitoring: { label: 'Monitoring klien', cols: [['klien', 1], ['metrik', 1], ['nilai', 1, 'num'], ['tanggal', 1, 'date']] },
}

/* ---------- Penyimpanan ---------- */
const extNormClient = (name) => {
  if (typeof PortalSchema !== 'undefined' && typeof PortalSchema.normalizeClientName === 'function') {
    return PortalSchema.normalizeClientName(name)
  }
  const s = String(name || '').trim()
  return /^nea\s*beauty$/i.test(s) ? 'Nea Beauty' : s
}
const extNormScope = (scope) => {
  if (typeof PortalSchema !== 'undefined' && typeof PortalSchema.normalizeClientScope === 'function') {
    return PortalSchema.normalizeClientScope(scope)
  }
  return String(scope || '').trim() || 'Integrasi Penuh'
}
const extCleanDash = (val, fb = '') => {
  if (typeof PortalSchema !== 'undefined' && typeof PortalSchema.cleanDashValue === 'function') {
    return PortalSchema.cleanDashValue(val, fb)
  }
  const s = val == null ? '' : String(val).trim()
  return (!s || s === '-' || s === '—' || s === '--') ? fb : s
}

function extSeedEmployees() {
  return EXT_POSITIONS.map((p) => ({
    id: 'emp-' + p.roleId,
    roleId: p.roleId,
    position: p.position,
    name: p.defaultName,
    username: p.username,
    phone: '',
    wa_number: '',
    status: 'Aktif',
    baseSalary: 0,
    note: '',
    updatedBy: 'Sistem',
    updatedAt: '',
  }))
}
function extSeedClientSalaries() {
  return []
}
function extSeedClientProfiles() {
  const make = (id, name) => ({
    id,
    name,
    email: '',
    phone: '',
    wa_number: '',
    status: 'ACTIVE',
    service_scopes: ['Integrasi Penuh'],
    address: '',
    pic_contact: '',
    brand_notes: '',
    operational_details: '',
    payroll_budget: 0,
    payroll_acc_status: false,
    payroll_acc_by: '',
    payroll_acc_at: '',
  })
  return {
    Alto: make('client-alto', 'Alto'),
    'Nea Beauty': make('client-neabeauty', 'Nea Beauty'),
    Milkypedia: make('client-milkypedia', 'Milkypedia'),
    Trily: make('client-trily', 'Trily'),
  }
}

function extEnsureStore(d) {
  if (!d || typeof d !== 'object') return extDefault()
  if (!Array.isArray(d.employees) || !d.employees.length) {
    d.employees = extSeedEmployees()
  } else {
    EXT_POSITIONS.forEach((p) => {
      if (!d.employees.some((e) => e.roleId === p.roleId || e.id === 'emp-' + p.roleId)) {
        d.employees.push({
          id: 'emp-' + p.roleId,
          roleId: p.roleId,
          position: p.position,
          name: p.defaultName,
          username: p.username,
          phone: '',
          status: 'Aktif',
          baseSalary: 0,
          note: '',
          updatedBy: 'Sistem',
          updatedAt: '',
        })
      }
    })
  }
  if (!Array.isArray(d.clientSalaries)) {
    d.clientSalaries = []
  } else {
    d.clientSalaries.forEach((s) => {
      if (s && s.clientName) s.clientName = extNormClient(s.clientName)
    })
  }
  if (!Array.isArray(d.customClients)) d.customClients = []
  d.customClients = [...new Set(d.customClients.map(extNormClient).filter(Boolean))]
  if (!d.clientProfiles || typeof d.clientProfiles !== 'object') {
    d.clientProfiles = extSeedClientProfiles()
  } else {
    if (d.clientProfiles.Neabeauty && !d.clientProfiles['Nea Beauty']) {
      d.clientProfiles['Nea Beauty'] = { ...d.clientProfiles.Neabeauty, name: 'Nea Beauty' }
      delete d.clientProfiles.Neabeauty
    } else if (d.clientProfiles.Neabeauty) {
      delete d.clientProfiles.Neabeauty
    }
    const defProfiles = extSeedClientProfiles()
    Object.keys(defProfiles).forEach((k) => {
      if (!d.clientProfiles[k]) d.clientProfiles[k] = defProfiles[k]
    })
    Object.entries(d.clientProfiles).forEach(([k, p]) => {
      if (!p || typeof p !== 'object') return
      p.name = extNormClient(p.name || k)
      if (!p.status) p.status = 'ACTIVE'
      if (!Array.isArray(p.service_scopes) || !p.service_scopes.length) p.service_scopes = ['Integrasi Penuh']
      p.service_scopes = [extNormScope(p.service_scopes[0])]
    })
  }
  return d
}
function extDefault() {
  return {
    v: 1, status: {}, payments: [], pay: [], keu: [], sources: [],
    employees: extSeedEmployees(),
    clientSalaries: [],
    clientProfiles: extSeedClientProfiles(),
    customClients: [],
    pph: { versi: 1, pengurang: '', dasar: '', berlaku: '', brackets: [{ bawah: '', atas: '', tarif: '' }, { bawah: '', atas: '', tarif: '' }, { bawah: '', atas: '', tarif: '' }], verif: { status: 'belum', oleh: '', kapan: '' }, log: [] },
    letters: { penawaran: [], perjalanan: [], invoice: [], klien: [] },
    data: { rekomendasi: [], monitoring: [] },
  }
}
function extLoad() {
  try { const d = JSON.parse(localStorage.getItem(EXT_KEY) || 'null'); if (d && d.v === 1) return extEnsureStore(d) } catch (e) { /* data rusak: mulai baru */ }
  return extDefault()
}
var EXT = extLoad()
function extSave() {
  try {
    localStorage.setItem(EXT_KEY, JSON.stringify(EXT))
    if (typeof window !== 'undefined' && window.SBDB && typeof window.SBDB.queueSync === 'function') {
      window.SBDB.queueSync('ext')
    }
  } catch (e) {
    toast('Penyimpanan browser penuh.')
  }
}
window.extReloadFromStorage = function () {
  EXT = extLoad()
  return EXT
}
const EXT_UI = { from: '', to: '', fst: 'ALL', monClient: 'Alto', infoClient: '', pay: 'daftar', letter: 'penawaran', dupMode: 'lewati', dupOk: false, imp: null, periode: '', calc: null, open: null, dsJenis: 'rekomendasi', selectedClient: 'Alto', empTab: 'daftar', empSearch: '', prospectSelected: {}, gajiSelected: {} }

/* ---------- Peran ---------- */
const extCan = (cap) => !!TP_SESS && EXT_CAPS[cap].includes(TP_SESS.id)
const extWho = () => { const j = TP_SESS && PIC_JOBS.find((x) => x.id === TP_SESS.id); return j ? j.label : 'Tim Portal' }
const extDl = (name, text, mime) => {
  const b = new Blob([text], { type: mime || 'text/csv;charset=utf-8' })
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
const extCsvLine = (arr) => arr.map((v) => { const s = String(v ?? ''); return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s }).join(',')
const extIsDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v))

/* ---------- 1. Pemantauan konten ---------- */
/* Cek otomatis hanya untuk rasio dan durasi (kriteria contoh, belum disahkan). Hasilnya tidak mengubah status menjadi Terunggah. */
function extCheck(ev) {
  const c = EXT_CRIT[ev.jenis]
  if (!c) return { ok: false, alasan: 'jenis konten belum dipilih' }
  if (!ev.rasio) return { ok: false, alasan: 'rasio belum diisi' }
  if (!c.rasio.includes(ev.rasio)) return { ok: false, alasan: 'rasio ' + ev.rasio + ' tidak sesuai ' + c.rasio.join(' atau ') }
  if (c.maxDetik) {
    if (ev.durasi == null || ev.durasi === '') return { ok: false, alasan: 'durasi belum diisi' }
    if (Number(ev.durasi) > c.maxDetik) return { ok: false, alasan: 'durasi ' + ev.durasi + ' dtk melebihi ' + c.maxDetik + ' dtk' }
  }
  return { ok: true, alasan: 'memenuhi kriteria' }
}
function extDefFor(key) {
  const [col, id] = key.split(':'); const it = tpFind(col, id)
  if (!it) return 'belum_terunggah'
  return col === 'postMetrics' || it.status === 'tayang' ? 'terunggah' : 'belum_terunggah'
}
const extSt = (key) => (EXT.status[key] ? EXT.status[key].st : extDefFor(key))
const extEntry = (key) => (EXT.status[key] ||= { st: extDefFor(key), log: [], ev: null, cek: null, konfirmasi: null })
function extJenis(r) { const e = EXT.status[r.key]; if (e && e.ev) return e.ev.jenis; return EXT_FMT[r.it.format] || '' }
function extActiveMonClient() {
  const clients = extAllClients()
  if (typeof tpIsKlien === 'function' && tpIsKlien() && TP_SESS && TP_SESS.brand) {
    return extNormClient(TP_SESS.brand)
  }
  if (!EXT_UI.monClient || !clients.includes(EXT_UI.monClient)) {
    EXT_UI.monClient = clients[0] || 'Alto'
  }
  return EXT_UI.monClient
}
function extMonRows() {
  const activeClient = extActiveMonClient()
  const out = []
  TP.scheduledPosts.forEach((p) => { if (!p.isDeleted && tpMayView(p)) out.push({ key: 'scheduledPosts:' + p.id, src: 'Jadwal posting', it: p }) })
  TP.postMetrics.forEach((p) => { if (!p.isDeleted && tpMayView(p)) out.push({ key: 'postMetrics:' + p.id, src: 'Laporan konten', it: p }) })
  return out
    .filter((r) => extNormClient(r.it.brand) === activeClient)
    .filter((r) => (!EXT_UI.from || r.it.date >= EXT_UI.from) && (!EXT_UI.to || r.it.date <= EXT_UI.to))
    .map((r) => ({ ...r, st: extSt(r.key), jenis: extJenis(r) }))
    .filter((r) => EXT_UI.fst === 'ALL' || r.st === EXT_UI.fst)
    .sort((a, b) => String(a.it.date).localeCompare(String(b.it.date)))
}
function extApply(key, to, note, oleh, peran) {
  const e = extEntry(key)
  if (e.st !== to) {
    e.log.push({ waktu: tpNowStr(), oleh: oleh || extWho(), peran: peran || TP_SESS.id, dari: e.st, ke: to, catatan: note || '' })
    tpLog(peran === 'sistem' ? 'SISTEM' : 'PIC', 'STATUS KONTEN', (oleh || extWho()) + ' mengubah status ' + key + ' menjadi ' + EXT_ST[to] + (note ? ' (' + note + ')' : '') + '.')
    e.st = to
  }
  extSave(); tpSave(); tpRefresh()
}
function extSetStatus(key, to) {
  if (!extCan('pantauSet')) return toast('Jabatan Anda tidak bisa mengubah status konten.')
  const e = extEntry(key)
  if (to === e.st) return
  if (to === 'terunggah' && e.cek && !e.cek.ok) {
    return tpConfirm('Tandai terunggah meski bukti belum memenuhi kriteria?', 'Cek otomatis: ' + e.cek.alasan + '. Penandaan ini tercatat atas nama Anda.', 'Ya, tandai terunggah', () => extApply(key, to, 'manual, bukti belum memenuhi kriteria'))
  }
  extApply(key, to, 'manual')
}
function extOpenEv(key) {
  if (!extCan('pantauSet')) return toast('Jabatan Anda tidak bisa mengisi bukti konten.')
  const ev = (EXT.status[key] && EXT.status[key].ev) || {}
  const opt = (arr, cur) => arr.map(([v, l]) => `<option value="${v}" ${v === (cur || '') ? 'selected' : ''}>${l}</option>`).join('')
  tpOpen(`<h2 id="tp-ov-title">Isi bukti konten</h2>
    <p class="tp-lead-d">Sistem mengecek rasio dan durasi (kriteria verifikasi). Jika memenuhi, status menjadi <strong>Menunggu persetujuan</strong>. Tetap perlu dikonfirmasi manual.</p>
    <div style="display:grid;gap:.6rem">
      <label>Jenis konten <select id="xev-jenis">${opt([['feed', 'Feed Instagram'], ['video', 'Video'], ['story', 'Story']], ev.jenis)}</select></label>
      <label>Rasio <select id="xev-rasio">${opt([['', '(belum diisi)'], ['1:1', '1:1'], ['4:5', '4:5'], ['9:16', '9:16'], ['16:9', '16:9']], ev.rasio)}</select></label>
      <label>Durasi video (detik) <input id="xev-durasi" type="number" min="0" value="${ev.durasi ?? ''}"></label>
      <label>Tautan bukti (opsional) <input id="xev-bukti" type="text" value="${esc(ev.bukti || '')}"></label>
    </div>
    <div class="tp-form-actions"><button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
      <button type="button" class="tp-btn tp-btn--primary" data-tp-act="x-ev-save" data-id="${esc(key)}">Simpan &amp; cek</button></div>`)
}
function extSaveEv(key) {
  if (!extCan('pantauSet')) return
  const dRaw = $('#xev-durasi').value
  const ev = { jenis: $('#xev-jenis').value, rasio: $('#xev-rasio').value || null, durasi: dRaw === '' ? null : Number(dRaw), bukti: $('#xev-bukti').value.trim(), oleh: extWho(), waktu: tpNowStr() }
  const cek = extCheck(ev), e = extEntry(key)
  e.ev = ev; e.cek = cek; e.konfirmasi = null
  tpCloseOverlay(true)
  extApply(key, cek.ok ? 'menunggu_persetujuan' : 'perlu_diperbarui', 'cek otomatis: ' + cek.alasan, 'Sistem (cek otomatis)', 'sistem')
  toast(cek.ok ? 'Bukti memenuhi kriteria. Menunggu konfirmasi manual.' : 'Bukti belum memenuhi kriteria: ' + cek.alasan)
}
function extConfirm(key) {
  if (!extCan('pantauSet')) return
  const e = extEntry(key)
  if (e.st !== 'menunggu_persetujuan') return toast('Konfirmasi hanya untuk konten yang menunggu persetujuan.')
  e.konfirmasi = { oleh: extWho(), waktu: tpNowStr() }
  extApply(key, 'terunggah', 'dikonfirmasi manual')
}
const extBadge = (st) => `<span class="x-badge x-s-${st}">${ic(EXT_ST_ICON[st], 14)} ${EXT_ST[st]}</span>`
function extPanelPantau() {
  const activeClient = extActiveMonClient()
  const clients = extAllClients()
  const prof = extGetClientProfile(activeClient)
  const scopeLabel = extNormScope(prof.service_scopes)
  const incFiltered = typeof PortalSchema !== 'undefined' && typeof PortalSchema.filterIncidentsByClient === 'function'
    ? PortalSchema.filterIncidentsByClient((typeof TP !== 'undefined' && TP.incidentTickets) || [], TP_SESS, activeClient, { liveSessions: (typeof TP !== 'undefined' && TP.liveSessions) || [] })
    : []
  const isClientLock = typeof tpIsKlien === 'function' && tpIsKlien()
  const rows = extMonRows(), can = extCan('pantauSet')
  const counts = Object.keys(EXT_ST).map((s) => `${EXT_ST[s]}: <b>${rows.filter((r) => r.st === s).length}</b>`).join(' &middot; ')
  const shown = rows.slice(0, 100)
  const body = shown.map((r) => {
    const e = EXT.status[r.key], open = EXT_UI.open === r.key
    const logHtml = open && e ? `<div class="tp-hint">${e.log.slice().reverse().map((l) => `${esc(l.waktu)} · ${esc(l.oleh)}: ${esc(EXT_ST[l.dari] || 'awal')} &rarr; ${esc(EXT_ST[l.ke])}${l.catatan ? ' (' + esc(l.catatan) + ')' : ''}`).join('<br>') || 'Belum ada perubahan.'}</div>` : ''
    const sel = can ? `<select aria-label="Ubah status" data-x-status="${esc(r.key)}">${Object.keys(EXT_ST).map((s) => `<option value="${s}" ${s === r.st ? 'selected' : ''}>${EXT_ST[s]}</option>`).join('')}</select>` : ''
    const acts = can ? `<div class="x-acts">${sel}
      <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="x-ev" data-id="${esc(r.key)}">Isi bukti</button>
      ${r.st === 'menunggu_persetujuan' ? `<button type="button" class="tp-btn tp-btn--ok tp-btn--sm" data-tp-act="x-ok" data-id="${esc(r.key)}">Konfirmasi terunggah</button>` : ''}</div>` : ''
    return `<tr><td>${esc(tpDayShort(r.it.date))}</td><td>${esc(extNormClient(r.it.brand) || 'Umum')}</td><td>${esc(r.src)}</td><td>${esc(EXT_JENIS[r.jenis] || 'Belum diisi')}</td>
      <td>${esc(r.it.title || r.it.judul || 'Tanpa judul')}</td><td>${extBadge(r.st)}</td><td class="tp-hint">${e && e.cek ? esc(e.cek.alasan) : 'Belum dicek'}</td>
      <td>${acts}<button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="x-log" data-id="${esc(r.key)}">Riwayat (${e ? e.log.length : 0})</button>${logHtml}</td></tr>`
  }).join('')
  return `<section class="tp-card" aria-label="Pemantauan konten per klien">
    <div class="tp-head">
      <div>
        <h2 class="tp-h2">Pemantauan Konten · ${esc(activeClient)}</h2>
        <p class="tp-sub">Segmentasi ketat per klien (<strong>${esc(activeClient)}</strong>). ${counts}</p>
      </div>
      <div class="tp-row-actions">
        <span class="tp-chip tp-chip--mute">${ic('Layers', 14)} Scope: ${esc(scopeLabel)}</span>
        <span class="tp-chip ${incFiltered.length ? 'tp-chip--warn' : 'tp-chip--ok'}">${ic('ShieldAlert', 14)} Risiko &amp; Insiden: ${tpNum(incFiltered.length)} tiket</span>
      </div>
    </div>
    <div class="x-row">
      ${isClientLock ? '' : `<label>Klien <select aria-label="Pilih klien pemantauan" data-x-filter="monClient">${clients.map((c) => `<option value="${esc(c)}" ${activeClient === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>`}
      Dari <input type="date" value="${esc(EXT_UI.from)}" data-x-filter="from">
      s/d <input type="date" value="${esc(EXT_UI.to)}" data-x-filter="to">
      <select aria-label="Filter status" data-x-filter="fst"><option value="ALL">Semua status</option>${Object.keys(EXT_ST).map((s) => `<option value="${s}" ${EXT_UI.fst === s ? 'selected' : ''}>${EXT_ST[s]}</option>`).join('')}</select>
    </div>
    <p class="tp-hint">Pemantauan menampilkan data khusus untuk klien <strong>${esc(activeClient)}</strong> sesuai lingkup layanan <strong>${esc(scopeLabel)}</strong>. Insiden &amp; risiko terisolasi dinamis per klien aktif.</p>
    <div class="tp-table-wrap"><table class="tp-table"><thead><tr><th>Tanggal</th><th>Klien</th><th>Sumber</th><th>Jenis</th><th>Judul</th><th>Status</th><th>Cek otomatis</th><th>Aksi</th></tr></thead>
    <tbody>${body || `<tr><td colspan="8">Belum ada konten untuk klien ${esc(activeClient)} pada rentang ini.</td></tr>`}</tbody></table></div>
    <p class="tp-hint">${rows.length > 100 ? 'Menampilkan 100 dari ' + rows.length + ' konten. Persempit rentang tanggal atau status untuk melihat sisanya. ' : ''}Riwayat perubahan bersifat tambah-saja dan tidak bisa dihapus dari layar ini.</p></section>`
}

/* ---------- Pembaca berkas (xlsx & csv) bersama ---------- */
async function extReadRows(file) {
  const X = await tpXlsx()
  const wb = X.read(await file.arrayBuffer(), { type: 'array' })
  const m = X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: '' })
  const hdr = (m[0] || []).map((h) => String(h).trim().toLowerCase().replace(/\s+/g, '_'))
  const rows = m.slice(1).filter((r) => r.some((x) => String(x).trim() !== '')).map((r) => { const o = {}; hdr.forEach((h, i) => { o[h] = String(r[i] ?? '').trim() }); return o })
  return { hdr, rows }
}
function extValidate(rows, cols, cross, keyField, existing) {
  const seen = new Set()
  return rows.map((d, i) => {
    const errors = []
    cols.forEach(([k, req, t]) => {
      const v = d[k] || ''
      if (req && !v) errors.push(k + ' wajib diisi')
      if (v && t === 'date' && !extIsDate(v)) errors.push(k + ' harus YYYY-MM-DD')
      if (v && t === 'num' && !/^\d+(\.\d+)?$/.test(v)) errors.push(k + ' harus angka')
      if (v && t === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) errors.push(k + ' format email tidak valid')
    })
    if (!errors.length && cross) { const e = cross(d); if (e) errors.push(e) }
    let dup = null
    if (keyField && d[keyField]) {
      if (seen.has(d[keyField])) errors.push('kunci duplikat di dalam file')
      seen.add(d[keyField])
      dup = existing ? existing.find((x) => x[keyField] === d[keyField]) || null : null
    }
    return { no: i + 2, data: d, errors, dup }
  })
}
async function extReadFile(input) {
  const file = input.files && input.files[0]; input.value = ''
  if (!file) return
  const kind = input.dataset.extFile
  if (kind === 'prospect') {
    return extReadProspectFile(file)
  }
  const type = kind === 'data' ? EXT_UI.dsJenis : EXT_UI.letter
  const def = kind === 'data' ? EXT_DATA[type] : EXT_LETTERS[type]
  try {
    const { hdr, rows } = await extReadRows(file)
    const missing = def.cols.filter(([k, req]) => req && !hdr.includes(k)).map(([k]) => k)
    const keyField = kind === 'letter' ? def.key : null
    const existing = kind === 'letter' ? EXT.letters[type] : null
    EXT_UI.imp = { kind, type, file: file.name, time: tpNowStr(), missing, total: rows.length,
      rows: missing.length ? [] : extValidate(rows, def.cols, def.cross || null, keyField, existing) }
    EXT_UI.dupMode = 'lewati'; EXT_UI.dupOk = false
    tpRefresh()
  } catch (e) { toast('Berkas tidak bisa dibaca. Pastikan memakai templat.') }
}
async function extReadProspectFile(file) {
  if (!extCan('clientManage')) return toast('Hanya Direktur (SUPER_ADMIN) yang dapat mengimpor calon klien.')
  try {
    let parsed
    if (/\.csv$/i.test(file.name)) {
      const txt = await file.text()
      parsed = typeof PortalSchema !== 'undefined' && typeof PortalSchema.parseProspectCsvText === 'function'
        ? PortalSchema.parseProspectCsvText(txt)
        : { prospects: [], errors: ['Parser CSV tidak tersedia.'] }
    } else {
      const { rows } = await extReadRows(file)
      const csvLines = rows.length ? [
        Object.keys(rows[0]).join(','),
        ...rows.map((r) => Object.values(r).map((v) => `"${String(v || '').replace(/"/g, '""')}"`).join(',')),
      ].join('\n') : ''
      parsed = typeof PortalSchema !== 'undefined' && typeof PortalSchema.parseProspectCsvText === 'function'
        ? PortalSchema.parseProspectCsvText(csvLines)
        : { prospects: [], errors: ['Format Excel tidak terbaca.'] }
    }
    if (!parsed.prospects.length) {
      return toast((parsed.errors && parsed.errors[0]) || 'Tidak ada data calon klien yang valid di berkas.')
    }
    EXT_UI.imp = {
      kind: 'prospect',
      type: 'prospect',
      file: file.name,
      time: tpNowStr(),
      missing: [],
      total: parsed.prospects.length + (parsed.errors ? parsed.errors.length : 0),
      prospects: parsed.prospects,
      errors: parsed.errors || [],
    }
    tpRefresh()
  } catch (e) {
    toast('Berkas calon klien gagal dibaca. Gunakan CSV/Excel dengan kolom Nama, Email, Telepon, Lingkup.')
  }
}
function extProspectCommit() {
  const p = EXT_UI.imp
  if (!p || p.kind !== 'prospect' || !extCan('clientManage')) return
  let added = 0, updated = 0
  EXT.customClients = EXT.customClients || []
  ;(p.prospects || []).forEach((item) => {
    const name = extNormClient(item.name)
    if (!name) return
    const waNum = window.PortalSchema && typeof window.PortalSchema.normalizeWaNumber === 'function'
      ? (window.PortalSchema.normalizeWaNumber(item.wa_number || item.phone || '') || '')
      : (item.wa_number || item.phone || '')
    const existingKey = Object.keys(EXT.clientProfiles || {}).find((k) => k.toLowerCase() === name.toLowerCase())
    if (existingKey) {
      const cur = EXT.clientProfiles[existingKey]
      Object.assign(cur, {
        email: item.email || cur.email || '',
        phone: item.phone || cur.phone || '',
        wa_number: waNum || cur.wa_number || cur.phone || '',
        address: item.address || cur.address || '',
        pic_contact: item.pic_contact || cur.pic_contact || '',
        brand_notes: item.brand_notes || cur.brand_notes || '',
        operational_details: item.operational_details || cur.operational_details || '',
        status: cur.status === 'ACTIVE' ? 'ACTIVE' : 'PROSPECT',
        service_scopes: item.service_scopes && item.service_scopes.length ? item.service_scopes : (cur.service_scopes || ['Integrasi Penuh']),
      })
      updated++
    } else {
      EXT.clientProfiles[name] = {
        ...item,
        name,
        wa_number: waNum,
        status: 'PROSPECT',
        service_scopes: item.service_scopes && item.service_scopes.length ? item.service_scopes : ['Integrasi Penuh'],
        payroll_budget: 0,
        payroll_acc_status: false,
        payroll_acc_by: '',
        payroll_acc_at: '',
      }
      if (!EXT.customClients.some((c) => c.toLowerCase() === name.toLowerCase())) EXT.customClients.push(name)
      if (window.PortalSchema && typeof window.PortalSchema.initCleanClientWorkspace === 'function') {
        window.PortalSchema.initCleanClientWorkspace(name, EXT, typeof TP !== 'undefined' ? TP : null)
      }
      added++
    }
  })
  if (p.prospects && p.prospects[0]) EXT_UI.selectedClient = extNormClient(p.prospects[0].name)
  EXT_UI.imp = null
  if (typeof tpLog === 'function') { tpLog('PIC', 'IMPOR CALON KLIEN', `${extWho()} mengimpor ${added + updated} calon klien (PROSPECT) dari ${p.file}.`); tpSave() }
  extSave(); tpRefresh()
  toast(`${added} calon klien baru & ${updated} pembaruan disimpan dengan status PROSPECT.`)
}
function extCancelImp() { EXT_UI.imp = null; tpRefresh() }

/* ---------- 2. Data klien (PIC) ---------- */
function extImpPreview() {
  const p = EXT_UI.imp
  if (!p) return ''
  if (p.kind === 'prospect') {
    const previewList = (p.prospects || []).slice(0, 6).map((x) => `<li><strong>${esc(x.name)}</strong> · ${esc(x.email || x.phone || 'Kontak menyusul')} · Scope: ${esc((x.service_scopes || ['Integrasi Penuh'])[0])}</li>`).join('')
    const errList = (p.errors || []).slice(0, 5).map((e) => `<li>${esc(e)}</li>`).join('')
    return `<section class="tp-card"><h3 class="tp-h2" style="font-size:1.1rem">Pratinjau Impor Calon Klien (Prospect): ${esc(p.file)}</h3>
      <p class="tp-sub">Waktu baca: ${esc(p.time)}. <strong>${(p.prospects || []).length}</strong> calon klien siap disimpan ke Supabase (<code>status: PROSPECT</code>).</p>
      ${previewList ? `<ul class="tp-hint" style="margin:.4rem 0 .4rem 1.1rem">${previewList}</ul>` : ''}
      ${errList ? `<ul class="tp-hint" style="color:var(--bad);margin:.4rem 0 .4rem 1.1rem">${errList}</ul>` : ''}
      <div class="tp-form-actions"><button type="button" class="tp-btn tp-btn--ghost" data-tp-act="x-cancel">Batal</button>
        ${(p.prospects || []).length ? `<button type="button" class="tp-btn tp-btn--primary" data-tp-act="x-prospect-commit">${ic('Check', 18)} Simpan ${(p.prospects || []).length} Calon Klien</button>` : ''}</div></section>`
  }
  if (p.missing.length) return `<div class="tp-alert"><strong>Impor dibatalkan.</strong> Kolom wajib tidak ditemukan di ${esc(p.file)}: ${esc(p.missing.join(', '))}. <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="x-cancel">Tutup</button></div>`
  const ok = p.rows.filter((r) => !r.errors.length).length
  const dupCount = p.rows.filter((r) => r.dup && !r.errors.length).length
  const errs = p.rows.filter((r) => r.errors.length).slice(0, 10).map((r) => `<li>Baris ${r.no}: ${esc(r.errors.join('; '))}</li>`).join('')
  const dupUi = p.kind !== 'letter' ? '' : `<div class="x-row">Jika kunci sudah ada (${dupCount} baris):
    <select aria-label="Mode duplikat" data-x-filter="dupMode">
      <option value="lewati" ${EXT_UI.dupMode === 'lewati' ? 'selected' : ''}>Lewati duplikat</option>
      <option value="perbarui" ${EXT_UI.dupMode === 'perbarui' ? 'selected' : ''}>Perbarui (perlu konfirmasi)</option>
      <option value="baru" ${EXT_UI.dupMode === 'baru' ? 'selected' : ''}>Buat baru (kunci diberi akhiran)</option></select>
    ${EXT_UI.dupMode === 'perbarui' ? `<label><input type="checkbox" data-x-filter="dupOk" ${EXT_UI.dupOk ? 'checked' : ''}> Saya konfirmasi memperbarui ${dupCount} data lama (nilai lama tersimpan di riwayat)</label>` : ''}</div>`
  return `<section class="tp-card"><h3 class="tp-h2" style="font-size:1.1rem">Pratinjau impor: ${esc(p.file)}</h3>
    <p class="tp-sub">Waktu baca: ${esc(p.time)}. ${ok} baris valid dari ${p.total}. Baris error tidak disimpan.</p>
    ${errs ? `<ul class="tp-hint">${errs}</ul>` : ''}${dupUi}
    <div class="tp-form-actions"><button type="button" class="tp-btn tp-btn--ghost" data-tp-act="x-cancel">Batal</button>
      ${ok ? `<button type="button" class="tp-btn tp-btn--primary" data-tp-act="${p.kind === 'data' ? 'x-data-commit' : 'x-letter-commit'}">${ic('Check', 18)} Simpan ${ok} baris valid</button>` : ''}</div></section>`
}
function extDataCommit() {
  const p = EXT_UI.imp; if (!p || !extCan('dataImpor')) return toast('Jabatan Anda tidak bisa mengimpor data klien.')
  const valid = p.rows.filter((r) => !r.errors.length)
  const srcId = 's' + Date.now().toString(36), waktu = tpNowStr()
  EXT.data = EXT.data || { rekomendasi: [], monitoring: [] }
  EXT.data[p.type] = EXT.data[p.type] || []
  valid.forEach((r, idx) => {
    const klien = extNormClient(r.data.klien || EXT_UI.infoClient || '')
    const row = {
      id: (p.type === 'rekomendasi' ? 'rek-' : 'mon-') + Date.now().toString(36) + '-' + idx + '-' + Math.random().toString(36).slice(2, 5),
      ...r.data,
      klien,
      _src: srcId,
      _waktu: waktu,
    }
    EXT.data[p.type].push(row)
    if (window.SBDB) {
      if (p.type === 'rekomendasi' && typeof window.SBDB.upsertClientRecommendation === 'function') {
        window.SBDB.upsertClientRecommendation({ ...row, brand: klien, recommendation_text: row.rekomendasi, rec_date: row.tanggal, source_id: srcId }).catch(() => {})
      } else if (p.type === 'monitoring' && typeof window.SBDB.upsertClientMonitoring === 'function') {
        window.SBDB.upsertClientMonitoring({ ...row, brand: klien, metric_name: row.metrik, metric_value: row.nilai, mon_date: row.tanggal, source_id: srcId }).catch(() => {})
      }
    }
  })
  EXT.sources.push({ id: srcId, jenis: p.type, file: p.file, waktu, oleh: extWho(), valid: valid.length, gagal: p.rows.length - valid.length,
    alasan: p.rows.filter((r) => r.errors.length).slice(0, 10).map((r) => `Baris ${r.no}: ${r.errors.join('; ')}`) })
  EXT_UI.imp = null; extSave(); tpRefresh(); toast('Tersimpan ' + valid.length + ' baris dari ' + p.file + '.')
}
function extAllClients() {
  const base = typeof TP_BRANDS !== 'undefined' ? TP_BRANDS : []
  const fromProfiles = Object.keys(EXT.clientProfiles || {})
  const fromLetters = (EXT.letters && EXT.letters.klien ? EXT.letters.klien.map((x) => x.nama) : []).filter(Boolean)
  const fromSalaries = (EXT.clientSalaries || []).map((x) => x.clientName).filter(Boolean)
  const custom = (EXT.customClients || []).filter(Boolean)
  return [...new Set([...base, ...fromProfiles, ...custom, ...fromLetters, ...fromSalaries].map(extNormClient).filter(Boolean))]
}

function extFindEmpForAlloc(alloc) {
  const list = EXT.employees || []
  return list.find((e) => e.id === alloc.employeeId) || list.find((e) => e.roleId === alloc.roleId) || null
}

function extComputePayroll() {
  const employees = EXT.employees || []
  const salaries = EXT.clientSalaries || []
  const clients = extAllClients()
  const byClient = {}
  clients.forEach((c) => { byClient[c] = { clientName: c, total: 0, count: 0, items: [] } })

  const empMap = new Map()
  employees.forEach((emp) => {
    empMap.set(emp.id, {
      emp,
      clientBreakdown: [],
      clientTotal: 0,
      baseSalary: Number(emp.baseSalary || 0),
      totalSalary: Number(emp.baseSalary || 0),
    })
  })

  salaries.forEach((s) => {
    const amt = Math.max(0, Number(s.amount || 0))
    const target = extFindEmpForAlloc(s)
    const cname = extNormClient(s.clientName)
    if (!byClient[cname]) byClient[cname] = { clientName: cname, total: 0, count: 0, items: [] }
    byClient[cname].items.push({ ...s, clientName: cname, employeeName: target ? target.name : 'Belum dipilih' })
    byClient[cname].total += amt
    if (amt > 0) byClient[cname].count += 1
    if (target && empMap.has(target.id)) {
      const rec = empMap.get(target.id)
      if (amt > 0) {
        rec.clientBreakdown.push({ id: s.id, clientName: cname, roleId: s.roleId, position: s.position, amount: amt, note: s.note || '' })
        rec.clientTotal += amt
        rec.totalSalary = rec.clientTotal + rec.baseSalary
      }
    }
  })

  const byEmp = [...empMap.values()]
  const clientTotal = byEmp.reduce((a, r) => a + r.clientTotal, 0)
  const baseTotal = byEmp.reduce((a, r) => a + r.baseSalary, 0)
  const grandTotal = clientTotal + baseTotal
  const activeEmployees = employees.filter((e) => e.status !== 'Nonaktif').length
  return { byEmp, byClient, clients, totals: { grandTotal, clientTotal, baseTotal, activeEmployees } }
}

function extClientRows(clientName) {
  const existing = (EXT.clientSalaries || []).filter((s) => s.clientName === clientName)
  const rows = []
  EXT_POSITIONS.forEach((p) => {
    const match = existing.find((x) => x.roleId === p.roleId)
    if (match) {
      rows.push(match)
    } else {
      const defEmp = (EXT.employees || []).find((e) => e.roleId === p.roleId)
      rows.push({
        id: `cs-${clientName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${p.roleId}`,
        clientName,
        roleId: p.roleId,
        position: p.position,
        employeeId: defEmp ? defEmp.id : '',
        amount: 0,
        note: '',
        updatedBy: '',
        updatedAt: '',
      })
    }
  })
  const baseRoles = new Set(EXT_POSITIONS.map((p) => p.roleId))
  existing.filter((x) => !baseRoles.has(x.roleId)).forEach((x) => rows.push(x))
  return rows
}

function extSaveClientSalaries(clientName) {
  if (!extCan('gajiInput')) return toast('Hak akses input & pembaruan gaji klien dipegang oleh Pimpinan (Direktur / Manajer Operasional).')
  const wrap = document.querySelector(`[data-x-client-form="${clientName}"]`)
  if (!wrap) return
  const trs = [...wrap.querySelectorAll('tr[data-cs-id]')]
  const who = extWho(), stamp = tpNowStr()
  let touched = 0
  trs.forEach((tr) => {
    const id = tr.dataset.csId
    const roleId = tr.dataset.roleId
    const position = tr.dataset.position
    const empSel = tr.querySelector('[data-cs-field="employeeId"]')
    const amtInp = tr.querySelector('[data-cs-field="amount"]')
    const noteInp = tr.querySelector('[data-cs-field="note"]')
    const employeeId = empSel ? empSel.value : ''
    const amount = Math.max(0, Number(amtInp ? amtInp.value : 0) || 0)
    const note = noteInp ? noteInp.value.trim() : ''
    let rec = EXT.clientSalaries.find((x) => x.id === id || (x.clientName === clientName && x.roleId === roleId && x.position === position))
    if (rec) {
      Object.assign(rec, { employeeId, amount, note, updatedBy: who, updatedAt: stamp })
    } else if (amount > 0 || note) {
      EXT.clientSalaries.push({ id, clientName, roleId, position, employeeId, amount, note, updatedBy: who, updatedAt: stamp })
    }
    touched++
  })
  if (typeof tpLog === 'function') {
    tpLog('PIC', 'GAJI KLIEN', `${who} memperbarui rincian alokasi gaji klien ${clientName} (${touched} posisi).`)
    tpSave()
  }
  extSave(); tpRefresh()
  toast(`Rincian gaji klien ${clientName} disimpan dan otomatis terakumulasi ke Data Karyawan.`)
}

function extGetClientProfile(clientName) {
  const cname = extNormClient(clientName)
  if (!EXT.clientProfiles || typeof EXT.clientProfiles !== 'object') EXT.clientProfiles = extSeedClientProfiles()
  if (!EXT.clientProfiles[cname]) {
    EXT.clientProfiles[cname] = {
      id: 'client-' + String(cname).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: cname,
      email: '',
      phone: '',
      wa_number: '',
      status: 'ACTIVE',
      service_scopes: ['Integrasi Penuh'],
      address: '',
      pic_contact: '',
      brand_notes: '',
      operational_details: '',
      payroll_budget: 0,
      payroll_acc_status: false,
      payroll_acc_by: '',
      payroll_acc_at: '',
    }
  }
  const pr = EXT.clientProfiles[cname]
  if (!pr.status) pr.status = 'ACTIVE'
  if (!pr.wa_number && pr.phone) pr.wa_number = pr.phone
  if (!Array.isArray(pr.service_scopes) || !pr.service_scopes.length) pr.service_scopes = ['Integrasi Penuh']
  return pr
}

function extSetClientScope(clientName, scope) {
  if (!extCan('clientManage')) return toast('Hanya Direktur (SUPER_ADMIN) yang dapat mengubah cakupan layanan klien.')
  const pr = extGetClientProfile(clientName)
  const cleanScope = extNormScope(scope)
  pr.service_scopes = [cleanScope]
  if (typeof tpLog === 'function') {
    tpLog('PIC', 'LINGKUP KLIEN', `${extWho()} mengatur lingkup integrasi klien ${pr.name} menjadi "${cleanScope}".`)
    tpSave()
  }
  extSave(); tpRefresh()
  toast(`Lingkup layanan klien ${pr.name} diubah ke "${cleanScope}".`)
}

function extDownloadProspectTemplate() {
  const rows = [
    ['Nama Klien', 'Email', 'Telepon', 'No. WhatsApp', 'Alamat', 'Kontak PIC', 'Lingkup Layanan', 'Catatan Klien'],
    ['Contoh Calon Klien', 'marketing@calonklien.id', '081234567890', '6281234567890', 'Jakarta Selatan', 'Dina Sari', 'Integrasi Penuh', 'Fokus konten video dan KOL'],
  ]
  extDl('templat-calon-klien-prospect.csv', '\uFEFF' + rows.map(extCsvLine).join('\n'))
}

function extOpenAddClientModal() {
  if (!extCan('clientManage')) return toast('Hanya Direktur (SUPER_ADMIN) yang dapat menambah profil klien baru.')
  const scopes = (typeof PortalSchema !== 'undefined' && PortalSchema.CLIENT_SCOPES) || ['Konten Saja', 'KOL Saja', 'Live Saja', 'Integrasi Penuh']
  tpOpen(`<h2 id="tp-ov-title">Tambah Klien Baru</h2>
    <p class="tp-hint" style="margin-bottom:.8rem">Tambahkan profil lengkap klien beserta status, nomor WhatsApp, lingkup integrasi, dan anggaran gaji awal.</p>
    <form class="tp-form" data-x-form="client-add">
      <div class="tp-field"><label for="xc-name">Nama Klien <span class="tp-req">(wajib)</span></label>
        <input id="xc-name" name="name" class="tp-input" required placeholder="Contoh: Kopi Nusantara"></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:.75rem">
        <div class="tp-field"><label for="xc-status">Status Klien</label>
          <select id="xc-status" name="status" class="tp-input">
            <option value="ACTIVE">Klien Aktif (ACTIVE)</option>
            <option value="PROSPECT">Calon Klien (PROSPECT)</option>
          </select></div>
        <div class="tp-field"><label for="xc-scope">Lingkup Layanan</label>
          <select id="xc-scope" name="service_scopes" class="tp-input">
            ${scopes.map((s) => `<option value="${esc(s)}" ${s === 'Integrasi Penuh' ? 'selected' : ''}>${esc(s)}</option>`).join('')}
          </select></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:.75rem">
        <div class="tp-field"><label for="xc-email">Email Klien</label>
          <input id="xc-email" name="email" type="email" class="tp-input" placeholder="kontak@klien.com"></div>
        <div class="tp-field"><label for="xc-phone">No. Telepon</label>
          <input id="xc-phone" name="phone" class="tp-input" placeholder="0812xxxxxxxx"></div>
        <div class="tp-field"><label for="xc-wa">No. WhatsApp (Fonnte)</label>
          <input id="xc-wa" name="wa_number" class="tp-input" placeholder="62812xxxxxxxx"></div>
      </div>
      <div class="tp-field"><label for="xc-addr">Alamat Klien</label>
        <input id="xc-addr" name="address" class="tp-input" placeholder="Jl. Contoh No. 12, Jakarta"></div>
      <div class="tp-field"><label for="xc-pic">Kontak PIC Klien</label>
        <input id="xc-pic" name="pic_contact" class="tp-input" placeholder="Nama PIC · No. Telepon"></div>
      <div class="tp-field"><label for="xc-budget">Alokasi Anggaran Gaji (Rp)</label>
        <input id="xc-budget" name="payroll_budget" type="number" min="0" step="50000" class="tp-input" value="0"></div>
      <div class="tp-field"><label for="xc-notes">Catatan Klien</label>
        <textarea id="xc-notes" name="brand_notes" rows="2" placeholder="Karakteristik produk, panduan visual, atau batas klaim."></textarea></div>
      <div class="tp-field"><label for="xc-ops">Detail Operasional</label>
        <textarea id="xc-ops" name="operational_details" rows="2" placeholder="Jadwal live, kuota konten bulanan, dll."></textarea></div>
      <div class="tp-form-actions">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
        <button type="submit" class="tp-btn tp-btn--primary">${ic('Check', 18)} Tambah Klien</button>
      </div>
    </form>`)
}

function extOpenClientProfileModal(clientName) {
  if (!extCan('clientManage')) return toast('Hanya Direktur (SUPER_ADMIN) yang dapat mengubah profil klien.')
  const pr = extGetClientProfile(clientName)
  const scopes = (typeof PortalSchema !== 'undefined' && PortalSchema.CLIENT_SCOPES) || ['Konten Saja', 'KOL Saja', 'Live Saja', 'Integrasi Penuh']
  const curScope = extNormScope(pr.service_scopes)
  tpOpen(`<h2 id="tp-ov-title">Profil Lengkap Klien · ${esc(pr.name)}</h2>
    <p class="tp-hint" style="margin-bottom:.8rem">Perbarui detail operasional, status, WhatsApp, dan cakupan layanan klien yang tersimpan di tabel <code>clients</code>.</p>
    <form class="tp-form" data-x-form="client-profile" data-client="${esc(pr.name)}">
      <div class="tp-field"><label for="xcp-name">Nama Klien <span class="tp-req">(wajib)</span></label>
        <input id="xcp-name" name="name" class="tp-input" required value="${esc(pr.name)}"></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:.75rem">
        <div class="tp-field"><label for="xcp-status">Status Klien</label>
          <select id="xcp-status" name="status" class="tp-input">
            <option value="ACTIVE" ${pr.status !== 'PROSPECT' ? 'selected' : ''}>Klien Aktif (ACTIVE)</option>
            <option value="PROSPECT" ${pr.status === 'PROSPECT' ? 'selected' : ''}>Calon Klien (PROSPECT)</option>
          </select></div>
        <div class="tp-field"><label for="xcp-scope">Lingkup Layanan</label>
          <select id="xcp-scope" name="service_scopes" class="tp-input">
            ${scopes.map((s) => `<option value="${esc(s)}" ${s === curScope ? 'selected' : ''}>${esc(s)}</option>`).join('')}
          </select></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:.75rem">
        <div class="tp-field"><label for="xcp-email">Email Klien</label>
          <input id="xcp-email" name="email" type="email" class="tp-input" value="${esc(pr.email || '')}" placeholder="kontak@klien.com"></div>
        <div class="tp-field"><label for="xcp-phone">No. Telepon</label>
          <input id="xcp-phone" name="phone" class="tp-input" value="${esc(pr.phone || '')}" placeholder="0812xxxxxxxx"></div>
        <div class="tp-field"><label for="xcp-wa">No. WhatsApp (Fonnte)</label>
          <input id="xcp-wa" name="wa_number" class="tp-input" value="${esc(pr.wa_number || pr.phone || '')}" placeholder="62812xxxxxxxx"></div>
      </div>
      <div class="tp-field"><label for="xcp-addr">Alamat</label>
        <input id="xcp-addr" name="address" class="tp-input" value="${esc(pr.address || '')}" placeholder="Alamat kantor/gudang klien"></div>
      <div class="tp-field"><label for="xcp-pic">Kontak PIC Klien</label>
        <input id="xcp-pic" name="pic_contact" class="tp-input" value="${esc(pr.pic_contact || '')}" placeholder="Nama PIC · No. WA/Telepon"></div>
      <div class="tp-field"><label for="xcp-bnotes">Catatan Klien (brand_notes)</label>
        <textarea id="xcp-bnotes" name="brand_notes" rows="3">${esc(pr.brand_notes || '')}</textarea></div>
      <div class="tp-field"><label for="xcp-ops">Detail Operasional (operational_details)</label>
        <textarea id="xcp-ops" name="operational_details" rows="3">${esc(pr.operational_details || '')}</textarea></div>
      <div class="tp-form-actions">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
        <button type="submit" class="tp-btn tp-btn--primary">${ic('Check', 18)} Simpan Profil Klien</button>
      </div>
    </form>`)
}

function extSaveClientBudget(clientName) {
  if (!extCan('payrollAcc')) return toast('Hanya Direktur (SUPER_ADMIN) yang dapat mengatur anggaran gaji klien.')
  const inp = document.getElementById('x-cli-budget-inp')
  const val = Math.max(0, Number(inp ? inp.value : 0) || 0)
  const pr = extGetClientProfile(clientName)
  pr.payroll_budget = val
  if (typeof tpLog === 'function') {
    tpLog('PIC', 'ANGGARAN KLIEN', `${extWho()} memperbarui anggaran gaji klien ${clientName} menjadi ${rp(val)}.`)
    tpSave()
  }
  extSave(); tpRefresh()
  toast(`Anggaran gaji klien ${clientName} disimpan (${rp(val)}).`)
}

function extToggleClientAcc(clientName) {
  if (!extCan('payrollAcc')) return toast('Persetujuan ACC anggaran gaji hanya oleh Direktur (SUPER_ADMIN).')
  const pr = extGetClientProfile(clientName)
  const inp = document.getElementById('x-cli-budget-inp')
  if (inp) pr.payroll_budget = Math.max(0, Number(inp.value) || 0)
  pr.payroll_acc_status = !pr.payroll_acc_status
  pr.payroll_acc_by = pr.payroll_acc_status ? extWho() : ''
  pr.payroll_acc_at = pr.payroll_acc_status ? tpNowStr() : ''
  if (typeof tpLog === 'function') {
    tpLog('PIC', 'ACC ANGGARAN', `${extWho()} ${pr.payroll_acc_status ? 'menyetujui (ACC)' : 'membatalkan ACC'} anggaran gaji klien ${clientName} (${rp(pr.payroll_budget)}).`)
    tpSave()
  }
  extSave(); tpRefresh()
  toast(pr.payroll_acc_status ? `Anggaran gaji klien ${clientName} telah di-ACC.` : `Status ACC anggaran gaji klien ${clientName} dibatalkan.`)
}

function extOpenAddClientPosModal(clientName) {
  if (!extCan('gajiInput')) return toast('Hak akses input gaji dipegang oleh Direktur / Manajer Operasional.')
  const empOpts = (EXT.employees || []).map((e) => `<option value="${esc(e.id)}">${esc(e.name)} (${esc(e.position)})</option>`).join('')
  tpOpen(`<h2 id="tp-ov-title">Tambah Posisi Gaji untuk ${esc(clientName)}</h2>
    <p class="tp-hint" style="margin-bottom:.8rem">Tambahkan alokasi gaji posisi tambahan pada klien ${esc(clientName)}. Nominal otomatis masuk ke rekap gaji karyawan terkait.</p>
    <form class="tp-form" data-x-form="client-pos-add" data-client="${esc(clientName)}">
      <div class="tp-field"><label for="xcp-pos">Nama Posisi <span class="tp-req">(wajib)</span></label>
        <input id="xcp-pos" name="position" class="tp-input" required placeholder="Contoh: Editor Video Tambahan / Host Cadangan"></div>
      <div class="tp-field"><label for="xcp-emp">Karyawan yang Handle</label>
        <select id="xcp-emp" name="employeeId" class="tp-input">${empOpts}</select></div>
      <div class="tp-field"><label for="xcp-amt">Alokasi Gaji (Rp) <span class="tp-req">(wajib)</span></label>
        <input id="xcp-amt" name="amount" type="number" min="0" class="tp-input" required value="500000"></div>
      <div class="tp-field"><label for="xcp-note">Keterangan (opsional)</label>
        <input id="xcp-note" name="note" class="tp-input" placeholder="Contoh: Tambahan produksi video campaign"></div>
      <div class="tp-form-actions">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
        <button type="submit" class="tp-btn tp-btn--primary">${ic('Check', 18)} Simpan Alokasi</button>
      </div>
    </form>`)
}

function extPanelData() {
  const can = extCan('dataImpor'), ds = EXT.data
  const canSalary = extCan('gajiInput')
  const last = EXT.sources.length ? EXT.sources[EXT.sources.length - 1].waktu : null
  const srcName = (id) => { const s = EXT.sources.find((x) => x.id === id); return s ? esc(s.file) + ' (' + esc(s.waktu) + ')' : 'Input manual' }
  const table = (arr, cols) => arr.slice(-20).reverse().map((r) => `<tr>${cols.map((c) => `<td>${esc(extCleanDash(r[c], 'Belum diisi'))}</td>`).join('')}<td class="tp-hint">${srcName(r._src)}</td></tr>`).join('')
    || '<tr><td colspan="5">Belum ada data.</td></tr>'

  const payroll = extComputePayroll()
  const clients = payroll.clients
  if (!EXT_UI.selectedClient || !clients.includes(EXT_UI.selectedClient)) {
    EXT_UI.selectedClient = clients[0] || 'Alto'
  }
  const selClient = EXT_UI.selectedClient
  const clientCards = clients.map((c) => {
    const info = payroll.byClient[c] || { total: 0, count: 0 }
    const pr = extGetClientProfile(c)
    const active = c === selClient
    const scopeTxt = extNormScope(pr.service_scopes)
    return `<button type="button" class="x-client-card${active ? ' is-on' : ''}" data-tp-act="x-cli-select" data-id="${esc(c)}" aria-pressed="${active}">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:.35rem;width:100%">
        <span class="x-client-name">${esc(c)}</span>
        <span class="tp-chip ${pr.status === 'PROSPECT' ? 'tp-chip--warn' : 'tp-chip--ok'}" style="font-size:.7rem;padding:.1rem .45rem">${pr.status === 'PROSPECT' ? 'PROSPECT' : 'AKTIF'}</span>
      </div>
      <span class="x-client-meta">${esc(scopeTxt)} · ${info.count} posisi</span>
      <strong class="x-client-amt">${rp(info.total)}</strong>
    </button>`
  }).join('')

  const selRows = extClientRows(selClient)
  const selTotal = selRows.reduce((a, r) => a + (Number(r.amount) || 0), 0)
  const employees = EXT.employees || []
  const salRowsHtml = selRows.map((r) => {
    const curEmp = extFindEmpForAlloc(r)
    const empSel = canSalary
      ? `<select class="tp-input x-emp-sel" data-cs-field="employeeId" aria-label="Karyawan untuk ${esc(r.position)}">
          <option value="">Belum dipilih</option>
          ${employees.map((e) => `<option value="${esc(e.id)}" ${curEmp && curEmp.id === e.id ? 'selected' : ''}>${esc(e.name)} (${esc(e.position)})</option>`).join('')}
        </select>`
      : `<strong>${esc(curEmp ? curEmp.name : 'Belum dipilih')}</strong>`
    const amtCell = canSalary
      ? `<input class="tp-input x-amt-in" type="number" min="0" step="50000" data-cs-field="amount" value="${Number(r.amount || 0)}" aria-label="Nominal gaji ${esc(r.position)}">`
      : `<strong>${rp(r.amount)}</strong>`
    const noteCell = canSalary
      ? `<input class="tp-input" type="text" data-cs-field="note" value="${esc(r.note || '')}" placeholder="Keterangan alokasi" aria-label="Catatan ${esc(r.position)}">`
      : `<span class="tp-hint">${esc(extCleanDash(r.note, 'Belum ada catatan'))}</span>`
    return `<tr data-cs-id="${esc(r.id)}" data-role-id="${esc(r.roleId || '')}" data-position="${esc(r.position)}">
      <td><strong>${esc(r.position)}</strong></td>
      <td>${empSel}</td>
      <td>${amtCell}</td>
      <td>${noteCell}</td>
    </tr>`
  }).join('')

  const isDirector = extCan('clientManage')
  const selProfile = extGetClientProfile(selClient)
  const curScope = extNormScope(selProfile.service_scopes)
  const scopesList = (typeof PortalSchema !== 'undefined' && PortalSchema.CLIENT_SCOPES) || ['Konten Saja', 'KOL Saja', 'Live Saja', 'Integrasi Penuh']
  const profileSectionHtml = isDirector ? `
    <div class="x-client-profile">
      <div class="x-client-profile-top">
        <div>
          <h3 class="tp-section-t">Profil Lengkap Klien · ${esc(selProfile.name)} <span class="tp-chip ${selProfile.status === 'PROSPECT' ? 'tp-chip--warn' : 'tp-chip--ok'}">${selProfile.status === 'PROSPECT' ? 'Calon Klien (PROSPECT)' : 'Klien Aktif'}</span></h3>
          <p class="tp-hint"><strong>Alamat:</strong> ${esc(extCleanDash(selProfile.address, 'Belum diisi'))} · <strong>Kontak PIC:</strong> ${esc(extCleanDash(selProfile.pic_contact, 'Belum diisi'))}</p>
          ${selProfile.email || selProfile.phone || selProfile.wa_number ? `<p class="tp-hint"><strong>Email:</strong> ${esc(extCleanDash(selProfile.email, 'Belum diisi'))} · <strong>WhatsApp:</strong> ${esc(extCleanDash(selProfile.wa_number || selProfile.phone, 'Belum diisi'))}</p>` : ''}
          <p class="tp-hint"><strong>Catatan Klien:</strong> ${esc(extCleanDash(selProfile.brand_notes, 'Belum diisi'))}</p>
          <p class="tp-hint"><strong>Detail Operasional:</strong> ${esc(extCleanDash(selProfile.operational_details, 'Belum diisi'))}</p>
        </div>
        <div class="tp-row-actions">
          <button type="button" class="tp-btn tp-btn--primary tp-btn--sm" data-tp-act="x-cli-invoice" data-id="${esc(selClient)}">${ic('FileText', 16)} Buat Invoice PDF &amp; Kirim WA</button>
          <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="x-cli-profile" data-id="${esc(selClient)}">${ic('Pencil', 16)} Edit Profil Klien</button>
        </div>
      </div>
      <div class="x-scope-bar">
        <span class="x-scope-label">Cakupan Layanan Terintegrasi:</span>
        <div class="tp-row-actions">
          ${scopesList.map((sc) => `<button type="button" class="tp-btn tp-btn--sm ${curScope === sc ? 'tp-btn--primary' : 'tp-btn--ghost'}" data-tp-act="x-cli-scope" data-id="${esc(selClient)}" data-scope="${esc(sc)}">${esc(sc)}</button>`).join('')}
        </div>
      </div>
      <div class="x-acc-bar">
        <div class="x-acc-field">
          <label for="x-cli-budget-inp">Alokasi Anggaran Gaji Karyawan Klien (Rp)</label>
          <input id="x-cli-budget-inp" type="number" min="0" step="50000" class="tp-input" value="${Number(selProfile.payroll_budget || 0)}" style="max-width:220px">
        </div>
        <div class="x-acc-actions">
          <span class="tp-chip ${selProfile.payroll_acc_status ? 'tp-chip--ok' : 'tp-chip--warn'}">${selProfile.payroll_acc_status ? ic('ShieldCheck', 15) + ' ACC Disetujui' : ic('Clock', 15) + ' Menunggu ACC'}</span>
          <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="x-cli-budget-save" data-id="${esc(selClient)}">${ic('Check', 16)} Simpan Anggaran</button>
          <button type="button" class="tp-btn ${selProfile.payroll_acc_status ? 'tp-btn--ghost' : 'tp-btn--ok'} tp-btn--sm" data-tp-act="x-cli-acc-toggle" data-id="${esc(selClient)}">${ic('ShieldCheck', 16)} ${selProfile.payroll_acc_status ? 'Batalkan ACC' : 'ACC Anggaran'}</button>
        </div>
      </div>
      ${selProfile.payroll_acc_status ? `<p class="tp-hint" style="margin-top:.35rem">Di-ACC oleh <strong>${esc(selProfile.payroll_acc_by || 'Direktur Utama')}</strong>${selProfile.payroll_acc_at ? ' (' + esc(selProfile.payroll_acc_at) + ')' : ''}.</p>` : ''}
    </div>` : ''

  const prospectClients = isDirector ? clients.map((c) => extGetClientProfile(c)).filter((p) => p.status === 'PROSPECT') : []
  const prospectSelMap = EXT_UI.prospectSelected || {}
  const selProspectCount = prospectClients.filter((p) => prospectSelMap[p.name]).length
  const prospectBlastHtml = isDirector && prospectClients.length ? `
    <div class="x-prospect-bar">
      <div class="x-prospect-bar-h">
        <div>
          <strong>Daftar Calon Klien (PROSPECT) · Blast WhatsApp Massal (${prospectClients.length})</strong>
          <p class="tp-hint">Centang calon klien yang dituju lalu kirim penawaran massal via Fonnte WhatsApp.</p>
        </div>
        <div class="tp-row-actions">
          <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="x-prospect-sel-all">${selProspectCount === prospectClients.length ? 'Batal Pilih Semua' : 'Pilih Semua Prospek'}</button>
          <button type="button" class="tp-btn tp-btn--ok tp-btn--sm" data-tp-act="x-prospect-blast">${ic('Send', 16)} Kirim WA Massal (Fonnte)${selProspectCount ? ` (${selProspectCount})` : ''}</button>
        </div>
      </div>
      <div class="x-prospect-list">
        ${prospectClients.map((p) => {
          const wa = p.wa_number || p.phone || ''
          return `<label class="x-prospect-chk">
            <input type="checkbox" data-x-prospect-chk="${esc(p.name)}" ${prospectSelMap[p.name] ? 'checked' : ''}>
            <span><strong>${esc(p.name)}</strong><small>${wa ? esc(wa) : 'Belum ada No. WA'}</small></span>
          </label>`
        }).join('')}
      </div>
    </div>` : ''

  const prospectImportHtml = isDirector ? `
    <div class="x-prospect-import">
      <div>
        <strong>Impor Massal Calon Klien (PROSPECT) via CSV / Excel</strong>
        <p class="tp-hint">Unggah daftar prospek (kolom: Nama Klien, Email, Telepon, No. WhatsApp, Alamat, Kontak PIC, Lingkup Layanan, Catatan Klien) untuk dimasukkan otomatis dengan status <code>PROSPECT</code>.</p>
      </div>
      <div class="tp-row-actions">
        <label class="tp-btn tp-btn--ghost tp-btn--sm" style="cursor:pointer">
          ${ic('FileUp', 16)} Pilih CSV / Excel Prospek
          <input type="file" accept=".csv,.xlsx,.xls" data-ext-file="prospect" style="display:none">
        </label>
        <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="x-prospect-tpl">${ic('Download', 16)} Templat CSV</button>
      </div>
    </div>` : ''

  return `
  <section class="tp-card" aria-label="Rincian gaji per klien">
    <div class="tp-head">
      <div>
        <h2 class="tp-h2">Data Klien &amp; Rincian Gaji per Posisi</h2>
        <p class="tp-sub">Klik salah satu klien di bawah untuk melihat profil, cakupan layanan, anggaran gaji, dan rincian alokasi gaji tiap posisi. Nilainya otomatis terakumulasi ke menu <strong>Gaji</strong> di halaman Data Karyawan.</p>
      </div>
      <div class="tp-row-actions">
        ${isDirector ? `<button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="x-cli-add">${ic('Plus', 16)} Tambah Klien</button>` : ''}
        ${extCan('empView') ? `<button type="button" class="tp-btn tp-btn--primary tp-btn--sm" data-tp-act="x-goto-gaji">${ic('Users', 16)} Rekap Gaji Otomatis</button>` : ''}
      </div>
    </div>
    ${prospectImportHtml}
    ${EXT_UI.imp && EXT_UI.imp.kind === 'prospect' ? extImpPreview() : ''}
    ${prospectBlastHtml}
    <div class="x-client-grid" role="group" aria-label="Pilih klien">${clientCards}</div>
    ${profileSectionHtml}
    <div class="x-client-detail" data-x-client-form="${esc(selClient)}">
      <div class="x-client-detail-h">
        <div>
          <h3 class="tp-section-t">Rincian Alokasi Gaji · Klien ${esc(selClient)}</h3>
          <p class="tp-hint">Total alokasi gaji untuk klien <strong>${esc(selClient)}</strong>: <strong>${rp(selTotal)}</strong> · ${selRows.filter((r) => Number(r.amount) > 0).length} posisi aktif.</p>
        </div>
        ${canSalary ? `<div class="tp-row-actions">
          <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="x-cli-pos-add" data-id="${esc(selClient)}">${ic('Plus', 16)} Tambah Posisi</button>
          <button type="button" class="tp-btn tp-btn--primary tp-btn--sm" data-tp-act="x-cli-sal-save" data-id="${esc(selClient)}">${ic('Check', 16)} Simpan Rincian Gaji</button>
        </div>` : `<span class="tp-hint">Input &amp; perubahan gaji dikelola oleh Direktur Utama.</span>`}
      </div>
      <div class="tp-table-wrap">
        <table class="tp-table">
          <thead><tr><th>Posisi / Jabatan</th><th>Karyawan yang Handle</th><th>Alokasi Gaji (Rp)</th><th>Keterangan</th></tr></thead>
          <tbody>${salRowsHtml}</tbody>
        </table>
      </div>
    </div>
  </section>`
}

function extPanelInfoClient() {
  const isSA = typeof tpIsSuperAdmin === 'function' ? tpIsSuperAdmin() : (!!TP_SESS && TP_SESS.id === 'direktur')
  const isCli = typeof tpIsKlien === 'function' && tpIsKlien()
  const isMc = !!TP_SESS && TP_SESS.id === 'pic_mc'
  if (!isSA && !isCli && !isMc) {
    return tpEmpty('Halaman Informasi Client dibatasi untuk Direktur Utama, PIC Marketing Communication, dan Klien terkait.')
  }
  const clients = extAllClients()
  const selClient = isCli
    ? extNormClient((TP_SESS && TP_SESS.brand) || '')
    : (clients.includes(extNormClient(EXT_UI.infoClient || '')) ? extNormClient(EXT_UI.infoClient) : (clients[0] || ''))
  if (!isCli && selClient) EXT_UI.infoClient = selClient
  const pr = selClient ? extGetClientProfile(selClient) : null
  const canEditData = isSA || isMc
  const agg = (window.PortalSchema && typeof window.PortalSchema.aggregateClientCrossModuleMetrics === 'function')
    ? window.PortalSchema.aggregateClientCrossModuleMetrics(typeof TP !== 'undefined' ? TP : {}, EXT, selClient || '__none__')
    : { postsCount: 0, videosCount: 0, totalViews: 0, liveSessionsCount: 0, liveOrders: 0, kolCampaignsCount: 0, kolDetailsCount: 0, scheduledCount: 0, incidentCount: 0, recommendationsCount: 0, monitoringCount: 0 }

  const ds = EXT.data || { rekomendasi: [], monitoring: [] }
  const matchCli = (row) => selClient && extNormClient(row && (row.klien || row.brand || row.client || '')).toLowerCase() === selClient.toLowerCase()
  const rekList = (Array.isArray(ds.rekomendasi) ? ds.rekomendasi : [])
    .map((r, i) => ({ ...r, _idx: i }))
    .filter(matchCli)
    .sort((a, b) => String(b.tanggal || '').localeCompare(String(a.tanggal || '')))
  const monList = (Array.isArray(ds.monitoring) ? ds.monitoring : [])
    .map((r, i) => ({ ...r, _idx: i }))
    .filter(matchCli)
    .sort((a, b) => String(b.tanggal || '').localeCompare(String(a.tanggal || '')))
  const today = extToday()

  return `
  <section class="tp-card" aria-label="Informasi Data Client">
    <div class="tp-head">
      <div>
        <h2 class="tp-h2">Informasi Client${selClient ? ' · ' + esc(selClient) : ''}</h2>
        <p class="tp-sub">Ringkasan informasi profil klien, metrik sinkron lintas modul, catatan rekomendasi, serta monitoring khusus untuk klien yang dipilih.</p>
      </div>
      <div class="tp-row-actions">
        ${!isCli ? `<label class="tp-field" style="margin:0;min-width:210px">
          <span class="tp-sr">Pilih klien</span>
          <select class="tp-input" data-x-filter="infoClient" aria-label="Pilih klien untuk Informasi Client">
            ${clients.map((c) => `<option value="${esc(c)}" ${c === selClient ? 'selected' : ''}>${esc(c)}</option>`).join('')}
          </select>
        </label>` : ''}
        ${isSA && selClient ? `<button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="x-cli-profile" data-id="${esc(selClient)}">${ic('Pencil', 16)} Ubah Profil</button>` : ''}
      </div>
    </div>
    ${pr ? `
    <div class="x-profile-card" style="margin-top:.85rem">
      <div class="x-profile-head">
        <div>
          <span class="tp-kicker" style="color:var(--ocean)">Profil &amp; Cakupan Layanan Klien</span>
          <h3 class="tp-section-t">${esc(pr.name)} ${pr.status === 'PROSPECT' ? '<span class="tp-chip tp-chip--warn">PROSPECT</span>' : '<span class="tp-chip tp-chip--ok">ACTIVE</span>'}</h3>
        </div>
        <div class="tp-row-actions">
          ${(pr.service_scopes || ['Integrasi Penuh']).map((s) => `<span class="tp-chip tp-chip--info">${esc(s)}</span>`).join('')}
        </div>
      </div>
      <dl class="tp-dl x-profile-dl">
        <div><dt>Email Kontak</dt><dd>${esc(pr.email || 'Belum diisi')}</dd></div>
        <div><dt>No. WhatsApp / Telepon</dt><dd>${esc(pr.wa_number || pr.phone || 'Belum diisi')}</dd></div>
        <div><dt>PIC Kontak Klien</dt><dd>${esc(pr.pic_contact || 'Belum diisi')}</dd></div>
        <div><dt>Alamat</dt><dd>${esc(pr.address || 'Belum diisi')}</dd></div>
        <div style="grid-column:1 / -1"><dt>Catatan Klien</dt><dd>${esc(pr.brand_notes || 'Belum ada catatan.')}</dd></div>
        <div style="grid-column:1 / -1"><dt>Rincian Operasional</dt><dd>${esc(pr.operational_details || 'Belum ada rincian operasional.')}</dd></div>
      </dl>
    </div>` : tpEmpty('Belum ada data klien terpilih.')}
    <div class="tp-stats-row" style="margin-top:1rem">
      <div class="tp-stat tp-stat--blue1"><span class="tp-stat-l">Laporan Konten</span><span class="tp-stat-v">${tpNum(agg.postsCount)}</span><span class="tp-stat-s">${tpCompact(agg.totalViews)} total views · ${tpNum(agg.videosCount)} video</span></div>
      <div class="tp-stat tp-stat--blue2"><span class="tp-stat-l">Laporan Live &amp; KOL</span><span class="tp-stat-v">${tpNum(agg.liveSessionsCount)} / ${tpNum(agg.kolCampaignsCount)}</span><span class="tp-stat-s">${tpNum(agg.liveOrders)} pesanan · ${tpNum(agg.kolDetailsCount)} KOL terdaftar</span></div>
      <div class="tp-stat tp-stat--blue3"><span class="tp-stat-l">Kalender &amp; Insiden</span><span class="tp-stat-v">${tpNum(agg.scheduledCount)} / ${tpNum(agg.incidentCount)}</span><span class="tp-stat-s">jadwal aktif &amp; tiket insiden</span></div>
      <div class="tp-stat tp-stat--blue1"><span class="tp-stat-l">Rekomendasi &amp; Monitoring</span><span class="tp-stat-v">${tpNum(agg.recommendationsCount)} / ${tpNum(agg.monitoringCount)}</span><span class="tp-stat-s">catatan &amp; baris metrik klien</span></div>
    </div>
  </section>

  <section class="tp-card" style="margin-top:1rem" aria-label="Rekomendasi Klien">
    <div class="tp-head">
      <div>
        <h3 class="tp-h2">Rekomendasi untuk ${esc(selClient || 'Klien')} (${tpNum(rekList.length)})</h3>
        <p class="tp-sub">Saran strategis dan rencana tindak lanjut khusus klien ini (tersinkron langsung dengan Supabase).</p>
      </div>
    </div>
    ${canEditData && selClient ? `
    <form class="tp-form" data-x-form="infocli-rek-add" data-client="${esc(selClient)}" style="margin:.65rem 0 1rem">
      <div style="display:grid;grid-template-columns:165px 1fr auto;gap:.65rem;align-items:end">
        <div class="tp-field" style="margin:0"><label for="ic-rek-tgl">Tanggal</label>
          <input id="ic-rek-tgl" name="tanggal" type="date" class="tp-input" required value="${today}"></div>
        <div class="tp-field" style="margin:0"><label for="ic-rek-txt">Isi Rekomendasi Klien <span class="tp-req">(wajib)</span></label>
          <input id="ic-rek-txt" name="rekomendasi" class="tp-input" required placeholder="Contoh: Tingkatkan live malam 19.00–21.00 untuk dorong konversi"></div>
        <button type="submit" class="tp-btn tp-btn--primary">${ic('Plus', 16)} Tambah Rekomendasi</button>
      </div>
    </form>` : ''}
    <div class="tp-table-wrap">
      <table class="tp-table">
        <thead><tr><th>Tanggal</th><th>Klien</th><th>Rekomendasi</th>${canEditData ? '<th>Aksi</th>' : ''}</tr></thead>
        <tbody>${rekList.length ? rekList.map((r) => `
          <tr>
            <td class="tabular-nums">${esc(r.tanggal || today)}</td>
            <td><strong>${esc(r.klien || selClient)}</strong></td>
            <td>${esc(r.rekomendasi)}</td>
            ${canEditData ? `<td><button type="button" class="tp-ib tp-ib--bad" data-tp-act="x-infocli-rek-del" data-id="${esc(r.id || '')}" data-idx="${r._idx}">${ic('Trash2', 14)}<span>Hapus</span></button></td>` : ''}
          </tr>`).join('') : `<tr><td colspan="${canEditData ? 4 : 3}">Belum ada rekomendasi untuk ${esc(selClient || 'klien ini')}.</td></tr>`}</tbody>
      </table>
    </div>
  </section>

  <section class="tp-card" style="margin-top:1rem" aria-label="Monitoring Klien">
    <div class="tp-head">
      <div>
        <h3 class="tp-h2">Monitoring Kinerja · ${esc(selClient || 'Klien')} (${tpNum(monList.length)})</h3>
        <p class="tp-sub">Pantauan indikator dan capaian khusus klien ini dari waktu ke waktu.</p>
      </div>
    </div>
    ${canEditData && selClient ? `
    <form class="tp-form" data-x-form="infocli-mon-add" data-client="${esc(selClient)}" style="margin:.65rem 0 1rem">
      <div style="display:grid;grid-template-columns:165px 1fr 160px auto;gap:.65rem;align-items:end">
        <div class="tp-field" style="margin:0"><label for="ic-mon-tgl">Tanggal</label>
          <input id="ic-mon-tgl" name="tanggal" type="date" class="tp-input" required value="${today}"></div>
        <div class="tp-field" style="margin:0"><label for="ic-mon-met">Nama Metrik <span class="tp-req">(wajib)</span></label>
          <input id="ic-mon-met" name="metrik" class="tp-input" required placeholder="Contoh: Engagement Rate IG / GMV Live"></div>
        <div class="tp-field" style="margin:0"><label for="ic-mon-val">Nilai <span class="tp-req">(wajib)</span></label>
          <input id="ic-mon-val" name="nilai" class="tp-input" required placeholder="Contoh: 4,8% atau 125"></div>
        <button type="submit" class="tp-btn tp-btn--primary">${ic('Plus', 16)} Tambah Monitoring</button>
      </div>
    </form>` : ''}
    <div class="tp-table-wrap">
      <table class="tp-table">
        <thead><tr><th>Tanggal</th><th>Klien</th><th>Metrik</th><th>Nilai</th>${canEditData ? '<th>Aksi</th>' : ''}</tr></thead>
        <tbody>${monList.length ? monList.map((r) => `
          <tr>
            <td class="tabular-nums">${esc(r.tanggal || today)}</td>
            <td><strong>${esc(r.klien || selClient)}</strong></td>
            <td>${esc(r.metrik)}</td>
            <td class="tabular-nums"><strong>${esc(r.nilai)}</strong></td>
            ${canEditData ? `<td><button type="button" class="tp-ib tp-ib--bad" data-tp-act="x-infocli-mon-del" data-id="${esc(r.id || '')}" data-idx="${r._idx}">${ic('Trash2', 14)}<span>Hapus</span></button></td>` : ''}
          </tr>`).join('') : `<tr><td colspan="${canEditData ? 5 : 4}">Belum ada data monitoring untuk ${esc(selClient || 'klien ini')}.</td></tr>`}</tbody>
      </table>
    </div>
  </section>

  ${canEditData ? `
  <section class="tp-card" style="margin-top:1rem" aria-label="Impor Ekspor Rekomendasi dan Monitoring">
    <div class="tp-head">
      <div>
        <h3 class="tp-h2" style="font-size:1.05rem">Impor / Ekspor Massal Rekomendasi &amp; Monitoring</h3>
        <p class="tp-sub">Unggah Excel/CSV atau hubungkan ke Google Sheets untuk mengisi data rekomendasi atau monitoring banyak klien sekaligus.</p>
      </div>
    </div>
    <div class="x-row">Jenis data: <select aria-label="Jenis data" data-x-filter="dsJenis">${Object.keys(EXT_DATA).map((k) => `<option value="${k}" ${EXT_UI.dsJenis === k ? 'selected' : ''}>${EXT_DATA[k].label}</option>`).join('')}</select>
      <input type="file" accept=".csv,.xlsx,.xls" data-ext-file="data" aria-label="Pilih berkas data klien">
      <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="x-gs-import" data-id="data">${ic('FileUp', 16)} Impor Google Sheets</button>
      <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="x-gs-export" data-id="data">${ic('FileSpreadsheet', 16)} Ekspor Google Sheets</button>
    </div>
    ${EXT_UI.imp && EXT_UI.imp.kind === 'data' ? extImpPreview() : ''}
  </section>` : ''}`
}

/* ---------- 3. Pembayaran & Pengeluaran (Direktur & Sekretaris) ---------- */
function extParseRp(val) {
  if (typeof PortalSchema !== 'undefined' && typeof PortalSchema.parseIdrAmount === 'function') {
    return PortalSchema.parseIdrAmount(val)
  }
  if (typeof val === 'number') return Number.isFinite(val) ? Math.max(0, Math.round(val)) : 0
  const raw = String(val || '').replace(/rp/gi, '').replace(/\s+/g, '').trim()
  if (!raw) return 0
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(raw)) return Math.max(0, Math.round(Number(raw.replace(/\./g, '').replace(',', '.')) || 0))
  const digits = raw.replace(/[^0-9]/g, '')
  return digits ? Math.max(0, Number(digits) || 0) : 0
}
function extCanFinance() {
  if (!TP_SESS) return false
  if (typeof tpIsSuperAdmin === 'function' && tpIsSuperAdmin()) return true
  if (typeof PortalSchema !== 'undefined' && typeof PortalSchema.isSecretary === 'function' && PortalSchema.isSecretary(TP_SESS)) return true
  return TP_SESS.id === 'direktur' || TP_SESS.id === 'sekretaris'
}
function extPayVisible(p) { return extCanFinance() || extCan('bayarPutus') || p.pengaju === (TP_SESS && TP_SESS.id) }
function extPayAdd() {
  if (!extCanFinance() && !extCan('bayarAjukan')) return toast('Menu Pembayaran khusus untuk Direktur Utama dan Sekretaris.')
  const penerima = $('#xp-pen').value.trim()
  const deskripsi = $('#xp-desc').value.trim()
  const kategori = ($('#xp-kat') && $('#xp-kat').value.trim()) || 'Operasional'
  const jenis = ($('#xp-jenis') && $('#xp-jenis').value) || 'pengeluaran'
  const nominal = extParseRp($('#xp-nom').value)
  const tanggal = $('#xp-tgl').value
  if (!penerima || !deskripsi || !(nominal > 0) || !extIsDate(tanggal)) return toast('Penerima, deskripsi, nominal (lebih dari Rp 0), dan tanggal wajib diisi.')
  const id = 'pay-' + Date.now().toString(36)
  const rec = {
    id,
    tanggal,
    penerima,
    deskripsi,
    kategori,
    jenis,
    nominal,
    status: 'diajukan',
    pengaju: TP_SESS.id,
    pengajuLabel: extWho(),
    created_by: (typeof tpCurrentEmail === 'function' ? tpCurrentEmail() : '') || TP_SESS.email || TP_SESS.id,
    log: [],
  }
  EXT.payments.push(rec)
  EXT.pay.push({ waktu: tpNowStr(), oleh: extWho(), peran: TP_SESS.id, id, penerima, dari: null, ke: 'diajukan' })
  if (window.SBDB && typeof window.SBDB.upsertFinanceRecord === 'function') {
    window.SBDB.upsertFinanceRecord(rec).catch(() => {})
  }
  if (typeof tpLog === 'function') { tpLog('PIC', 'PEMBAYARAN', `${extWho()} mencatat ${jenis} "${deskripsi}" untuk ${penerima} (${rp(nominal)}).`); tpSave() }
  extSave(); tpRefresh(); toast('Catatan pembayaran tersimpan (' + rp(nominal) + ').')
}
function extPaySet(id, to) {
  if (!extCanFinance() && !extCan('bayarPutus')) return toast('Hanya Direktur Utama atau Sekretaris yang dapat mengubah status pembayaran.')
  const p = EXT.payments.find((x) => x.id === id)
  if (!p || !(EXT_PAY_NEXT[p.status] || []).includes(to)) return
  p.log = p.log || []
  p.log.push({ waktu: tpNowStr(), oleh: extWho(), dari: p.status, ke: to })
  EXT.pay.push({ waktu: tpNowStr(), oleh: extWho(), peran: TP_SESS.id, id, penerima: p.penerima, dari: p.status, ke: to })
  p.status = to
  if (window.SBDB && typeof window.SBDB.upsertFinanceRecord === 'function') {
    window.SBDB.upsertFinanceRecord(p).catch(() => {})
  }
  extSave(); tpRefresh()
}
function extPayDelete(id) {
  if (!extCanFinance()) return toast('Akses ditolak.')
  const target = (EXT.payments || []).find((x) => x.id === id)
  if (!target) return
  tpConfirm(
    'Hapus catatan pembayaran ini?',
    `Baris pembayaran <strong>${esc(target.penerima)}</strong> (${esc(target.deskripsi)}) sebesar <strong>${rp(target.nominal)}</strong> akan dihapus dari daftar dan Supabase.`,
    'Ya, hapus',
    async () => {
      EXT.payments = (EXT.payments || []).filter((x) => x.id !== id)
      EXT.pay.push({ waktu: tpNowStr(), oleh: extWho(), peran: TP_SESS.id, id, penerima: target.penerima, dari: target.status, ke: 'dihapus' })
      if (window.SBDB && typeof window.SBDB.deleteFinanceRecord === 'function') {
        await window.SBDB.deleteFinanceRecord(id).catch(() => {})
      }
      if (typeof tpLog === 'function') { tpLog('PIC', 'HAPUS PEMBAYARAN', `${extWho()} menghapus pembayaran "${target.penerima}" (${rp(target.nominal)}).`); tpSave() }
      extSave(); tpRefresh(); toast('Catatan pembayaran dihapus.')
    },
    'bad'
  )
}
async function extPayExportExcel() {
  if (!extCanFinance()) return
  const periodF = EXT_UI.payPeriode || ''
  const stF = EXT_UI.payStatus || 'ALL'
  const rows = (EXT.payments || [])
    .filter(extPayVisible)
    .filter((p) => (!periodF || String(p.tanggal || '').startsWith(periodF)) && (stF === 'ALL' || p.status === stF))
    .map((p) => ({
      Tanggal: p.tanggal || '',
      Jenis: p.jenis || 'pengeluaran',
      Kategori: p.kategori || 'Operasional',
      Penerima: p.penerima || '',
      Deskripsi: p.deskripsi || '',
      'Nominal (Angka)': Number(p.nominal || 0),
      'Nominal (IDR)': rp(p.nominal || 0),
      'Diajukan Oleh': p.pengajuLabel || '',
      Status: EXT_PAY[p.status] || p.status || '',
    }))
  if (!rows.length) return toast('Belum ada data pembayaran yang cocok untuk diunduh.')
  await extXlsxOut(`rekap-pembayaran-${periodF || extToday()}.xlsx`, rows, ['Tanggal', 'Jenis', 'Kategori', 'Penerima', 'Deskripsi', 'Nominal (Angka)', 'Nominal (IDR)', 'Diajukan Oleh', 'Status'])
  if (typeof tpLog === 'function') { tpLog('PIC', 'EKSPOR PEMBAYARAN', `${extWho()} mengunduh Rekap Excel Pembayaran (${rows.length} baris).`); tpSave() }
  toast('Rekap Excel Pembayaran berhasil diunduh.')
}
function extPanelBayar() {
  if (!extCanFinance()) {
    return tpEmpty('Menu Pembayaran hanya dapat diakses oleh Direktur Utama (SUPER_ADMIN) dan Sekretaris.')
  }
  const sub = `<div class="x-row">
    <button type="button" class="tp-btn ${EXT_UI.pay === 'daftar' ? 'tp-btn--primary' : 'tp-btn--ghost'} tp-btn--sm" data-tp-act="x-pay-tab" data-id="daftar">Daftar Pembayaran</button>
    <button type="button" class="tp-btn ${EXT_UI.pay === 'riwayat' ? 'tp-btn--primary' : 'tp-btn--ghost'} tp-btn--sm" data-tp-act="x-pay-tab" data-id="riwayat">Riwayat Perubahan</button>
    <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="x-pay-excel">${ic('Download', 16)} Download Rekap Excel</button>
  </div>`
  if (EXT_UI.pay === 'riwayat') {
    const rows = EXT.pay.slice().reverse().filter((l) => extCanFinance() || extCan('bayarPutus') || (EXT.payments.find((p) => p.id === l.id) || {}).pengaju === TP_SESS.id)
    return `<section class="tp-card"><div class="tp-head"><div><h2 class="tp-h2">Pembayaran &amp; Pengeluaran</h2><p class="tp-sub">Riwayat audit pencatatan dan perubahan status pembayaran.</p></div></div>${sub}
      <div class="tp-table-wrap"><table class="tp-table"><thead><tr><th>Waktu</th><th>Penerima</th><th>Oleh</th><th>Perubahan</th></tr></thead><tbody>
      ${rows.map((l) => `<tr><td>${esc(l.waktu)}</td><td>${esc(l.penerima)}</td><td>${esc(l.oleh)}</td><td>${l.dari ? esc(EXT_PAY[l.dari] || l.dari) + ' &rarr; ' : ''}${esc(EXT_PAY[l.ke] || l.ke)}</td></tr>`).join('') || '<tr><td colspan="4">Belum ada riwayat.</td></tr>'}
      </tbody></table></div></section>`
  }
  const periodF = EXT_UI.payPeriode || ''
  const stF = EXT_UI.payStatus || 'ALL'
  const list = EXT.payments
    .filter(extPayVisible)
    .filter((p) => (!periodF || String(p.tanggal || '').startsWith(periodF)) && (stF === 'ALL' || p.status === stF))
    .slice()
    .reverse()
  const totalFiltered = list.reduce((sum, p) => sum + extParseRp(p.nominal), 0)
  const totalPaid = list.filter((p) => p.status === 'dibayar').reduce((sum, p) => sum + extParseRp(p.nominal), 0)
  return `
  <section class="tp-card">
    <div class="tp-head">
      <div>
        <h2 class="tp-h2">Pembayaran &amp; Pengeluaran</h2>
        <p class="tp-sub">Dikelola oleh Direktur Utama &amp; Sekretaris, tersinkronisasi langsung dengan Supabase (<code>finance_records</code>).</p>
      </div>
      <div class="tp-row-actions">
        <span class="tp-chip tp-chip--info tabular-nums">Total Daftar: ${rp(totalFiltered)}</span>
        <span class="tp-chip tp-chip--ok tabular-nums">Sudah Dibayar: ${rp(totalPaid)}</span>
      </div>
    </div>
    ${sub}
    <div class="x-row">
      <label>Bulan <input type="month" class="tp-input" style="width:auto" value="${esc(periodF)}" data-x-filter="payPeriode"></label>
      <label>Status <select class="tp-input" style="width:auto" data-x-filter="payStatus">
        <option value="ALL" ${stF === 'ALL' ? 'selected' : ''}>Semua status</option>
        ${Object.entries(EXT_PAY).map(([k, v]) => `<option value="${esc(k)}" ${stF === k ? 'selected' : ''}>${esc(v)}</option>`).join('')}
      </select></label>
      ${periodF || stF !== 'ALL' ? `<button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="x-pay-reset">Reset Filter</button>` : ''}
    </div>
    <div class="tp-table-wrap"><table class="tp-table"><thead><tr><th>Tanggal</th><th>Penerima</th><th>Kategori &amp; Deskripsi</th><th>Nominal</th><th>Oleh</th><th>Status</th><th>Aksi</th></tr></thead><tbody>
    ${list.map((p) => `<tr>
      <td class="tabular-nums">${esc(p.tanggal)}</td>
      <td><strong>${esc(p.penerima)}</strong></td>
      <td><span class="tp-chip tp-chip--mute">${esc(p.kategori || 'Operasional')}</span> ${esc(p.deskripsi)}</td>
      <td class="tabular-nums"><strong>${rp(extParseRp(p.nominal))}</strong></td>
      <td>${esc(p.pengajuLabel || 'Tim')}</td>
      <td><span class="tp-chip ${p.status === 'dibayar' ? 'tp-chip--ok' : p.status === 'ditolak' ? 'tp-chip--bad' : p.status === 'disetujui' ? 'tp-chip--info' : 'tp-chip--warn'}">${esc(EXT_PAY[p.status] || p.status)}</span></td>
      <td><div class="tp-row-actions tp-actions--tight">
        ${EXT_PAY_NEXT[p.status] ? EXT_PAY_NEXT[p.status].map((to) => `<button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="x-pay-set" data-id="${esc(p.id)}" data-to="${to}">${{ disetujui: 'Setujui', ditolak: 'Tolak', dibayar: 'Tandai Dibayar' }[to]}</button>`).join('') : ''}
        <button type="button" class="tp-ib tp-ib--bad" data-tp-act="x-pay-del" data-id="${esc(p.id)}" title="Hapus pembayaran">${ic('Trash2', 14)}<span>Hapus</span></button>
      </div></td></tr>`).join('')
      || '<tr><td colspan="7">Belum ada catatan pembayaran.</td></tr>'}</tbody></table></div>
  </section>
  <section class="tp-card"><h3 class="tp-h2" style="font-size:1.05rem;margin-bottom:.3rem">Catat / Ajukan Pembayaran Baru</h3>
    <p class="tp-hint" style="margin-bottom:.85rem">Masukkan nominal angka penuh atau format ribuan (mis. <code>1500000</code> atau <code>1.500.000</code>). Otomatis disimpan dalam Rupiah (Rp).</p>
    <div style="display:grid;gap:.75rem;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));align-items:end">
      <label class="tp-field" style="margin:0"><span>Penerima / Vendor</span><input id="xp-pen" class="tp-input" placeholder="Nama penerima atau vendor"></label>
      <label class="tp-field" style="margin:0"><span>Kategori</span><input id="xp-kat" class="tp-input" placeholder="KOL / Operasional / Sewa" value="Operasional"></label>
      <label class="tp-field" style="margin:0"><span>Deskripsi Pembayaran</span><input id="xp-desc" class="tp-input" placeholder="Keterangan transaksi"></label>
      <label class="tp-field" style="margin:0"><span>Nominal (Rp)</span><input id="xp-nom" class="tp-input tabular-nums" type="text" inputmode="numeric" placeholder="Contoh: 1.500.000"></label>
      <label class="tp-field" style="margin:0"><span>Tanggal</span><input id="xp-tgl" class="tp-input" type="date" value="${extToday()}"></label>
      <div><button type="button" class="tp-btn tp-btn--primary" style="width:100%" data-tp-act="x-pay-add">${ic('Plus', 16)} Simpan Pembayaran</button></div>
    </div>
  </section>`
}
const extToday = () => new Date().toISOString().slice(0, 10)

/* ---------- 4. PPh 21 & keuangan ---------- */
function extPphReady(c) { return c.pengurang !== '' && c.brackets.every((b) => b.bawah !== '' && b.tarif !== '' && !isNaN(Number(b.bawah)) && !isNaN(Number(b.tarif))) }
function extPphHitung(c, gross) {
  const pengurang = Number(c.pengurang), kena = Math.max(0, gross - pengurang)
  const br = c.brackets.map((b) => ({ lo: Number(b.bawah), hi: b.atas === '' ? Infinity : Number(b.atas), rate: Number(b.tarif) / 100 })).sort((a, b) => a.lo - b.lo)
  let pajak = 0; const rinci = []
  for (const b of br) { const bagian = Math.max(0, Math.min(kena, b.hi) - b.lo); if (bagian > 0) { const t = bagian * b.rate; pajak += t; rinci.push({ bagian, rate: b.rate, t }) } }
  return { gross, pengurang, kena, pajak, rinci }
}
function extCfg(kind, i, field, value) {
  if (!extCan('pphUbah')) return toast('Hanya Direktur Utama atau Sekretaris yang bisa mengubah konfigurasi.')
  const c = EXT.pph
  if (kind === 'b') c.brackets[i][field] = value.trim()
  else if (kind === 'p') c.pengurang = value.trim()
  else c[field] = value.trim()
  c.versi++; c.verif = { status: 'belum', oleh: '', kapan: '' }
  c.log.push({ waktu: tpNowStr(), oleh: extWho(), ket: 'ubah ' + kind + ' ' + field + ' ' + i })
  extSave(); tpRefresh()
}
function extPphVerify() {
  if (!extCan('pphVerif')) return
  if (!extPphReady(EXT.pph)) return toast('Lengkapi tarif, batas, dan parameter pengurang terlebih dahulu.')
  EXT.pph.verif = { status: 'terverifikasi', oleh: extWho(), kapan: tpNowStr() }
  EXT.pph.log.push({ waktu: tpNowStr(), oleh: extWho(), ket: 'verifikasi versi ' + EXT.pph.versi })
  extSave(); tpRefresh()
}
function extPphCalc() {
  const gross = Number($('#xg-gross').value), c = EXT.pph
  if (!(gross >= 0)) return toast('Masukkan bruto bulanan yang valid.')
  if (!extPphReady(c) || c.verif.status !== 'terverifikasi') { EXT_UI.calc = { error: 'Penghitungan belum aktif: akuntan harus mengisi seluruh parameter dan Direktur memverifikasinya.' } }
  else EXT_UI.calc = { ...extPphHitung(c, gross), versi: c.versi }
  tpRefresh()
}
function extKeuAdd() {
  const t = $('#xk-tgl').value, j = $('#xk-jenis').value, k = $('#xk-kat').value.trim(), n = extParseRp($('#xk-nom').value), ket = $('#xk-ket').value.trim()
  if (!extIsDate(t) || !k || !(n > 0)) return toast('Tanggal, kategori, dan nominal (lebih dari Rp 0) wajib diisi.')
  const id = 'keu-' + Date.now().toString(36)
  const rec = { id, tanggal: t, jenis: j, kategori: k, nominal: n, ket }
  EXT.keu.push(rec)
  if (window.SBDB && typeof window.SBDB.upsertFinanceRecord === 'function') {
    window.SBDB.upsertFinanceRecord({ id, tanggal: t, jenis: j, kategori: k, penerima: k, deskripsi: ket || k, nominal: n, status: 'dibayar', pengajuLabel: extWho() }).catch(() => {})
  }
  extSave(); tpRefresh()
}
function extKeuDel(idx) {
  const target = EXT.keu[idx]
  if (!target) return
  tpConfirm('Hapus baris keuangan?', `Hapus catatan ${esc(target.kategori)} sebesar ${rp(target.nominal)}?`, 'Ya, hapus', async () => {
    EXT.keu.splice(idx, 1)
    if (target.id && window.SBDB && typeof window.SBDB.deleteFinanceRecord === 'function') {
      await window.SBDB.deleteFinanceRecord(target.id).catch(() => {})
    }
    extSave(); tpRefresh(); toast('Catatan keuangan dihapus.')
  }, 'bad')
}
function extPphExport() {
  const c = EXT.pph, p = EXT_UI.periode
  const keu = EXT.keu.filter((x) => !p || x.tanggal.startsWith(p))
  const lines = [
    ['Dokumen', 'Rekap PPh 21 dan laporan keuangan (PROTOTIPE)'],
    ['Periode data', p || 'semua periode'],
    ['Versi konfigurasi', c.versi],
    ['Status verifikasi', c.verif.status === 'terverifikasi' ? 'Diverifikasi ' + c.verif.oleh + ' (' + c.verif.kapan + ')' : 'BELUM DIVERIFIKASI'],
    ['Catatan', 'Bukan laporan resmi. Wajib diverifikasi akuntan atau pihak berwenang sebelum dipakai.'],
    [],
    ['Lapisan', 'Batas bawah', 'Batas atas', 'Tarif (%)'],
    ...c.brackets.map((b, i) => ['Lapisan ' + (i + 1), b.bawah, b.atas, b.tarif]),
    ['Parameter pengurang', c.pengurang || '(belum diisi)'],
    ['Dasar hukum', c.dasar || '(belum diisi akuntan)'],
    ['Berlaku mulai', c.berlaku || '(belum diisi akuntan)'],
    [],
    ['Tanggal', 'Jenis', 'Kategori', 'Nominal', 'Keterangan'],
    ...keu.map((x) => [x.tanggal, x.jenis, x.kategori, x.nominal, x.ket]),
  ]
  extDl('rekap-pph-keuangan' + (p ? '-' + p : '') + '.csv', '\uFEFF' + lines.map(extCsvLine).join('\n'))
}
function extPanelPph() {
  if (!extCanFinance()) {
    return tpEmpty('Menu PPh 21 & Keuangan dibatasi khusus untuk Direktur Utama dan Sekretaris.')
  }
  const c = EXT.pph, edit = extCan('pphUbah'), dis = edit ? '' : 'disabled', v = c.verif
  const statusTxt = v.status === 'terverifikasi' ? `<span class="x-badge x-s-terunggah">${ic('Check', 14)} Terverifikasi ${esc(v.oleh)}, ${esc(v.kapan)}</span>` : `<span class="x-badge x-s-perlu_diperbarui">${ic('AlertTriangle', 14)} BELUM DIVERIFIKASI AKUNTAN</span>`
  const keu = EXT.keu.map((x, idx) => ({ ...x, _idx: idx })).filter((x) => !EXT_UI.periode || x.tanggal.startsWith(EXT_UI.periode))
  const tIn = keu.filter((x) => x.jenis === 'pemasukan').reduce((s, x) => s + extParseRp(x.nominal), 0)
  const tOut = keu.filter((x) => x.jenis === 'pengeluaran').reduce((s, x) => s + extParseRp(x.nominal), 0)
  const r = EXT_UI.calc
  return `<section class="tp-card"><h2 class="tp-h2">Konfigurasi PPh 21</h2>
    <p class="tp-hint">Tarif, batas, dan parameter diatur oleh Direktur Utama atau Sekretaris. Setiap perubahan menaikkan versi dan mengembalikan status ke belum diverifikasi. Versi ${c.versi} ${statusTxt}</p>
    <div class="tp-table-wrap"><table class="tp-table"><thead><tr><th>Lapisan</th><th>Batas bawah (Rp)</th><th>Batas atas (Rp)</th><th>Tarif (%)</th></tr></thead><tbody>
    ${c.brackets.map((b, i) => `<tr><td>Lapisan ${i + 1}</td>
      <td><input ${dis} value="${esc(b.bawah)}" placeholder="belum diisi" data-x-cfg="b:${i}:bawah"></td>
      <td><input ${dis} value="${esc(b.atas)}" placeholder="kosong = tanpa batas" data-x-cfg="b:${i}:atas"></td>
      <td><input ${dis} value="${esc(b.tarif)}" placeholder="belum diisi" data-x-cfg="b:${i}:tarif"></td></tr>`).join('')}</tbody></table></div>
    <div class="x-row">Parameter pengurang: <input ${dis} value="${esc(c.pengurang)}" placeholder="belum diisi akuntan" data-x-cfg="p:0:pengurang">
      Dasar hukum: <input ${dis} value="${esc(c.dasar)}" placeholder="belum diisi akuntan" data-x-cfg="m:0:dasar">
      Berlaku mulai: <input ${dis} type="date" value="${esc(c.berlaku)}" data-x-cfg="m:0:berlaku"></div>
    ${extCan('pphVerif') ? `<button type="button" class="tp-btn tp-btn--ghost" data-tp-act="x-pph-verif">Tandai terverifikasi (pihak berwenang)</button>` : ''}
    ${!edit ? '<p class="tp-hint">Pengubahan konfigurasi hanya untuk Direktur Utama atau Sekretaris.</p>' : ''}</section>
  <section class="tp-card"><h2 class="tp-h2">Hitung PPh 21 (simulasi)</h2>
    <div class="x-row">Bruto bulanan (Rp): <input id="xg-gross" type="text" inputmode="numeric"><button type="button" class="tp-btn tp-btn--primary" data-tp-act="x-pph-calc">Hitung</button></div>
    ${r ? (r.error ? `<p><strong>${esc(r.error)}</strong></p>` : `<p>Versi konfigurasi ${r.versi}. Bruto ${rp(r.gross)}, pengurang ${rp(r.pengurang)}, penghasilan kena pajak ${rp(r.kena)}.</p>
      <div class="tp-table-wrap"><table class="tp-table"><thead><tr><th>Bagian</th><th>Tarif</th><th>PPh</th></tr></thead><tbody>${r.rinci.map((x) => `<tr><td>${rp(x.bagian)}</td><td>${(x.rate * 100).toFixed(2)}%</td><td>${rp(x.t)}</td></tr>`).join('')}</tbody></table></div>
      <p><strong>Total PPh 21: ${rp(r.pajak)}</strong> <span class="x-badge x-s-perlu_diperbarui">Belum diverifikasi akuntan. Bukan angka resmi.</span></p>`) : ''}</section>
  <section class="tp-card"><h2 class="tp-h2">Laporan keuangan</h2>
    <div class="x-row">Periode: <input type="month" value="${esc(EXT_UI.periode)}" data-x-filter="periode"> <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="x-pph-all">Semua</button>
      <button type="button" class="tp-btn tp-btn--primary" data-tp-act="x-pph-export">${ic('Download', 16)} Ekspor rekap (CSV)</button>
      <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="x-gs-export" data-id="pph">${ic('FileSpreadsheet', 16)} Ekspor Google Sheets</button></div>
    <p>Pemasukan: <strong>${rp(tIn)}</strong> &nbsp; Pengeluaran: <strong>${rp(tOut)}</strong> &nbsp; Selisih: <strong>${rp(tIn - tOut)}</strong></p>
    <div class="tp-table-wrap"><table class="tp-table"><thead><tr><th>Tanggal</th><th>Jenis</th><th>Kategori</th><th>Nominal</th><th>Keterangan</th><th>Aksi</th></tr></thead><tbody>
    ${keu.map((x) => `<tr><td>${esc(x.tanggal)}</td><td>${esc(x.jenis)}</td><td>${esc(x.kategori)}</td><td class="tabular-nums">${rp(extParseRp(x.nominal))}</td><td>${esc(x.ket)}</td><td><button type="button" class="tp-ib tp-ib--bad" data-tp-act="x-keu-del" data-id="${x._idx}">${ic('Trash2', 14)}<span>Hapus</span></button></td></tr>`).join('') || '<tr><td colspan="6">Belum ada data.</td></tr>'}</tbody></table></div>
    <div class="x-row"><input id="xk-tgl" type="date" value="${extToday()}"><select id="xk-jenis"><option value="pemasukan">Pemasukan</option><option value="pengeluaran">Pengeluaran</option></select>
      <input id="xk-kat" placeholder="Kategori"><input id="xk-nom" type="text" inputmode="numeric" placeholder="Nominal (Rp)"><input id="xk-ket" placeholder="Keterangan"><button type="button" class="tp-btn tp-btn--primary" data-tp-act="x-keu-add">Simpan</button></div></section>`
}
const rp = (n) => {
  if (typeof PortalSchema !== 'undefined' && typeof PortalSchema.formatIdrCurrency === 'function') {
    return PortalSchema.formatIdrCurrency(n)
  }
  const clean = extParseRp(n)
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(clean)
}

/* ---------- 5. Surat & Excel ---------- */
async function extXlsxOut(name, rows, headers) {
  const X = await tpXlsx()
  const ws = X.utils.json_to_sheet(rows, { header: headers })
  const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, 'Data'); X.writeFile(wb, name)
}
function extTemplate() { const def = EXT_LETTERS[EXT_UI.letter]; extXlsxOut('templat-' + EXT_UI.letter + '.xlsx', [], def.cols.map((c) => c[0])) }
function extLetterExport() {
  const t = EXT_UI.letter, def = EXT_LETTERS[t]
  const headers = [...def.cols.map((c) => c[0]), 'diubahOleh', 'diubahPada']
  extXlsxOut(t + '-' + extToday() + '.xlsx', EXT.letters[t], headers)
}
function extLetterPdf(btnEl) {
  const t = EXT_UI.letter, def = EXT_LETTERS[t], list = EXT.letters[t]
  const hdr = def.cols.map((c) => c[0])
  const today = extToday()
  const fname = `rekap-${t}-${today}.pdf`
  const payload = {
    kind: 'letter',
    filename: fname,
    title: `REKAP ${def.label.toUpperCase()}`,
    docNumber: `REKAP/${t.toUpperCase()}/${today.replace(/-/g, '')}`,
    issuedDate: typeof tpDayLong === 'function' ? tpDayLong(today) : today,
    blocks: [
      { type: 'p', text: `Rekapitulasi resmi daftar ${def.label} yang tercatat pada Portal Transparansi Muda Group per ${typeof tpDayLong === 'function' ? tpDayLong(today) : today}. Total data: ${list.length} entri.` },
    ],
    tableHead: ['No', ...hdr],
    tableRows: list.length
      ? list.map((r, i) => [i + 1, ...hdr.map((h) => extCleanDash(r[h], ''))])
      : [['', ...hdr.map((_, idx) => (idx === 0 ? 'Belum ada data tercatat' : ''))]],
    signatures: ['Manajer Operasional, Muda Group', 'Direktur Utama'],
  }
  if (typeof tpDownloadPdf === 'function') return tpDownloadPdf(payload, fname, btnEl)
  return toast('Fitur unduh PDF belum tersedia.')
}
function extLetterCommit() {
  const p = EXT_UI.imp; if (!p || !extCan('suratImpor')) return toast('Hanya Direktur Utama atau Sekretaris yang bisa mengimpor surat.')
  const def = EXT_LETTERS[p.type], list = EXT.letters[p.type], who = extWho(), stamp = tpNowStr()
  const dupValid = p.rows.some((r) => r.dup && !r.errors.length)
  if (EXT_UI.dupMode === 'perbarui' && dupValid && !EXT_UI.dupOk) return toast('Centang konfirmasi pembaruan terlebih dahulu.')
  let added = 0, updated = 0, skipped = 0
  for (const r of p.rows) {
    if (r.errors.length) { skipped++; continue }
    const rec = { ...r.data, diubahOleh: who, diubahPada: stamp }
    if (r.dup) {
      if (EXT_UI.dupMode === 'lewati') { skipped++; continue }
      if (EXT_UI.dupMode === 'perbarui') {
        const { riwayat, ...prev } = r.dup
        r.dup.riwayat = [...(riwayat || []), { waktu: stamp, oleh: who, sebelum: prev }]
        Object.assign(r.dup, rec); updated++; continue
      }
      rec[def.key] = rec[def.key] + '-B' + Date.now().toString(36) + r.no
    }
    list.push(rec); added++
  }
  EXT_UI.imp = null; extSave(); tpRefresh()
  toast(`Ditambah ${added}, diperbarui ${updated}, dilewati ${skipped}.`)
}
function extPanelSurat() {
  if (!extCanFinance()) {
    return tpEmpty('Menu Surat & Spreadsheet dibatasi khusus untuk Direktur Utama dan Sekretaris.')
  }
  const t = EXT_UI.letter, def = EXT_LETTERS[t], list = EXT.letters[t]
  const hdr = def.cols.map((c) => c[0])
  return `<section class="tp-card"><h2 class="tp-h2">Surat &amp; Spreadsheet</h2>
    <div class="x-row">Jenis: <select aria-label="Jenis surat" data-x-filter="letter">${Object.keys(EXT_LETTERS).map((k) => `<option value="${k}" ${k === t ? 'selected' : ''}>${EXT_LETTERS[k].label}</option>`).join('')}</select>
      <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="x-tpl">Unduh templat Excel</button>
      <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="x-letter-export">${ic('Download', 16)} Ekspor data (Excel)</button>
      <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="x-gs-export" data-id="letter">${ic('FileSpreadsheet', 16)} Ekspor Google Sheets</button>
      <button type="button" class="tp-btn tp-btn--primary" data-tp-act="x-letter-pdf">${ic('Download', 16)} Unduh Rekap Surat (PDF)</button>
      ${extCan('suratImpor') ? `<input type="file" accept=".xlsx,.xls,.csv" data-ext-file="letter" aria-label="Pilih berkas surat"><button type="button" class="tp-btn tp-btn--ghost" data-tp-act="x-gs-import" data-id="letter">${ic('FileUp', 16)} Impor Google Sheets</button>` : '<span class="tp-hint">Impor hanya untuk Direktur Utama dan Sekretaris.</span>'}</div>
    <p class="tp-hint">Kolom: ${hdr.join(', ')}. Format tanggal YYYY-MM-DD. Data tidak ditimpa tanpa konfirmasi.</p></section>
  ${extImpPreview()}
  <section class="tp-card"><div class="tp-table-wrap"><table class="tp-table"><thead><tr>${hdr.map((h) => `<th>${h}</th>`).join('')}<th>Diubah</th></tr></thead><tbody>
    ${list.map((r) => `<tr>${hdr.map((h) => `<td>${esc(extCleanDash(r[h], ''))}</td>`).join('')}<td class="tp-hint">${esc(extCleanDash(r.diubahOleh, 'Tim Portal'))}<br>${esc(extCleanDash(r.diubahPada, ''))}</td></tr>`).join('') || `<tr><td colspan="${hdr.length + 1}">Belum ada data.</td></tr>`}
  </tbody></table></div></section>`
}

/* ---------- Google Sheets untuk Data Klien, PPh 21 & Surat ---------- */
function extRowsFromMatrix(m) {
  const hdr = (m[0] || []).map((h) => String(h).trim().toLowerCase().replace(/\s+/g, '_'))
  const rows = m.slice(1).filter((r) => Array.isArray(r) && r.some((x) => String(x).trim() !== '')).map((r) => {
    const o = {}
    hdr.forEach((h, i) => { o[h] = String(r[i] ?? '').trim() })
    return o
  })
  return { hdr, rows }
}

function extGsImport(kind) {
  if (kind === 'data' && !extCan('dataImpor')) return toast('Jabatan Anda tidak bisa mengimpor data klien.')
  if (kind === 'letter' && !extCan('suratImpor')) return toast('Hanya Direktur Utama atau Sekretaris yang bisa mengimpor surat.')
  const type = kind === 'data' ? EXT_UI.dsJenis : EXT_UI.letter
  const def = kind === 'data' ? EXT_DATA[type] : EXT_LETTERS[type]
  const colsTxt = def.cols.map((c) => c[0]).join(', ')
  tpOpenGSheetsImport({
    title: `Impor ${def.label} dari Google Sheets`,
    helpText: `Pastikan baris pertama pada tab Google Sheet memuat kolom: ${colsTxt}.`,
    onRows: ({ spreadsheetTitle, sheetTitle, values }) => {
      tpCloseOverlay(true)
      const { hdr, rows } = extRowsFromMatrix(values || [])
      const missing = def.cols.filter(([k, req]) => req && !hdr.includes(k)).map(([k]) => k)
      const keyField = kind === 'letter' ? def.key : null
      const existing = kind === 'letter' ? EXT.letters[type] : null
      EXT_UI.imp = {
        kind,
        type,
        file: `Google Sheets: ${spreadsheetTitle} (${sheetTitle})`,
        time: tpNowStr(),
        missing,
        total: rows.length,
        rows: missing.length ? [] : extValidate(rows, def.cols, def.cross || null, keyField, existing),
      }
      EXT_UI.dupMode = 'lewati'
      EXT_UI.dupOk = false
      tpRefresh()
      toast(`Berhasil membaca ${rows.length} baris dari Google Sheets. Tinjau pratinjau sebelum menyimpan.`)
    },
  })
}

function extGsExport(kind) {
  const today = extToday()
  if (kind === 'data') {
    const rekCols = EXT_DATA.rekomendasi.cols.map((c) => c[0])
    const monCols = EXT_DATA.monitoring.cols.map((c) => c[0])
    const sheets = [
      ['Rekomendasi Klien', [rekCols, ...EXT.data.rekomendasi.map((r) => rekCols.map((c) => r[c] ?? ''))]],
      ['Monitoring Klien', [monCols, ...EXT.data.monitoring.map((r) => monCols.map((c) => r[c] ?? ''))]],
    ]
    return tpOpenGSheetsExport({
      title: 'Ekspor Data Klien ke Google Sheets',
      defaultSpreadsheetTitle: `Data Klien - Muda Group (${today})`,
      sheets,
      onComplete: (res) => {
        tpLog('PIC', 'GOOGLE SHEETS', `Mengekspor Data Klien ke Google Sheets "${res.title || res.spreadsheetId}".`)
        tpSave()
      },
    })
  }
  if (kind === 'pph') {
    const c = EXT.pph
    const p = EXT_UI.periode
    const keu = EXT.keu.filter((x) => !p || x.tanggal.startsWith(p))
    const rekapAoa = [
      ['Dokumen', 'Rekap PPh 21 dan Laporan Keuangan (Prototipe)'],
      ['Periode data', p || 'Semua periode'],
      ['Versi konfigurasi', c.versi],
      ['Status verifikasi', c.verif.status === 'terverifikasi' ? 'Diverifikasi ' + c.verif.oleh + ' (' + c.verif.kapan + ')' : 'BELUM DIVERIFIKASI'],
      [],
      ['Lapisan', 'Batas bawah', 'Batas atas', 'Tarif (%)'],
      ...c.brackets.map((b, i) => ['Lapisan ' + (i + 1), b.bawah, b.atas, b.tarif]),
      ['Parameter pengurang', c.pengurang || '(belum diisi)'],
      ['Dasar hukum', c.dasar || '(belum diisi akuntan)'],
      ['Berlaku mulai', c.berlaku || '(belum diisi akuntan)'],
    ]
    const keuAoa = [
      ['Tanggal', 'Jenis', 'Kategori', 'Nominal', 'Keterangan'],
      ...keu.map((x) => [x.tanggal, x.jenis, x.kategori, x.nominal, x.ket]),
    ]
    return tpOpenGSheetsExport({
      title: 'Ekspor Rekap PPh 21 & Keuangan ke Google Sheets',
      defaultSpreadsheetTitle: `Rekap PPh 21 & Keuangan${p ? ' ' + p : ''} - Muda Group`,
      sheets: [['Konfigurasi PPh 21', rekapAoa], ['Laporan Keuangan', keuAoa]],
      onComplete: (res) => {
        tpLog('PIC', 'GOOGLE SHEETS', `Mengekspor Rekap PPh 21 & Keuangan ke Google Sheets "${res.title || res.spreadsheetId}".`)
        tpSave()
      },
    })
  }
  const t = EXT_UI.letter
  const def = EXT_LETTERS[t]
  const headers = [...def.cols.map((c) => c[0]), 'diubahOleh', 'diubahPada']
  const aoa = [headers, ...EXT.letters[t].map((r) => headers.map((h) => r[h] ?? ''))]
  return tpOpenGSheetsExport({
    title: `Ekspor ${def.label} ke Google Sheets`,
    defaultSpreadsheetTitle: `${def.label} - Muda Group (${today})`,
    sheets: [[def.label, aoa]],
    onComplete: (res) => {
      tpLog('PIC', 'GOOGLE SHEETS', `Mengekspor ${def.label} ke Google Sheets "${res.title || res.spreadsheetId}".`)
      tpSave()
    },
  })
}

/* ---------- 6. Data PIC / Karyawan & Rekap Gaji Otomatis ---------- */
function extSaveEmpInline(empId) {
  if (!extCan('empEdit')) return toast('Hanya Direktur Utama atau Sekretaris yang dapat memperbarui data karyawan.')
  const emp = (EXT.employees || []).find((e) => e.id === empId)
  if (!emp) return
  const tr = document.querySelector(`tr[data-emp-row="${empId}"]`)
  if (!tr) return
  const nameInp = tr.querySelector('[data-emp-field="name"]')
  const posInp = tr.querySelector('[data-emp-field="position"]')
  const stSel = tr.querySelector('[data-emp-field="status"]')
  const newName = nameInp ? nameInp.value.trim() : emp.name
  const newPos = posInp ? posInp.value.trim() : emp.position
  if (!newName) return toast('Nama karyawan wajib diisi.')
  emp.name = newName
  if (newPos) emp.position = newPos
  if (stSel) emp.status = stSel.value
  emp.updatedBy = extWho()
  emp.updatedAt = tpNowStr()
  if (typeof tpLog === 'function') {
    tpLog('PIC', 'DATA KARYAWAN', `${extWho()} memperbarui PIC posisi ${emp.position} menjadi ${emp.name}.`)
    tpSave()
  }
  extSave(); tpRefresh()
  toast(`Data ${emp.position} (${emp.name}) diperbarui.`)
}

function extOpenEmpModal(empId) {
  if (!extCan('empEdit')) return toast('Hanya Direktur Utama atau Sekretaris yang dapat mengelola data karyawan.')
  const emp = empId ? (EXT.employees || []).find((e) => e.id === empId) : null
  const roleOpts = EXT_POSITIONS.map((p) => `<option value="${esc(p.roleId)}" ${emp && emp.roleId === p.roleId ? 'selected' : ''}>${esc(p.position)}</option>`).join('')
  tpOpen(`<h2 id="tp-ov-title">${emp ? 'Ubah Data Karyawan' : 'Tambah Karyawan / Posisi Baru'}</h2>
    <p class="tp-hint" style="margin-bottom:.8rem">Perbarui nama karyawan yang handle posisi ini. Perubahan nama otomatis tersinkron ke Rincian Gaji per Klien dan Rekap Gaji.</p>
    <form class="tp-form" data-x-form="emp-save" data-id="${esc(emp ? emp.id : '')}">
      <div class="tp-field"><label for="xe-name">Nama Karyawan yang Handle <span class="tp-req">(wajib)</span></label>
        <input id="xe-name" name="name" class="tp-input" required value="${esc(emp ? emp.name : '')}" placeholder="Contoh: Raka Pratama"></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:.75rem">
        <div class="tp-field"><label for="xe-pos">Posisi / Jabatan <span class="tp-req">(wajib)</span></label>
          <input id="xe-pos" name="position" class="tp-input" required value="${esc(emp ? emp.position : '')}" placeholder="Contoh: Talent Video"></div>
        <div class="tp-field"><label for="xe-role">Kelompok Peran</label>
          <select id="xe-role" name="roleId" class="tp-input">${roleOpts}<option value="lainnya" ${emp && !EXT_POSITIONS.some((p) => p.roleId === emp.roleId) ? 'selected' : ''}>Posisi Lainnya</option></select></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:.75rem">
        <div class="tp-field"><label for="xe-user">Username Portal (opsional)</label>
          <input id="xe-user" name="username" class="tp-input" value="${esc(emp ? emp.username || '' : '')}" placeholder="mis. dinda@talentvideo"></div>
        <div class="tp-field"><label for="xe-phone">No. HP</label>
          <input id="xe-phone" name="phone" class="tp-input" value="${esc(emp ? emp.phone || '' : '')}" placeholder="0812xxxxxxxx"></div>
        <div class="tp-field"><label for="xe-wa">No. WhatsApp (Fonnte WA Gaji)</label>
          <input id="xe-wa" name="wa_number" class="tp-input" value="${esc(emp ? (emp.wa_number || emp.phone || '') : '')}" placeholder="62812xxxxxxxx"></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:.75rem">
        <div class="tp-field"><label for="xe-status">Status</label>
          <select id="xe-status" name="status" class="tp-input">
            <option value="Aktif" ${!emp || emp.status === 'Aktif' ? 'selected' : ''}>Aktif</option>
            <option value="Nonaktif" ${emp && emp.status === 'Nonaktif' ? 'selected' : ''}>Nonaktif</option>
          </select></div>
        <div class="tp-field"><label for="xe-base">Gaji Pokok / Tambahan (Rp)</label>
          <input id="xe-base" name="baseSalary" type="number" min="0" step="50000" class="tp-input" value="${Number(emp ? emp.baseSalary || 0 : 0)}"></div>
      </div>
      <div class="tp-field"><label for="xe-note">Catatan (opsional)</label>
        <textarea id="xe-note" name="note" rows="2" class="tp-input">${esc(emp ? emp.note || '' : '')}</textarea></div>
      <div class="tp-form-actions">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
        <button type="submit" class="tp-btn tp-btn--primary">${ic('Check', 18)} Simpan Karyawan</button>
      </div>
    </form>`)
}

function extDeleteEmp(empId) {
  if (!extCan('empEdit')) return
  const emp = (EXT.employees || []).find((e) => e.id === empId)
  if (!emp) return
  if (emp.id.startsWith('emp-')) return toast('Posisi inti perusahaan tidak dihapus; ubah nama karyawan yang handle atau ubah status menjadi Nonaktif.')
  tpConfirm('Hapus karyawan ini?', `Data karyawan <strong>"${esc(emp.name)}"</strong> (${esc(emp.position)}) akan dihapus dari daftar.`, 'Ya, hapus', () => {
    EXT.employees = EXT.employees.filter((e) => e.id !== empId)
    extSave(); tpRefresh(); toast('Karyawan dihapus.')
  }, 'bad')
}

function extOpenGajiInputModal(defaultEmpId) {
  if (!extCan('gajiInput')) return toast('Hak akses input/pembuatan data gaji hanya untuk pimpinan berwenang (Direktur / Manajer Operasional).')
  const emps = EXT.employees || []
  const clients = extAllClients()
  const selEmp = emps.find((e) => e.id === defaultEmpId) || emps[0]
  tpOpen(`<h2 id="tp-ov-title">Input / Buat Data Gaji Karyawan</h2>
    <p class="tp-hint" style="margin-bottom:.8rem">Input alokasi gaji dari klien tertentu atau perbarui gaji pokok/tambahan karyawan. Data dari setiap klien langsung terakumulasi otomatis ke rekap gaji.</p>
    <form class="tp-form" data-x-form="gaji-input">
      <div class="tp-field"><label for="xg-emp">Pilih Karyawan <span class="tp-req">(wajib)</span></label>
        <select id="xg-emp" name="employeeId" class="tp-input">${emps.map((e) => `<option value="${esc(e.id)}" ${selEmp && selEmp.id === e.id ? 'selected' : ''}>${esc(e.name)} · ${esc(e.position)}</option>`).join('')}</select></div>
      <div class="tp-field"><label for="xg-mode">Sumber / Jenis Input Gaji</label>
        <select id="xg-mode" name="mode" class="tp-input">
          <option value="client">Alokasi Gaji dari Klien (otomatis masuk Rekap &amp; Data Klien)</option>
          <option value="base">Gaji Pokok / Tambahan Tetap Karyawan</option>
        </select></div>
      <div class="tp-field"><label for="xg-client">Nama Klien (untuk alokasi per klien)</label>
        <select id="xg-client" name="clientName" class="tp-input">${clients.map((c) => `<option value="${esc(c)}" ${EXT_UI.selectedClient === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
      <div class="tp-field"><label for="xg-amt">Nominal (Rp) <span class="tp-req">(wajib)</span></label>
        <input id="xg-amt" name="amount" type="number" min="0" step="50000" class="tp-input" required value="${Number(selEmp ? selEmp.baseSalary || 0 : 1000000)}"></div>
      <div class="tp-field"><label for="xg-note">Catatan (opsional)</label>
        <input id="xg-note" name="note" class="tp-input" placeholder="Contoh: Fee produksi video / bonus performa"></div>
      <div class="tp-form-actions">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
        <button type="submit" class="tp-btn tp-btn--primary">${ic('Check', 18)} Simpan Data Gaji</button>
      </div>
    </form>`)
}

function extGajiExportExcel() {
  const payroll = extComputePayroll()
  const rows = payroll.byEmp.map((r, i) => ({
    No: i + 1,
    Nama: r.emp.name,
    Posisi: r.emp.position,
    Status: r.emp.status || 'Aktif',
    'Rincian Per Klien': r.clientBreakdown.map((b) => `${b.clientName}: ${rp(b.amount)}`).join('; ') || 'Belum ada alokasi',
    'Subtotal Klien (Rp)': r.clientTotal,
    'Gaji Pokok/Tambahan (Rp)': r.baseSalary,
    'Total Gaji Otomatis (Rp)': r.totalSalary,
  }))
  extXlsxOut(`rekap-gaji-karyawan-${extToday()}.xlsx`, rows, ['No', 'Nama', 'Posisi', 'Status', 'Rincian Per Klien', 'Subtotal Klien (Rp)', 'Gaji Pokok/Tambahan (Rp)', 'Total Gaji Otomatis (Rp)'])
}

function extGajiExportGs() {
  const payroll = extComputePayroll()
  const empHeader = ['No', 'Nama Karyawan', 'Posisi', 'Status', 'Rincian Per Klien', 'Subtotal Klien', 'Gaji Pokok/Tambahan', 'Total Gaji']
  const empRows = payroll.byEmp.map((r, i) => [
    i + 1,
    r.emp.name,
    r.emp.position,
    r.emp.status || 'Aktif',
    r.clientBreakdown.map((b) => `${b.clientName}: ${rp(b.amount)}`).join(' | ') || 'Belum ada alokasi',
    r.clientTotal,
    r.baseSalary,
    r.totalSalary,
  ])
  const cliHeader = ['Klien', 'Posisi', 'Karyawan', 'Nominal (Rp)', 'Keterangan']
  const cliRows = (EXT.clientSalaries || []).map((s) => {
    const e = extFindEmpForAlloc(s)
    return [s.clientName, s.position, e ? e.name : 'Belum dipilih', Number(s.amount || 0), s.note || '']
  })
  tpOpenGSheetsExport({
    title: 'Ekspor Rekap Gaji Karyawan ke Google Sheets',
    defaultSpreadsheetTitle: `Rekap Gaji Karyawan · Muda Group (${extToday()})`,
    sheets: [['Rekap Gaji Otomatis', [empHeader, ...empRows]], ['Rincian Gaji per Klien', [cliHeader, ...cliRows]]],
    onComplete: (res) => {
      tpLog('PIC', 'GOOGLE SHEETS', `Mengekspor Rekap Gaji Karyawan ke Google Sheets "${res.title || res.spreadsheetId}".`)
      tpSave()
    },
  })
}

function extGajiExportPdf(btnEl) {
  const payroll = extComputePayroll()
  const today = extToday()
  const fname = `rekap-gaji-karyawan-${today}.pdf`
  const activeSig = typeof tpResolveActiveSignature === 'function' ? tpResolveActiveSignature('__auto__') : null
  const payload = {
    kind: 'letter',
    filename: fname,
    title: 'REKAPITULASI GAJI KARYAWAN & PIC (OTOMATIS PER KLIEN)',
    docNumber: `GAJI/MG/${today.replace(/-/g, '')}`,
    issuedDate: typeof tpDayLong === 'function' ? tpDayLong(today) : today,
    blocks: [
      { type: 'p', text: `Rekapitulasi otomatis gaji karyawan Muda Group berdasarkan akumulasi rincian alokasi gaji per klien dan gaji pokok/tambahan. Total pengeluaran gaji: ${rp(payroll.totals.grandTotal)} (${payroll.totals.activeEmployees} karyawan aktif).` },
    ],
    tableHead: ['No', 'Nama', 'Posisi', 'Rincian Klien', 'Subtotal Klien', 'Gaji Pokok', 'Total Gaji'],
    tableRows: payroll.byEmp.map((r, i) => [
      i + 1,
      r.emp.name,
      r.emp.position,
      r.clientBreakdown.map((b) => `${b.clientName}: ${rp(b.amount)}`).join(', ') || 'Belum ada alokasi',
      rp(r.clientTotal),
      rp(r.baseSalary),
      rp(r.totalSalary),
    ]),
    signatures: ['Manajer Operasional, Muda Group', 'Direktur Utama'],
    signature: activeSig ? {
      id: activeSig.id,
      label: activeSig.label || 'TTD Digital',
      signer_name: activeSig.signer_name || 'Direktur Utama',
      signer_role: activeSig.signer_role || '',
      data_url: activeSig.signature_data_url,
    } : null,
  }
  if (typeof tpDownloadPdf === 'function') return tpDownloadPdf(payload, fname, btnEl)
  return toast('Fitur unduh PDF belum tersedia.')
}

function extBuildEmpPayrollMsg(r, tplOverride) {
  const tpl = tplOverride
    || (typeof TP_UI !== 'undefined' && TP_UI.fonnteStatus && TP_UI.fonnteStatus.waPayrollTemplate)
    || (typeof PortalSchema !== 'undefined' && PortalSchema.DEFAULT_WA_PAYROLL_TEMPLATE)
    || ''
  const data = {
    nama: r.emp.name,
    posisi: r.emp.position,
    gajiPokok: r.baseSalary,
    subtotalKlien: r.clientTotal,
    total: r.totalSalary,
    clientPays: (r.clientBreakdown || []).map((b) => ({ client: b.clientName, amount: b.amount })),
  }
  return typeof PortalSchema !== 'undefined' && typeof PortalSchema.formatPayrollWaMessage === 'function'
    ? PortalSchema.formatPayrollWaMessage(tpl, data)
    : `Slip Gaji ${data.nama} (${data.posisi}): ${rp(data.total)}`
}

function extOpenClientInvoiceModal(clientName) {
  if (!extCan('clientManage')) return toast('Hanya Direktur (SUPER_ADMIN) yang dapat membuat invoice klien.')
  const pr = extGetClientProfile(clientName)
  const salTotal = extClientRows(clientName).reduce((a, r) => a + (Number(r.amount) || 0), 0)
  const defAmt = Number(pr.payroll_budget || 0) || salTotal || 0
  const today = extToday()
  const due = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
  const invNo = `INV/${today.slice(0, 7).replace('-', '')}/${String(clientName || 'KLIEN').toUpperCase().replace(/[^A-Z0-9]+/g, '').slice(0, 6)}`
  tpOpen(`<h2 id="tp-ov-title">Buat Invoice PDF &amp; Kirim WA · ${esc(pr.name)}</h2>
    <p class="tp-hint" style="margin-bottom:.8rem">Buat berkas PDF Invoice resmi di server dan kirimkan tautannya langsung ke WhatsApp klien via Fonnte.</p>
    <form class="tp-form" data-x-form="client-invoice" data-client="${esc(pr.name)}">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:.75rem">
        <div class="tp-field"><label for="xi-no">Nomor Invoice <span class="tp-req">(wajib)</span></label>
          <input id="xi-no" name="invoiceNo" class="tp-input" required value="${esc(invNo)}"></div>
        <div class="tp-field"><label for="xi-period">Periode Tagihan</label>
          <input id="xi-period" name="period" class="tp-input" value="${esc(today.slice(0, 7))}" placeholder="Contoh: 2026-12"></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:.75rem">
        <div class="tp-field"><label for="xi-svc">Nama Layanan / Paket</label>
          <input id="xi-svc" name="serviceLabel" class="tp-input" required value="${esc('Jasa Pengelolaan Media & Operasional (' + extNormScope(pr.service_scopes) + ')')}"></div>
        <div class="tp-field"><label for="xi-amt">Total Tagihan (Rp) <span class="tp-req">(wajib)</span></label>
          <input id="xi-amt" name="amount" type="number" min="1" step="50000" class="tp-input" required value="${defAmt}"></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:.75rem">
        <div class="tp-field"><label for="xi-due">Jatuh Tempo</label>
          <input id="xi-due" name="dueDate" type="date" class="tp-input" value="${due}"></div>
        <div class="tp-field"><label for="xi-wa">No. WhatsApp Klien (opsional, untuk kirim otomatis)</label>
          <input id="xi-wa" name="waNumber" class="tp-input" value="${esc(pr.wa_number || pr.phone || '')}" placeholder="62812xxxxxxxx"></div>
      </div>
      <div class="tp-field"><label for="xi-notes">Catatan / Instruksi Transfer</label>
        <textarea id="xi-notes" name="notes" rows="2" class="tp-input" placeholder="Rekening transfer atau catatan tambahan"></textarea></div>
      <label class="tp-check" style="margin:.2rem 0"><input type="checkbox" name="sendWa" checked> <span>Kirim tautan PDF Invoice ke WhatsApp klien via Fonnte setelah dibuat</span></label>
      <div id="xi-result"></div>
      <div class="tp-form-actions">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Tutup</button>
        <button type="submit" class="tp-btn tp-btn--primary">${ic('FileText', 16)} Generate Invoice PDF</button>
      </div>
    </form>`)
}

function extOpenProspectBlastModal() {
  if (!extCan('clientManage')) return toast('Hanya Direktur (SUPER_ADMIN) yang dapat mengirim blast WhatsApp.')
  const all = extAllClients().map((c) => extGetClientProfile(c)).filter((p) => p.status === 'PROSPECT')
  const selMap = EXT_UI.prospectSelected || {}
  const picked = all.filter((p) => selMap[p.name])
  const targets = picked.length ? picked : all
  if (!targets.length) return toast('Belum ada calon klien (PROSPECT) untuk dikirim pesan.')
  const validTargets = targets.filter((p) => !!(p.wa_number || p.phone))
  tpOpen(`<h2 id="tp-ov-title">Blast WhatsApp Massal Calon Klien (Fonnte)</h2>
    <p class="tp-hint" style="margin-bottom:.75rem">Mengirim pesan penawaran personal ke <strong>${validTargets.length}</strong> calon klien yang memiliki No. WhatsApp (dari ${targets.length} dipilih). Gunakan <code>{nama}</code> untuk menyisipkan nama klien otomatis.</p>
    <form class="tp-form" data-x-form="prospect-blast-send">
      <div class="tp-field"><label for="xpb-msg">Pesan Penawaran WhatsApp <span class="tp-req">(wajib)</span></label>
        <textarea id="xpb-msg" name="message" rows="5" class="tp-input" required>Halo tim {nama}, salam hangat dari Muda Group! Kami siap membantu pengelolaan konten kreatif, live commerce, dan kampanye KOL untuk meningkatkan performa bisnis {nama}. Balas pesan ini bila berkenan menjadwalkan diskusi singkat minggu ini.</textarea></div>
      <p class="tp-hint">Penerima (${validTargets.length}): ${validTargets.slice(0, 8).map((p) => `${esc(p.name)} (${esc(p.wa_number || p.phone)})`).join(', ') || 'Belum ada nomor WhatsApp valid'}${validTargets.length > 8 ? '...' : ''}</p>
      <div class="tp-form-actions">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
        <button type="submit" class="tp-btn tp-btn--ok" ${validTargets.length ? '' : 'disabled'}>${ic('Send', 16)} Kirim Blast WA (${validTargets.length})</button>
      </div>
    </form>`)
}

function extOpenGajiBlastModal() {
  if (!extCan('empView')) return toast('Hanya Direktur (SUPER_ADMIN) yang dapat mengirim rekap gaji WhatsApp.')
  const payroll = extComputePayroll()
  const selMap = EXT_UI.gajiSelected || {}
  const picked = payroll.byEmp.filter((r) => selMap[r.emp.id])
  const targets = picked.length ? picked : payroll.byEmp
  const withWa = targets.filter((r) => !!(r.emp.wa_number || r.emp.phone))
  if (!withWa.length) return toast('Isi No. WhatsApp pada karyawan di Data Karyawan terlebih dahulu.')
  tpOpen(`<h2 id="tp-ov-title">Blast Slip Gaji via Fonnte WhatsApp</h2>
    <p class="tp-hint" style="margin-bottom:.75rem">Setiap karyawan menerima rincian gaji masing-masing (Gaji Pokok + rincian per Klien + Total Otomatis). Siap dikirim ke <strong>${withWa.length}</strong> karyawan bernomor WhatsApp.</p>
    <form class="tp-form" data-x-form="gaji-blast-send">
      <div class="tp-field"><label for="xgb-tpl">Template Pesan Slip Gaji</label>
        <textarea id="xgb-tpl" name="template" rows="6" class="tp-input" required>${esc((typeof TP_UI !== 'undefined' && TP_UI.fonnteStatus && TP_UI.fonnteStatus.waPayrollTemplate) || (typeof PortalSchema !== 'undefined' ? PortalSchema.DEFAULT_WA_PAYROLL_TEMPLATE : ''))}</textarea></div>
      <p class="tp-hint">Penerima (${withWa.length}): ${withWa.map((r) => `${esc(r.emp.name)} (${esc(r.emp.wa_number || r.emp.phone)})`).join(', ')}</p>
      <div class="tp-form-actions">
        <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Batal</button>
        <button type="submit" class="tp-btn tp-btn--ok">${ic('Send', 16)} Blast Slip Gaji (${withWa.length})</button>
      </div>
    </form>`)
}

async function extSendGajiWaOne(empId, btnEl) {
  if (!extCan('empView')) return
  const payroll = extComputePayroll()
  const r = payroll.byEmp.find((x) => x.emp.id === empId)
  if (!r) return
  const waRaw = r.emp.wa_number || r.emp.phone || ''
  const target = typeof PortalSchema !== 'undefined' && typeof PortalSchema.normalizeWaNumber === 'function'
    ? PortalSchema.normalizeWaNumber(waRaw)
    : waRaw
  if (!target) {
    toast(`Nomor WhatsApp ${r.emp.name} belum diisi. Edit detail karyawan untuk menambahkan No. WhatsApp.`)
    return extOpenEmpModal(r.emp.id)
  }
  const message = extBuildEmpPayrollMsg(r)
  if (btnEl) btnEl.disabled = true
  try {
    const hdrs = Object.assign({ 'Content-Type': 'application/json' }, window.SBDB && typeof window.SBDB.buildAuthHeaders === 'function' ? window.SBDB.buildAuthHeaders() : {})
    const res = await fetch('/api/fonnte/send', { method: 'POST', headers: hdrs, body: JSON.stringify({ target, message }) })
    const d = await res.json().catch(() => ({}))
    if (!res.ok || !d.ok) return toast((d && d.error) || 'Gagal mengirim WA Gaji.')
    if (typeof tpLog === 'function') { tpLog('PIC', 'WA GAJI FONNTE', `Mengirim rincian gaji ${r.emp.name} ke WA ${d.target || target}.`); tpSave() }
    toast(`Slip gaji ${r.emp.name} terkirim ke WhatsApp ${d.target || target}.`)
  } catch (e) {
    toast('Gagal menghubungi server Fonnte.')
  } finally {
    if (btnEl) btnEl.disabled = false
  }
}

function extPanelKaryawan() {
  if (!extCanFinance()) {
    return tpEmpty('Menu Data Karyawan & Gaji dibatasi khusus untuk Direktur Utama dan Sekretaris.')
  }
  const canEdit = extCan('empEdit')
  const canGaji = extCan('gajiInput')
  const payroll = extComputePayroll()
  const q = (EXT_UI.empSearch || '').trim().toLowerCase()
  const filteredRows = payroll.byEmp.filter((r) => !q || [r.emp.name, r.emp.position, r.emp.username].some((v) => String(v || '').toLowerCase().includes(q)))
  const sub = `<div class="x-subtabs" role="tablist" aria-label="Bagian Data Karyawan">
    <button type="button" class="tp-btn ${EXT_UI.empTab === 'daftar' ? 'tp-btn--primary' : 'tp-btn--ghost'} tp-btn--sm" data-tp-act="x-emp-tab" data-id="daftar">${ic('Users', 16)} Data PIC / Karyawan (${payroll.byEmp.length})</button>
    <button type="button" class="tp-btn ${EXT_UI.empTab === 'gaji' ? 'tp-btn--primary' : 'tp-btn--ghost'} tp-btn--sm" data-tp-act="x-emp-tab" data-id="gaji">${ic('BarChart3', 16)} Gaji · Rekap Otomatis (${rp(payroll.totals.grandTotal)})</button>
  </div>`

  if (EXT_UI.empTab === 'gaji') {
    const selGaji = EXT_UI.gajiSelected || {}
    const selGajiCount = filteredRows.filter((r) => selGaji[r.emp.id]).length
    const clientSummaryCards = payroll.clients.map((c) => {
      const info = payroll.byClient[c] || { total: 0, count: 0 }
      return `<button type="button" class="x-client-card" data-tp-act="x-goto-client" data-id="${esc(c)}">
        <span class="x-client-name">${esc(c)}</span>
        <span class="x-client-meta">${info.count} posisi teralokasi</span>
        <strong class="x-client-amt">${rp(info.total)}</strong>
      </button>`
    }).join('')
    const gajiRows = filteredRows.map((r) => {
      const chips = r.clientBreakdown.length
        ? `<div class="x-pay-chips">${r.clientBreakdown.map((b) => `<span class="x-pay-chip"><strong>${esc(b.clientName)}</strong> ${rp(b.amount)}</span>`).join('')}</div>`
        : '<span class="tp-hint">Belum ada alokasi klien</span>'
      const waDisp = r.emp.wa_number || r.emp.phone || ''
      return `<tr>
        <td><input type="checkbox" aria-label="Pilih ${esc(r.emp.name)}" data-x-gaji-chk="${esc(r.emp.id)}" ${selGaji[r.emp.id] ? 'checked' : ''}></td>
        <td><strong>${esc(r.emp.name)}</strong><br><small class="tp-hint">${esc(r.emp.status || 'Aktif')}${waDisp ? ' · WA ' + esc(waDisp) : ''}</small></td>
        <td>${esc(r.emp.position)}</td>
        <td>${chips}</td>
        <td>${rp(r.clientTotal)}</td>
        <td>${rp(r.baseSalary)}</td>
        <td><strong style="color:var(--ink)">${rp(r.totalSalary)}</strong></td>
        <td><div class="tp-row-actions">
          ${canGaji ? `<button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="x-gaji-input" data-id="${esc(r.emp.id)}">${ic('Pencil', 15)} Input</button>` : ''}
          <button type="button" class="tp-btn tp-btn--ok tp-btn--sm" data-tp-act="x-gaji-wa-one" data-id="${esc(r.emp.id)}">${ic('Send', 14)} Kirim WA Gaji</button>
        </div></td>
      </tr>`
    }).join('')
    return `
    <section class="tp-card">
      <div class="tp-head">
        <div>
          <h2 class="tp-h2">Data Karyawan &amp; Rekap Gaji Otomatis</h2>
          <p class="tp-sub">Rincian alokasi gaji per klien di menu <strong>Data Klien</strong> otomatis terakumulasi ke menu Gaji ini. Dikelola oleh Direktur Utama dan Sekretaris.</p>
        </div>
        <div class="tp-row-actions">
          ${canGaji ? `<button type="button" class="tp-btn tp-btn--primary tp-btn--sm" data-tp-act="x-gaji-input">${ic('Plus', 16)} Input / Buat Data Gaji</button>` : ''}
        </div>
      </div>
      ${sub}
      <div class="tp-stats-row" style="margin:.9rem 0">
        <div class="tp-stat tp-stat--blue1"><span class="tp-stat-l">Total Pengeluaran Gaji</span><span class="tp-stat-v">${rp(payroll.totals.grandTotal)}</span><span class="tp-stat-s">akumulasi klien + pokok</span></div>
        <div class="tp-stat tp-stat--blue2"><span class="tp-stat-l">Akumulasi dari Klien</span><span class="tp-stat-v">${rp(payroll.totals.clientTotal)}</span><span class="tp-stat-s">dari ${payroll.clients.length} klien</span></div>
        <div class="tp-stat tp-stat--blue3"><span class="tp-stat-l">Gaji Pokok / Tambahan</span><span class="tp-stat-v">${rp(payroll.totals.baseTotal)}</span><span class="tp-stat-s">komponen tetap</span></div>
        <div class="tp-stat tp-stat--blue1"><span class="tp-stat-l">Karyawan Aktif</span><span class="tp-stat-v">${tpNum(payroll.totals.activeEmployees)}</span><span class="tp-stat-s">posisi terdaftar</span></div>
      </div>
      <div class="x-row x-wa-row">
        <input id="x-emp-q" type="search" class="tp-input" style="max-width:260px" data-x-search="empSearch" value="${esc(EXT_UI.empSearch)}" placeholder="Cari nama atau posisi...">
        <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="x-gaji-sel-all">${selGajiCount === filteredRows.length && filteredRows.length ? 'Batal Pilih' : 'Pilih Semua'}</button>
        <button type="button" class="tp-btn tp-btn--ok tp-btn--sm" data-tp-act="x-gaji-wa-blast">${ic('Send', 16)} Blast WA Gaji (Fonnte)${selGajiCount ? ` (${selGajiCount})` : ''}</button>
        <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="x-gaji-excel">${ic('Download', 16)} Ekspor Excel</button>
        <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="x-gaji-gs">${ic('FileSpreadsheet', 16)} Ekspor Google Sheets</button>
        <button type="button" class="tp-btn tp-btn--primary tp-btn--sm" data-tp-act="x-gaji-pdf">${ic('Download', 16)} Unduh Rekap Gaji (PDF)</button>
      </div>
      <div class="tp-table-wrap">
        <table class="tp-table">
          <thead><tr><th>Pilih</th><th>Karyawan</th><th>Posisi</th><th>Rincian dari Klien</th><th>Subtotal Klien</th><th>Pokok / Tambahan</th><th>Total Gaji</th><th>Aksi</th></tr></thead>
          <tbody>${gajiRows || '<tr><td colspan="8">Tidak ada data karyawan yang cocok.</td></tr>'}</tbody>
        </table>
      </div>
    </section>
    <section class="tp-card" style="margin-top:1rem">
      <h3 class="tp-section-t">Ringkasan Alokasi per Klien (Klik untuk buka rincian di Data Klien)</h3>
      <div class="x-client-grid" style="margin-top:.75rem">${clientSummaryCards}</div>
    </section>`
  }

  const listRows = filteredRows.map((r) => {
    const e = r.emp
    const nameCell = canEdit
      ? `<input class="tp-input x-emp-in" type="text" data-emp-field="name" value="${esc(e.name)}" aria-label="Nama karyawan posisi ${esc(e.position)}">`
      : `<strong>${esc(e.name)}</strong>`
    const statusCell = canEdit
      ? `<select class="tp-input" style="width:auto;min-width:105px" data-emp-field="status" aria-label="Status ${esc(e.name)}">
          <option value="Aktif" ${e.status !== 'Nonaktif' ? 'selected' : ''}>Aktif</option>
          <option value="Nonaktif" ${e.status === 'Nonaktif' ? 'selected' : ''}>Nonaktif</option>
        </select>`
      : tpChip(e.status === 'Nonaktif' ? 'mute' : 'ok', '', e.status || 'Aktif')
    const actCell = canEdit
      ? `<div class="tp-row-actions">
          <button type="button" class="tp-ib tp-ib--ok" data-tp-act="x-emp-save" data-id="${esc(e.id)}">${ic('Check', 15)}<span>Simpan</span></button>
          <button type="button" class="tp-ib tp-ib--edit" data-tp-act="x-emp-edit" data-id="${esc(e.id)}">${ic('Pencil', 15)}<span>Detail</span></button>
          ${!e.id.startsWith('emp-') ? `<button type="button" class="tp-ib tp-ib--bad" data-tp-act="x-emp-del" data-id="${esc(e.id)}">${ic('Trash2', 15)}<span>Hapus</span></button>` : ''}
        </div>`
      : '<span class="tp-hint">Baca saja</span>'
    const waTxt = e.wa_number || e.phone || ''
    return `<tr data-emp-row="${esc(e.id)}">
      <td><strong>${esc(e.position)}</strong>${e.username ? `<br><small class="tp-hint">${esc(e.username)}</small>` : ''}</td>
      <td>${nameCell}</td>
      <td><span class="tp-hint">${esc(extCleanDash(waTxt, 'Belum diisi'))}</span></td>
      <td>${statusCell}</td>
      <td><strong>${rp(r.totalSalary)}</strong><br><small class="tp-hint">${r.clientBreakdown.length} klien (${rp(r.clientTotal)})</small></td>
      <td class="tp-hint">${esc(extCleanDash(e.updatedBy, 'Sistem'))}${extCleanDash(e.updatedAt) ? ' · ' + esc(e.updatedAt) : ''}</td>
      <td>${actCell}</td>
    </tr>`
  }).join('')

  return `
  <section class="tp-card">
    <div class="tp-head">
      <div>
        <h2 class="tp-h2">Data Karyawan &amp; PIC per Posisi</h2>
        <p class="tp-sub">Daftar karyawan yang bertugas (handle) di setiap posisi, termasuk Talent Live dan Talent Video. Ubah nama atau No. WhatsApp untuk pengiriman slip gaji via Fonnte.</p>
      </div>
      <div class="tp-row-actions">
        ${canEdit ? `<button type="button" class="tp-btn tp-btn--primary tp-btn--sm" data-tp-act="x-emp-add">${ic('Plus', 16)} Tambah Karyawan / Posisi</button>` : ''}
      </div>
    </div>
    ${sub}
    <div class="x-row">
      <input id="x-emp-q" type="search" class="tp-input" style="max-width:280px" data-x-search="empSearch" value="${esc(EXT_UI.empSearch)}" placeholder="Cari posisi, nama, atau username...">
      <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="x-emp-tab" data-id="gaji">${ic('BarChart3', 16)} Buka Rekap Gaji Otomatis</button>
    </div>
    <div class="tp-table-wrap">
      <table class="tp-table">
        <thead><tr><th>Posisi / Jabatan</th><th>Nama Karyawan yang Handle</th><th>No. WhatsApp</th><th>Status</th><th>Akumulasi Gaji</th><th>Diperbarui</th><th>Aksi</th></tr></thead>
        <tbody>${listRows || '<tr><td colspan="7">Belum ada data karyawan.</td></tr>'}</tbody>
      </table>
    </div>
  </section>`
}

/* ---------- Penyambung navigasi & aksi ---------- */
const TP_EXT_NOFILTER = ['pantau', 'infoclient', 'dataklien', 'karyawan', 'bayar', 'pph', 'surat']
const TP_EXT_PANELS = { pantau: extPanelPantau, infoclient: extPanelInfoClient, dataklien: extPanelData, karyawan: extPanelKaryawan, bayar: extPanelBayar, pph: extPanelPph, surat: extPanelSurat }
Object.assign(TP_TITLES, { pantau: 'Pemantauan Konten', infoclient: 'Informasi Client', dataklien: 'Data Klien', karyawan: 'Data Karyawan', bayar: 'Pembayaran', pph: 'PPh 21 & Keuangan', surat: 'Surat & Spreadsheet' })
Object.assign(TP_NAV_ICON, { pantau: 'Calendar', infoclient: 'Users', dataklien: 'FileUp', karyawan: 'Users', bayar: 'Send', pph: 'BarChart3', surat: 'FileText' })

Object.assign(TP_ACTS, {
  'x-ev': (el) => extOpenEv(el.dataset.id),
  'x-ev-save': (el) => extSaveEv(el.dataset.id),
  'x-ok': (el) => extConfirm(el.dataset.id),
  'x-log': (el) => { EXT_UI.open = EXT_UI.open === el.dataset.id ? null : el.dataset.id; tpRefresh() },
  'x-cancel': () => extCancelImp(),
  'x-prospect-commit': () => extProspectCommit(),
  'x-prospect-tpl': () => extDownloadProspectTemplate(),
  'x-prospect-sel-all': () => {
    const all = extAllClients().map((c) => extGetClientProfile(c)).filter((p) => p.status === 'PROSPECT')
    EXT_UI.prospectSelected = EXT_UI.prospectSelected || {}
    const allChecked = all.length && all.every((p) => EXT_UI.prospectSelected[p.name])
    all.forEach((p) => { EXT_UI.prospectSelected[p.name] = !allChecked })
    tpRefresh()
  },
  'x-prospect-blast': () => extOpenProspectBlastModal(),
  'x-data-commit': () => extDataCommit(),
  'x-letter-commit': () => extLetterCommit(),
  'x-pay-tab': (el) => { EXT_UI.pay = el.dataset.id; tpRefresh() },
  'x-pay-add': () => extPayAdd(),
  'x-pay-set': (el) => extPaySet(el.dataset.id, el.dataset.to),
  'x-pay-del': (el) => extPayDelete(el.dataset.id),
  'x-pay-excel': () => extPayExportExcel(),
  'x-pay-reset': () => { EXT_UI.payPeriode = ''; EXT_UI.payStatus = 'ALL'; tpRefresh() },
  'x-pph-verif': () => extPphVerify(),
  'x-pph-calc': () => extPphCalc(),
  'x-pph-all': () => { EXT_UI.periode = ''; tpRefresh() },
  'x-pph-export': () => extPphExport(),
  'x-keu-add': () => extKeuAdd(),
  'x-keu-del': (el) => extKeuDel(Number(el.dataset.id)),
  'x-tpl': () => extTemplate(),
  'x-letter-export': () => extLetterExport(),
  'x-letter-pdf': (el) => extLetterPdf(el),
  'x-gs-import': (el) => extGsImport(el.dataset.id),
  'x-gs-export': (el) => extGsExport(el.dataset.id),
  'x-cli-select': (el) => { EXT_UI.selectedClient = el.dataset.id; tpRefresh() },
  'x-cli-add': () => extOpenAddClientModal(),
  'x-cli-profile': (el) => extOpenClientProfileModal(el.dataset.id),
  'x-cli-invoice': (el) => extOpenClientInvoiceModal(el.dataset.id),
  'x-cli-scope': (el) => extSetClientScope(el.dataset.id, el.dataset.scope),
  'x-cli-budget-save': (el) => extSaveClientBudget(el.dataset.id),
  'x-cli-acc-toggle': (el) => extToggleClientAcc(el.dataset.id),
  'x-cli-pos-add': (el) => extOpenAddClientPosModal(el.dataset.id),
  'x-cli-sal-save': (el) => extSaveClientSalaries(el.dataset.id),
  'x-goto-gaji': () => { EXT_UI.empTab = 'gaji'; TP_UI.tab = 'karyawan'; tpRefresh() },
  'x-goto-client': (el) => { EXT_UI.selectedClient = el.dataset.id; TP_UI.tab = 'dataklien'; tpRefresh() },
  'x-emp-tab': (el) => { EXT_UI.empTab = el.dataset.id || 'daftar'; tpRefresh() },
  'x-emp-save': (el) => extSaveEmpInline(el.dataset.id),
  'x-emp-add': () => extOpenEmpModal(null),
  'x-emp-edit': (el) => extOpenEmpModal(el.dataset.id),
  'x-emp-del': (el) => extDeleteEmp(el.dataset.id),
  'x-gaji-input': (el) => extOpenGajiInputModal(el.dataset.id || null),
  'x-gaji-sel-all': () => {
    const payroll = extComputePayroll()
    EXT_UI.gajiSelected = EXT_UI.gajiSelected || {}
    const allChecked = payroll.byEmp.length && payroll.byEmp.every((r) => EXT_UI.gajiSelected[r.emp.id])
    payroll.byEmp.forEach((r) => { EXT_UI.gajiSelected[r.emp.id] = !allChecked })
    tpRefresh()
  },
  'x-gaji-wa-one': (el) => extSendGajiWaOne(el.dataset.id, el),
  'x-gaji-wa-blast': () => extOpenGajiBlastModal(),
  'x-gaji-excel': () => extGajiExportExcel(),
  'x-gaji-gs': () => extGajiExportGs(),
  'x-gaji-pdf': (el) => extGajiExportPdf(el),
  'x-infocli-rek-del': (el) => {
    const id = el.dataset.id
    const idx = Number(el.dataset.idx)
    const list = (EXT.data && Array.isArray(EXT.data.rekomendasi)) ? EXT.data.rekomendasi : []
    const pos = id ? list.findIndex((r) => r && r.id === id) : idx
    const target = pos >= 0 ? list[pos] : null
    if (!target) return
    tpConfirm('Hapus rekomendasi klien?', `Hapus rekomendasi untuk ${esc(target.klien || 'klien')}?`, 'Ya, hapus', async () => {
      EXT.data.rekomendasi.splice(pos, 1)
      if (target.id && window.SBDB && typeof window.SBDB.deleteClientRecommendation === 'function') {
        await window.SBDB.deleteClientRecommendation(target.id).catch(() => {})
      }
      extSave(); tpRefresh(); toast('Rekomendasi klien dihapus.')
    }, 'bad')
  },
  'x-infocli-mon-del': (el) => {
    const id = el.dataset.id
    const idx = Number(el.dataset.idx)
    const list = (EXT.data && Array.isArray(EXT.data.monitoring)) ? EXT.data.monitoring : []
    const pos = id ? list.findIndex((r) => r && r.id === id) : idx
    const target = pos >= 0 ? list[pos] : null
    if (!target) return
    tpConfirm('Hapus data monitoring?', `Hapus metrik ${esc(target.metrik || '')} untuk ${esc(target.klien || 'klien')}?`, 'Ya, hapus', async () => {
      EXT.data.monitoring.splice(pos, 1)
      if (target.id && window.SBDB && typeof window.SBDB.deleteClientMonitoring === 'function') {
        await window.SBDB.deleteClientMonitoring(target.id).catch(() => {})
      }
      extSave(); tpRefresh(); toast('Data monitoring klien dihapus.')
    }, 'bad')
  },
})

document.addEventListener('submit', (e) => {
  const f = e.target
  if (!(f instanceof HTMLFormElement) || !f.dataset.xForm) return
  e.preventDefault()
  const kind = f.dataset.xForm
  if (kind === 'client-add') {
    if (!extCan('clientManage')) return toast('Hanya Direktur (SUPER_ADMIN) yang dapat menambah klien.')
    const name = extNormClient(f.elements.name.value || '')
    if (!name) return toast('Nama klien wajib diisi.')
    const isBrandNew = !extAllClients().some((c) => c.toLowerCase() === name.toLowerCase())
    if (isBrandNew) {
      EXT.customClients = EXT.customClients || []
      EXT.customClients.push(name)
      if (window.PortalSchema && typeof window.PortalSchema.initCleanClientWorkspace === 'function') {
        window.PortalSchema.initCleanClientWorkspace(name, EXT, typeof TP !== 'undefined' ? TP : null)
      }
    }
    const pr = extGetClientProfile(name)
    pr.name = name
    pr.status = String((f.elements.status && f.elements.status.value) || 'ACTIVE') === 'PROSPECT' ? 'PROSPECT' : 'ACTIVE'
    pr.service_scopes = [extNormScope(f.elements.service_scopes && f.elements.service_scopes.value)]
    pr.email = String((f.elements.email && f.elements.email.value) || '').trim()
    pr.phone = String((f.elements.phone && f.elements.phone.value) || '').trim()
    const rawWa = String((f.elements.wa_number && f.elements.wa_number.value) || pr.phone || '').trim()
    pr.wa_number = typeof PortalSchema !== 'undefined' && typeof PortalSchema.normalizeWaNumber === 'function' ? (PortalSchema.normalizeWaNumber(rawWa) || rawWa) : rawWa
    pr.address = String((f.elements.address && f.elements.address.value) || '').trim()
    pr.pic_contact = String((f.elements.pic_contact && f.elements.pic_contact.value) || '').trim()
    pr.brand_notes = String((f.elements.brand_notes && f.elements.brand_notes.value) || '').trim()
    pr.operational_details = String((f.elements.operational_details && f.elements.operational_details.value) || '').trim()
    pr.payroll_budget = Math.max(0, Number(f.elements.payroll_budget && f.elements.payroll_budget.value) || 0)
    EXT_UI.selectedClient = name
    EXT_UI.infoClient = name
    if (typeof tpLog === 'function') { tpLog('PIC', 'KLIEN BARU', `${extWho()} menambahkan profil klien ${name}.`); tpSave() }
    extSave(); tpCloseOverlay(true); tpRefresh(); toast('Profil klien "' + name + '" ditambahkan (ruang kerja bersih 0 data).')
  } else if (kind === 'client-profile') {
    if (!extCan('clientManage')) return toast('Hanya Direktur (SUPER_ADMIN) yang dapat mengubah profil klien.')
    const oldName = extNormClient(f.dataset.client || EXT_UI.selectedClient)
    const name = extNormClient(f.elements.name.value || '') || oldName
    const pr = extGetClientProfile(oldName)
    pr.status = String((f.elements.status && f.elements.status.value) || 'ACTIVE') === 'PROSPECT' ? 'PROSPECT' : 'ACTIVE'
    pr.service_scopes = [extNormScope(f.elements.service_scopes && f.elements.service_scopes.value)]
    pr.email = String((f.elements.email && f.elements.email.value) || '').trim()
    pr.phone = String((f.elements.phone && f.elements.phone.value) || '').trim()
    const rawWa = String((f.elements.wa_number && f.elements.wa_number.value) || pr.phone || '').trim()
    pr.wa_number = typeof PortalSchema !== 'undefined' && typeof PortalSchema.normalizeWaNumber === 'function' ? (PortalSchema.normalizeWaNumber(rawWa) || rawWa) : rawWa
    pr.address = String((f.elements.address && f.elements.address.value) || '').trim()
    pr.pic_contact = String((f.elements.pic_contact && f.elements.pic_contact.value) || '').trim()
    pr.brand_notes = String((f.elements.brand_notes && f.elements.brand_notes.value) || '').trim()
    pr.operational_details = String((f.elements.operational_details && f.elements.operational_details.value) || '').trim()
    if (name !== oldName) {
      pr.name = name
      EXT.clientProfiles[name] = pr
      delete EXT.clientProfiles[oldName]
      if (Array.isArray(EXT.customClients)) {
        const idx = EXT.customClients.indexOf(oldName)
        if (idx >= 0) EXT.customClients[idx] = name
      }
      EXT_UI.selectedClient = name
    }
    if (typeof tpLog === 'function') { tpLog('PIC', 'PROFIL KLIEN', `${extWho()} memperbarui profil klien ${pr.name}.`); tpSave() }
    extSave(); tpCloseOverlay(true); tpRefresh(); toast('Profil klien diperbarui.')
  } else if (kind === 'client-pos-add') {
    if (!extCan('gajiInput')) return
    const clientName = f.dataset.client || EXT_UI.selectedClient
    const position = String(f.elements.position.value || '').trim()
    const employeeId = String(f.elements.employeeId.value || '')
    const amount = Math.max(0, Number(f.elements.amount.value) || 0)
    const note = String(f.elements.note.value || '').trim()
    if (!position) return toast('Nama posisi wajib diisi.')
    const emp = (EXT.employees || []).find((x) => x.id === employeeId)
    EXT.clientSalaries.push({
      id: 'cs-' + Date.now().toString(36),
      clientName,
      roleId: emp ? emp.roleId : 'lainnya',
      position,
      employeeId,
      amount,
      note,
      updatedBy: extWho(),
      updatedAt: tpNowStr(),
    })
    tpLog('PIC', 'GAJI KLIEN', `${extWho()} menambah posisi "${position}" pada klien ${clientName} (${rp(amount)}).`)
    extSave(); tpSave(); tpCloseOverlay(true); tpRefresh(); toast('Posisi gaji ditambahkan.')
  } else if (kind === 'emp-save') {
    if (!extCan('empEdit')) return
    const id = f.dataset.id || ''
    const name = String(f.elements.name.value || '').trim()
    const position = String(f.elements.position.value || '').trim()
    const roleId = String(f.elements.roleId.value || 'lainnya')
    const username = String(f.elements.username.value || '').trim()
    const phone = String(f.elements.phone.value || '').trim()
    const rawWa = String((f.elements.wa_number && f.elements.wa_number.value) || phone || '').trim()
    const wa_number = typeof PortalSchema !== 'undefined' && typeof PortalSchema.normalizeWaNumber === 'function' ? (PortalSchema.normalizeWaNumber(rawWa) || rawWa) : rawWa
    const status = String(f.elements.status.value || 'Aktif')
    const baseSalary = Math.max(0, Number(f.elements.baseSalary.value) || 0)
    const note = String(f.elements.note.value || '').trim()
    if (!name || !position) return toast('Nama karyawan dan posisi wajib diisi.')
    if (id) {
      const emp = (EXT.employees || []).find((x) => x.id === id)
      if (emp) Object.assign(emp, { name, position, roleId, username, phone, wa_number, status, baseSalary, note, updatedBy: extWho(), updatedAt: tpNowStr() })
      tpLog('PIC', 'DATA KARYAWAN', `${extWho()} memperbarui karyawan ${name} (${position}).`)
      toast('Data karyawan diperbarui.')
    } else {
      EXT.employees.push({
        id: 'emp-custom-' + Date.now().toString(36),
        roleId,
        position,
        name,
        username,
        phone,
        wa_number,
        status,
        baseSalary,
        note,
        updatedBy: extWho(),
        updatedAt: tpNowStr(),
      })
      tpLog('PIC', 'DATA KARYAWAN', `${extWho()} menambahkan karyawan ${name} (${position}).`)
      toast('Karyawan baru ditambahkan.')
    }
    extSave(); tpSave(); tpCloseOverlay(true); tpRefresh()
  } else if (kind === 'client-invoice') {
    if (!extCan('clientManage')) return toast('Akses ditolak.')
    const clientName = f.dataset.client || EXT_UI.selectedClient
    const pr = extGetClientProfile(clientName)
    const invoiceNo = String(f.elements.invoiceNo.value || '').trim()
    const period = String(f.elements.period.value || '').trim()
    const serviceLabel = String(f.elements.serviceLabel.value || '').trim()
    const amount = Math.max(1, Number(f.elements.amount.value) || 0)
    const dueDate = String(f.elements.dueDate.value || '').trim()
    const waRaw = String(f.elements.waNumber.value || '').trim()
    const notes = String(f.elements.notes.value || '').trim()
    const sendWa = Boolean(f.elements.sendWa && f.elements.sendWa.checked)
    const btn = f.querySelector('button[type="submit"]')
    const resBox = document.getElementById('xi-result')
    if (btn) { btn.disabled = true; btn.textContent = 'Membuat PDF...' }
    const hdrs = Object.assign({ 'Content-Type': 'application/json' }, window.SBDB && typeof window.SBDB.buildAuthHeaders === 'function' ? window.SBDB.buildAuthHeaders() : {})
    fetch('/api/invoices', {
      method: 'POST',
      headers: hdrs,
      body: JSON.stringify({
        clientId: pr.id || clientName,
        clientName,
        invoiceNumber: invoiceNo,
        period,
        dueDate,
        notes,
        items: [{ description: serviceLabel || 'Jasa Pengelolaan Media', qty: 1, unitPrice: amount, total: amount }],
      }),
    })
      .then((r) => r.json().catch(() => ({})))
      .then(async (d) => {
        if (!d || !d.ok) {
          toast((d && d.error) || 'Gagal membuat Invoice PDF.')
          return
        }
        const pdfLink = d.pdfPath || d.pdfUrl || ''
        let waStatus = ''
        if (sendWa && waRaw) {
          const target = typeof PortalSchema !== 'undefined' && typeof PortalSchema.normalizeWaNumber === 'function' ? PortalSchema.normalizeWaNumber(waRaw) : waRaw
          if (target) {
            const msg = `Halo tim ${clientName},\nBerikut Invoice resmi *${d.invoice.invoiceNumber}* periode ${period || 'bulan berjalan'} sebesar *${rp(d.invoice.total)}*${dueDate ? ` (jatuh tempo ${dueDate})` : ''}.\n\nUnduh PDF Invoice:\n${d.pdfUrl || pdfLink}\n\nTerima kasih atas kerja samanya.`
            const waRes = await fetch('/api/fonnte/send', { method: 'POST', headers: hdrs, body: JSON.stringify({ target, message: msg }) }).then((r) => r.json().catch(() => ({}))).catch(() => ({}))
            waStatus = waRes && waRes.ok ? `Terkirim ke WA ${waRes.target || target}.` : (waRes.error || 'Gagal kirim WA.')
          }
        }
        if (resBox) {
          resBox.innerHTML = `<div class="tp-gs-res">
            <strong>${ic('Check', 16)} Invoice PDF Berhasil Dibuat (${esc(d.invoice.invoiceNumber)})</strong>
            ${pdfLink ? `<a class="tp-cal-ref-link" href="${esc(pdfLink)}" target="_blank" rel="noopener noreferrer">${ic('Download', 15)} Unduh / Buka Invoice PDF</a>` : ''}
            ${waStatus ? `<p class="tp-hint" style="margin:0">${esc(waStatus)}</p>` : ''}
          </div>`
        }
        if (typeof tpLog === 'function') { tpLog('PIC', 'INVOICE KLIEN', `Membuat Invoice ${d.invoice.invoiceNumber} untuk ${clientName} (${rp(d.invoice.total)}).`); tpSave() }
        toast('Invoice PDF siap' + (waStatus ? ' & diproses ke WA.' : '.'))
      })
      .catch(() => toast('Gagal menghubungi endpoint Invoice PDF.'))
      .finally(() => { if (btn) { btn.disabled = false; btn.textContent = 'Generate Invoice PDF' } })
  } else if (kind === 'prospect-blast-send') {
    if (!extCan('clientManage')) return toast('Akses ditolak.')
    const msgTpl = String(f.elements.message.value || '').trim()
    if (!msgTpl) return toast('Pesan blast wajib diisi.')
    const all = extAllClients().map((c) => extGetClientProfile(c)).filter((p) => p.status === 'PROSPECT')
    const selMap = EXT_UI.prospectSelected || {}
    const picked = all.filter((p) => selMap[p.name])
    const targets = (picked.length ? picked : all)
      .map((p) => {
        const wa = typeof PortalSchema !== 'undefined' && typeof PortalSchema.normalizeWaNumber === 'function' ? PortalSchema.normalizeWaNumber(p.wa_number || p.phone || '') : (p.wa_number || p.phone || '')
        return wa ? { target: wa, message: msgTpl.replace(/\{nama\}/gi, p.name) } : null
      })
      .filter(Boolean)
    if (!targets.length) return toast('Tidak ada calon klien dengan nomor WhatsApp valid.')
    const btn = f.querySelector('button[type="submit"]')
    if (btn) { btn.disabled = true; btn.textContent = 'Mengirim...' }
    const hdrs = Object.assign({ 'Content-Type': 'application/json' }, window.SBDB && typeof window.SBDB.buildAuthHeaders === 'function' ? window.SBDB.buildAuthHeaders() : {})
    fetch('/api/fonnte/blast', { method: 'POST', headers: hdrs, body: JSON.stringify({ messages: targets }) })
      .then((r) => r.json().catch(() => ({})))
      .then((d) => {
        if (!d || !d.ok) return toast((d && d.error) || 'Blast WA massal gagal.')
        if (typeof tpLog === 'function') { tpLog('PIC', 'BLAST WA PROSPECT', `Mengirim WA massal ke ${d.sent || targets.length} calon klien via Fonnte.`); tpSave() }
        tpCloseOverlay(true); toast(`Blast WA selesai: ${d.sent || 0} berhasil, ${d.failed || 0} gagal.`)
      })
      .catch(() => toast('Gagal menghubungi server Fonnte.'))
      .finally(() => { if (btn) { btn.disabled = false; btn.textContent = 'Kirim Blast WA' } })
  } else if (kind === 'gaji-blast-send') {
    if (!extCan('empView')) return toast('Akses ditolak.')
    const tpl = String(f.elements.template.value || '').trim()
    const payroll = extComputePayroll()
    const selMap = EXT_UI.gajiSelected || {}
    const picked = payroll.byEmp.filter((r) => selMap[r.emp.id])
    const messages = (picked.length ? picked : payroll.byEmp)
      .map((r) => {
        const wa = typeof PortalSchema !== 'undefined' && typeof PortalSchema.normalizeWaNumber === 'function' ? PortalSchema.normalizeWaNumber(r.emp.wa_number || r.emp.phone || '') : (r.emp.wa_number || r.emp.phone || '')
        return wa ? { target: wa, message: extBuildEmpPayrollMsg(r, tpl) } : null
      })
      .filter(Boolean)
    if (!messages.length) return toast('Tidak ada nomor WhatsApp karyawan.')
    const btn = f.querySelector('button[type="submit"]')
    if (btn) { btn.disabled = true; btn.textContent = 'Mengirim...' }
    const hdrs = Object.assign({ 'Content-Type': 'application/json' }, window.SBDB && typeof window.SBDB.buildAuthHeaders === 'function' ? window.SBDB.buildAuthHeaders() : {})
    fetch('/api/fonnte/blast', { method: 'POST', headers: hdrs, body: JSON.stringify({ messages }) })
      .then((r) => r.json().catch(() => ({})))
      .then((d) => {
        if (!d || !d.ok) return toast((d && d.error) || 'Blast WA gaji gagal.')
        if (typeof tpLog === 'function') { tpLog('PIC', 'BLAST WA GAJI', `Mengirim slip gaji WhatsApp ke ${d.sent || messages.length} karyawan via Fonnte.`); tpSave() }
        tpCloseOverlay(true); toast(`Blast slip gaji selesai: ${d.sent || 0} terkirim, ${d.failed || 0} gagal.`)
      })
      .catch(() => toast('Gagal menghubungi server Fonnte.'))
      .finally(() => { if (btn) { btn.disabled = false; btn.textContent = 'Blast Slip Gaji' } })
  } else if (kind === 'gaji-input') {
    if (!extCan('gajiInput')) return
    const employeeId = String(f.elements.employeeId.value || '')
    const mode = String(f.elements.mode.value || 'client')
    const clientName = String(f.elements.clientName.value || '')
    const amount = Math.max(0, Number(f.elements.amount.value) || 0)
    const note = String(f.elements.note.value || '').trim()
    const emp = (EXT.employees || []).find((x) => x.id === employeeId)
    if (!emp) return toast('Karyawan tidak ditemukan.')
    if (mode === 'base') {
      emp.baseSalary = amount
      if (note) emp.note = note
      emp.updatedBy = extWho()
      emp.updatedAt = tpNowStr()
      tpLog('PIC', 'INPUT GAJI', `${extWho()} mengatur gaji pokok/tambahan ${emp.name} menjadi ${rp(amount)}.`)
      toast(`Gaji pokok/tambahan ${emp.name} diperbarui.`)
    } else {
      let rec = (EXT.clientSalaries || []).find((x) => x.clientName === clientName && (x.employeeId === emp.id || x.roleId === emp.roleId))
      if (rec) {
        Object.assign(rec, { employeeId: emp.id, amount, note: note || rec.note, updatedBy: extWho(), updatedAt: tpNowStr() })
      } else {
        EXT.clientSalaries.push({
          id: 'cs-' + Date.now().toString(36),
          clientName,
          roleId: emp.roleId,
          position: emp.position,
          employeeId: emp.id,
          amount,
          note: note || ('Alokasi untuk ' + emp.name),
          updatedBy: extWho(),
          updatedAt: tpNowStr(),
        })
      }
      tpLog('PIC', 'INPUT GAJI', `${extWho()} mengisi alokasi gaji ${emp.name} dari klien ${clientName} sebesar ${rp(amount)}.`)
      toast(`Alokasi gaji ${emp.name} dari ${clientName} tersimpan ke rekap otomatis.`)
    }
    extSave(); tpSave(); tpCloseOverlay(true); tpRefresh()
  } else if (kind === 'infocli-rek-add') {
    const klien = extNormClient(f.dataset.client || EXT_UI.infoClient || '')
    const tanggal = String((f.elements.tanggal && f.elements.tanggal.value) || extToday()).trim()
    const rekomendasi = String((f.elements.rekomendasi && f.elements.rekomendasi.value) || '').trim()
    if (!klien || !rekomendasi) return toast('Klien dan isi rekomendasi wajib diisi.')
    EXT.data = EXT.data || { rekomendasi: [], monitoring: [] }
    EXT.data.rekomendasi = EXT.data.rekomendasi || []
    const row = {
      id: 'rek-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 5),
      klien,
      tanggal,
      rekomendasi,
      _src: 'manual',
      _waktu: tpNowStr(),
    }
    EXT.data.rekomendasi.unshift(row)
    if (window.SBDB && typeof window.SBDB.upsertClientRecommendation === 'function') {
      window.SBDB.upsertClientRecommendation({ ...row, brand: klien, recommendation_text: rekomendasi, rec_date: tanggal }).catch(() => {})
    }
    extSave(); tpRefresh(); toast(`Rekomendasi untuk ${klien} tersimpan.`)
  } else if (kind === 'infocli-mon-add') {
    const klien = extNormClient(f.dataset.client || EXT_UI.infoClient || '')
    const tanggal = String((f.elements.tanggal && f.elements.tanggal.value) || extToday()).trim()
    const metrik = String((f.elements.metrik && f.elements.metrik.value) || '').trim()
    const nilai = String((f.elements.nilai && f.elements.nilai.value) || '').trim()
    if (!klien || !metrik || !nilai) return toast('Klien, nama metrik, dan nilai wajib diisi.')
    EXT.data = EXT.data || { rekomendasi: [], monitoring: [] }
    EXT.data.monitoring = EXT.data.monitoring || []
    const row = {
      id: 'mon-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 5),
      klien,
      tanggal,
      metrik,
      nilai,
      _src: 'manual',
      _waktu: tpNowStr(),
    }
    EXT.data.monitoring.unshift(row)
    if (window.SBDB && typeof window.SBDB.upsertClientMonitoring === 'function') {
      window.SBDB.upsertClientMonitoring({ ...row, brand: klien, metric_name: metrik, metric_value: nilai, mon_date: tanggal }).catch(() => {})
    }
    extSave(); tpRefresh(); toast(`Monitoring ${metrik} untuk ${klien} tersimpan.`)
  }
})

let extSearchTimer = null
document.addEventListener('input', (e) => {
  const t = e.target
  if (!t || !t.matches || !t.matches('[data-x-search]')) return
  const key = t.dataset.xSearch
  const id = t.id
  const val = t.value
  const pos = t.selectionStart
  EXT_UI[key] = val
  clearTimeout(extSearchTimer)
  extSearchTimer = setTimeout(() => {
    tpRefresh()
    const again = id ? document.getElementById(id) : null
    if (again) { again.focus({ preventScroll: true }); try { again.setSelectionRange(pos, pos) } catch (err) { /* abaikan */ } }
  }, 150)
})

/* Perubahan input: filter, status, konfigurasi, dan berkas impor. Listener ini terpisah dari tp.js. */
document.addEventListener('change', (e) => {
  const t = e.target
  if (!(t instanceof HTMLElement) || !TP_SESS) return
  if (t.matches('[data-x-prospect-chk]')) {
    EXT_UI.prospectSelected = EXT_UI.prospectSelected || {}
    EXT_UI.prospectSelected[t.dataset.xProspectChk] = !!t.checked
    return tpRefresh()
  }
  if (t.matches('[data-x-gaji-chk]')) {
    EXT_UI.gajiSelected = EXT_UI.gajiSelected || {}
    EXT_UI.gajiSelected[t.dataset.xGajiChk] = !!t.checked
    return tpRefresh()
  }
  if (t.matches('[data-x-status]')) return extSetStatus(t.dataset.xStatus, t.value)
  if (t.matches('[data-x-cfg]')) { const [kind, i, field] = t.dataset.xCfg.split(':'); return extCfg(kind, Number(i), field, t.value) }
  if (t.matches('[data-ext-file]')) return extReadFile(t)
  if (t.matches('[data-x-filter]')) {
    const k = t.dataset.xFilter
    if (k === 'letter') { EXT_UI.letter = t.value; EXT_UI.imp = null }
    else if (k === 'dsJenis') EXT_UI.dsJenis = t.value
    else if (k === 'dupMode') EXT_UI.dupMode = t.value
    else if (k === 'dupOk') EXT_UI.dupOk = t.checked
    else if (k === 'periode') EXT_UI.periode = t.value
    else EXT_UI[k] = t.value
    tpRefresh()
  }
})

/* Gaya lencana status (tambahan kecil; warna tetap disertai teks dan ikon) */
;(function extStyle() {
  const s = document.createElement('style')
  s.textContent = `.x-badge{display:inline-flex;gap:.3rem;align-items:center;border:1px solid currentColor;border-radius:999px;padding:.1rem .55rem;font-size:.85rem;white-space:nowrap}
  .x-s-terunggah{color:#047857}.x-s-belum_terunggah{color:#374151}.x-s-perlu_diperbarui{color:#b45309}.x-s-menunggu_persetujuan{color:#4338ca}
  .x-row{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;margin:.6rem 0}.x-acts{display:flex;flex-wrap:wrap;gap:.35rem;align-items:center;margin-bottom:.3rem}`
  document.head.appendChild(s)
})()

/* Ekspor fungsi murni untuk pengujian */
if (typeof module !== 'undefined') module.exports = { extCheck, extValidate, extPphHitung, extPphReady, extComputePayroll }
