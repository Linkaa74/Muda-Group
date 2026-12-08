/* =========================================================
   Firestore Blueprint Constraints, Sanitizers & Builders
   Synchronized verbatim with /firebase-blueprint.json & /firestore.rules
   Works in both browser (<script src="js/fb-schema.js">) and Node.js tests.
   ========================================================= */
(function (root) {
  const FB_LIMITS = {
    idMax: 128,
    nameMax: 120,
    brandMax: 80,
    roleMax: 32,
    titleMax: 200,
    noteMax: 2000,
    feedbackMax: 1000,
    shortTextMax: 500,
    urlMax: 500,
    emailMax: 160,
    phoneMax: 32,
    platformMax: 40,
    numMax: 1000000000,
    bigNumMax: 100000000000,
  };

  const FB_PATTERNS = {
    id: /^[a-zA-Z0-9_\-]+$/,
    isoDate: /^\d{4}-\d{2}-\d{2}$/,
    yearMonth: /^\d{4}-\d{2}$/,
    safeUrl: /^https?:\/\/[^\s]+$/,
    safeUploadUrl: /^(?:\/uploads\/[a-zA-Z0-9._\-]+|https?:\/\/[^\s]+)$/,
    email: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
    time: /^\d{2}:\d{2}$/,
  };

  const FB_ENUMS = {
    roles: ['direktur', 'manajer', 'pic_konten', 'pic_live', 'talent_video', 'pic_desain', 'pic_kol', 'pic_mc', 'admin_handling', 'klien'],
    livePlatforms: ['TikTok Live', 'Shopee Live'],
    postPlatforms: ['Instagram', 'TikTok', 'YouTube'],
    postFormats: ['Video', 'Foto/Feed Instagram', 'Story'],
    liveStatuses: ['scheduled', 'recap', 'verified'],
    reportStatuses: ['recap', 'verified'],
    schedStatuses: ['draft', 'terjadwal', 'tayang'],
    incidentCategories: ['ai_sensitivity', 'claim_boundary', 'human_error'],
    paymentStatuses: ['diajukan', 'disetujui', 'ditolak', 'dibayar'],
    financeTypes: ['masuk', 'keluar'],
    empStatuses: ['Aktif', 'Nonaktif'],
    riskLevels: ['green', 'yellow', 'red', ''],
    uploadCategories: ['video', 'poster', 'desain', 'dokumen', 'bukti_live', 'bukti_kol', 'lainnya'],
  };

  function clampStr(val, maxLen, fallback = '') {
    const s = String(val == null ? fallback : val).trim();
    return s.length > maxLen ? s.slice(0, maxLen) : s;
  }

  function clampNum(val, minVal, maxVal, fallback = 0) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(maxVal, Math.max(minVal, n));
  }

  function sanitizeId(raw, prefix = 'doc') {
    const base = String(raw || '')
      .trim()
      .replace(/[^a-zA-Z0-9_\-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const out = base || `${prefix}-${Date.now().toString(36)}`;
    return out.slice(0, FB_LIMITS.idMax);
  }

  function toIsoDate(val, fallback = '2026-11-30') {
    const s = String(val || '').trim().slice(0, 10);
    return FB_PATTERNS.isoDate.test(s) ? s : fallback;
  }

  function toYearMonth(val, fallback = '2026-11') {
    const s = String(val || '').trim().slice(0, 7);
    return FB_PATTERNS.yearMonth.test(s) ? s : fallback;
  }

  function pickEnum(val, allowed, fallback) {
    return allowed.includes(val) ? val : fallback;
  }

  function toSafeUrl(val) {
    const s = String(val || '').trim();
    if (!s || /\s/.test(s)) return '';
    const candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(s) ? s : `https://${s}`;
    return FB_PATTERNS.safeUrl.test(candidate) ? candidate.slice(0, FB_LIMITS.urlMax) : '';
  }

  function toSafeUploadUrl(val) {
    const s = String(val || '').trim();
    if (!s || /\s/.test(s)) return '';
    if (/^\/uploads\/[a-zA-Z0-9._\-]+$/.test(s)) return s.slice(0, FB_LIMITS.urlMax);
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(s) && !/^https?:\/\//i.test(s)) return '';
    return toSafeUrl(s);
  }

  function attachOptionalMediaFields(doc, raw, includeDuration = false) {
    if (!raw || typeof raw !== 'object') return doc;
    const rawMediaUrl = raw.mediaUrl || (raw.material && raw.material.url) || '';
    const safeMediaUrl = toSafeUploadUrl(rawMediaUrl);
    if (safeMediaUrl) doc.mediaUrl = safeMediaUrl;
    if (raw.mediaName) doc.mediaName = clampStr(raw.mediaName, FB_LIMITS.titleMax);
    if (raw.mediaType) doc.mediaType = clampStr(raw.mediaType, 80);
    if (raw.mediaSize != null && Number.isFinite(Number(raw.mediaSize))) {
      doc.mediaSize = clampNum(raw.mediaSize, 0, 2000000000, 0);
    }
    if (includeDuration && raw.mediaDurationSec != null && Number.isFinite(Number(raw.mediaDurationSec))) {
      doc.mediaDurationSec = clampNum(raw.mediaDurationSec, 0, 86400, 0);
    }
    return doc;
  }

  function buildLiveSessionDoc(raw, uid) {
    const id = sanitizeId(raw && raw.id, 'ls');
    const doc = {
      id,
      ownerId: sanitizeId(raw && raw.ownerId ? raw.ownerId : uid, 'usr'),
      ownerRole: clampStr((raw && (raw.ownerRole || raw.owner)) || 'pic_live', FB_LIMITS.roleMax, 'pic_live'),
      date: toIsoDate(raw && raw.date),
      brand: clampStr((raw && raw.brand) || 'Alto', FB_LIMITS.brandMax, 'Alto'),
      platform: pickEnum(raw && raw.platform, FB_ENUMS.livePlatforms, 'TikTok Live'),
      durationMinutes: clampNum(raw && raw.durationMinutes, 0, 1440, 0),
      views: clampNum(raw && raw.views, 0, FB_LIMITS.numMax, 0),
      peakViewers: clampNum(raw && raw.peakViewers, 0, FB_LIMITS.numMax, 0),
      productClicks: clampNum(raw && raw.productClicks, 0, FB_LIMITS.numMax, 0),
      addToCart: clampNum(raw && raw.addToCart, 0, FB_LIMITS.numMax, 0),
      orders: clampNum(raw && raw.orders, 0, FB_LIMITS.numMax, 0),
      status: pickEnum(raw && raw.status, FB_ENUMS.liveStatuses, 'recap'),
      isLocked: Boolean(raw && raw.isLocked),
      isDeleted: Boolean(raw && raw.isDeleted),
      hasIncident: Boolean(raw && raw.hasIncident),
    };
    if (raw && raw.picNote) doc.picNote = clampStr(raw.picNote, FB_LIMITS.noteMax);
    if (raw && raw.clientTargetPromo) doc.clientTargetPromo = clampStr(raw.clientTargetPromo, FB_LIMITS.feedbackMax);
    attachOptionalMediaFields(doc, raw, false);
    if (raw && raw.gcalEventId) doc.gcalEventId = clampStr(raw.gcalEventId, FB_LIMITS.idMax);
    return doc;
  }

  function buildPostMetricDoc(raw, uid) {
    const id = sanitizeId(raw && raw.id, 'post');
    const doc = {
      id,
      ownerId: sanitizeId(raw && raw.ownerId ? raw.ownerId : uid, 'usr'),
      ownerRole: clampStr((raw && (raw.ownerRole || raw.owner)) || 'pic_konten', FB_LIMITS.roleMax, 'pic_konten'),
      date: toIsoDate(raw && raw.date),
      brand: clampStr((raw && raw.brand) || 'Alto', FB_LIMITS.brandMax, 'Alto'),
      platform: pickEnum(raw && raw.platform, FB_ENUMS.postPlatforms, 'Instagram'),
      format: pickEnum(raw && raw.format, FB_ENUMS.postFormats, 'Video'),
      contentPillar: clampStr((raw && raw.contentPillar) || 'Educational', FB_LIMITS.brandMax, 'Educational'),
      title: clampStr((raw && raw.title) || 'Konten brand', FB_LIMITS.titleMax, 'Konten brand'),
      views: clampNum(raw && raw.views, 0, FB_LIMITS.numMax, 0),
      likes: clampNum(raw && raw.likes, 0, FB_LIMITS.numMax, 0),
      comments: clampNum(raw && raw.comments, 0, FB_LIMITS.numMax, 0),
      shares: clampNum(raw && raw.shares, 0, FB_LIMITS.numMax, 0),
      subscribes: clampNum(raw && raw.subscribes, 0, FB_LIMITS.numMax, 0),
      status: pickEnum(raw && raw.status, FB_ENUMS.reportStatuses, 'recap'),
      isLocked: Boolean(raw && raw.isLocked),
      isDeleted: Boolean(raw && raw.isDeleted),
    };
    if (raw && raw.picNote) doc.picNote = clampStr(raw.picNote, FB_LIMITS.noteMax);
    if (raw && raw.clientFeedback) doc.clientFeedback = clampStr(raw.clientFeedback, FB_LIMITS.feedbackMax);
    attachOptionalMediaFields(doc, raw, true);
    if (raw && raw.gcalEventId) doc.gcalEventId = clampStr(raw.gcalEventId, FB_LIMITS.idMax);
    return doc;
  }

  function buildKolCampaignDoc(raw, uid) {
    const id = sanitizeId(raw && raw.id, 'kol');
    const doc = {
      id,
      ownerId: sanitizeId(raw && raw.ownerId ? raw.ownerId : uid, 'usr'),
      ownerRole: clampStr((raw && (raw.ownerRole || raw.owner)) || 'pic_kol', FB_LIMITS.roleMax, 'pic_kol'),
      brand: clampStr((raw && raw.brand) || 'Alto', FB_LIMITS.brandMax, 'Alto'),
      productName: clampStr((raw && raw.productName) || 'Produk', 160, 'Produk'),
      kolName: clampStr((raw && raw.kolName) || '@kreator', FB_LIMITS.nameMax, '@kreator'),
      postDate: toIsoDate(raw && raw.postDate),
      views: clampNum(raw && raw.views, 0, FB_LIMITS.numMax, 0),
      productLinkClicks: clampNum(raw && raw.productLinkClicks, 0, FB_LIMITS.numMax, 0),
      awarenessScore: clampNum(raw && raw.awarenessScore, 0, 10, 0),
      status: pickEnum(raw && raw.status, FB_ENUMS.reportStatuses, 'recap'),
      isLocked: Boolean(raw && raw.isLocked),
      isDeleted: Boolean(raw && raw.isDeleted),
      isPriorityProduct: Boolean(raw && raw.isPriorityProduct),
    };
    if (raw && raw.kreator) doc.kreator = clampStr(raw.kreator, FB_LIMITS.nameMax);
    if (raw && raw.picNote) doc.picNote = clampStr(raw.picNote, FB_LIMITS.noteMax);
    if (raw && raw.clientFeedback) doc.clientFeedback = clampStr(raw.clientFeedback, FB_LIMITS.feedbackMax);
    attachOptionalMediaFields(doc, raw, false);
    return doc;
  }

  function buildScheduledPostDoc(raw, uid) {
    const id = sanitizeId(raw && raw.id, 'sp');
    const timeRaw = clampStr(raw && raw.time, 5, '');
    const doc = {
      id,
      ownerId: sanitizeId(raw && raw.ownerId ? raw.ownerId : uid, 'usr'),
      ownerRole: clampStr((raw && (raw.ownerRole || raw.owner)) || 'manajer', FB_LIMITS.roleMax, 'manajer'),
      brand: clampStr((raw && raw.brand) || 'Alto', FB_LIMITS.brandMax, 'Alto'),
      date: toIsoDate(raw && raw.date),
      format: pickEnum(raw && raw.format, FB_ENUMS.postFormats, 'Video'),
      status: pickEnum(raw && raw.status, FB_ENUMS.schedStatuses, 'draft'),
      isDeleted: Boolean(raw && raw.isDeleted),
    };
    if (FB_PATTERNS.time.test(timeRaw)) doc.time = timeRaw;
    if (raw && raw.platform) doc.platform = clampStr(raw.platform, FB_LIMITS.platformMax);
    if (raw && raw.title) doc.title = clampStr(raw.title, FB_LIMITS.titleMax);
    if (raw && raw.note) doc.note = clampStr(raw.note, FB_LIMITS.noteMax);
    if (raw && raw.material && raw.material.name) {
      doc.materialName = clampStr(raw.material.name, FB_LIMITS.titleMax);
      if (raw.material.type) doc.materialType = clampStr(raw.material.type, 80);
      if (raw.material.size != null) doc.materialSize = clampNum(raw.material.size, 0, 2000000000, 0);
    } else if (raw && raw.materialName) {
      doc.materialName = clampStr(raw.materialName, FB_LIMITS.titleMax);
    }
    const schedMediaUrl = toSafeUploadUrl(raw && (raw.mediaUrl || (raw.material && raw.material.url)));
    if (schedMediaUrl) doc.mediaUrl = schedMediaUrl;
    if (raw && raw.acc && raw.acc.status) {
      const accSt = pickEnum(raw.acc.status, ['', 'acc', 'revisi'], '');
      if (accSt) doc.accStatus = accSt;
      if (raw.acc.note) doc.accNote = clampStr(raw.acc.note, FB_LIMITS.feedbackMax);
    }
    if (raw && raw.gcalEventId) doc.gcalEventId = clampStr(raw.gcalEventId, FB_LIMITS.idMax);
    return doc;
  }

  function buildBrandFollowerDoc(raw, uid) {
    const id = sanitizeId(raw && raw.id, 'bf');
    return {
      id,
      ownerId: sanitizeId(raw && raw.ownerId ? raw.ownerId : uid, 'usr'),
      ownerRole: clampStr((raw && (raw.ownerRole || raw.owner)) || 'pic_konten', FB_LIMITS.roleMax, 'pic_konten'),
      brand: clampStr((raw && raw.brand) || 'Alto', FB_LIMITS.brandMax, 'Alto'),
      month: toYearMonth(raw && raw.month),
      followers: clampNum(raw && raw.followers, 0, FB_LIMITS.numMax, 0),
    };
  }

  function buildDesignAssetDoc(raw, uid) {
    const id = sanitizeId(raw && raw.id, 'ds');
    const doc = {
      id,
      ownerId: sanitizeId(raw && raw.ownerId ? raw.ownerId : uid, 'usr'),
      ownerRole: clampStr((raw && (raw.ownerRole || raw.owner)) || 'pic_desain', FB_LIMITS.roleMax, 'pic_desain'),
      date: toIsoDate(raw && raw.date),
      brand: clampStr((raw && raw.brand) || 'Alto', FB_LIMITS.brandMax, 'Alto'),
      type: clampStr((raw && raw.type) || 'Post Feed', FB_LIMITS.platformMax, 'Post Feed'),
      title: clampStr((raw && raw.title) || 'Aset desain', FB_LIMITS.titleMax, 'Aset desain'),
      views: clampNum(raw && raw.views, 0, FB_LIMITS.numMax, 0),
      likes: clampNum(raw && raw.likes, 0, FB_LIMITS.numMax, 0),
      comments: clampNum(raw && raw.comments, 0, FB_LIMITS.numMax, 0),
      shares: clampNum(raw && raw.shares, 0, FB_LIMITS.numMax, 0),
      status: pickEnum(raw && raw.status, FB_ENUMS.reportStatuses, 'recap'),
      isLocked: Boolean(raw && raw.isLocked),
      isDeleted: Boolean(raw && raw.isDeleted),
    };
    if (raw && raw.picNote) doc.picNote = clampStr(raw.picNote, FB_LIMITS.noteMax);
    if (raw && raw.clientFeedback) doc.clientFeedback = clampStr(raw.clientFeedback, FB_LIMITS.feedbackMax);
    attachOptionalMediaFields(doc, raw, false);
    return doc;
  }

  function buildIncidentTicketDoc(raw, uid, defaultBrand = 'Neabeauty') {
    const id = sanitizeId(raw && raw.id, 'inc');
    const doc = {
      id,
      ownerId: sanitizeId(raw && raw.ownerId ? raw.ownerId : uid, 'usr'),
      ownerRole: clampStr((raw && (raw.ownerRole || raw.owner)) || 'pic_live', FB_LIMITS.roleMax, 'pic_live'),
      sessionId: sanitizeId(raw && raw.sessionId, 'ls'),
      brand: clampStr((raw && raw.brand) || defaultBrand, FB_LIMITS.brandMax, defaultBrand),
      platform: clampStr((raw && raw.platform) || 'TikTok Live', FB_LIMITS.platformMax, 'TikTok Live'),
      category: pickEnum(raw && raw.category, FB_ENUMS.incidentCategories, 'ai_sensitivity'),
      sessionDate: toIsoDate(raw && raw.sessionDate),
      picAnalysis: clampStr((raw && raw.picAnalysis) || 'Insiden platform dicatat.', FB_LIMITS.noteMax, 'Insiden platform dicatat.'),
      handoverRequested: Boolean(raw && raw.handoverRequested),
      handoverApprovedByClient: Boolean(raw && raw.handoverApprovedByClient),
      isDeleted: Boolean(raw && raw.isDeleted),
    };
    if (raw && raw.clientHandoverFeedback) doc.clientHandoverFeedback = clampStr(raw.clientHandoverFeedback, FB_LIMITS.feedbackMax);
    return doc;
  }

  function buildClaimRuleDoc(raw, uid) {
    return {
      id: sanitizeId(raw && raw.id, 'clm'),
      ownerId: sanitizeId(raw && raw.ownerId ? raw.ownerId : uid, 'usr'),
      brand: clampStr((raw && raw.brand) || '', FB_LIMITS.brandMax, ''),
      text: clampStr((raw && raw.text) || 'Aturan klaim produk', FB_LIMITS.shortTextMax, 'Aturan klaim produk'),
      approvedByClient: Boolean(raw && raw.approvedByClient),
    };
  }

  function buildCommentThreadDoc(raw, uid, defaultBrand = 'Neabeauty') {
    return {
      id: sanitizeId(raw && raw.id, 'cmt'),
      ownerId: sanitizeId(raw && raw.ownerId ? raw.ownerId : uid, 'usr'),
      targetModule: pickEnum(raw && raw.targetModule, ['live', 'posts', 'kol'], 'live'),
      targetId: sanitizeId(raw && raw.targetId, 'item'),
      brand: clampStr((raw && raw.brand) || defaultBrand, FB_LIMITS.brandMax, defaultBrand),
      senderRole: pickEnum(raw && raw.senderRole, ['PIC', 'CLIENT'], 'PIC'),
      message: clampStr((raw && raw.message) || 'Pesan', FB_LIMITS.noteMax, 'Pesan'),
      isResolved: Boolean(raw && raw.isResolved),
    };
  }

  function buildPlannerConfigDoc(raw, uid) {
    const doc = {
      id: 'planner',
      ownerId: sanitizeId(uid, 'usr'),
      kind: 'planner',
      enabled: Boolean(raw && raw.enabled),
      autoLock: raw ? raw.autoLock !== false : true,
    };
    if (raw && raw.startDate) doc.startDate = clampStr(raw.startDate, 10);
    if (raw && raw.maxDate) doc.maxDate = clampStr(raw.maxDate, 10);
    if (raw && raw.note) doc.note = clampStr(raw.note, FB_LIMITS.feedbackMax);
    if (raw && raw.updatedBy) doc.updatedBy = clampStr(raw.updatedBy, FB_LIMITS.nameMax);
    return doc;
  }

  function buildPlannerLinkDoc(raw, uid) {
    const safeUrl = toSafeUploadUrl(raw && raw.url);
    if (!safeUrl) return null;
    const doc = {
      id: sanitizeId(raw && raw.id, 'pl'),
      ownerId: sanitizeId(uid, 'usr'),
      title: clampStr((raw && raw.title) || 'Tautan Planner', FB_LIMITS.titleMax, 'Tautan Planner'),
      kind: clampStr((raw && raw.kind) || 'Doc', FB_LIMITS.platformMax, 'Doc'),
      brand: clampStr((raw && raw.brand) || 'ALL', FB_LIMITS.brandMax, 'ALL'),
      url: safeUrl,
    };
    if (raw && raw.note) doc.note = clampStr(raw.note, FB_LIMITS.feedbackMax);
    if (raw && raw.addedBy) doc.addedBy = clampStr(raw.addedBy, FB_LIMITS.nameMax);
    if (raw && raw.updatedBy) doc.updatedBy = clampStr(raw.updatedBy, FB_LIMITS.nameMax);
    return doc;
  }

  function buildEmployeeDoc(raw, uid) {
    const doc = {
      id: sanitizeId(raw && raw.id, 'emp'),
      ownerId: sanitizeId(raw && raw.ownerId ? raw.ownerId : uid, 'usr'),
      roleId: clampStr((raw && raw.roleId) || 'lainnya', FB_LIMITS.platformMax, 'lainnya'),
      position: clampStr((raw && raw.position) || 'Posisi', FB_LIMITS.nameMax, 'Posisi'),
      name: clampStr((raw && raw.name) || 'Karyawan', FB_LIMITS.nameMax, 'Karyawan'),
      status: pickEnum(raw && raw.status, FB_ENUMS.empStatuses, 'Aktif'),
      baseSalary: clampNum(raw && raw.baseSalary, 0, FB_LIMITS.numMax, 0),
    };
    if (raw && raw.username) doc.username = clampStr(raw.username, FB_LIMITS.brandMax);
    if (raw && raw.note) doc.note = clampStr(raw.note, FB_LIMITS.feedbackMax);
    if (raw && raw.updatedBy) doc.updatedBy = clampStr(raw.updatedBy, FB_LIMITS.nameMax);
    return doc;
  }

  function buildEmployeePrivateDoc(raw, uid) {
    return {
      ownerId: sanitizeId(uid, 'usr'),
      phone: clampStr((raw && raw.phone) || '', FB_LIMITS.phoneMax, ''),
    };
  }

  function buildClientSalaryDoc(raw, uid) {
    const doc = {
      id: sanitizeId(raw && raw.id, 'cs'),
      ownerId: sanitizeId(raw && raw.ownerId ? raw.ownerId : uid, 'usr'),
      clientName: clampStr((raw && raw.clientName) || 'Klien', FB_LIMITS.nameMax, 'Klien'),
      roleId: clampStr((raw && raw.roleId) || 'lainnya', FB_LIMITS.platformMax, 'lainnya'),
      position: clampStr((raw && raw.position) || 'Posisi', FB_LIMITS.nameMax, 'Posisi'),
      employeeId: raw && raw.employeeId ? sanitizeId(raw.employeeId, 'emp') : '',
      amount: clampNum(raw && raw.amount, 0, FB_LIMITS.numMax, 0),
    };
    if (raw && raw.note) doc.note = clampStr(raw.note, FB_LIMITS.shortTextMax);
    if (raw && raw.updatedBy) doc.updatedBy = clampStr(raw.updatedBy, FB_LIMITS.nameMax);
    return doc;
  }

  function buildPaymentDoc(raw, uid) {
    const doc = {
      id: sanitizeId(raw && raw.id, 'pay'),
      ownerId: sanitizeId(raw && raw.ownerId ? raw.ownerId : uid, 'usr'),
      pengaju: clampStr((raw && raw.pengaju) || 'manajer', FB_LIMITS.platformMax, 'manajer'),
      tanggal: toIsoDate(raw && raw.tanggal),
      penerima: clampStr((raw && raw.penerima) || 'Penerima', FB_LIMITS.emailMax, 'Penerima'),
      deskripsi: clampStr((raw && raw.deskripsi) || 'Pembayaran', FB_LIMITS.shortTextMax, 'Pembayaran'),
      nominal: clampNum(raw && raw.nominal, 1, 10000000000, 1),
      status: pickEnum(raw && raw.status, FB_ENUMS.paymentStatuses, 'diajukan'),
    };
    if (raw && raw.pengajuLabel) doc.pengajuLabel = clampStr(raw.pengajuLabel, FB_LIMITS.nameMax);
    return doc;
  }

  function buildFinanceEntryDoc(raw, uid, idx = 0) {
    const id = sanitizeId((raw && raw.id) || `keu-${toIsoDate(raw && raw.tanggal)}-${idx}`, 'keu');
    const doc = {
      id,
      ownerId: sanitizeId(raw && raw.ownerId ? raw.ownerId : uid, 'usr'),
      tanggal: toIsoDate(raw && raw.tanggal),
      jenis: pickEnum(raw && raw.jenis, FB_ENUMS.financeTypes, 'keluar'),
      kategori: clampStr((raw && raw.kategori) || 'Operasional', FB_LIMITS.nameMax, 'Operasional'),
      nominal: clampNum(raw && raw.nominal, 1, FB_LIMITS.bigNumMax, 1),
    };
    if (raw && raw.ket) doc.ket = clampStr(raw.ket, FB_LIMITS.shortTextMax);
    return doc;
  }

  function buildContactInquiryDoc(raw, uid) {
    const doc = {
      id: sanitizeId(raw && raw.id, 'inq'),
      ownerId: sanitizeId(uid, 'usr'),
      nama: clampStr((raw && raw.nama) || 'Pengunjung', FB_LIMITS.nameMax, 'Pengunjung'),
      pesan: clampStr((raw && raw.pesan) || 'Konsultasi', FB_LIMITS.noteMax, 'Konsultasi'),
    };
    if (raw && raw.bidang) doc.bidang = clampStr(raw.bidang, FB_LIMITS.brandMax);
    return doc;
  }

  function buildPortalUploadDoc(raw, uid) {
    const doc = {
      id: sanitizeId(raw && raw.id, 'up'),
      ownerId: sanitizeId(raw && raw.ownerId ? raw.ownerId : uid, 'usr'),
      ownerRole: clampStr((raw && (raw.ownerRole || raw.owner)) || 'pic_konten', FB_LIMITS.roleMax, 'pic_konten'),
      brand: clampStr((raw && raw.brand) || 'Alto', FB_LIMITS.brandMax, 'Alto'),
      category: pickEnum(raw && raw.category, FB_ENUMS.uploadCategories, 'lainnya'),
      title: clampStr((raw && raw.title) || 'Media Portal', FB_LIMITS.titleMax, 'Media Portal'),
      fileName: clampStr((raw && (raw.fileName || raw.mediaName)) || 'berkas', FB_LIMITS.titleMax, 'berkas'),
      mimeType: clampStr((raw && (raw.mimeType || raw.mediaType)) || 'application/octet-stream', 80, 'application/octet-stream'),
      fileSize: clampNum(raw && (raw.fileSize != null ? raw.fileSize : raw.mediaSize), 0, 2000000000, 0),
      isDeleted: Boolean(raw && raw.isDeleted),
    };
    if (raw && raw.uploaderName) doc.uploaderName = clampStr(raw.uploaderName, FB_LIMITS.nameMax);
    if (raw && raw.durationSec != null && Number.isFinite(Number(raw.durationSec))) {
      doc.durationSec = clampNum(raw.durationSec, 0, 86400, 0);
    }
    const safeMedia = toSafeUploadUrl(raw && raw.mediaUrl);
    if (safeMedia) doc.mediaUrl = safeMedia;
    const safeExt = toSafeUrl(raw && raw.externalUrl);
    if (safeExt) doc.externalUrl = safeExt;
    if (raw && raw.notes) doc.notes = clampStr(raw.notes, FB_LIMITS.feedbackMax);
    if (raw && raw.targetModule) doc.targetModule = clampStr(raw.targetModule, FB_LIMITS.platformMax);
    if (raw && raw.targetId) doc.targetId = sanitizeId(raw.targetId, 'item');
    return doc;
  }

  function mergeById(existingArr, incomingArr, idKey = 'id') {
    const map = new Map();
    (existingArr || []).forEach((item) => {
      if (item && item[idKey]) map.set(String(item[idKey]), item);
    });
    (incomingArr || []).forEach((item) => {
      if (item && item[idKey]) {
        const key = String(item[idKey]);
        const prev = map.get(key) || {};
        map.set(key, { ...prev, ...item });
      }
    });
    return [...map.values()];
  }

  const api = {
    FB_LIMITS,
    FB_PATTERNS,
    FB_ENUMS,
    clampStr,
    clampNum,
    sanitizeId,
    toIsoDate,
    toYearMonth,
    toSafeUrl,
    toSafeUploadUrl,
    buildLiveSessionDoc,
    buildPostMetricDoc,
    buildKolCampaignDoc,
    buildScheduledPostDoc,
    buildBrandFollowerDoc,
    buildDesignAssetDoc,
    buildIncidentTicketDoc,
    buildClaimRuleDoc,
    buildCommentThreadDoc,
    buildPlannerConfigDoc,
    buildPlannerLinkDoc,
    buildEmployeeDoc,
    buildEmployeePrivateDoc,
    buildClientSalaryDoc,
    buildPaymentDoc,
    buildFinanceEntryDoc,
    buildContactInquiryDoc,
    buildPortalUploadDoc,
    mergeById,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.FB_SCHEMA = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
