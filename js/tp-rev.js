/* =========================================================
   PORTAL TRANSPARANSI v13 — penyesuaian per jabatan
   File ini dimuat paling akhir (setelah tp-ext.js) dan menyelaraskan navigasi.
   - PIC Konten       : unggah video, galeri media & kalender universal.
   - PIC Desain       : unggah materi ke jadwal posting + Download HD.
   - PIC Live         : dashboard live sebagai halaman utama.
   - PIC Marketing Comm.: dashboard monitoring & rekomendasi klien (mengikuti Direktur).
   - KOL              : tanggal posting tampil di Kalender Posting.
   ========================================================= */

/* ---------- Label jabatan & judul menu ---------- */
Object.assign(TP_JOB_LABEL, { pic_mc: 'PIC Marketing Communication', talent_video: 'Talent Video' })
Object.assign(TP_JOB_CODE, { pic_mc: 'MKC', talent_video: 'TVD' })
Object.assign(TP_TITLES, { materi: 'Unggah Materi', uploads: 'Unggah Media', visit: 'Kalender Visit' })
Object.assign(TP_NAV_ICON, { materi: 'FileUp', uploads: 'FileUp', visit: 'MapPin' })

Object.assign(TP_TIPS, {
  pic_konten: ['Unggah video yang baru tayang lewat form di Analisis video atau Unggah Media.', 'Tambahkan jadwal minggu ini, Laporan Konten, dan Catatan alasan di Kalender.', 'Periksa engagement video dibanding rata-rata periode ini.'],
  pic_live: ['Lihat siaran terdekat serta jadwal & Laporan Live terintegrasi di Kalender.', 'Unggah bukti sesi live & tangkapan layar di Unggah Media atau Risiko & Insiden.', 'Pantau penjualan siaran di grafik dashboard.'],
  pic_desain: ['Buka Unggah Materi, Aset Desain, atau Unggah Media untuk mengirim poster, foto, dan video.', 'Tambahkan jadwal minggu ini & Catatan kendala desain di Kalender.', 'Bandingkan performa visual lewat Performa Klien.'],
  pic_mc: ['Kelola rekomendasi dan monitoring klien terbaru per brand di menu Informasi Client.', 'Pantau tren konten klien melalui Laporan Konten dan koordinasi di Room Chat.', 'Catat insiden atau risiko klien secara langsung agar Direktur segera menindaklanjuti.'],
  talent_video: ['Lihat jadwal syuting dan posting video di Kalender.', 'Unggah video konten terbaru di Analisis Video atau Unggah Media.', 'Periksa catatan arahan dari Manajer Operasional atau PIC Konten di Kalender.'],
})

/* ---------- Navigasi final per jabatan (matriks RBAC ketat 9 role + Client) ---------- */
const TP_DIRECTOR_ONLY_MENUS = ['pph', 'karyawan', 'surat', 'template', 'admin', 'dataklien']
const TP_FINANCE_ONLY_MENUS = [...TP_DIRECTOR_ONLY_MENUS, 'bayar']
Object.assign(TP_NAV_BY_ROLE, {
  direktur: ['ringkasan', 'konten', 'video', 'live', 'kol', 'kalender', 'visit', 'aset', 'materi', 'uploads', 'performa', 'portofolio', 'livetalent', 'template', 'risiko', 'riwayat', 'pantau', 'infoclient', 'dataklien', 'karyawan', 'bayar', 'pph', 'surat', 'validasi', 'chat', 'pengaturan', 'admin'],
  sekretaris: ['bayar', 'karyawan', 'pph', 'surat', 'chat', 'pengaturan'],
  manajer: ['ringkasan', 'konten', 'video', 'live', 'kol', 'kalender', 'visit', 'aset', 'materi', 'uploads', 'risiko', 'riwayat', 'chat', 'pengaturan'],
  pic_konten: ['ringkasan', 'kalender', 'visit', 'uploads', 'riwayat', 'risiko', 'chat', 'pengaturan'],
  talent_video: ['ringkasan', 'kalender', 'visit', 'uploads', 'riwayat', 'risiko', 'chat', 'pengaturan'],
  pic_desain: ['ringkasan', 'kalender', 'visit', 'uploads', 'riwayat', 'risiko', 'chat', 'pengaturan'],
  pic_live: ['ringkasan', 'live', 'kalender', 'visit', 'riwayat', 'risiko', 'chat', 'pengaturan'],
  pic_kol: ['ringkasan', 'kol', 'kalender', 'visit', 'riwayat', 'risiko', 'chat', 'pengaturan'],
  admin_handling: ['ringkasan', 'kalender', 'visit', 'uploads', 'risiko', 'riwayat', 'pantau', 'chat', 'pengaturan'],
  pic_mc: ['ringkasan', 'kalender', 'visit', 'pantau', 'risiko', 'riwayat', 'chat', 'konten', 'infoclient', 'pengaturan'],
  klien: ['ringkasan', 'konten', 'live', 'kol', 'kalender', 'infoclient', 'risiko', 'riwayat', 'chat', 'pengaturan'],
})
TP_NAV_GROUPS.splice(0, TP_NAV_GROUPS.length,
  ['Menu utama', ['ringkasan']],
  ['Laporan', ['konten', 'video', 'live', 'kol', 'kalender', 'visit', 'aset', 'materi', 'uploads']],
  ['Kolaborasi & TTD', ['chat', 'validasi']],
  ['Analisis', ['performa', 'portofolio', 'livetalent']],
  ['Dokumen', ['template']],
  ['Informasi', ['risiko', 'riwayat']],
  ['Monitoring', ['pantau', 'infoclient', 'dataklien']],
  ['SDM & Keuangan', ['karyawan', 'bayar', 'pph']],
  ['Surat', ['surat']],
  ['Sistem', ['admin']])

/* ---------- Utilitas kecil ---------- */
const tpBytes = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' KB')

/* Dashboard PIC Live: ringkasan siaran, penjualan, dan insiden */
function tpPanelDashLive() {
  const cur = tpAggLive(tpLive('cur'))
  const today = tpIso(new Date())
  const tickets = TP.incidentTickets.filter((t) => !t.isDeleted && tpMayView(t))
  const insiden = tickets.filter((t) => tpIn(t.sessionDate, 'cur')).length
  const menunggu = tickets.filter((t) => t.handoverRequested && !t.handoverApprovedByClient).length
  const next = TP.liveSessions
    .filter((s) => !s.isDeleted && tpMayView(s) && tpBrandOk(s) && s.date >= today)
    .sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')))
    .slice(0, 5)
  const nextHtml = next.length
    ? `<ul class="tp-cal-list">${next.map((s) => `<li class="tp-cal-item">
        <div class="tp-cal-item-h"><strong>${tpDayLong(s.date)}</strong> ${tpChip(s.status === 'scheduled' ? 'info' : 'mute', '', s.status === 'scheduled' ? 'Terjadwal' : 'Proses rekap')}</div>
        <p class="tp-cal-item-t">${esc(s.brand)} · ${esc(s.platform)}</p>
        <p class="tp-hint">${tpNum(s.durationMinutes)} menit · target: ${esc(s.clientTargetPromo || 'belum diisi')}</p>
      </li>`).join('')}</ul>`
    : tpEmpty('Belum ada siaran terjadwal untuk klien ini.')
  return `
  <div class="tp-stats-row">
    ${tpStatCard('blue1', 'Siaran periode ini', tpNum(tpLive('cur').length), 'siaran yang sudah tayang', 'Radio', 'live')}
    ${tpStatCard('blue2', 'Total penonton', tpCompact(cur.views), 'penonton siaran', 'Eye', 'live')}
    ${tpStatCard('blue3', 'Klik produk', tpCompact(cur.clicks), 'penonton yang membuka produk', 'MousePointerClick', 'live')}
    ${tpStatCard('blue1', 'Pesanan', tpCompact(cur.orders), 'pesanan dari siaran', 'Send', 'live')}
    ${tpStatCard('blue2', 'Insiden periode ini', tpNum(insiden), menunggu ? menunggu + ' menunggu persetujuan klien' : 'tidak ada pengajuan tertunda', 'ShieldCheck', 'risiko')}
  </div>
  ${tpAlertList()}
  <div class="tp-grid" style="margin-top:1rem">
    <section class="tp-card" style="grid-column:1/-1"><h2 class="tp-h3">Siaran berikutnya</h2>${nextHtml}
      <p class="tp-hint" style="margin-top:.6rem"><button type="button" class="tp-btn tp-btn--ghost tp-btn--sm" data-tp-act="tab" data-id="live">Buka Laporan Live</button></p></section>
  </div>
  <details class="tp-fold"><summary>${ic('BarChart3', 18)} Lihat grafik dan corong penjualan</summary>
    <section class="tp-card tp-charts" style="margin-top:0"><div>${tpLineChart()}</div><div>${tpFunnelHtml()}</div></section>
  </details>
  ${tpRoleExtra()}
  ${tpHelp([['Dashboard Live', 'Ringkasan siaran periode ini. Angka penonton, klik, dan pesanan mengikuti filter periode dan klien.'], ['Insiden', 'Insiden dicatat di menu Risiko & Insiden.']])}`
}

/* Dashboard PIC Marketing Communication: monitoring dan rekomendasi klien (seperti Direktur) */
function tpPanelMcHome() {
  const rek = (EXT.data.rekomendasi || []).slice()
  const mon = (EXT.data.monitoring || []).slice()
  const klienSet = new Set([...rek, ...mon].map((r) => r.klien).filter(Boolean))
  const last = EXT.sources.length ? EXT.sources[EXT.sources.length - 1].waktu : 'belum ada impor'
  const byTgl = (a, b) => String(b.tanggal || '').localeCompare(String(a.tanggal || ''))
  const rekTerbaru = rek.sort(byTgl).slice(0, 5)
  const monTerbaru = mon.sort(byTgl).slice(0, 5)
  const listRek = rekTerbaru.length
    ? `<ul class="tp-cal-list">${rekTerbaru.map((r) => `<li class="tp-cal-item"><div class="tp-cal-item-h"><strong>${esc(r.klien)}</strong></div><p class="tp-cal-item-t">${esc(r.rekomendasi)}</p><p class="tp-hint">${esc(r.tanggal)}</p></li>`).join('')}</ul>`
    : tpEmpty('Belum ada rekomendasi klien. Tambah atau impor lewat menu Informasi Client.')
  const listMon = monTerbaru.length
    ? `<ul class="tp-cal-list">${monTerbaru.map((r) => `<li class="tp-cal-item"><div class="tp-cal-item-h"><strong>${esc(r.klien)}</strong></div><p class="tp-cal-item-t">${esc(r.metrik)}: ${esc(r.nilai)}</p><p class="tp-hint">${esc(r.tanggal)}</p></li>`).join('')}</ul>`
    : tpEmpty('Belum ada data monitoring klien. Tambah atau impor lewat menu Informasi Client.')
  return `
  <div class="tp-stats-row">
    ${tpStatCard('blue1', 'Klien terpantau', tpNum(klienSet.size), 'klien dengan data masuk', 'Users', 'infoclient')}
    ${tpStatCard('blue2', 'Rekomendasi klien', tpNum(rek.length), 'rekomendasi tercatat', 'MessageSquare', 'infoclient')}
    ${tpStatCard('blue3', 'Data monitoring', tpNum(mon.length), 'baris metrik klien', 'TrendingUp', 'infoclient')}
    ${tpStatCard('blue1', 'Impor terakhir', last, 'sumber data klien', 'FileUp', 'infoclient')}
  </div>
  <div class="tp-grid" style="margin-top:1rem">
    <section class="tp-card"><h2 class="tp-h3">Rekomendasi klien terbaru</h2>${listRek}</section>
    <section class="tp-card"><h2 class="tp-h3">Monitoring klien terbaru</h2>${listMon}</section>
  </div>
  <p class="tp-hint" style="margin-top:.8rem"><button type="button" class="tp-btn tp-btn--primary tp-btn--sm" data-tp-act="tab" data-id="infoclient">Buka Informasi Client lengkap</button></p>
  ${tpRoleExtra()}
  ${tpHelp([['Monitoring klien', 'Metrik kinerja klien yang disinkronkan per brand secara langsung.'], ['Rekomendasi klien', 'Saran tindak lanjut untuk klien yang terhubung ke Informasi Client.']])}`
}

/* Unggah Materi (PIC Desain): materi dicatat pada jadwal posting dan langsung tampil di kalender Manajer */
function tpPanelMateri() {
  const from = tpIso(new Date(Date.now() - 14 * 864e5))
  const list = TP.scheduledPosts
    .filter((s) => !s.isDeleted && tpMayView(s) && tpBrandOk(s) && s.date >= from)
    .sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')))
  const sudah = list.filter((s) => s.material).length
  const subLocked = typeof tpIsPicSubmissionLocked === 'function' && tpIsPicSubmissionLocked()
  const rows = list.map((s) => {
    const m = s.material
    const mUrl = (m && m.url) || s.mediaUrl || ''
    const isVid = m && ((m.type && String(m.type).startsWith('video/')) || /\.(mp4|webm|mov)(\?|$)/i.test(mUrl))
    const preview = m && isVid && mUrl
      ? `<video src="${esc(mUrl)}" class="tp-mat-thumb" muted playsinline preload="metadata"></video>`
      : m && (m.thumb || mUrl)
        ? `<img src="${esc(m.thumb || mUrl)}" alt="Pratinjau ${esc(m.name)}" class="tp-mat-thumb">`
        : `<span class="tp-mat-thumb tp-mat-thumb--none" aria-hidden="true">${ic('Image', 22)}</span>`
    const status = m
      ? tpChip('ok', 'Check', 'Materi terunggah')
      : tpChip('warn', 'AlertTriangle', 'Belum ada materi')
    const info = m
      ? `<p class="tp-hint">${esc(m.name)} · ${tpBytes(m.size)} · ${esc(m.uploadedAt)}</p>`
      : '<p class="tp-hint">Unggah gambar, poster, atau video untuk jadwal ini (maks 25 MB).</p>'
    const schedLbl = s.title || s.format || 'Jadwal Unggahan'
    const schedMeta = [s.brand, s.title && s.title !== s.format ? s.format : '', s.platform].filter(Boolean).join(' · ')
    const actsHtml = subLocked
      ? `<p class="tp-hint">${ic('Lock', 15)} Pengisian dikunci otomatis melewati batas waktu.</p>`
      : `<div class="tp-row-actions">
          <label class="tp-btn tp-btn--ghost tp-file">${ic('FileUp', 18)} ${m ? 'Ganti materi' : 'Unggah materi'}
            <input type="file" class="tp-sr" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime,application/pdf" data-tp-materi="${esc(s.id)}" aria-label="Unggah materi untuk ${esc(schedLbl)}"></label>
          ${m && mUrl ? `<button type="button" class="tp-btn tp-btn--ghost" data-tp-act="media-preview" data-url="${esc(mUrl)}" data-mime="${esc(m.type || '')}" data-title="${esc(m.name || schedLbl)}">${ic('Eye', 18)} Pratinjau</button>` : ''}
          ${m && mUrl ? `<a class="tp-btn tp-btn--ghost" href="${esc(s.hd_file_url || mUrl)}" download="${esc(m.name || schedLbl)}" target="_blank" rel="noopener noreferrer">${ic('Download', 18)} Download HD</a>` : ''}
          ${m ? `<button type="button" class="tp-btn tp-btn--ghost" data-tp-act="materi-clear" data-id="${esc(s.id)}">${ic('Trash2', 18)} Hapus materi</button>` : ''}
        </div>`
    return `<li class="tp-card tp-mat">
      <div class="tp-mat-l">${preview}</div>
      <div class="tp-mat-b">
        <p class="tp-kicker-sm">${tpDayLong(s.date)}${s.time ? ' · ' + esc(s.time) : ''}</p>
        <p class="tp-media-t">${esc(schedLbl)}</p>
        ${schedMeta ? `<p class="tp-plat">${esc(schedMeta)}</p>` : ''}
        ${s.note ? `<p class="tp-hint" style="margin:.25rem 0"><strong>Catatan:</strong> ${esc(s.note)}</p>` : ''}
        <div style="margin:.35rem 0">${status}</div>
        ${info}
        ${actsHtml}
      </div>
    </li>`
  }).join('')
  return `
  <div class="tp-head"><div><h2 class="tp-h2">Unggah materi</h2>
    <p class="tp-sub">Pilih jadwal posting, lalu unggah materinya. Materi yang sudah diunggah langsung tampil di Kalender Manajer Operasional.</p></div></div>
  ${typeof tpDeadlineNoticeHtml === 'function' ? tpDeadlineNoticeHtml() : ''}
  <div class="tp-stats-row tp-stats-row--3">
    <div class="tp-stat tp-stat--blue1"><span class="tp-stat-l">Jadwal aktif</span><span class="tp-stat-v">${tpNum(list.length)}</span><span class="tp-stat-s">14 hari terakhir dan mendatang</span></div>
    <div class="tp-stat tp-stat--blue2"><span class="tp-stat-l">Sudah ada materi</span><span class="tp-stat-v">${tpNum(sudah)}</span><span class="tp-stat-s">terhubung ke jadwal</span></div>
    <div class="tp-stat tp-stat--blue3"><span class="tp-stat-l">Belum ada materi</span><span class="tp-stat-v">${tpNum(list.length - sudah)}</span><span class="tp-stat-s">perlu diunggah</span></div>
  </div>
  ${list.length ? `<ul class="tp-mat-list">${rows}</ul>` : tpEmpty('Belum ada jadwal. Manajer Operasional menambahkan jadwal di Kalender.')}`
}

function tpMakeThumb(file) {
  return new Promise((resolve) => {
    if (!file || !String(file.type).startsWith('image/')) return resolve(null)
    const r = new FileReader()
    r.onerror = () => resolve(null)
    r.onload = () => {
      const img = new Image()
      img.onerror = () => resolve(null)
      img.onload = () => {
        const k = Math.min(1, 240 / Math.max(img.width, img.height))
        const c = document.createElement('canvas')
        c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k))
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
        resolve(c.toDataURL('image/jpeg', 0.7))
      }
      img.src = r.result
    }
    r.readAsDataURL(file)
  })
}

async function tpMateriSet(id, file) {
  if (!tpCan('materi')) return toast('Jabatan Anda tidak punya akses untuk mengunggah materi.')
  if (typeof tpIsPicSubmissionLocked === 'function' && tpIsPicSubmissionLocked()) return toast(tpPlannerWindowState().reason || 'Pengisian sedang dikunci oleh batas waktu.')
  const item = tpFind('scheduledPosts', id)
  if (!item || item.isDeleted || !file) return toast('Jadwal tidak ditemukan.')
  toast('Mengunggah materi...')
  let url = ''
  let mime = file.type || 'berkas'
  let size = file.size
  let fileName = file.name
  let thumb = await tpMakeThumb(file)
  if (typeof tpUploadFileToServer === 'function') {
    const up = await tpUploadFileToServer(file)
    if (!up.ok) return toast(up.error || 'Gagal mengunggah materi.')
    url = up.url
    mime = up.mimeType || mime
    size = up.size || size
    fileName = up.fileName || fileName
    if (up.thumb) thumb = up.thumb
    if (typeof tpRegisterUploadedRecord === 'function') {
      tpRegisterUploadedRecord({
        title: (item.title || item.format || 'Materi Jadwal') + ' · ' + item.brand,
        category: mime.startsWith('video/') ? 'video' : mime === 'application/pdf' ? 'dokumen' : 'desain',
        brand: item.brand,
        uploadRes: up,
        notes: 'Materi jadwal ' + item.date,
        targetModule: 'scheduledPosts',
        targetId: item.id,
      })
    }
  }
  const before = tpClone(item)
  item.material = { name: fileName, type: mime, size, url, uploadedAt: tpNowStr(), by: 'PIC Desain', thumb }
  if (url) {
    item.mediaUrl = url
    item.thumbnail_url = thumb || url
    item.hd_file_url = url
    item.mediaName = fileName
    item.mediaType = mime
    item.mediaSize = size
  }
  const lbl = item.title || item.format || tpDayShort(item.date)
  tpRecord('scheduledPosts', before, item, 'Unggah materi "' + lbl + '"')
  tpLog('PIC', 'MATERI', 'Mengunggah materi untuk jadwal "' + lbl + '" (' + tpDayShort(item.date) + ').')
  tpSave(); tpRefresh(); toast('Materi tersimpan dan tampil di Kalender.')
}

Object.assign(TP_ACTS, {
  'materi-clear': (el) => {
    if (typeof tpIsPicSubmissionLocked === 'function' && tpIsPicSubmissionLocked()) return toast(tpPlannerWindowState().reason || 'Pengisian sedang dikunci oleh batas waktu.')
    const item = tpFind('scheduledPosts', el.dataset.id)
    if (!item || !tpCan('materi') || !item.material) return
    const before = tpClone(item)
    const lbl = item.title || item.format || tpDayShort(item.date)
    delete item.material
    delete item.mediaUrl
    delete item.mediaName
    delete item.mediaType
    delete item.mediaSize
    tpRecord('scheduledPosts', before, item, 'Hapus materi "' + lbl + '"')
    tpLog('PIC', 'MATERI', 'Menghapus materi dari jadwal "' + lbl + '".')
    tpSave(); tpRefresh(); toast('Materi dihapus dari jadwal.')
  },
})

/* Form unggah video (PIC Konten & Talent Video) */
function tpVideoUploadHtml() {
  if (typeof tpIsPicSubmissionLocked === 'function' && tpIsPicSubmissionLocked()) {
    return typeof tpDeadlineNoticeHtml === 'function' ? tpDeadlineNoticeHtml() : ''
  }
  const brandDefault = tpScope() !== 'ALL' ? tpScope() : TP_BRANDS[0]
  const sel = (name, opts, cur) => `<select name="${name}" class="tp-input">${opts.map((o) => `<option ${o === cur ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`
  const num = (name, label) => `<label>${label}<input type="number" min="0" name="${name}" class="tp-input" value="0"></label>`
  return `
  ${typeof tpDeadlineNoticeHtml === 'function' ? tpDeadlineNoticeHtml() : ''}
  <section class="tp-card" aria-labelledby="up-vid-h" style="margin-bottom:1.2rem">
    <h2 id="up-vid-h" class="tp-h2" style="font-size:1.05rem">Unggah video baru</h2>
    <p class="tp-hint">Pilih berkas video (MP4, WEBM, MOV · maks 25 MB) dan isi angka performanya. Video dapat langsung diputar di Analisis Video &amp; Galeri Media.</p>
    <form data-tp-form="upvid" style="display:grid;gap:.8rem;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin-top:.8rem">
      <label style="grid-column:1/-1">Judul video<input name="title" class="tp-input" required maxlength="140"></label>
      <label>Tanggal posting<input type="date" name="date" class="tp-input" required value="${tpIso(new Date())}"></label>
      <label>Klien<select name="brand" class="tp-input">${TP_BRANDS.map((b) => `<option ${b === brandDefault ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select></label>
      <label>Platform${sel('platform', TP_POST_PLAT, 'TikTok')}</label>
      <label>Pilar konten${sel('contentPillar', TP_PILLARS, TP_PILLARS[0])}</label>
      <label style="grid-column:1/-1">Berkas video (MP4 / WEBM / MOV)<input type="file" name="berkas" accept="video/mp4,video/webm,video/quicktime" class="tp-input" required data-tp-vidfile></label>
      <p class="tp-hint" data-tp-durasi style="grid-column:1/-1;margin:0">Durasi akan terbaca setelah berkas dipilih.</p>
      ${num('views', 'Views')}${num('likes', 'Like')}${num('comments', 'Comment')}${num('shares', 'Share')}${num('subscribes', 'Subscribe')}
      <div style="grid-column:1/-1"><button type="submit" class="tp-btn tp-btn--primary" data-tp-vid-btn>${ic('FileUp', 18)} Unggah &amp; Simpan Video</button></div>
    </form>
  </section>`
}

async function tpVideoSubmit(f) {
  if (!tpCan('uploadVideo')) return toast('Jabatan Anda tidak punya akses untuk mengunggah video.')
  if (typeof tpIsPicSubmissionLocked === 'function' && tpIsPicSubmissionLocked()) return toast(tpPlannerWindowState().reason || 'Pengisian sedang dikunci oleh batas waktu.')
  const title = String(f.elements.title.value || '').trim()
  const file = f.elements.berkas.files[0]
  if (!title) return toast('Isi judul video terlebih dahulu.')
  if (!file) return toast('Pilih berkas video terlebih dahulu.')
  const btn = f.querySelector('[data-tp-vid-btn]')
  const prevHtml = btn ? btn.innerHTML : ''
  if (btn) { btn.disabled = true; btn.textContent = 'Mengunggah video...' }
  try {
    let up = { ok: true, url: '', fileName: file.name, mimeType: file.type || 'video/mp4', size: file.size, durationSec: Number(f.dataset.durasi) || 0 }
    if (typeof tpUploadFileToServer === 'function') {
      up = await tpUploadFileToServer(file)
      if (!up.ok) return toast(up.error || 'Gagal mengunggah video.')
    }
    const n = (k) => Math.max(0, Number(f.elements[k].value) || 0)
    const dur = up.durationSec || Number(f.dataset.durasi) || 0
    const roleOwner = TP_SESS ? TP_SESS.id : 'pic_konten'
    const item = {
      id: 'post-' + Date.now().toString(36), owner: roleOwner, pic_email: typeof tpCurrentEmail === 'function' ? tpCurrentEmail() : '', created_at: up.createdAt || new Date().toISOString(), format: 'Video',
      date: f.elements.date.value, brand: f.elements.brand.value, platform: f.elements.platform.value,
      contentPillar: f.elements.contentPillar.value, title,
      views: n('views'), likes: n('likes'), comments: n('comments'), shares: n('shares'), subscribes: n('subscribes'),
      status: 'recap', clientFeedback: '', picNote: '', isLocked: false, isDeleted: false,
      mediaUrl: up.url, thumbnail_url: up.thumbnailUrl || up.url, hd_file_url: up.hdFileUrl || up.url, mediaName: up.fileName, mediaType: up.mimeType, mediaSize: up.size, mediaDurationSec: dur,
      file: { name: up.fileName, size: up.size, type: up.mimeType, durationSec: dur, uploadedAt: tpNowStr() },
    }
    TP.postMetrics.push(item)
    if (up.url && typeof tpRegisterUploadedRecord === 'function') {
      tpRegisterUploadedRecord({
        title,
        category: 'video',
        brand: item.brand,
        uploadRes: { ...up, durationSec: dur },
        notes: `${item.platform} · ${item.contentPillar}`,
        targetModule: 'postMetrics',
        targetId: item.id,
      })
    }
    tpRecord('postMetrics', null, item, 'Unggah video "' + title + '"')
    tpLog('PIC', 'TAMBAH DATA', `Mengunggah video "${title}" (${tpJobLabel()}).`)
    tpSave(); tpRefresh(); toast('Video berhasil diunggah dan tersimpan.')
  } finally {
    if (btn && document.contains(btn)) { btn.disabled = false; btn.innerHTML = prevHtml }
  }
}

/* Baca durasi video di browser (tanpa mengunggah berkasnya) */
function tpReadVideoDuration(input) {
  const f = input.files && input.files[0]
  const form = input.form
  const out = form && form.querySelector('[data-tp-durasi]')
  if (!f || !form) return
  const url = URL.createObjectURL(f)
  const v = document.createElement('video')
  v.preload = 'metadata'
  v.onloadedmetadata = () => {
    form.dataset.durasi = String(Math.round(v.duration) || 0)
    if (out) out.textContent = `Berkas: ${f.name} · ${tpBytes(f.size)} · durasi ${Math.round(v.duration)} detik`
    URL.revokeObjectURL(url)
  }
  v.onerror = () => {
    form.dataset.durasi = '0'
    if (out) out.textContent = `Berkas: ${f.name} · ${tpBytes(f.size)} · durasi tidak bisa dibaca di browser ini`
    URL.revokeObjectURL(url)
  }
  v.src = url
}

document.addEventListener('change', (e) => {
  const t = e.target
  if (!(t instanceof HTMLElement)) return
  if (t.matches('[data-tp-materi]')) return tpMateriSet(t.dataset.tpMateri, t.files && t.files[0])
  if (t.matches('[data-tp-vidfile]')) return tpReadVideoDuration(t)
})

document.addEventListener('submit', (e) => {
  const f = e.target
  if (!(f instanceof HTMLFormElement) || f.dataset.tpForm !== 'upvid') return
  e.preventDefault()
  tpVideoSubmit(f)
})

/* Cakupan Data Portofolio: menu analisis untuk Direktur (kartu di Dashboard PIC menautkan ke #/pic/portofolio) */
Object.assign(TP_TITLES, { portofolio: 'Cakupan Portofolio' })
Object.assign(TP_NAV_ICON, { portofolio: 'BarChart3' })
{
  const baseDir = (TP_NAV_BY_ROLE.direktur || []).filter((x) => !['portofolio', 'kalender', 'visit', 'uploads', 'admin', 'chat', 'validasi'].includes(x))
  const kolIdx = baseDir.indexOf('kol')
  if (kolIdx >= 0) baseDir.splice(kolIdx + 1, 0, 'kalender', 'visit', 'uploads', 'chat', 'validasi')
  else baseDir.push('kalender', 'visit', 'uploads', 'chat', 'validasi')
  TP_NAV_BY_ROLE.direktur = [...baseDir, 'portofolio', 'admin']
}

/* ---------- Admin Handling: jadwal posting dan catatan ACC ---------- */
TP_CAPS.accNote = ['admin_handling']
Object.assign(TP_ACTS, { 'pic-print': () => window.print() })

function tpAccBlock(s) {
  const a = s.acc
  const chip = a
    ? tpChip(a.status === 'acc' ? 'ok' : 'warn', a.status === 'acc' ? 'Check' : 'AlertTriangle', (a.status === 'acc' ? 'ACC' : 'Tidak ACC') + ' · ' + esc(a.oleh || '') + ' · ' + esc(a.waktu || ''))
    : tpChip('mute', 'Clock', 'Belum ada catatan ACC')
  const note = a && a.catatan ? `<p class="tp-hint">Catatan: ${esc(a.catatan)}</p>` : ''
  if (!tpCan('accNote')) return `<div style="margin:.4rem 0">${chip}</div>${note}`
  if (typeof tpIsPicSubmissionLocked === 'function' && tpIsPicSubmissionLocked()) {
    return `<div style="margin:.4rem 0">${chip}</div>${note}<p class="tp-hint">${ic('Lock', 14)} Pengisian ACC dikunci otomatis melewati batas waktu.</p>`
  }
  return `<div style="margin:.4rem 0">${chip}</div>${note}
    <form class="tp-acc" data-tp-form="acc" data-id="${esc(s.id)}" style="display:grid;gap:.4rem;margin-top:.4rem">
      <label class="tp-label-b" for="acc-${esc(s.id)}">Catatan ACC (opsional)</label>
      <textarea id="acc-${esc(s.id)}" name="catatan" class="tp-input" rows="2" maxlength="500">${esc(a ? a.catatan || '' : '')}</textarea>
      <div style="display:flex;gap:.5rem;flex-wrap:wrap">
        <button type="submit" name="status" value="acc" class="tp-ib tp-ib--ghost">${ic('Check', 16)}<span>ACC</span></button>
        <button type="submit" name="status" value="tidak_acc" class="tp-ib tp-ib--ghost">${ic('X', 16)}<span>Tidak ACC</span></button>
      </div>
    </form>`
}

function tpSetAcc(f, submitter) {
  const item = tpFind('scheduledPosts', f.dataset.id)
  if (!item || !tpCan('accNote')) return
  if (typeof tpIsPicSubmissionLocked === 'function' && tpIsPicSubmissionLocked()) return toast(tpPlannerWindowState().reason || 'Pengisian sedang dikunci oleh batas waktu.')
  const status = submitter && submitter.value === 'tidak_acc' ? 'tidak_acc' : 'acc'
  const catatan = String(f.elements.catatan.value || '').trim().slice(0, 500)
  const before = tpClone(item)
  item.acc = { status, catatan, oleh: tpJobLabel(), waktu: tpNowStr() }
  const lbl = item.title || item.format || tpDayShort(item.date)
  tpRecord('scheduledPosts', before, item, (status === 'acc' ? 'ACC' : 'Tidak ACC') + ' jadwal "' + lbl + '"')
  tpLog('PIC', 'KALENDER', (status === 'acc' ? 'Menyetujui' : 'Tidak menyetujui') + ' jadwal "' + lbl + '".')
  tpSave()
  tpRefresh()
}
