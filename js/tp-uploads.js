/* =========================================================
   PORTAL TRANSPARANSI — Unggah Media & Berkas PIC
   Mendukung upload Video, Poster/Foto Desain, Bukti Live/KOL, dan PDF
   ke Supabase Storage (content-media) / Express /api/uploads & tabel media_assets.
   ========================================================= */

const TP_UPLOAD_MAX_BYTES = 25 * 1024 * 1024
const TP_UPLOAD_ALLOWED_EXT = /\.(jpe?g|png|webp|gif|mp4|webm|mov|pdf)$/i
const TP_UPLOAD_ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'application/pdf',
])

const TP_UPLOAD_CATEGORIES = [
  ['video', 'Video Konten / Reels / TikTok'],
  ['poster', 'Poster / Banner Promosi'],
  ['desain', 'Foto / Feed / Story Desain'],
  ['dokumen', 'Brief / PDF / Dokumen'],
  ['bukti_live', 'Bukti Sesi Live / Cuplikan'],
  ['bukti_kol', 'Bukti Tayang / Konten KOL'],
  ['lainnya', 'Media Lainnya'],
]

const TP_UPLOAD_DEFAULT_CAT = {
  pic_konten: 'video',
  talent_video: 'video',
  pic_desain: 'poster',
  pic_live: 'bukti_live',
  pic_kol: 'bukti_kol',
  pic_mc: 'dokumen',
  admin_handling: 'dokumen',
  manajer: 'dokumen',
  direktur: 'dokumen',
}

function tpEnsureUploads() {
  if (typeof TP !== 'undefined' && TP && !Array.isArray(TP.uploads)) {
    TP.uploads = []
  }
  return typeof TP !== 'undefined' && TP ? TP.uploads : []
}

function tpSafeMediaHref(raw) {
  const s = String(raw || '').trim()
  if (!s || /\s/.test(s)) return ''
  if (/^\/uploads\/[a-zA-Z0-9._\-]+$/.test(s)) return s
  if (/^images\/[a-zA-Z0-9._\-\/]+$/.test(s)) return s
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(s)) return s
  if (typeof tpSafeUrl === 'function') return tpSafeUrl(s)
  return /^https?:\/\/[^\s]+$/.test(s) ? s : ''
}

function tpDetectMimeFromFile(file) {
  if (!file) return ''
  const raw = String(file.type || '').split(';')[0].trim().toLowerCase()
  if (TP_UPLOAD_ALLOWED_MIME.has(raw)) return raw
  const name = String(file.name || '').toLowerCase()
  if (name.endsWith('.jpg') || name.endsWith('.jpeg')) return 'image/jpeg'
  if (name.endsWith('.png')) return 'image/png'
  if (name.endsWith('.webp')) return 'image/webp'
  if (name.endsWith('.gif')) return 'image/gif'
  if (name.endsWith('.mp4')) return 'video/mp4'
  if (name.endsWith('.webm')) return 'video/webm'
  if (name.endsWith('.mov')) return 'video/quicktime'
  if (name.endsWith('.pdf')) return 'application/pdf'
  return ''
}

function tpMediaKind(url, mime) {
  const m = String(mime || '').toLowerCase()
  const u = String(url || '').toLowerCase()
  if (m.startsWith('video/') || /\.(mp4|webm|mov)(\?|$)/.test(u)) return 'video'
  if (m === 'application/pdf' || /\.pdf(\?|$)/.test(u)) return 'pdf'
  if (m.startsWith('image/') || /\.(jpe?g|png|webp|gif)(\?|$)/.test(u) || u.startsWith('data:image/')) return 'image'
  return 'file'
}

function tpReadVideoDurationFile(file) {
  return new Promise((resolve) => {
    if (!file || !String(file.type || '').startsWith('video/')) return resolve(0)
    const objUrl = URL.createObjectURL(file)
    const v = document.createElement('video')
    v.preload = 'metadata'
    const done = (sec) => {
      try { URL.revokeObjectURL(objUrl) } catch { /* ignore */ }
      resolve(sec || 0)
    }
    v.onloadedmetadata = () => done(Math.round(v.duration) || 0)
    v.onerror = () => done(0)
    v.src = objUrl
  })
}

async function tpUploadFileToServer(file) {
  if (!file) return { ok: false, error: 'Pilih berkas terlebih dahulu.' }
  if (file.size <= 0) return { ok: false, error: 'Berkas kosong.' }
  if (file.size > TP_UPLOAD_MAX_BYTES) {
    return { ok: false, error: 'Ukuran berkas melebihi batas maksimal 25 MB.' }
  }
  const mimeType = tpDetectMimeFromFile(file)
  if (!mimeType || (!TP_UPLOAD_ALLOWED_EXT.test(file.name || '') && !TP_UPLOAD_ALLOWED_MIME.has(mimeType))) {
    return {
      ok: false,
      error: 'Format tidak didukung. Gunakan foto/poster (JPG, PNG, WEBP, GIF), video (MP4, WEBM, MOV), atau PDF.',
    }
  }

  let durationSec = 0
  if (mimeType.startsWith('video/')) {
    durationSec = await tpReadVideoDurationFile(file)
  }

  let thumb = null
  if (mimeType.startsWith('image/') && typeof tpMakeThumb === 'function') {
    thumb = await tpMakeThumb(file)
  }

  // Prioritaskan unggahan langsung ke Supabase Storage bucket content-media jika client terhubung
  if (window.SBDB && typeof window.SBDB.hasClient === 'function' && window.SBDB.hasClient() && typeof window.SBDB.uploadMediaToBucket === 'function') {
    const sbUp = await window.SBDB.uploadMediaToBucket(file, 'uploads')
    if (sbUp && sbUp.hd_file_url) {
      return {
        ok: true,
        url: sbUp.hd_file_url,
        hdFileUrl: sbUp.hd_file_url,
        thumbnailUrl: thumb || sbUp.hd_file_url,
        storage_path: sbUp.storage_path || '',
        fileName: file.name,
        mimeType,
        size: file.size,
        durationSec,
        thumb,
        createdAt: new Date().toISOString(),
      }
    }
  }

  try {
    const upHeaders = {
      'Content-Type': mimeType,
      'X-File-Name': encodeURIComponent(file.name || 'upload'),
      'X-File-Type': mimeType,
    }
    const sbToken = window.SBDB && typeof window.SBDB.getAccessToken === 'function' ? window.SBDB.getAccessToken() : ''
    if (sbToken) upHeaders.Authorization = 'Bearer ' + sbToken
    if (typeof TP_SESS !== 'undefined' && TP_SESS) {
      upHeaders['X-Portal-User'] = String(TP_SESS.email || TP_SESS.id || '')
      upHeaders['X-Portal-Role'] = String(TP_SESS.rbacRole || TP_SESS.id || '')
    }
    const res = await fetch('/api/uploads', {
      method: 'POST',
      headers: upHeaders,
      body: file,
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data.url) {
      return { ok: false, error: data.error || 'Gagal mengunggah berkas ke server.' }
    }
    return {
      ok: true,
      url: data.url,
      hdFileUrl: data.hdFileUrl || data.url,
      thumbnailUrl: thumb || data.thumbnailUrl || data.url,
      storage_path: data.storagePath || '',
      fileName: data.fileName || file.name,
      mimeType: data.mimeType || mimeType,
      size: data.size || file.size,
      durationSec,
      thumb,
      createdAt: data.createdAt || new Date().toISOString(),
    }
  } catch {
    return {
      ok: false,
      error: 'Gagal terhubung ke server unggahan.',
    }
  }
}

function tpGetSavedSignatureForCurrentUser() {
  const email = typeof tpCurrentEmail === 'function' ? tpCurrentEmail() : ((typeof TP_SESS !== 'undefined' && TP_SESS && TP_SESS.email) || '')
  const roleId = typeof TP_SESS !== 'undefined' && TP_SESS ? TP_SESS.id : ''
  const tryKeys = [
    email ? 'muda_saved_sig_' + email : '',
    roleId ? 'muda_saved_sig_' + roleId : '',
  ].filter(Boolean)
  for (const key of tryKeys) {
    try {
      const raw = localStorage.getItem(key)
      if (raw) {
        const safe = window.PortalSchema && typeof window.PortalSchema.safeSignatureDataUrl === 'function'
          ? window.PortalSchema.safeSignatureDataUrl(raw)
          : raw
        if (safe) return safe
      }
    } catch { /* ignore */ }
  }
  const vals = typeof TP !== 'undefined' && TP && Array.isArray(TP.documentValidations) ? TP.documentValidations : []
  const mine = vals.find((v) => v && v.signature_data_url && email && String(v.signer_email || '').toLowerCase() === email.toLowerCase())
    || vals.find((v) => v && v.signature_data_url && (typeof TP_SESS !== 'undefined' && TP_SESS && v.signer_name === (TP_SESS.full_name || TP_SESS.name)))
  if (mine && mine.signature_data_url) {
    return window.PortalSchema && typeof window.PortalSchema.safeSignatureDataUrl === 'function'
      ? (window.PortalSchema.safeSignatureDataUrl(mine.signature_data_url) || '')
      : mine.signature_data_url
  }
  return ''
}

function tpRegisterUploadedRecord({
  title,
  category,
  brand,
  uploadRes,
  notes = '',
  targetModule = '',
  targetId = '',
}) {
  if (!uploadRes || !uploadRes.url) return null
  const arr = tpEnsureUploads()
  const roleId = TP_SESS ? TP_SESS.id : 'manajer'
  const picEmail = typeof tpCurrentEmail === 'function' ? tpCurrentEmail() : ((TP_SESS && TP_SESS.email) || '')
  const createdIso = uploadRes.createdAt || new Date().toISOString()
  const recId = 'up-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 5)
  const uploaderName = (typeof TP_SESS !== 'undefined' && TP_SESS && (TP_SESS.full_name || TP_SESS.name))
    || (typeof TP_PREFS !== 'undefined' && TP_PREFS.nama)
    || tpJobLabel()
    || roleId
  const signerPos = window.PortalSchema && typeof window.PortalSchema.positionLabelOf === 'function'
    ? window.PortalSchema.positionLabelOf(
        (typeof TP !== 'undefined' && TP && Array.isArray(TP.appUsers) && picEmail
          ? TP.appUsers.find((u) => String(u.email || '').toLowerCase() === picEmail.toLowerCase())
          : null) || TP_SESS,
        roleId
      )
    : tpJobLabel()
  const cleanTitle = String(title || uploadRes.fileName || 'Media Portal').trim().slice(0, 200)
  const cleanCategory = category || TP_UPLOAD_DEFAULT_CAT[roleId] || 'lainnya'
  const savedSig = tpGetSavedSignatureForCurrentUser()
  const sigStamp = savedSig && window.PortalSchema && typeof window.PortalSchema.buildDocumentSignatureStamp === 'function'
    ? window.PortalSchema.buildDocumentSignatureStamp({
        docId: recId,
        docTitle: cleanTitle,
        docType: cleanCategory,
        signerName: uploaderName,
        signerRole: signerPos,
        signatureDataUrl: savedSig,
        validatedAt: createdIso,
      })
    : null

  const rec = {
    id: recId,
    owner: roleId,
    ownerRole: roleId,
    pic_email: picEmail,
    uploaderName,
    brand: brand || (tpScope() !== 'ALL' ? tpScope() : TP_BRANDS[0]),
    category: cleanCategory,
    title: cleanTitle,
    fileName: String(uploadRes.fileName || 'berkas').slice(0, 200),
    mimeType: String(uploadRes.mimeType || 'application/octet-stream').slice(0, 80),
    fileSize: Number(uploadRes.size) || 0,
    durationSec: Number(uploadRes.durationSec) || 0,
    mediaUrl: uploadRes.url,
    thumbnail_url: uploadRes.thumbnailUrl || uploadRes.thumb || uploadRes.url,
    hd_file_url: uploadRes.hdFileUrl || uploadRes.url,
    storage_path: uploadRes.storage_path || '',
    notes: String(notes || '').trim().slice(0, 1000),
    targetModule: String(targetModule || '').slice(0, 40),
    targetId: String(targetId || '').slice(0, 128),
    uploadedAt: typeof tpNowStr === 'function' ? tpNowStr() : createdIso,
    created_at: createdIso,
    annual_refresh_acc: false,
    isDeleted: false,
    has_signature: Boolean(sigStamp),
    verification_hash: sigStamp ? sigStamp.verification_hash : '',
    signature_hash: sigStamp ? sigStamp.signature_hash : '',
    signature_signer: sigStamp ? sigStamp.signature_signer : '',
    signature_role: sigStamp ? sigStamp.signature_role : '',
    signature_data_url: sigStamp ? sigStamp.signature_data_url : '',
    signature_qr_payload: sigStamp ? sigStamp.signature_qr_payload : '',
    signature_validated_at: sigStamp ? sigStamp.signature_validated_at : '',
  }
  arr.unshift(rec)

  if (sigStamp && typeof TP !== 'undefined' && TP) {
    TP.documentValidations = TP.documentValidations || []
    const valRec = {
      id: 'val-' + recId,
      doc_id: recId,
      doc_type: cleanCategory === 'dokumen' ? 'Dokumen Resmi' : 'Media & Dokumen Portal',
      document_title: cleanTitle,
      doc_title: cleanTitle,
      document_ref: sigStamp.signature_hash,
      doc_number: sigStamp.signature_hash,
      signer_email: picEmail,
      signer_name: sigStamp.signature_signer,
      signer_role: sigStamp.signature_role,
      signature_data_url: sigStamp.signature_data_url,
      verification_hash: sigStamp.verification_hash,
      status: 'TERVALIDASI',
      note: 'Otomatis dibubuhkan dari submenu Validasi TTD saat unggah dokumen/media.',
      validated_at: createdIso,
    }
    TP.documentValidations.unshift(valRec)
    if (window.SBDB && typeof window.SBDB.saveDocumentValidation === 'function') {
      window.SBDB.saveDocumentValidation(valRec).catch(() => {})
    }
  }
  return rec
}

function tpOpenMediaPreview(url, mime, title) {
  const safe = tpSafeMediaHref(url)
  if (!safe) return toast('Berkas media tidak tersedia.')
  const kind = tpMediaKind(safe, mime)
  const safeTitle = esc(title || 'Pratinjau Media')
  let body = ''
  if (kind === 'video') {
    body = `<video src="${esc(safe)}" controls autoplay playsinline style="width:100%;max-height:72vh;border-radius:12px;background:#0B1F3A"></video>`
  } else if (kind === 'pdf') {
    body = `<iframe src="${esc(safe)}" title="${safeTitle}" style="width:100%;height:70vh;border:1px solid var(--line);border-radius:12px;background:#fff"></iframe>`
  } else if (kind === 'image') {
    body = `<img class="tp-zoom" src="${esc(safe)}" alt="${safeTitle}">`
  } else {
    body = `<p class="tp-hint">Berkas siap diunduh melalui tombol di bawah.</p>`
  }
  tpOpen(`
    <h2 id="tp-ov-title">${safeTitle}</h2>
    <div style="margin-top:.8rem">${body}</div>
    <div class="tp-form-actions" style="margin-top:1rem">
      <a class="tp-btn tp-btn--primary" href="${esc(safe)}" download target="_blank" rel="noopener noreferrer">${ic('Download', 18)} Download HD</a>
      <button type="button" class="tp-btn tp-btn--ghost" data-tp-act="close">Tutup</button>
    </div>`)
}

function tpRenderDownloadHdBtn(item) {
  if (!item) return ''
  const rawHd = item.hd_file_url || item.mediaUrl || (item.material && item.material.url) || ''
  const safeHd = tpSafeMediaHref(rawHd)
  if (!safeHd) return ''
  const fname = item.fileName || item.mediaName || (item.material && item.material.name) || item.title || 'media-hd'
  return `<a class="tp-ib tp-ib--ok" href="${esc(safeHd)}" download="${esc(fname)}" target="_blank" rel="noopener noreferrer">${ic('Download', 15)}<span>Download HD</span></a>`
}

function tpRenderMediaChip(item) {
  if (!item) return ''
  const rawUrl = item.hd_file_url || item.mediaUrl || (item.material && item.material.url) || ''
  const safe = tpSafeMediaHref(rawUrl)
  if (!safe) {
    if (item.file && item.file.name) {
      return `<span class="tp-chip tp-chip--info">${ic('Video', 14)} ${esc(item.file.name)}</span>`
    }
    return ''
  }
  const mime = item.mediaType || item.mimeType || (item.material && item.material.type) || ''
  const name = item.mediaName || item.fileName || (item.material && item.material.name) || item.title || 'Media'
  const kind = tpMediaKind(safe, mime)
  const iconName = kind === 'video' ? 'Video' : kind === 'pdf' ? 'FileText' : 'Image'
  const label = kind === 'video' ? 'Putar Video' : kind === 'pdf' ? 'Buka PDF' : 'Pratinjau'
  return `<button type="button" class="tp-ib tp-ib--ghost" data-tp-act="media-preview" data-url="${esc(safe)}" data-mime="${esc(mime)}" data-title="${esc(name)}">${ic(iconName, 15)}<span>${label}</span></button>${tpRenderDownloadHdBtn(item)}`
}

function tpMediaCardThumbHtml(item) {
  const hdUrl = tpSafeMediaHref(item.hd_file_url || item.mediaUrl || '')
  const thumbUrl = tpSafeMediaHref(item.thumbnail_url || (item.material && item.material.thumb) || item.mediaUrl || '')
  const mime = item.mediaType || item.mimeType || ''
  const kind = tpMediaKind(hdUrl || thumbUrl, mime)
  if (hdUrl && kind === 'video') {
    return `<video class="tp-thumb-img" src="${esc(hdUrl)}" controls preload="metadata" playsinline></video>`
  }
  if ((thumbUrl || hdUrl) && kind === 'image') {
    return `<img class="tp-thumb-img" src="${esc(thumbUrl || hdUrl)}" alt="${esc(item.title || 'Media')}" loading="lazy">`
  }
  if (hdUrl && kind === 'pdf') {
    return `<a href="${esc(hdUrl)}" target="_blank" rel="noopener noreferrer" class="tp-mat-thumb--none" style="width:100%;height:100%;text-decoration:none;flex-direction:column;gap:.4rem;color:#0F4C81">
      ${ic('FileText', 36)}
      <span style="font-size:.82rem;font-weight:700">Dokumen PDF</span>
    </a>`
  }
  return ''
}

/* ---------- Panel khusus: Unggah Media (Video, Poster, Desain, PDF, Bukti Live/KOL) ---------- */
function tpPanelUploads() {
  if (!tpCan('uploads') || tpIsKlien()) {
    return tpEmpty('Menu Unggah Media hanya tersedia untuk tim internal Muda Group.')
  }
  const uploads = tpEnsureUploads().filter((u) => !u.isDeleted && !u.purged_at && tpBrandOk(u) && tpMayView(u))
  TP_UI.upCat = TP_UI.upCat || 'ALL'
  TP_UI.upQ = TP_UI.upQ || ''
  const q = TP_UI.upQ.trim().toLowerCase()
  const list = uploads
    .filter((u) => TP_UI.upCat === 'ALL' || u.category === TP_UI.upCat)
    .filter((u) => !q || [u.title, u.fileName, u.brand, u.notes, u.uploaderName].some((x) => String(x || '').toLowerCase().includes(q)))
    .sort((a, b) => String(b.created_at || b.uploadedAt || '').localeCompare(String(a.created_at || a.uploadedAt || '')))

  const feed = window.PortalSchema
    ? window.PortalSchema.paginateFeed(list, (TP_UI.feedLimits && TP_UI.feedLimits.uploads) || 5)
    : { visible: list.slice(0, 5), remaining: Math.max(0, list.length - 5), hasMore: list.length > 5 }

  const subLocked = typeof tpIsPicSubmissionLocked === 'function' && tpIsPicSubmissionLocked()
  const roleId = TP_SESS ? TP_SESS.id : 'manajer'
  const defCat = TP_UPLOAD_DEFAULT_CAT[roleId] || 'poster'
  const defBrand = tpScope() !== 'ALL' ? tpScope() : TP_BRANDS[0]

  const vidCount = uploads.filter((u) => tpMediaKind(u.mediaUrl, u.mimeType) === 'video').length
  const imgCount = uploads.filter((u) => tpMediaKind(u.mediaUrl, u.mimeType) === 'image').length
  const pdfCount = uploads.filter((u) => tpMediaKind(u.mediaUrl, u.mimeType) === 'pdf').length

  const catLabel = (c) => (TP_UPLOAD_CATEGORIES.find(([k]) => k === c) || [c, c])[1]
  const cards = feed.visible.map((u) => {
    const hdUrl = tpSafeMediaHref(u.hd_file_url || u.mediaUrl)
    const kind = tpMediaKind(hdUrl, u.mimeType)
    const canDel = !subLocked && ((typeof tpIsSuperAdmin === 'function' && tpIsSuperAdmin()) || roleId === 'manajer' || u.ownerRole === roleId || u.owner === roleId)
    const thumb = tpMediaCardThumbHtml(u) || `<div class="tp-mat-thumb--none" style="width:100%;height:100%">${ic('FileUp', 32)}</div>`
    const roleLbl = window.PortalSchema && typeof window.PortalSchema.positionLabelOf === 'function'
      ? window.PortalSchema.positionLabelOf({ position_title: u.uploaderRole || '', portal_role_id: u.ownerRole || u.owner }, u.ownerRole || u.owner)
      : ((typeof TP_JOB_LABEL !== 'undefined' && TP_JOB_LABEL[u.ownerRole]) || u.uploaderName || u.ownerRole)
    const hasSig = Boolean(u.has_signature && (u.signature_qr_payload || u.signature_hash))
    const qrSvg = hasSig && window.PortalSchema && typeof window.PortalSchema.renderSignatureQrSvg === 'function'
      ? window.PortalSchema.renderSignatureQrSvg(u.signature_qr_payload || u.signature_hash || u.id, 66)
      : ''
    const sigBoxHtml = hasSig
      ? `<div class="tp-sig-qr">
          ${qrSvg ? `<div class="tp-sig-qr-code" title="QR Code Verifikasi TTD (${esc(u.signature_hash || '')})">${qrSvg}</div>` : ''}
          <div class="tp-sig-qr-meta">
            <strong>${ic('ShieldCheck', 13)} TTD Digital QR Terverifikasi</strong>
            <span>${esc(u.signature_signer || u.uploaderName || 'Penandatangan')} · ${esc(u.signature_role || roleLbl)}</span>
            <code>${esc(u.signature_hash || u.verification_hash || 'MG-TTD')}</code>
          </div>
          ${canDel ? `<button type="button" class="tp-ib tp-ib--bad" data-tp-act="upload-sig-del" data-id="${esc(u.id)}" aria-label="Hapus TTD ${esc(u.title)}">${ic('Trash2', 14)}<span>Hapus TTD</span></button>` : ''}
        </div>`
      : `<p class="tp-hint" style="margin:.2rem 0 0">${ic('Clock', 13)} Belum ada TTD otomatis (simpan tanda tangan di menu Validasi TTD terlebih dahulu).</p>`
    return `
    <article class="tp-card tp-media-card">
      <div class="tp-media">
        ${thumb}
        <span class="tp-badge">${esc(catLabel(u.category).split('/')[0].trim())}</span>
      </div>
      <div class="tp-media-b">
        <p class="tp-media-t">${esc(u.title)}</p>
        <p class="tp-plat">${esc(u.brand)} · ${esc(roleLbl)}</p>
        <p class="tp-hint" style="margin:0">${esc(u.fileName)} · ${typeof tpBytes === 'function' ? tpBytes(u.fileSize) : u.fileSize + ' B'}${u.durationSec ? ` · ${u.durationSec} dtk` : ''}</p>
        ${u.notes ? `<p class="tp-hint" style="margin:.15rem 0">${esc(u.notes)}</p>` : ''}
        ${sigBoxHtml}
        <div class="tp-row-actions" style="margin-top:.35rem">
          ${hdUrl ? `<button type="button" class="tp-ib tp-ib--view" data-tp-act="media-preview" data-url="${esc(hdUrl)}" data-mime="${esc(u.mimeType)}" data-title="${esc(u.title)}">${ic(kind === 'video' ? 'Play' : kind === 'pdf' ? 'FileText' : 'Eye', 15)}<span>Pratinjau</span></button>` : ''}
          ${hdUrl ? tpRenderDownloadHdBtn(u) : ''}
          ${canDel ? `<button type="button" class="tp-ib tp-ib--bad" data-tp-act="upload-del" data-id="${esc(u.id)}">${ic('Trash2', 15)}<span>Hapus</span></button>` : ''}
        </div>
      </div>
    </article>`
  }).join('')

  const loadMoreHtml = feed.hasMore
    ? `<div class="tp-load-more-wrap"><button type="button" class="tp-btn tp-btn--ghost tp-load-more" data-tp-act="feed-more" data-id="uploads">↓ Muat 5 Lainnya (${feed.remaining} tersisa)</button></div>`
    : ''

  const formHtml = subLocked
    ? ''
    : `
    <section class="tp-card" aria-labelledby="up-gal-h" style="margin-bottom:1.2rem">
      <h2 id="up-gal-h" class="tp-h2" style="font-size:1.05rem">Unggah Berkas Media Baru (Video, Poster, Desain, PDF)</h2>
      <p class="tp-hint">Unggah video konten, poster promosi, foto produk, bukti sesi live/KOL, atau dokumen PDF ke bucket Supabase <code>content-media</code> (maksimal 25 MB per berkas).</p>
      <form data-tp-form="portal-upload" style="display:grid;gap:.8rem;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));margin-top:.85rem">
        <label style="grid-column:1/-1">Judul / keterangan berkas <span class="tp-req">(wajib)</span>
          <input name="title" class="tp-input" required maxlength="160" placeholder="Contoh: Poster Promo Payday Nea Beauty / Video Reels Demo Produk">
        </label>
        <label>Kategori media
          <select name="category" class="tp-input">
            ${TP_UPLOAD_CATEGORIES.map(([k, l]) => `<option value="${esc(k)}" ${k === defCat ? 'selected' : ''}>${esc(l)}</option>`).join('')}
          </select>
        </label>
        <label>Klien
          <select name="brand" class="tp-input">
            ${TP_BRANDS.map((b) => `<option value="${esc(b)}" ${b === defBrand ? 'selected' : ''}>${esc(b)}</option>`).join('')}
          </select>
        </label>
        <label style="grid-column:1/-1">Pilih berkas (JPG, PNG, WEBP, GIF, MP4, WEBM, MOV, PDF · maks 25 MB) <span class="tp-req">(wajib)</span>
          <input type="file" name="file" class="tp-input" required accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime,application/pdf" data-tp-upfile>
        </label>
        <p class="tp-hint" data-tp-upmeta style="grid-column:1/-1;margin:0">Belum ada berkas dipilih.</p>
        <label style="grid-column:1/-1">Catatan untuk tim / manajer (opsional)
          <input name="notes" class="tp-input" maxlength="500" placeholder="Mis. Final siap tayang jam 19.00 WIB atau draf revisi v2">
        </label>
        <div style="grid-column:1/-1">
          <button type="submit" class="tp-btn tp-btn--primary" data-tp-up-btn>${ic('FileUp', 18)} Unggah &amp; Simpan Media</button>
        </div>
      </form>
    </section>`

  return `
  ${typeof tpDeadlineNoticeHtml === 'function' ? tpDeadlineNoticeHtml() : ''}
  <div class="tp-head">
    <div>
      <h2 class="tp-h2">Unggah Media &amp; Berkas PIC</h2>
      <p class="tp-sub">Pratinjau thumbnail ringan dengan unduhan file resolusi penuh (Download HD) dari penyimpanan terpusat.</p>
    </div>
  </div>
  ${formHtml}
  <div class="tp-stats-row">
    <div class="tp-stat tp-stat--blue1"><span class="tp-stat-l">Total Media</span><span class="tp-stat-v">${tpNum(uploads.length)}</span><span class="tp-stat-s">berkas aktif</span></div>
    <div class="tp-stat tp-stat--blue2"><span class="tp-stat-l">Video</span><span class="tp-stat-v">${tpNum(vidCount)}</span><span class="tp-stat-s">MP4 / WEBM / MOV</span></div>
    <div class="tp-stat tp-stat--blue3"><span class="tp-stat-l">Poster &amp; Foto</span><span class="tp-stat-v">${tpNum(imgCount)}</span><span class="tp-stat-s">JPG / PNG / WEBP</span></div>
    <div class="tp-stat tp-stat--blue1"><span class="tp-stat-l">Dokumen PDF</span><span class="tp-stat-v">${tpNum(pdfCount)}</span><span class="tp-stat-s">brief &amp; panduan</span></div>
  </div>
  <div class="tp-filters" style="margin-bottom:1rem">
    <label>Kategori
      <select data-tp-filter="upCat">
        <option value="ALL" ${TP_UI.upCat === 'ALL' ? 'selected' : ''}>Semua kategori (${uploads.length})</option>
        ${TP_UPLOAD_CATEGORIES.map(([k, l]) => `<option value="${esc(k)}" ${TP_UI.upCat === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}
      </select>
    </label>
    <label>Cari media
      <input id="tp-search-up" type="search" class="tp-input" data-tp-search="upQ" value="${esc(TP_UI.upQ)}" placeholder="Cari judul, berkas, atau catatan..." autocomplete="off">
    </label>
  </div>
  ${list.length ? `<div class="tp-grid">${cards}</div>${loadMoreHtml}` : tpEmpty('Belum ada berkas media pada filter ini. Unggah video, poster, foto, atau PDF melalui formulir di atas.')}`
}

async function tpPortalUploadSubmit(form) {
  if (!tpCan('uploads') || tpIsKlien()) return toast('Akses unggah media hanya untuk tim internal.')
  if (typeof tpIsPicSubmissionLocked === 'function' && tpIsPicSubmissionLocked()) {
    return toast(tpPlannerWindowState().reason || 'Pengisian sedang dikunci oleh batas waktu.')
  }
  const title = String(form.elements.title.value || '').trim()
  const category = String(form.elements.category.value || 'poster').trim()
  const brand = String(form.elements.brand.value || TP_BRANDS[0]).trim()
  const notes = String(form.elements.notes.value || '').trim()
  const file = form.elements.file.files && form.elements.file.files[0]
  if (!title) return toast('Judul berkas wajib diisi.')
  if (!file) return toast('Pilih berkas yang akan diunggah.')

  const btn = form.querySelector('[data-tp-up-btn]')
  const prevHtml = btn ? btn.innerHTML : ''
  if (btn) { btn.disabled = true; btn.textContent = 'Mengunggah...' }

  try {
    const up = await tpUploadFileToServer(file)
    if (!up.ok) return toast(up.error || 'Gagal mengunggah berkas.')
    const rec = tpRegisterUploadedRecord({ title, category, brand, uploadRes: up, notes })
    if (rec && (category === 'poster' || category === 'desain') && TP_SESS && (TP_SESS.id === 'pic_desain' || TP_SESS.id === 'manajer' || TP_SESS.id === 'direktur')) {
      TP.designAssets.unshift({
        id: 'ds-' + Date.now().toString(36),
        owner: 'pic_desain',
        pic_email: rec.pic_email,
        created_at: rec.created_at,
        date: typeof tpTodayWib === 'function' ? tpTodayWib() : tpIso(new Date()),
        brand,
        type: category === 'poster' ? 'Poster' : 'Post Feed',
        title,
        views: 0,
        likes: 0,
        comments: 0,
        shares: 0,
        status: 'recap',
        isLocked: false,
        isDeleted: false,
        picNote: notes || 'Diunggah via Galeri Media PIC.',
        clientFeedback: '',
        mediaUrl: up.url,
        thumbnail_url: up.thumbnailUrl || up.thumb || up.url,
        hd_file_url: up.hdFileUrl || up.url,
        mediaName: up.fileName,
        mediaType: up.mimeType,
        mediaSize: up.size,
      })
    }
    tpLog('PIC', 'UNGGAH MEDIA', `Mengunggah "${title}" (${up.fileName}) ke Galeri Media (${tpJobLabel()}).`)
    tpSave()
    tpRefresh()
    toast('Berkas media berhasil diunggah.')
  } finally {
    if (btn && document.contains(btn)) { btn.disabled = false; btn.innerHTML = prevHtml }
  }
}

async function tpDesignAssetSubmit(form) {
  if (!(TP_SESS && ['pic_desain', 'manajer', 'direktur'].includes(TP_SESS.id))) {
    return toast('Jabatan Anda tidak punya akses untuk menambah aset desain.')
  }
  if (typeof tpIsPicSubmissionLocked === 'function' && tpIsPicSubmissionLocked()) {
    return toast(tpPlannerWindowState().reason || 'Pengisian sedang dikunci oleh batas waktu.')
  }
  const title = String(form.elements.title.value || '').trim()
  const brand = String(form.elements.brand.value || TP_BRANDS[0]).trim()
  const type = String(form.elements.type.value || 'Post Feed').trim()
  const date = String(form.elements.date.value || tpTodayWib()).trim()
  const notes = String(form.elements.notes.value || '').trim()
  const file = form.elements.file.files && form.elements.file.files[0]
  if (!title) return toast('Judul aset wajib diisi.')
  if (!file) return toast('Pilih berkas poster, foto, atau video desain.')

  const btn = form.querySelector('[data-tp-ds-btn]')
  const prevHtml = btn ? btn.innerHTML : ''
  if (btn) { btn.disabled = true; btn.textContent = 'Mengunggah...' }

  try {
    const up = await tpUploadFileToServer(file)
    if (!up.ok) return toast(up.error || 'Gagal mengunggah berkas desain.')
    const item = {
      id: 'ds-' + Date.now().toString(36),
      owner: 'pic_desain',
      pic_email: typeof tpCurrentEmail === 'function' ? tpCurrentEmail() : '',
      created_at: up.createdAt || new Date().toISOString(),
      date,
      brand,
      type,
      title,
      views: 0,
      likes: 0,
      comments: 0,
      shares: 0,
      status: 'recap',
      isLocked: false,
      isDeleted: false,
      picNote: notes,
      clientFeedback: '',
      mediaUrl: up.url,
      thumbnail_url: up.thumbnailUrl || up.thumb || up.url,
      hd_file_url: up.hdFileUrl || up.url,
      mediaName: up.fileName,
      mediaType: up.mimeType,
      mediaSize: up.size,
    }
    TP.designAssets.unshift(item)
    tpRegisterUploadedRecord({
      title,
      category: type === 'Poster' ? 'poster' : type === 'Reels' ? 'video' : 'desain',
      brand,
      uploadRes: up,
      notes,
      targetModule: 'designAssets',
      targetId: item.id,
    })
    tpLog('PIC', 'ASET DESAIN', `Mengunggah aset desain "${title}" (${brand}) (${tpJobLabel()}).`)
    tpSave()
    tpRefresh()
    toast('Aset desain berhasil diunggah.')
  } finally {
    if (btn && document.contains(btn)) { btn.disabled = false; btn.innerHTML = prevHtml }
  }
}

document.addEventListener('change', (e) => {
  const t = e.target
  if (!(t instanceof HTMLElement)) return
  if (t.matches('[data-tp-upfile]')) {
    const f = t.files && t.files[0]
    const out = t.form && t.form.querySelector('[data-tp-upmeta]')
    if (!f || !out) return
    const sz = typeof tpBytes === 'function' ? tpBytes(f.size) : f.size + ' B'
    out.textContent = `Berkas dipilih: ${f.name} · ${sz}`
    if (String(f.type || '').startsWith('video/')) {
      tpReadVideoDurationFile(f).then((sec) => {
        if (document.contains(out) && sec > 0) {
          out.textContent = `Berkas dipilih: ${f.name} · ${sz} · durasi ${sec} detik`
        }
      })
    }
  }
})

document.addEventListener('submit', (e) => {
  const f = e.target
  if (!(f instanceof HTMLFormElement) || !f.dataset.tpForm) return
  if (f.dataset.tpForm === 'portal-upload') {
    e.preventDefault()
    tpPortalUploadSubmit(f)
  } else if (f.dataset.tpForm === 'design-asset') {
    e.preventDefault()
    tpDesignAssetSubmit(f)
  }
})

if (typeof TP_ACTS !== 'undefined') {
  Object.assign(TP_ACTS, {
    'media-preview': (el) => tpOpenMediaPreview(el.dataset.url, el.dataset.mime, el.dataset.title),
    'upload-sig-del': (el) => {
      const arr = tpEnsureUploads()
      const it = arr.find((x) => x.id === el.dataset.id)
      if (!it || !it.has_signature) return
      tpConfirm('Hapus TTD dari dokumen ini?', `Stempel QR TTD pada <strong>"${esc(it.title)}"</strong> akan dihapus permanen.`, 'Ya, Hapus TTD', () => {
        const prevHash = it.signature_hash || it.verification_hash || ''
        it.has_signature = false
        it.signature_hash = ''
        it.verification_hash = ''
        it.signature_signer = ''
        it.signature_role = ''
        it.signature_data_url = ''
        it.signature_qr_payload = ''
        it.signature_validated_at = ''
        if (typeof TP !== 'undefined' && TP && Array.isArray(TP.documentValidations)) {
          TP.documentValidations = TP.documentValidations.filter((v) => v && v.doc_id !== it.id && (!prevHash || v.verification_hash !== prevHash))
        }
        if (window.SBDB && typeof window.SBDB.deleteDocumentValidation === 'function') {
          window.SBDB.deleteDocumentValidation(it.id).catch(() => {})
          window.SBDB.deleteDocumentValidation('val-' + it.id).catch(() => {})
        }
        tpLog('PIC', 'HAPUS TTD', `Menghapus stempel QR TTD pada "${it.title}" (${tpJobLabel()}).`)
        tpSave()
        tpRefresh()
        toast('TTD digital pada dokumen telah dihapus.')
      }, 'bad')
    },
    'upload-del': (el) => {
      const arr = tpEnsureUploads()
      const it = arr.find((x) => x.id === el.dataset.id)
      if (!it) return
      if (typeof tpIsPicSubmissionLocked === 'function' && tpIsPicSubmissionLocked()) {
        return toast(tpPlannerWindowState().reason || 'Pengisian sedang dikunci oleh batas waktu.')
      }
      tpConfirm('Hapus berkas media ini?', `Media <strong>"${esc(it.title)}"</strong> akan dihapus dari galeri portal.`, 'Ya, hapus', () => {
        it.isDeleted = true
        if (window.SBDB && typeof window.SBDB.deleteContentMedia === 'function') {
          window.SBDB.deleteContentMedia([it]).catch(() => {})
        }
        tpLog('PIC', 'HAPUS MEDIA', `Menghapus media "${it.title}" (${tpJobLabel()}).`)
        tpSave()
        tpRefresh()
        toast('Media dihapus dari galeri.')
      }, 'bad')
    },
    'design-del': (el) => {
      const it = typeof tpFind === 'function' ? tpFind('designAssets', el.dataset.id) : null
      if (!it || it.isLocked) return toast('Aset yang sudah dikunci tidak dapat dihapus.')
      if (typeof tpIsPicSubmissionLocked === 'function' && tpIsPicSubmissionLocked()) {
        return toast(tpPlannerWindowState().reason || 'Pengisian sedang dikunci oleh batas waktu.')
      }
      tpConfirm('Hapus aset desain ini?', `Aset <strong>"${esc(it.title)}"</strong> akan disembunyikan dari daftar.`, 'Ya, hapus', () => {
        it.isDeleted = true
        tpLog('PIC', 'HAPUS ASET', `Menghapus aset desain "${it.title}" (${tpJobLabel()}).`)
        tpSave()
        tpRefresh()
        toast('Aset desain dihapus.')
      }, 'bad')
    },
  })
}
