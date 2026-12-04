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
  dataImpor: ['manajer', 'pic_mc'],
  bayarAjukan: ['manajer', 'pic_live', 'pic_kol'],
  bayarPutus: ['manajer'],
  pphUbah: ['manajer'],
  pphVerif: ['direktur'],
  suratImpor: ['manajer'],
}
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
function extDefault() {
  return {
    v: 1, status: {}, payments: [], pay: [], keu: [], sources: [],
    pph: { versi: 1, pengurang: '', dasar: '', berlaku: '', brackets: [{ bawah: '', atas: '', tarif: '' }, { bawah: '', atas: '', tarif: '' }, { bawah: '', atas: '', tarif: '' }], verif: { status: 'belum', oleh: '', kapan: '' }, log: [] },
    letters: { penawaran: [], perjalanan: [], invoice: [], klien: [] },
    data: { rekomendasi: [], monitoring: [] },
  }
}
function extLoad() {
  try { const d = JSON.parse(localStorage.getItem(EXT_KEY) || 'null'); if (d && d.v === 1) return d } catch (e) { /* data rusak: mulai baru */ }
  return extDefault()
}
let EXT = extLoad()
function extSave() { try { localStorage.setItem(EXT_KEY, JSON.stringify(EXT)) } catch (e) { toast('Penyimpanan browser penuh.') } }
const EXT_UI = { from: '', to: '', fst: 'ALL', pay: 'daftar', letter: 'penawaran', dupMode: 'lewati', dupOk: false, imp: null, periode: '', calc: null, open: null, dsJenis: 'rekomendasi' }

/* ---------- Peran ---------- */
const extCan = (cap) => !!TP_SESS && EXT_CAPS[cap].includes(TP_SESS.id)
const extWho = () => { const j = TP_SESS && PIC_JOBS.find((x) => x.id === TP_SESS.id); return j ? j.label : '-' }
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
function extMonRows() {
  const out = []
  TP.scheduledPosts.forEach((p) => { if (!p.isDeleted && tpMayView(p)) out.push({ key: 'scheduledPosts:' + p.id, src: 'Jadwal posting', it: p }) })
  TP.postMetrics.forEach((p) => { if (!p.isDeleted && tpMayView(p)) out.push({ key: 'postMetrics:' + p.id, src: 'Laporan konten', it: p }) })
  return out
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
    <p class="tp-lead-d">Sistem mengecek rasio dan durasi (contoh kriteria, belum disahkan). Jika memenuhi, status menjadi <strong>Menunggu persetujuan</strong>. Tetap perlu dikonfirmasi manual.</p>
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
  const rows = extMonRows(), can = extCan('pantauSet')
  const counts = Object.keys(EXT_ST).map((s) => `${EXT_ST[s]}: <b>${rows.filter((r) => r.st === s).length}</b>`).join(' &middot; ')
  const shown = rows.slice(0, 100)
  const body = shown.map((r) => {
    const e = EXT.status[r.key], open = EXT_UI.open === r.key
    const logHtml = open && e ? `<div class="tp-hint">${e.log.slice().reverse().map((l) => `${esc(l.waktu)} - ${esc(l.oleh)}: ${esc(EXT_ST[l.dari] || 'awal')} &rarr; ${esc(EXT_ST[l.ke])}${l.catatan ? ' (' + esc(l.catatan) + ')' : ''}`).join('<br>') || 'Belum ada perubahan.'}</div>` : ''
    const sel = can ? `<select aria-label="Ubah status" data-x-status="${esc(r.key)}">${Object.keys(EXT_ST).map((s) => `<option value="${s}" ${s === r.st ? 'selected' : ''}>${EXT_ST[s]}</option>`).join('')}</select>` : ''
    const acts = can ? `<div class="x-acts">${sel}
      <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="x-ev" data-id="${esc(r.key)}">Isi bukti</button>
      ${r.st === 'menunggu_persetujuan' ? `<button type="button" class="tp-btn tp-btn--ok tp-btn--sm" data-tp-act="x-ok" data-id="${esc(r.key)}">Konfirmasi terunggah</button>` : ''}</div>` : ''
    return `<tr><td>${esc(tpDayShort(r.it.date))}</td><td>${esc(r.it.brand || '-')}</td><td>${esc(r.src)}</td><td>${esc(EXT_JENIS[r.jenis] || '-')}</td>
      <td>${esc(r.it.title || r.it.judul || '-')}</td><td>${extBadge(r.st)}</td><td class="tp-hint">${e && e.cek ? esc(e.cek.alasan) : '-'}</td>
      <td>${acts}<button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="x-log" data-id="${esc(r.key)}">Riwayat (${e ? e.log.length : 0})</button>${logHtml}</td></tr>`
  }).join('')
  return `<section class="tp-card" aria-label="Pemantauan konten">
    <div class="tp-head"><div><h2 class="tp-h2">Pemantauan konten</h2><p class="tp-sub">Pantau status unggahan per rentang tanggal. ${counts}</p></div></div>
    <div class="x-row">Dari <input type="date" value="${esc(EXT_UI.from)}" data-x-filter="from">
      s/d <input type="date" value="${esc(EXT_UI.to)}" data-x-filter="to">
      <select aria-label="Filter status" data-x-filter="fst"><option value="ALL">Semua status</option>${Object.keys(EXT_ST).map((s) => `<option value="${s}" ${EXT_UI.fst === s ? 'selected' : ''}>${EXT_ST[s]}</option>`).join('')}</select></div>
    <p class="tp-hint">Cek otomatis (contoh, belum disahkan): feed 1:1 atau 4:5; video 9:16 maksimal ${EXT_CRIT.video.maxDetik} detik; story 9:16. Hasil cek hanya mengubah status menjadi Menunggu persetujuan. Status Terunggah hanya lewat konfirmasi manual oleh Direktur, Manajer Operasional, atau PIC Marketing Communication (jabatan PIC Konten).</p>
    <div class="tp-table-wrap"><table class="tp-table"><thead><tr><th>Tanggal</th><th>Brand</th><th>Sumber</th><th>Jenis</th><th>Judul</th><th>Status</th><th>Cek otomatis</th><th>Aksi</th></tr></thead>
    <tbody>${body || '<tr><td colspan="8">Tidak ada konten pada rentang ini.</td></tr>'}</tbody></table></div>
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
function extCancelImp() { EXT_UI.imp = null; tpRefresh() }

/* ---------- 2. Data klien (PIC) ---------- */
function extImpPreview() {
  const p = EXT_UI.imp
  if (!p) return ''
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
  valid.forEach((r) => EXT.data[p.type].push({ ...r.data, _src: srcId, _waktu: waktu }))
  EXT.sources.push({ id: srcId, jenis: p.type, file: p.file, waktu, oleh: extWho(), valid: valid.length, gagal: p.rows.length - valid.length,
    alasan: p.rows.filter((r) => r.errors.length).slice(0, 10).map((r) => `Baris ${r.no}: ${r.errors.join('; ')}`) })
  EXT_UI.imp = null; extSave(); tpRefresh(); toast('Tersimpan ' + valid.length + ' baris dari ' + p.file + '.')
}
function extPanelData() {
  const can = extCan('dataImpor'), ds = EXT.data
  const last = EXT.sources.length ? EXT.sources[EXT.sources.length - 1].waktu : null
  const srcName = (id) => { const s = EXT.sources.find((x) => x.id === id); return s ? esc(s.file) + ' (' + esc(s.waktu) + ')' : '-' }
  const table = (arr, cols) => arr.slice(-20).reverse().map((r) => `<tr>${cols.map((c) => `<td>${esc(r[c])}</td>`).join('')}<td class="tp-hint">${srcName(r._src)}</td></tr>`).join('')
    || '<tr><td colspan="5">Belum ada data.</td></tr>'
  return `<section class="tp-card"><div class="tp-head"><div><h2 class="tp-h2">Data klien (PIC Marketing Communication)</h2>
    <p class="tp-sub">Rekomendasi dan monitoring klien dari spreadsheet. Data terakhir diimpor: ${last ? esc(last) : 'belum ada impor'}.</p></div></div>
    ${can ? `<div class="x-row">Jenis data: <select aria-label="Jenis data" data-x-filter="dsJenis">${Object.keys(EXT_DATA).map((k) => `<option value="${k}" ${EXT_UI.dsJenis === k ? 'selected' : ''}>${EXT_DATA[k].label}</option>`).join('')}</select>
      <input type="file" accept=".csv,.xlsx,.xls" data-ext-file="data" aria-label="Pilih berkas data klien"></div>` : '<p class="tp-hint">Impor data hanya untuk PIC Marketing Communication dan Manajer Operasional.</p>'}
    </section>
    ${extImpPreview()}
    <section class="tp-card"><h3 class="tp-h2" style="font-size:1.05rem">Sumber data impor</h3>
      <div class="tp-table-wrap"><table class="tp-table"><thead><tr><th>Berkas</th><th>Jenis</th><th>Waktu impor</th><th>Oleh</th><th>Valid</th><th>Gagal</th><th>Alasan gagal (maks 10)</th></tr></thead>
      <tbody>${EXT.sources.slice().reverse().map((s) => `<tr><td>${esc(s.file)}</td><td>${esc(EXT_DATA[s.jenis].label)}</td><td>${esc(s.waktu)}</td><td>${esc(s.oleh)}</td><td>${s.valid}</td><td>${s.gagal}</td><td class="tp-hint">${s.alasan.map(esc).join('<br>') || '-'}</td></tr>`).join('') || '<tr><td colspan="7">Belum ada impor.</td></tr>'}</tbody></table></div></section>
    <section class="tp-card"><h3 class="tp-h2" style="font-size:1.05rem">Rekomendasi klien (20 terbaru)</h3>
      <div class="tp-table-wrap"><table class="tp-table"><thead><tr><th>Klien</th><th>Rekomendasi</th><th>Tanggal</th><th>Sumber</th></tr></thead><tbody>${table(ds.rekomendasi, ['klien', 'rekomendasi', 'tanggal'])}</tbody></table></div></section>
    <section class="tp-card"><h3 class="tp-h2" style="font-size:1.05rem">Monitoring klien (20 terbaru)</h3>
      <div class="tp-table-wrap"><table class="tp-table"><thead><tr><th>Klien</th><th>Metrik</th><th>Nilai</th><th>Tanggal</th><th>Sumber</th></tr></thead><tbody>${table(ds.monitoring, ['klien', 'metrik', 'nilai', 'tanggal'])}</tbody></table></div></section>`
}

/* ---------- 3. Pembayaran ---------- */
function extPayVisible(p) { return extCan('bayarPutus') || p.pengaju === TP_SESS.id }
function extPayAdd() {
  if (!extCan('bayarAjukan')) return toast('Jabatan Anda tidak bisa mengajukan pembayaran.')
  const penerima = $('#xp-pen').value.trim(), deskripsi = $('#xp-desc').value.trim(), nominal = Number($('#xp-nom').value), tanggal = $('#xp-tgl').value
  if (!penerima || !deskripsi || !(nominal > 0) || !extIsDate(tanggal)) return toast('Penerima, deskripsi, nominal (lebih dari 0), dan tanggal wajib diisi.')
  const id = 'pay-' + Date.now().toString(36)
  EXT.payments.push({ id, tanggal, penerima, deskripsi, nominal, status: 'diajukan', pengaju: TP_SESS.id, pengajuLabel: extWho(), log: [] })
  EXT.pay.push({ waktu: tpNowStr(), oleh: extWho(), peran: TP_SESS.id, id, penerima, dari: null, ke: 'diajukan' })
  extSave(); tpRefresh(); toast('Pengajuan dicatat.')
}
function extPaySet(id, to) {
  if (!extCan('bayarPutus')) return toast('Hanya Manajer Operasional yang bisa menyetujui pembayaran.')
  const p = EXT.payments.find((x) => x.id === id)
  if (!p || !(EXT_PAY_NEXT[p.status] || []).includes(to)) return
  p.log.push({ waktu: tpNowStr(), oleh: extWho(), dari: p.status, ke: to })
  EXT.pay.push({ waktu: tpNowStr(), oleh: extWho(), peran: TP_SESS.id, id, penerima: p.penerima, dari: p.status, ke: to })
  p.status = to; extSave(); tpRefresh()
}
function extPanelBayar() {
  const sub = `<div class="x-row"><button type="button" class="tp-btn ${EXT_UI.pay === 'daftar' ? 'tp-btn--primary' : 'tp-btn--ghost'} tp-btn--sm" data-tp-act="x-pay-tab" data-id="daftar">Daftar pembayaran</button>
    <button type="button" class="tp-btn ${EXT_UI.pay === 'riwayat' ? 'tp-btn--primary' : 'tp-btn--ghost'} tp-btn--sm" data-tp-act="x-pay-tab" data-id="riwayat">Riwayat perubahan</button></div>`
  if (EXT_UI.pay === 'riwayat') {
    const rows = EXT.pay.slice().reverse().filter((l) => extCan('bayarPutus') || (EXT.payments.find((p) => p.id === l.id) || {}).pengaju === TP_SESS.id)
    return `<section class="tp-card"><h2 class="tp-h2">Pembayaran</h2>${sub}
      <div class="tp-table-wrap"><table class="tp-table"><thead><tr><th>Waktu</th><th>Penerima</th><th>Oleh</th><th>Perubahan</th></tr></thead><tbody>
      ${rows.map((l) => `<tr><td>${esc(l.waktu)}</td><td>${esc(l.penerima)}</td><td>${esc(l.oleh)}</td><td>${l.dari ? esc(EXT_PAY[l.dari]) + ' &rarr; ' : ''}${esc(EXT_PAY[l.ke])}</td></tr>`).join('') || '<tr><td colspan="4">Belum ada riwayat.</td></tr>'}
      </tbody></table></div><p class="tp-hint">Riwayat tidak bisa diubah atau dihapus dari layar ini.</p></section>`
  }
  const list = EXT.payments.filter(extPayVisible).slice().reverse()
  return `<section class="tp-card"><h2 class="tp-h2">Pembayaran</h2>${sub}
    <p class="tp-hint">Alur contoh, belum disahkan: PIC mengajukan, Manajer Operasional menyetujui atau menolak, lalu menandai dibayar. Satu tahap, tanpa batas nominal. PIC hanya melihat pengajuannya sendiri.</p>
    <div class="tp-table-wrap"><table class="tp-table"><thead><tr><th>Tanggal</th><th>Penerima</th><th>Deskripsi</th><th>Nominal</th><th>Diajukan oleh</th><th>Status</th><th>Aksi</th></tr></thead><tbody>
    ${list.map((p) => `<tr><td>${esc(p.tanggal)}</td><td>${esc(p.penerima)}</td><td>${esc(p.deskripsi)}</td><td>Rp ${Number(p.nominal).toLocaleString('id-ID')}</td><td>${esc(p.pengajuLabel)}</td><td>${EXT_PAY[p.status]}</td>
      <td>${extCan('bayarPutus') && EXT_PAY_NEXT[p.status] ? EXT_PAY_NEXT[p.status].map((to) => `<button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="x-pay-set" data-id="${esc(p.id)}" data-to="${to}">${{ disetujui: 'Setujui', ditolak: 'Tolak', dibayar: 'Tandai dibayar' }[to]}</button>`).join(' ') : '<span class="tp-hint">-</span>'}</td></tr>`).join('')
      || '<tr><td colspan="7">Belum ada pengajuan.</td></tr>'}</tbody></table></div></section>
    ${extCan('bayarAjukan') ? `<section class="tp-card"><h3 class="tp-h2" style="font-size:1.05rem">Ajukan pembayaran</h3>
      <div class="x-row"><input id="xp-pen" placeholder="Penerima"><input id="xp-desc" placeholder="Deskripsi"><input id="xp-nom" type="number" min="1" placeholder="Nominal (Rp)"><input id="xp-tgl" type="date" value="${extToday()}"><button type="button" class="tp-btn tp-btn--primary" data-tp-act="x-pay-add">Ajukan</button></div></section>` : ''}`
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
  if (!extCan('pphUbah')) return toast('Hanya Manajer Operasional yang bisa mengubah konfigurasi.')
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
  const t = $('#xk-tgl').value, j = $('#xk-jenis').value, k = $('#xk-kat').value.trim(), n = Number($('#xk-nom').value), ket = $('#xk-ket').value.trim()
  if (!extIsDate(t) || !k || !(n > 0)) return toast('Tanggal, kategori, dan nominal (lebih dari 0) wajib diisi.')
  EXT.keu.push({ tanggal: t, jenis: j, kategori: k, nominal: n, ket }); extSave(); tpRefresh()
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
  const c = EXT.pph, edit = extCan('pphUbah'), dis = edit ? '' : 'disabled', v = c.verif
  const statusTxt = v.status === 'terverifikasi' ? `<span class="x-badge x-s-terunggah">${ic('Check', 14)} Terverifikasi ${esc(v.oleh)}, ${esc(v.kapan)}</span>` : `<span class="x-badge x-s-perlu_diperbarui">${ic('AlertTriangle', 14)} BELUM DIVERIFIKASI AKUNTAN</span>`
  const keu = EXT.keu.filter((x) => !EXT_UI.periode || x.tanggal.startsWith(EXT_UI.periode))
  const tIn = keu.filter((x) => x.jenis === 'pemasukan').reduce((s, x) => s + x.nominal, 0)
  const tOut = keu.filter((x) => x.jenis === 'pengeluaran').reduce((s, x) => s + x.nominal, 0)
  const r = EXT_UI.calc
  return `<section class="tp-card"><h2 class="tp-h2">Konfigurasi PPh 21</h2>
    <p class="tp-hint">Tarif, batas, dan parameter sengaja dikosongkan. Akuntan mengisinya (Manajer Operasional mengubah). Direktur memverifikasi. Setiap perubahan menaikkan versi dan mengembalikan status ke belum diverifikasi. Versi ${c.versi} ${statusTxt}</p>
    <div class="tp-table-wrap"><table class="tp-table"><thead><tr><th>Lapisan</th><th>Batas bawah (Rp)</th><th>Batas atas (Rp)</th><th>Tarif (%)</th></tr></thead><tbody>
    ${c.brackets.map((b, i) => `<tr><td>Lapisan ${i + 1}</td>
      <td><input ${dis} value="${esc(b.bawah)}" placeholder="belum diisi" data-x-cfg="b:${i}:bawah"></td>
      <td><input ${dis} value="${esc(b.atas)}" placeholder="kosong = tanpa batas" data-x-cfg="b:${i}:atas"></td>
      <td><input ${dis} value="${esc(b.tarif)}" placeholder="belum diisi" data-x-cfg="b:${i}:tarif"></td></tr>`).join('')}</tbody></table></div>
    <div class="x-row">Parameter pengurang: <input ${dis} value="${esc(c.pengurang)}" placeholder="belum diisi akuntan" data-x-cfg="p:0:pengurang">
      Dasar hukum: <input ${dis} value="${esc(c.dasar)}" placeholder="belum diisi akuntan" data-x-cfg="m:0:dasar">
      Berlaku mulai: <input ${dis} type="date" value="${esc(c.berlaku)}" data-x-cfg="m:0:berlaku"></div>
    ${extCan('pphVerif') ? `<button type="button" class="tp-btn tp-btn--ghost" data-tp-act="x-pph-verif">Tandai terverifikasi (pihak berwenang)</button>` : ''}
    ${!edit ? '<p class="tp-hint">Pengubahan konfigurasi hanya untuk Manajer Operasional.</p>' : ''}</section>
  <section class="tp-card"><h2 class="tp-h2">Hitung PPh 21 (simulasi)</h2>
    <div class="x-row">Bruto bulanan (Rp): <input id="xg-gross" type="number" min="0"><button type="button" class="tp-btn tp-btn--primary" data-tp-act="x-pph-calc">Hitung</button></div>
    ${r ? (r.error ? `<p><strong>${esc(r.error)}</strong></p>` : `<p>Versi konfigurasi ${r.versi}. Bruto ${rp(r.gross)}, pengurang ${rp(r.pengurang)}, penghasilan kena pajak ${rp(r.kena)}.</p>
      <div class="tp-table-wrap"><table class="tp-table"><thead><tr><th>Bagian</th><th>Tarif</th><th>PPh</th></tr></thead><tbody>${r.rinci.map((x) => `<tr><td>${rp(x.bagian)}</td><td>${(x.rate * 100).toFixed(2)}%</td><td>${rp(x.t)}</td></tr>`).join('')}</tbody></table></div>
      <p><strong>Total PPh 21: ${rp(r.pajak)}</strong> <span class="x-badge x-s-perlu_diperbarui">Belum diverifikasi akuntan. Bukan angka resmi.</span></p>`) : ''}</section>
  <section class="tp-card"><h2 class="tp-h2">Laporan keuangan</h2>
    <div class="x-row">Periode: <input type="month" value="${esc(EXT_UI.periode)}" data-x-filter="periode"> <button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="x-pph-all">Semua</button>
      <button type="button" class="tp-btn tp-btn--primary" data-tp-act="x-pph-export">${ic('Download', 16)} Ekspor rekap (CSV)</button></div>
    <p>Pemasukan: <strong>${rp(tIn)}</strong> &nbsp; Pengeluaran: <strong>${rp(tOut)}</strong> &nbsp; Selisih: <strong>${rp(tIn - tOut)}</strong></p>
    <div class="tp-table-wrap"><table class="tp-table"><thead><tr><th>Tanggal</th><th>Jenis</th><th>Kategori</th><th>Nominal</th><th>Keterangan</th></tr></thead><tbody>
    ${keu.map((x) => `<tr><td>${esc(x.tanggal)}</td><td>${esc(x.jenis)}</td><td>${esc(x.kategori)}</td><td>${rp(x.nominal)}</td><td>${esc(x.ket)}</td></tr>`).join('') || '<tr><td colspan="5">Belum ada data.</td></tr>'}</tbody></table></div>
    <div class="x-row"><input id="xk-tgl" type="date" value="${extToday()}"><select id="xk-jenis"><option value="pemasukan">Pemasukan</option><option value="pengeluaran">Pengeluaran</option></select>
      <input id="xk-kat" placeholder="Kategori"><input id="xk-nom" type="number" min="1" placeholder="Nominal (Rp)"><input id="xk-ket" placeholder="Keterangan"><button type="button" class="tp-btn tp-btn--primary" data-tp-act="x-keu-add">Simpan</button></div></section>`
}
const rp = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID')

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
function extLetterCommit() {
  const p = EXT_UI.imp; if (!p || !extCan('suratImpor')) return toast('Hanya Manajer Operasional yang bisa mengimpor surat.')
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
  const t = EXT_UI.letter, def = EXT_LETTERS[t], list = EXT.letters[t]
  const hdr = def.cols.map((c) => c[0])
  return `<section class="tp-card"><h2 class="tp-h2">Surat &amp; data via Excel</h2>
    <div class="x-row">Jenis: <select aria-label="Jenis surat" data-x-filter="letter">${Object.keys(EXT_LETTERS).map((k) => `<option value="${k}" ${k === t ? 'selected' : ''}>${EXT_LETTERS[k].label}</option>`).join('')}</select>
      <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="x-tpl">Unduh templat Excel</button>
      <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="x-letter-export">${ic('Download', 16)} Ekspor data (Excel)</button>
      ${extCan('suratImpor') ? `<input type="file" accept=".xlsx,.xls,.csv" data-ext-file="letter" aria-label="Pilih berkas surat">` : '<span class="tp-hint">Impor hanya untuk Manajer Operasional.</span>'}</div>
    <p class="tp-hint">Kolom: ${hdr.join(', ')}. Format tanggal YYYY-MM-DD. Data tidak ditimpa tanpa konfirmasi.</p></section>
  ${extImpPreview()}
  <section class="tp-card"><div class="tp-table-wrap"><table class="tp-table"><thead><tr>${hdr.map((h) => `<th>${h}</th>`).join('')}<th>Diubah</th></tr></thead><tbody>
    ${list.map((r) => `<tr>${hdr.map((h) => `<td>${esc(r[h] ?? '')}</td>`).join('')}<td class="tp-hint">${esc(r.diubahOleh || '-')}<br>${esc(r.diubahPada || '-')}</td></tr>`).join('') || `<tr><td colspan="${hdr.length + 1}">Belum ada data.</td></tr>`}
  </tbody></table></div></section>`
}

/* ---------- Penyambung navigasi & aksi ---------- */
const TP_EXT_NOFILTER = ['pantau', 'dataklien', 'bayar', 'pph', 'surat']
const TP_EXT_PANELS = { pantau: extPanelPantau, dataklien: extPanelData, bayar: extPanelBayar, pph: extPanelPph, surat: extPanelSurat }
Object.assign(TP_TITLES, { pantau: 'Pemantauan Konten', dataklien: 'Data Klien', bayar: 'Pembayaran', pph: 'PPh 21 & Keuangan', surat: 'Surat & Excel' })
Object.assign(TP_NAV_ICON, { pantau: 'Calendar', dataklien: 'FileUp', bayar: 'Send', pph: 'BarChart3', surat: 'FileText' })
Object.assign(TP_NAV_BY_ROLE, {
  direktur: [...TP_NAV_BY_ROLE.direktur, 'pantau', 'dataklien', 'pph', 'surat'],
  manajer: [...TP_NAV_BY_ROLE.manajer, 'pantau', 'dataklien', 'bayar', 'pph', 'surat'],
  pic_konten: [...TP_NAV_BY_ROLE.pic_konten, 'pantau', 'dataklien', 'bayar'],
  pic_live: [...TP_NAV_BY_ROLE.pic_live, 'bayar'],
  pic_kol: [...TP_NAV_BY_ROLE.pic_kol, 'bayar'],
})
TP_NAV_GROUPS.push(['Monitoring', ['pantau', 'dataklien']], ['Keuangan', ['bayar', 'pph']], ['Surat', ['surat']])

Object.assign(TP_ACTS, {
  'x-ev': (el) => extOpenEv(el.dataset.id),
  'x-ev-save': (el) => extSaveEv(el.dataset.id),
  'x-ok': (el) => extConfirm(el.dataset.id),
  'x-log': (el) => { EXT_UI.open = EXT_UI.open === el.dataset.id ? null : el.dataset.id; tpRefresh() },
  'x-cancel': () => extCancelImp(),
  'x-data-commit': () => extDataCommit(),
  'x-letter-commit': () => extLetterCommit(),
  'x-pay-tab': (el) => { EXT_UI.pay = el.dataset.id; tpRefresh() },
  'x-pay-add': () => extPayAdd(),
  'x-pay-set': (el) => extPaySet(el.dataset.id, el.dataset.to),
  'x-pph-verif': () => extPphVerify(),
  'x-pph-calc': () => extPphCalc(),
  'x-pph-all': () => { EXT_UI.periode = ''; tpRefresh() },
  'x-pph-export': () => extPphExport(),
  'x-keu-add': () => extKeuAdd(),
  'x-tpl': () => extTemplate(),
  'x-letter-export': () => extLetterExport(),
})

/* Perubahan input: filter, status, konfigurasi, dan berkas impor. Listener ini terpisah dari tp.js. */
document.addEventListener('change', (e) => {
  const t = e.target
  if (!(t instanceof HTMLElement) || !TP_SESS) return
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
if (typeof module !== 'undefined') module.exports = { extCheck, extValidate, extPphHitung, extPphReady }
