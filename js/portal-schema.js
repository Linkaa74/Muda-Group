/* Muda Group Portal — Shared RBAC, Isolation, Feed, Calendar & Retention Helpers */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PortalSchema = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;
  var CONTENT_PILLARS = ['Awareness', 'Promotion', 'Engagement', 'Branding', 'Education'];
  var CONTENT_PLATFORMS = ['Facebook', 'Instagram', 'YouTube', 'LinkedIn', 'Threads', 'X', 'TikTok'];
  var META_BUSINESS_URL = 'https://share.google/flwRBKmxvJe3GqpjE';
  var RESTRICTED_DIRECTOR_ONLY_MENUS = ['pph', 'bayar', 'surat', 'template', 'karyawan'];
  var DIRECTOR_STRICT_MENUS = ['pph', 'surat', 'template', 'karyawan', 'admin'];
  var DEFAULT_WA_PAYROLL_TEMPLATE = 'Halo {nama} ({posisi}),\n\nBerikut rincian gaji Anda bulan ini:\n{rincian}\nTotal Gaji Diterima: {total}\n\nTerima kasih,\nMuda Group';
  var FIXED_MONTHLY_TIMELINE = [
    { dateLabel: 'Tanggal 1–5', text: 'Content Planner dikirim ke client (serentak atau berkala sesuai kebutuhan client).' },
    { dateLabel: 'Tanggal 6', text: 'Proses revisi Content Planner berdasarkan feedback client.' },
    { dateLabel: 'Tanggal 7', text: 'Content Planner final diupload ke Grup DIV Kreatif sebagai acuan produksi.' },
    { dateLabel: 'Tanggal 8', text: 'Mulai proses produksi konten.' },
    { dateLabel: 'Tanggal 8–13', text: 'Pengambilan konten (visit area), shooting, dan pengumpulan aset pendukung.' },
    { dateLabel: 'Tanggal 15', text: 'Mulai upload konten sesuai jadwal yang telah ditentukan.' }
  ];

  var CAL_STATUS_META = {
    GREEN: {
      code: 'GREEN',
      color: '#10B981',
      label: 'Selesai / Tayang Tepat Waktu',
      shortLabel: 'Tayang',
      chipClass: 'tp-chip--cal-green',
      dotClass: 'tp-dot2--GREEN',
      itemClass: 'tp-cal-item--GREEN'
    },
    YELLOW: {
      code: 'YELLOW',
      color: '#F59E0B',
      label: 'Tertunda / Terjadwal',
      shortLabel: 'Tertunda',
      chipClass: 'tp-chip--cal-yellow',
      dotClass: 'tp-dot2--YELLOW',
      itemClass: 'tp-cal-item--YELLOW'
    },
    RED: {
      code: 'RED',
      color: '#EF4444',
      label: 'Dibatalkan / Tidak Tayang',
      shortLabel: 'Batal',
      chipClass: 'tp-chip--cal-red',
      dotClass: 'tp-dot2--RED',
      itemClass: 'tp-cal-item--RED'
    }
  };

  var CANONICAL_ROLE_MAP = {
    SUPER_ADMIN: 'SUPER_ADMIN',
    DIREKTUR: 'SUPER_ADMIN',
    SEKRETARIS: 'SEKRETARIS',
    MANAJER_OPERASIONAL: 'MANAJER_OPERASIONAL',
    MANAJER: 'MANAJER_OPERASIONAL',
    GRAPHIC_DESIGN: 'GRAPHIC_DESIGN',
    PIC_DESAIN: 'GRAPHIC_DESIGN',
    CONTENT_CREATOR: 'CONTENT_CREATOR',
    PIC_KONTEN: 'CONTENT_CREATOR',
    TALENT_VIDEO: 'CONTENT_CREATOR',
    LIVE: 'LIVE',
    PIC_LIVE: 'LIVE',
    KOL: 'KOL',
    PIC_KOL: 'KOL',
    ADMIN_HANDLING: 'ADMIN_HANDLING',
    MARCOM: 'MARCOM',
    PIC_MC: 'MARCOM',
    CLIENT: 'Client',
    KLIEN: 'Client'
  };

  var STRICT_ROLE_MENUS = {
    SUPER_ADMIN: ['ringkasan', 'konten', 'video', 'live', 'kol', 'kalender', 'visit', 'aset', 'materi', 'uploads', 'performa', 'portofolio', 'livetalent', 'template', 'risiko', 'riwayat', 'pantau', 'infoclient', 'dataklien', 'karyawan', 'bayar', 'pph', 'surat', 'validasi', 'chat', 'pengaturan', 'admin'],
    SEKRETARIS: ['bayar', 'karyawan', 'pph', 'surat', 'chat', 'pengaturan'],
    MANAJER_OPERASIONAL: ['ringkasan', 'konten', 'video', 'live', 'kol', 'kalender', 'visit', 'aset', 'materi', 'uploads', 'risiko', 'riwayat', 'chat', 'pengaturan'],
    GRAPHIC_DESIGN: ['ringkasan', 'kalender', 'visit', 'uploads', 'riwayat', 'risiko', 'chat', 'pengaturan'],
    CONTENT_CREATOR: ['ringkasan', 'kalender', 'visit', 'uploads', 'riwayat', 'risiko', 'chat', 'pengaturan'],
    LIVE: ['ringkasan', 'live', 'kalender', 'visit', 'riwayat', 'risiko', 'chat', 'pengaturan'],
    KOL: ['ringkasan', 'kol', 'kalender', 'visit', 'riwayat', 'risiko', 'chat', 'pengaturan'],
    ADMIN_HANDLING: ['ringkasan', 'kalender', 'visit', 'uploads', 'risiko', 'riwayat', 'pantau', 'chat', 'pengaturan'],
    MARCOM: ['ringkasan', 'kalender', 'visit', 'pantau', 'risiko', 'riwayat', 'chat', 'konten', 'infoclient', 'pengaturan'],
    Client: ['ringkasan', 'konten', 'live', 'kol', 'kalender', 'infoclient', 'risiko', 'riwayat', 'chat', 'pengaturan']
  };

  function normEmail(v) {
    return String(v || '').trim().toLowerCase();
  }

  function canonicalRoleOf(sess) {
    if (!sess) return 'Client';
    var rbac = String(sess.rbacRole || '').trim().toUpperCase().replace(/\s+/g, '_');
    var pid = String(sess.id || sess.portal_role_id || '').trim().toUpperCase().replace(/\s+/g, '_');
    if (rbac && rbac !== 'PIC' && CANONICAL_ROLE_MAP[rbac]) {
      return CANONICAL_ROLE_MAP[rbac];
    }
    if (pid && CANONICAL_ROLE_MAP[pid]) {
      return CANONICAL_ROLE_MAP[pid];
    }
    if (rbac === 'CLIENT' || pid === 'KLIEN') return 'Client';
    return 'PIC';
  }

  function isSuperAdmin(sess) {
    if (!sess) return false;
    return canonicalRoleOf(sess) === 'SUPER_ADMIN';
  }

  function isSecretary(sess) {
    if (!sess) return false;
    return canonicalRoleOf(sess) === 'SEKRETARIS';
  }

  function isManagerOps(sess) {
    if (!sess) return false;
    return canonicalRoleOf(sess) === 'MANAJER_OPERASIONAL';
  }

  function portalRoleOf(sess) {
    if (!sess) return 'Client';
    var c = canonicalRoleOf(sess);
    if (c === 'SUPER_ADMIN') return 'SUPER_ADMIN';
    if (c === 'SEKRETARIS') return 'SEKRETARIS';
    if (c === 'Client') return 'Client';
    return 'PIC';
  }

  function getRoleMenuIds(sess) {
    var c = canonicalRoleOf(sess);
    return STRICT_ROLE_MENUS[c] ? STRICT_ROLE_MENUS[c].slice() : null;
  }

  function isDirectorCalendarBlocked(sess) {
    return isSuperAdmin(sess);
  }

  function filterByPicEmail(items, sess, options) {
    var list = Array.isArray(items) ? items : [];
    var opts = options || {};
    if (!sess) return [];
    if (isSuperAdmin(sess) || isSecretary(sess)) return list.slice();

    var role = portalRoleOf(sess);
    if (role === 'Client') {
      var sessClientId = String(sess.client_id || '').trim().toLowerCase();
      var brand = normalizeClientName(sess.brand || '').toLowerCase();
      return list.filter(function (it) {
        if (!it) return false;
        var recClientId = String(it.client_id || '').trim().toLowerCase();
        if (sessClientId && recClientId) {
          return recClientId === sessClientId;
        }
        if (!brand) return false;
        return normalizeClientName(it.brand || '').toLowerCase() === brand;
      });
    }

    if (opts.universalCalendar) {
      return list.slice();
    }

    var myEmail = normEmail(sess.email || sess.pic_email || sess.username);
    var myId = String(sess.id || '').trim();
    return list.filter(function (it) {
      if (!it) return false;
      var recEmail = normEmail(it.pic_email);
      if (recEmail) {
        return myEmail && recEmail === myEmail;
      }
      if (it.owner && myId) {
        return String(it.owner) === myId;
      }
      return false;
    });
  }

  function normalizeCalStatus(itemOrStatus, todayIso) {
    var raw = typeof itemOrStatus === 'string'
      ? itemOrStatus
      : (itemOrStatus && itemOrStatus.status) || '';
    var upper = String(raw || '').trim().toUpperCase();
    if (upper === 'GREEN' || upper === 'TAYANG' || upper === 'VERIFIED' || upper === 'COMPLETED' || upper === 'SELESAI') {
      return 'GREEN';
    }
    if (upper === 'RED' || upper === 'DIBATALKAN' || upper === 'CANCELLED' || upper === 'CANCELED' || upper === 'BATAL' || upper === 'TIDAK TAYANG') {
      return 'RED';
    }
    if (upper === 'YELLOW' || upper === 'TERTUNDA' || upper === 'TERJADWAL' || upper === 'DELAYED' || upper === 'OVERDUE' || upper === 'DRAFT' || upper === 'SCHEDULED') {
      return 'YELLOW';
    }
    if (itemOrStatus && typeof itemOrStatus === 'object' && itemOrStatus.date && todayIso && String(itemOrStatus.date) < String(todayIso)) {
      return 'YELLOW';
    }
    return 'YELLOW';
  }

  function calStatusMeta(itemOrStatus, todayIso) {
    var code = normalizeCalStatus(itemOrStatus, todayIso);
    var base = CAL_STATUS_META[code] || CAL_STATUS_META.YELLOW;
    if (code === 'YELLOW' && itemOrStatus && typeof itemOrStatus === 'object' && itemOrStatus.date && todayIso && String(itemOrStatus.date) < String(todayIso)) {
      return {
        code: 'YELLOW',
        color: base.color,
        label: 'Terlambat / Overdue',
        shortLabel: 'Terlambat',
        chipClass: base.chipClass,
        dotClass: base.dotClass,
        itemClass: base.itemClass
      };
    }
    return base;
  }

  function paginateFeed(items, shownCount) {
    var list = Array.isArray(items) ? items : [];
    var limit = Math.max(5, Number(shownCount) || 5);
    var visible = list.slice(0, limit);
    var remaining = Math.max(0, list.length - visible.length);
    return {
      visible: visible,
      total: list.length,
      limit: limit,
      remaining: remaining,
      hasMore: remaining > 0
    };
  }

  function resolveDynamicNav(baseIds, systemConfigs, userRecord, sess) {
    var list = Array.isArray(baseIds) ? baseIds.slice() : [];
    var cfg = systemConfigs && typeof systemConfigs === 'object' ? systemConfigs : {};
    var customSubs = Array.isArray(cfg.customSubmenus) ? cfg.customSubmenus : [];
    var navOverrides = cfg.navOverrides && typeof cfg.navOverrides === 'object' ? cfg.navOverrides : {};
    var navOrder = Array.isArray(cfg.navOrder) ? cfg.navOrder : [];
    var strictList = getRoleMenuIds(sess);

    customSubs.forEach(function (sub) {
      if (!sub || !sub.id || sub.enabled === false) return;
      var roles = Array.isArray(sub.roles) ? sub.roles : [];
      var pRole = portalRoleOf(sess);
      var cRole = canonicalRoleOf(sess);
      if (roles.length && roles.indexOf(pRole) === -1 && roles.indexOf(cRole) === -1 && !isSuperAdmin(sess)) return;
      if (list.indexOf(sub.id) === -1) list.push(sub.id);
    });

    list = list.filter(function (id) {
      var ov = navOverrides[id];
      var isHidden = !!(ov && (ov.visible === false || ov.hidden === true));
      if (isHidden && id !== 'admin' && id !== 'home' && id !== 'ringkasan' && id !== 'pengaturan') return false;
      return true;
    });

    if (userRecord && Array.isArray(userRecord.allowed_submenus) && userRecord.allowed_submenus.length > 0 && !isSuperAdmin(sess)) {
      var allowed = userRecord.allowed_submenus.map(String);
      list = list.filter(function (id) {
        if (isSecretary(sess)) {
          return id === 'bayar' || id === 'pengaturan' || allowed.indexOf(id) !== -1;
        }
        return id === 'home' || id === 'ringkasan' || id === 'kalender' || id === 'pengaturan' || allowed.indexOf(id) !== -1;
      });
    }

    if (navOrder.length) {
      var orderMap = {};
      navOrder.forEach(function (id, idx) { orderMap[id] = idx; });
      list.sort(function (a, b) {
        var ia = Object.prototype.hasOwnProperty.call(orderMap, a) ? orderMap[a] : 9999;
        var ib = Object.prototype.hasOwnProperty.call(orderMap, b) ? orderMap[b] : 9999;
        return ia - ib;
      });
    }

    if (isSuperAdmin(sess) && list.indexOf('admin') === -1) {
      list.push('admin');
    }

    list = list.filter(function (id) {
      if (!canRoleAccessMenu(sess, id)) return false;
      if (strictList && !isSuperAdmin(sess)) {
        var isCustomSub = customSubs.some(function (cs) { return cs && cs.id === id; });
        if (!isCustomSub && strictList.indexOf(id) === -1) return false;
      }
      return true;
    });

    return list;
  }

  function findExpiredAnnualAssets(assets, nowMs) {
    var list = Array.isArray(assets) ? assets : [];
    var refMs = typeof nowMs === 'number' ? nowMs : Date.now();
    return list.filter(function (asset) {
      if (!asset || asset.purged_at) return false;
      var ts = Date.parse(asset.created_at || asset.createdAt || asset.at || '');
      if (!isFinite(ts)) return false;
      var ageMs = refMs - ts;
      return ageMs >= ONE_YEAR_MS;
    });
  }

  function approveAndPurgeAnnualAssets(assets, assetIds, approverEmail, nowIso) {
    var list = Array.isArray(assets) ? assets : [];
    var idSet = {};
    (Array.isArray(assetIds) ? assetIds : []).forEach(function (id) { idSet[String(id)] = true; });
    var ts = nowIso || new Date().toISOString();
    var purged = [];
    var remaining = [];
    list.forEach(function (asset) {
      if (asset && idSet[String(asset.id)]) {
        purged.push(Object.assign({}, asset, {
          annual_refresh_acc: true,
          annual_refresh_acc_by: approverEmail || 'ariqoh@direktur.id',
          annual_refresh_acc_at: ts,
          purged_at: ts
        }));
      } else {
        remaining.push(asset);
      }
    });
    return { remaining: remaining, purged: purged };
  }

  var CLIENT_SCOPES = ['Konten Saja', 'KOL Saja', 'Live Saja', 'Integrasi Penuh'];

  function cleanDashValue(val, fallback) {
    var s = val == null ? '' : String(val).trim();
    if (!s || s === '-' || s === '—' || s === '–' || s === '--' || /^--\s*.*\s*--$/.test(s)) {
      return fallback !== undefined ? fallback : '';
    }
    return s;
  }

  function normalizeClientName(name) {
    var s = cleanDashValue(name, '');
    if (!s) return '';
    var compact = s.toLowerCase().replace(/\s+/g, '');
    if (compact === 'neabeauty') return 'Nea Beauty';
    if (compact === 'alto') return 'Alto';
    if (compact === 'milkypedia') return 'Milkypedia';
    if (compact === 'trily') return 'Trily';
    return s;
  }

  function isNeaBeautyClient(name) {
    return String(name || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '') === 'neabeauty';
  }

  function isRiskModuleActive(sess, selectedBrand) {
    var role = portalRoleOf(sess);
    if (role === 'Client') {
      return isNeaBeautyClient(sess && sess.brand);
    }
    if (!selectedBrand || selectedBrand === 'ALL') return true;
    return isNeaBeautyClient(selectedBrand);
  }

  function normalizeClientScope(input) {
    var raw = Array.isArray(input) ? (input[0] || '') : String(input || '');
    var low = raw.trim().toLowerCase();
    if (!low || low.indexOf('integrasi') !== -1 || low.indexOf('penuh') !== -1 || low === 'all' || low === 'semua') {
      return 'Integrasi Penuh';
    }
    if (low.indexOf('konten') !== -1) return 'Konten Saja';
    if (low.indexOf('kol') !== -1) return 'KOL Saja';
    if (low.indexOf('live') !== -1) return 'Live Saja';
    return 'Integrasi Penuh';
  }

  function isClientFeatureEnabled(scopeOrClient, feature) {
    var rawScope = scopeOrClient && typeof scopeOrClient === 'object' && !Array.isArray(scopeOrClient)
      ? (scopeOrClient.service_scopes || scopeOrClient.scope || 'Integrasi Penuh')
      : scopeOrClient;
    var scope = normalizeClientScope(rawScope);
    if (scope === 'Integrasi Penuh') return true;
    var feat = String(feature || '').trim().toLowerCase();
    if (feat === 'konten' || feat === 'content' || feat === 'video' || feat === 'aset') return scope === 'Konten Saja';
    if (feat === 'kol') return scope === 'KOL Saja';
    if (feat === 'live' || feat === 'livetalent' || feat === 'risiko') return scope === 'Live Saja';
    return true;
  }

  function safeProfileImageUrl(url) {
    var s = String(url || '').trim();
    if (!s || /\s/.test(s)) return '';
    if (s.indexOf('/uploads/') === 0 || s.indexOf('/public/assets/') === 0 || s.indexOf('/src/assets/') === 0 || s.indexOf('images/') === 0 || s.indexOf('logos/') === 0 || s.indexOf('brand/') === 0) return s;
    if (/^https?:\/\/[^\s]+$/i.test(s)) return s;
    return '';
  }

  function formatCuratedHeaderHighlights(userRecord, sess) {
    var u = userRecord && typeof userRecord === 'object' ? userRecord : {};
    var s = sess && typeof sess === 'object' ? sess : {};
    var rawName = cleanDashValue(u.full_name, '') || cleanDashValue(u.name, '') || cleanDashValue(s.name, '') || (isSuperAdmin(s) ? 'Ariqoh' : (isSecretary(s) ? 'Sekretaris' : 'Pengguna'));
    var defaultTitle = isSuperAdmin(s) ? 'Direktur Utama' : (isSecretary(s) ? 'Sekretaris' : (portalRoleOf(s) === 'Client' ? 'Klien' : 'PIC'));
    var roleTitle = cleanDashValue(u.position_title, '') || defaultTitle;
    var nik = cleanDashValue(u.employee_id, '');
    var roleOrNik = nik ? (roleTitle + ' · NIK ' + nik) : roleTitle;
    return {
      avatarUrl: safeProfileImageUrl(u.avatar_url),
      name: rawName,
      roleOrNik: roleOrNik,
      nik: nik
    };
  }

  function splitCsvLine(line, delimiter) {
    var out = [];
    var cur = '';
    var inQuotes = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  }

  function parseProspectCsvText(text) {
    var raw = String(text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
    if (!raw) return { prospects: [], errors: ['Data CSV masih kosong.'] };
    var lines = raw.split('\n').filter(function (l) { return l.trim().length > 0; });
    if (lines.length < 2) return { prospects: [], errors: ['Minimal harus ada 1 baris judul kolom dan 1 baris data calon klien.'] };
    var first = lines[0];
    var delimiter = (first.split(';').length > first.split(',').length) ? ';' : ',';
    var headers = splitCsvLine(first, delimiter).map(function (h) {
      return h.toLowerCase().replace(/[^a-z0-9]/g, '');
    });

    var aliasMap = {
      name: ['name', 'nama', 'namaklien', 'klien', 'client', 'brand', 'namabrand', 'perusahaan'],
      email: ['email', 'surel', 'mail'],
      phone: ['phone', 'telepon', 'telp', 'hp', 'nohp'],
      wa_number: ['wanumber', 'whatsapp', 'wa', 'nowa'],
      address: ['address', 'alamat', 'kota', 'lokasi'],
      pic_contact: ['piccontact', 'pic', 'kontakpic', 'kontak', 'cp'],
      brand_notes: ['brandnotes', 'notes', 'catatan', 'keterangan', 'kebutuhan'],
      operational_details: ['operationaldetails', 'operasional', 'paket', 'detail'],
      service_scopes: ['servicescopes', 'servicescope', 'scope', 'layanan', 'integrasi']
    };

    var colIndex = {};
    Object.keys(aliasMap).forEach(function (field) {
      for (var i = 0; i < headers.length; i++) {
        if (aliasMap[field].indexOf(headers[i]) !== -1) {
          colIndex[field] = i;
          break;
        }
      }
    });

    if (colIndex.name === undefined) {
      return { prospects: [], errors: ['Kolom nama klien (name / nama / klien) wajib ada di baris header CSV.'] };
    }

    var prospects = [];
    var errors = [];
    for (var r = 1; r < lines.length; r++) {
      var cells = splitCsvLine(lines[r], delimiter);
      var rawName = cleanDashValue(cells[colIndex.name], '');
      if (!rawName) {
        errors.push('Baris ' + (r + 1) + ': nama klien kosong.');
        continue;
      }
      var clientName = normalizeClientName(rawName);
      var idSlug = clientName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || ('prospect-' + r);
      var phone = colIndex.phone !== undefined ? cleanDashValue(cells[colIndex.phone], '') : '';
      var waRaw = colIndex.wa_number !== undefined ? cleanDashValue(cells[colIndex.wa_number], '') : phone;
      var waNormalized = normalizeWaNumber(waRaw);
      var pic = colIndex.pic_contact !== undefined ? cleanDashValue(cells[colIndex.pic_contact], '') : '';
      prospects.push({
        id: 'prospect-' + idSlug,
        name: clientName,
        email: colIndex.email !== undefined ? cleanDashValue(cells[colIndex.email], '') : '',
        phone: phone,
        wa_number: waNormalized,
        address: colIndex.address !== undefined ? cleanDashValue(cells[colIndex.address], '') : '',
        pic_contact: pic || phone,
        brand_notes: colIndex.brand_notes !== undefined ? cleanDashValue(cells[colIndex.brand_notes], '') : '',
        operational_details: colIndex.operational_details !== undefined ? cleanDashValue(cells[colIndex.operational_details], 'Calon Klien (Prospect)') : 'Calon Klien (Prospect)',
        service_scopes: [normalizeClientScope(colIndex.service_scopes !== undefined ? cells[colIndex.service_scopes] : '')],
        status: 'PROSPECT',
        payroll_budget: 0,
        payroll_acc_status: false
      });
    }
    return { prospects: prospects, errors: errors };
  }

  function normalizeContentPillar(val) {
    var s = String(val || '').trim().toLowerCase();
    for (var i = 0; i < CONTENT_PILLARS.length; i++) {
      if (CONTENT_PILLARS[i].toLowerCase() === s) return CONTENT_PILLARS[i];
    }
    if (s.indexOf('promo') !== -1) return 'Promotion';
    if (s.indexOf('engag') !== -1 || s.indexOf('interak') !== -1) return 'Engagement';
    if (s.indexOf('brand') !== -1 || s.indexOf('bts') !== -1 || s.indexOf('behind') !== -1) return 'Branding';
    if (s.indexOf('educ') !== -1 || s.indexOf('eduk') !== -1) return 'Education';
    return 'Awareness';
  }

  function canRoleAccessMenu(sess, menuId) {
    var id = String(menuId || '').trim();
    if (!id) return false;
    var cRole = canonicalRoleOf(sess);
    if (cRole === 'SUPER_ADMIN') return true;
    if (id === 'bayar') {
      return cRole === 'SEKRETARIS';
    }
    if (id === 'pph' || id === 'surat' || id === 'karyawan') {
      return cRole === 'SEKRETARIS';
    }
    if (id === 'template' || id === 'admin' || id === 'dataklien') {
      return false;
    }
    if (id === 'infoclient') {
      return cRole === 'MARCOM' || cRole === 'Client';
    }
    if (cRole === 'SEKRETARIS') {
      return STRICT_ROLE_MENUS.SEKRETARIS.indexOf(id) !== -1;
    }
    if (cRole === 'MANAJER_OPERASIONAL') {
      if (['pph', 'bayar', 'surat', 'template', 'karyawan', 'admin', 'dataklien', 'infoclient'].indexOf(id) !== -1) {
        return false;
      }
      return STRICT_ROLE_MENUS.MANAJER_OPERASIONAL.indexOf(id) !== -1;
    }
    if (STRICT_ROLE_MENUS[cRole]) {
      return STRICT_ROLE_MENUS[cRole].indexOf(id) !== -1;
    }
    if (DIRECTOR_STRICT_MENUS.indexOf(id) !== -1 || RESTRICTED_DIRECTOR_ONLY_MENUS.indexOf(id) !== -1) {
      return false;
    }
    return true;
  }

  function normalizePlatforms(input, fallbackToInstagram) {
    var rawList = [];
    if (Array.isArray(input)) {
      rawList = input;
    } else if (typeof input === 'string' && input.trim()) {
      rawList = input.split(/[,;|]+/);
    }
    var canonicalMap = {};
    CONTENT_PLATFORMS.forEach(function (p) {
      canonicalMap[p.toLowerCase()] = p;
    });
    canonicalMap['twitter'] = 'X';
    canonicalMap['ig'] = 'Instagram';
    canonicalMap['fb'] = 'Facebook';
    canonicalMap['yt'] = 'YouTube';
    canonicalMap['tt'] = 'TikTok';
    canonicalMap['li'] = 'LinkedIn';

    var seen = {};
    var out = [];
    rawList.forEach(function (item) {
      var k = String(item || '').trim().toLowerCase();
      if (!k) return;
      var matched = canonicalMap[k];
      if (!matched) {
        CONTENT_PLATFORMS.forEach(function (p) {
          if (!matched && k.indexOf(p.toLowerCase()) !== -1) matched = p;
        });
      }
      if (matched && !seen[matched]) {
        seen[matched] = true;
        out.push(matched);
      }
    });
    if (!out.length && fallbackToInstagram !== false) {
      return ['Instagram'];
    }
    return out;
  }

  function parseIdrAmount(val) {
    if (typeof val === 'number') {
      return isFinite(val) ? Math.max(0, Math.round(val)) : 0;
    }
    var raw = String(val == null ? '' : val).trim();
    if (!raw) return 0;
    // Handle standard US/Excel decimal point ONLY when strictly <= 2 decimal digits and no dots elsewhere (e.g. "2500000.00")
    var cleaned = raw.replace(/\s+/g, '').replace(/^idr/i, '').replace(/^rp/i, '').replace(/,-$/g, '');
    if (/^\d+\.\d{1,2}$/.test(cleaned)) {
      return Math.max(0, Math.round(parseFloat(cleaned) || 0));
    }
    if (/^\d+(,\d{1,2})$/.test(cleaned)) {
      return Math.max(0, Math.round(parseFloat(cleaned.replace(',', '.')) || 0));
    }
    // Indonesian formatted decimal tail like "1.500.000,00"
    cleaned = cleaned.replace(/,\d{1,2}$/, '');
    var digitsOnly = cleaned.replace(/\D+/g, '');
    if (!digitsOnly) return 0;
    var parsed = parseInt(digitsOnly, 10);
    return isFinite(parsed) ? Math.max(0, parsed) : 0;
  }

  var _idrFormatter = typeof Intl !== 'undefined' && Intl.NumberFormat
    ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 })
    : null;

  function formatIdrCurrency(val) {
    var num = parseIdrAmount(val);
    if (_idrFormatter) {
      return _idrFormatter.format(num).replace(/\u00a0/g, ' ');
    }
    return 'Rp ' + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function parseKolRows(rows, defaultBrand, defaultPicEmail) {
    var list = Array.isArray(rows) ? rows : [];
    var out = [];
    var errors = [];
    list.forEach(function (row, idx) {
      if (!row || typeof row !== 'object') return;
      var normMap = {};
      Object.keys(row).forEach(function (k) {
        normMap[String(k || '').toLowerCase().replace(/[^a-z0-9]/g, '')] = row[k];
      });
      var pick = function (keys) {
        for (var i = 0; i < keys.length; i++) {
          var v = normMap[keys[i]];
          if (v !== undefined && v !== null && String(v).trim() !== '') return cleanDashValue(v, '');
        }
        return '';
      };
      var kolName = pick(['kolname', 'namakol', 'nama', 'name', 'creator', 'influencer']);
      if (!kolName) {
        errors.push('Baris ' + (idx + 1) + ': nama KOL kosong.');
        return;
      }
      var platformRaw = pick(['platform', 'sosmed', 'channel', 'media']) || 'Instagram';
      var profileLink = pick(['profilelink', 'link', 'url', 'akun', 'tautan', 'profile']);
      var contact = pick(['contactnumber', 'contact', 'kontak', 'wa', 'whatsapp', 'phone', 'hp', 'nohp', 'telepon']);
      var feeRaw = normMap.fee !== undefined ? normMap.fee : (normMap.rate !== undefined ? normMap.rate : (normMap.biaya !== undefined ? normMap.biaya : (normMap.tarif !== undefined ? normMap.tarif : (normMap.harga !== undefined ? normMap.harga : 0))));
      var fee = parseIdrAmount(feeRaw);
      var status = pick(['status', 'stage', 'tahap']) || 'Aktif';
      var brand = normalizeClientName(pick(['brand', 'klien', 'client']) || defaultBrand || '');
      var notes = pick(['notes', 'catatan', 'keterangan']);
      out.push({
        id: 'kol-' + Date.now().toString(36) + '-' + idx + '-' + Math.random().toString(36).slice(2, 6),
        brand: brand,
        kol_name: kolName,
        platform: platformRaw,
        profile_link: safeExternalUrl(profileLink) || profileLink,
        contact_number: contact,
        fee: fee,
        status: status,
        pic_email: defaultPicEmail || '',
        notes: notes
      });
    });
    return { rows: out, errors: errors };
  }

  function safeSignatureDataUrl(url) {
    var s = String(url || '').trim();
    if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s)) return s;
    return safeProfileImageUrl(s);
  }

  function filterIncidentsByClient(incidents, sess, selectedBrand) {
    var list = Array.isArray(incidents) ? incidents.filter(function (x) { return x && !x.isDeleted; }) : [];
    if (!sess) return [];
    var scoped = filterByPicEmail(list, sess);
    var role = portalRoleOf(sess);
    if (role === 'Client') {
      return scoped;
    }
    var target = selectedBrand && selectedBrand !== 'ALL' ? normalizeClientName(selectedBrand).toLowerCase() : '';
    if (!target) return scoped;
    return scoped.filter(function (it) {
      return normalizeClientName(it.brand || '').toLowerCase() === target;
    });
  }

  function safeExternalUrl(url) {
    var s = String(url || '').trim();
    if (!s || /\s/.test(s)) return '';
    if (s.indexOf('/uploads/') === 0 && /^\/uploads\/[a-zA-Z0-9._\-]+$/.test(s)) return s;
    if (/^https?:\/\/[^\s]+$/i.test(s)) return s;
    return '';
  }

  function normalizeWaNumber(phone) {
    var digits = String(phone || '').replace(/[^\d+]/g, '');
    if (!digits) return '';
    if (digits.charAt(0) === '+') digits = digits.slice(1);
    digits = digits.replace(/\D/g, '');
    if (!digits) return '';
    if (digits.indexOf('00') === 0) digits = digits.slice(2);
    if (digits.charAt(0) === '0') digits = '62' + digits.slice(1);
    else if (digits.charAt(0) === '8') digits = '62' + digits;
    if (digits.length < 9 || digits.length > 15) return '';
    return digits;
  }

  function formatIdrPlain(num) {
    var n = parseIdrAmount(num);
    return 'Rp ' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function formatPayrollWaMessage(template, emp) {
    var tpl = cleanDashValue(template, '') || DEFAULT_WA_PAYROLL_TEMPLATE;
    var row = emp && typeof emp === 'object' ? emp : {};
    var nama = cleanDashValue(row.nama, 'Karyawan');
    var posisi = cleanDashValue(row.posisi, 'Tim Muda Group');
    var gajiPokok = parseIdrAmount(row.gajiPokok);
    var clientPays = Array.isArray(row.clientPays) ? row.clientPays : [];
    var subtotalKlien = parseIdrAmount(row.subtotalKlien) || clientPays.reduce(function (sum, x) { return sum + parseIdrAmount(x && x.amount); }, 0);
    var total = parseIdrAmount(row.total) || (gajiPokok + subtotalKlien);
    var lines = [];
    if (gajiPokok > 0) lines.push('• Gaji Pokok: ' + formatIdrPlain(gajiPokok));
    clientPays.forEach(function (cp) {
      var amt = parseIdrAmount(cp && cp.amount);
      if (cp && amt > 0) {
        lines.push('• Klien ' + cleanDashValue(cp.client, 'Umum') + ': ' + formatIdrPlain(amt));
      }
    });
    if (!lines.length) lines.push('• Total: ' + formatIdrPlain(total));
    var rincian = lines.join('\n');
    return tpl
      .replace(/\{nama\}/gi, nama)
      .replace(/\{posisi\}/gi, posisi)
      .replace(/\{rincian\}/gi, rincian)
      .replace(/\{gaji_pokok\}/gi, formatIdrPlain(gajiPokok))
      .replace(/\{subtotal_klien\}/gi, formatIdrPlain(subtotalKlien))
      .replace(/\{total\}/gi, formatIdrPlain(total));
  }

  function validatePlannerFeedback(input) {
    var body = input && typeof input === 'object' ? input : {};
    var postId = String(body.postId || body.id || '').trim().slice(0, 120);
    var email = String(body.email || '').trim().toLowerCase().slice(0, 160);
    var clientBrand = normalizeClientName(body.clientBrand || body.brand || '');
    var revisionNote = String(body.revisionNote || body.note || '').trim().slice(0, 1000);
    if (!postId) return { ok: false, error: 'Postingan kalender tidak ditemukan.' };
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: 'Masukkan alamat email klien yang valid.' };
    }
    if (!clientBrand) return { ok: false, error: 'Nama Klien wajib diisi atau dipilih.' };
    if (!revisionNote) return { ok: false, error: 'Catatan revisi wajib diisi sebelum menyimpan.' };
    return {
      ok: true,
      normalized: {
        postId: postId,
        email: email,
        clientBrand: clientBrand,
        revisionNote: revisionNote,
        updatedAt: new Date().toISOString()
      }
    };
  }

  function initCleanClientWorkspace(clientName, extState, tpState) {
    var target = normalizeClientName(clientName);
    if (!target) return { ext: extState, tp: tpState, client: '' };
    var key = target.toLowerCase();
    var isTarget = function (row) {
      return row && normalizeClientName(row.brand || row.klien || row.client || '').toLowerCase() === key;
    };

    if (extState && typeof extState === 'object') {
      if (extState.data && typeof extState.data === 'object') {
        if (Array.isArray(extState.data.rekomendasi)) {
          extState.data.rekomendasi = extState.data.rekomendasi.filter(function (r) { return !isTarget(r); });
        }
        if (Array.isArray(extState.data.monitoring)) {
          extState.data.monitoring = extState.data.monitoring.filter(function (r) { return !isTarget(r); });
        }
      }
      if (Array.isArray(extState.clientSalaries)) {
        extState.clientSalaries = extState.clientSalaries.filter(function (s) {
          return !s || normalizeClientName(s.clientName || s.client || s.brand || '').toLowerCase() !== key;
        });
      } else if (extState.clientSalaries && typeof extState.clientSalaries === 'object') {
        Object.keys(extState.clientSalaries).forEach(function (k) {
          if (normalizeClientName(k).toLowerCase() === key) delete extState.clientSalaries[k];
        });
      }
    }

    if (tpState && typeof tpState === 'object') {
      ['postMetrics', 'liveSessions', 'kolCampaigns', 'kolDetails', 'scheduledPosts', 'designAssets', 'incidentTickets', 'brandFollowers', 'uploads'].forEach(function (arrKey) {
        if (Array.isArray(tpState[arrKey])) {
          tpState[arrKey] = tpState[arrKey].filter(function (item) { return !isTarget(item); });
        }
      });
    }
    return { ext: extState, tp: tpState, client: target };
  }

  function aggregateClientCrossModuleMetrics(tpState, extState, clientName) {
    var tp = tpState && typeof tpState === 'object' ? tpState : {};
    var ext = extState && typeof extState === 'object' ? extState : {};
    var target = clientName && clientName !== 'ALL' ? normalizeClientName(clientName).toLowerCase() : '';
    var matchBrand = function (row) {
      if (!row || row.isDeleted) return false;
      if (!target) return true;
      return normalizeClientName(row.brand || row.klien || row.client || '').toLowerCase() === target;
    };

    var posts = (Array.isArray(tp.postMetrics) ? tp.postMetrics : []).filter(matchBrand);
    var videos = posts.filter(function (p) { return String(p.format || '').toLowerCase().indexOf('video') !== -1 || String(p.format || '').toLowerCase().indexOf('reels') !== -1; });
    var lives = (Array.isArray(tp.liveSessions) ? tp.liveSessions : []).filter(matchBrand);
    var kols = (Array.isArray(tp.kolCampaigns) ? tp.kolCampaigns : []).filter(matchBrand);
    var kolDetails = (Array.isArray(tp.kolDetails) ? tp.kolDetails : []).filter(matchBrand);
    var schedules = (Array.isArray(tp.scheduledPosts) ? tp.scheduledPosts : []).filter(matchBrand);
    var incidents = (Array.isArray(tp.incidentTickets) ? tp.incidentTickets : []).filter(matchBrand);
    var recs = (ext.data && Array.isArray(ext.data.rekomendasi) ? ext.data.rekomendasi : []).filter(matchBrand);
    var mons = (ext.data && Array.isArray(ext.data.monitoring) ? ext.data.monitoring : []).filter(matchBrand);

    var totalViews = posts.reduce(function (s, p) { return s + (Number(p.views) || 0); }, 0);
    var totalLikes = posts.reduce(function (s, p) { return s + (Number(p.likes) || 0); }, 0);
    var liveOrders = lives.reduce(function (s, l) { return s + (Number(l.orders) || 0); }, 0);
    var liveViews = lives.reduce(function (s, l) { return s + (Number(l.views) || 0); }, 0);
    var kolFeeTotal = kolDetails.reduce(function (s, k) { return s + parseIdrAmount(k.fee); }, 0);

    return {
      client: target ? normalizeClientName(clientName) : 'Semua Klien',
      postsCount: posts.length,
      videosCount: videos.length,
      totalViews: totalViews,
      totalLikes: totalLikes,
      liveSessionsCount: lives.length,
      liveOrders: liveOrders,
      liveViews: liveViews,
      kolCampaignsCount: kols.length,
      kolDetailsCount: kolDetails.length,
      kolFeeTotal: kolFeeTotal,
      scheduledCount: schedules.length,
      incidentCount: incidents.length,
      recommendationsCount: recs.length,
      monitoringCount: mons.length
    };
  }

  function buildAnalysisRowsFromPortal(tpState, kind, sess) {
    var tp = tpState && typeof tpState === 'object' ? tpState : {};
    var isCli = portalRoleOf(sess) === 'Client';
    var cliBrand = isCli ? normalizeClientName(sess && sess.brand).toLowerCase() : '';
    var matchBrand = function (row) {
      if (!row || row.isDeleted) return false;
      if (!isCli) return true;
      return cliBrand && normalizeClientName(row.brand || '').toLowerCase() === cliBrand;
    };

    if (kind === 'live') {
      return (Array.isArray(tp.liveSessions) ? tp.liveSessions : [])
        .filter(matchBrand)
        .map(function (l) {
          return {
            brand: normalizeClientName(l.brand || '') || 'Tanpa Brand',
            platform: l.platform || 'TikTok Live',
            date: String(l.date || '').slice(0, 10),
            durasi: Number(l.durationMinutes) || 0,
            views: Number(l.views) || 0,
            peak: Number(l.peakViewers) || 0,
            orders: Number(l.orders) || 0,
            clicks: Number(l.productClicks) || 0,
            atc: Number(l.addToCart) || 0
          };
        });
    }

    var posts = (Array.isArray(tp.postMetrics) ? tp.postMetrics : []).filter(matchBrand);
    var followerMap = {};
    (Array.isArray(tp.brandFollowers) ? tp.brandFollowers : [])
      .filter(matchBrand)
      .forEach(function (f) {
        var b = normalizeClientName(f.brand || '');
        var m = String(f.month || '').slice(0, 7);
        if (b && m) followerMap[b.toLowerCase() + '|' + m] = Number(f.followers) || 0;
      });

    return posts.map(function (p) {
      var b = normalizeClientName(p.brand || '') || 'Tanpa Brand';
      var ym = String(p.date || '').slice(0, 7);
      return {
        brand: b,
        platform: p.platform || 'Instagram',
        format: p.format || 'Video',
        date: String(p.date || '').slice(0, 10),
        title: p.title || 'Konten',
        views: Number(p.views) || 0,
        likes: Number(p.likes) || 0,
        comments: Number(p.comments) || 0,
        shares: Number(p.shares) || 0,
        subscribes: Number(p.subscribes) || 0,
        followers: followerMap[b.toLowerCase() + '|' + ym] || 0
      };
    });
  }

  var POSITION_LABELS = {
    SUPER_ADMIN: 'Direktur Utama',
    DIREKTUR: 'Direktur Utama',
    SEKRETARIS: 'Sekretaris',
    MANAJER_OPERASIONAL: 'Manajer Operasional',
    MANAJER: 'Manajer Operasional',
    GRAPHIC_DESIGN: 'Graphic Desain',
    PIC_DESAIN: 'Graphic Desain',
    DESAIN: 'Graphic Desain',
    CONTENT_CREATOR: 'PIC Konten',
    PIC_KONTEN: 'PIC Konten',
    KONTEN: 'PIC Konten',
    TALENT_VIDEO: 'Talent Video',
    LIVE: 'PIC Live',
    PIC_LIVE: 'PIC Live',
    KOL: 'PIC KOL',
    PIC_KOL: 'PIC KOL',
    ADMIN_HANDLING: 'Admin Handling',
    MARCOM: 'Marketing Communication',
    PIC_MC: 'Marketing Communication',
    CLIENT: 'Klien',
    KLIEN: 'Klien',
    PIC: 'Tim PIC'
  };

  var RAW_ENUM_SET = {
    SUPER_ADMIN: true,
    SEKRETARIS: true,
    MANAJER_OPERASIONAL: true,
    GRAPHIC_DESIGN: true,
    CONTENT_CREATOR: true,
    LIVE: true,
    KOL: true,
    ADMIN_HANDLING: true,
    MARCOM: true,
    PIC: true,
    CLIENT: true
  };

  function positionLabelFromRole(roleOrId) {
    var key = String(roleOrId || '').trim().toUpperCase().replace(/[\s-]+/g, '_');
    if (!key) return 'Tim Muda Group';
    if (POSITION_LABELS[key]) return POSITION_LABELS[key];
    return POSITION_LABELS[CANONICAL_ROLE_MAP[key]] || 'Tim Muda Group';
  }

  function positionLabelOf(userRec, fallbackRole) {
    var u = userRec && typeof userRec === 'object' ? userRec : {};
    var explicit = cleanDashValue(u.position_title || u.posisi || u.jabatan, '');
    if (explicit) {
      var up = explicit.toUpperCase().replace(/[\s-]+/g, '_');
      if (!RAW_ENUM_SET[up]) return explicit;
      return positionLabelFromRole(up);
    }
    if (u.portal_role_id) return positionLabelFromRole(u.portal_role_id);
    if (u.role) return positionLabelFromRole(u.role);
    if (u.id && POSITION_LABELS[String(u.id).toUpperCase().replace(/[\s-]+/g, '_')]) {
      return positionLabelFromRole(u.id);
    }
    return positionLabelFromRole(fallbackRole || 'PIC');
  }

  function buildChatMentionCandidates(appUsers, employees, picJobs) {
    var seen = {};
    var out = [];
    var pushItem = function (rawName, rawPos, rawEmail, rawAvatar, rawRole, rawPortalId) {
      var name = cleanDashValue(rawName, '');
      if (!name) return;
      var email = normEmail(rawEmail);
      var key = email || name.toLowerCase();
      if (seen[key]) {
        if (!seen[key].position && rawPos) seen[key].position = positionLabelOf({ position_title: rawPos, role: rawRole, portal_role_id: rawPortalId });
        if (!seen[key].avatar_url && rawAvatar) seen[key].avatar_url = safeProfileImageUrl(rawAvatar);
        return;
      }
      var pos = positionLabelOf({ position_title: rawPos, role: rawRole, portal_role_id: rawPortalId }, rawRole || rawPortalId);
      var entry = {
        id: email || key.replace(/[^a-z0-9]+/g, '-'),
        email: email,
        name: name,
        position: pos,
        label: name + ' (' + pos + ')',
        avatar_url: safeProfileImageUrl(rawAvatar),
        handle: '@' + name
      };
      seen[key] = entry;
      out.push(entry);
    };

    (Array.isArray(appUsers) ? appUsers : []).forEach(function (u) {
      if (!u || u.active === false) return;
      pushItem(u.full_name || u.name || u.email, u.position_title, u.email, u.avatar_url, u.role, u.portal_role_id);
    });
    (Array.isArray(employees) ? employees : []).forEach(function (e) {
      if (!e || e.aktif === false) return;
      pushItem(e.nama || e.name, e.posisi, e.email, e.avatar_url, e.role, e.portal_role_id);
    });
    if (picJobs && typeof picJobs === 'object') {
      Object.keys(picJobs).forEach(function (k) {
        var j = picJobs[k];
        if (!j || j.id === 'klien') return;
        pushItem(j.pic || j.name, j.role || j.title, j.email, j.avatar_url, j.rbacRole, j.id || k);
      });
    }
    return out;
  }

  function extractChatMentions(text, candidates) {
    var msg = String(text || '');
    if (!msg || msg.indexOf('@') === -1) return [];
    var list = Array.isArray(candidates) ? candidates : [];
    var matched = [];
    var seen = {};
    list.forEach(function (c) {
      if (!c || !c.name) return;
      var escName = c.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      var re = new RegExp('@' + escName + '(?:\\s*\\([^)]+\\))?(?=$|[\\s.,!?:;])', 'i');
      if (re.test(msg)) {
        var k = c.email || c.name.toLowerCase();
        if (!seen[k]) {
          seen[k] = true;
          matched.push({ name: c.name, position: c.position || '', email: c.email || '' });
        }
      }
    });
    if (!matched.length) {
      var genericRe = /@([A-Za-z0-9][A-Za-z0-9._-]{1,36})/g;
      var m;
      while ((m = genericRe.exec(msg)) !== null) {
        var handle = m[1];
        if (!seen[handle.toLowerCase()]) {
          seen[handle.toLowerCase()] = true;
          matched.push({ name: handle, position: '', email: '' });
        }
      }
    }
    return matched;
  }

  function simpleHashHex(str) {
    var h1 = 0x811c9dc5;
    var h2 = 0x9e3779b9;
    var s = String(str || '');
    for (var i = 0; i < s.length; i++) {
      var ch = s.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 = (Math.imul(h2 ^ ch, 0x85ebca6b) + (i * 17)) >>> 0;
    }
    var part1 = ('00000000' + h1.toString(16)).slice(-8);
    var part2 = ('00000000' + h2.toString(16)).slice(-8);
    return (part1 + part2).toUpperCase();
  }

  function buildDocumentSignatureStamp(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var sigUrl = safeSignatureDataUrl(o.signatureDataUrl || o.signature_data_url || '');
    if (!sigUrl) return null;
    var ts = o.validatedAt || o.signature_validated_at || new Date().toISOString();
    var signerName = cleanDashValue(o.signerName || o.signer_name, 'Penandatangan');
    var signerRole = positionLabelOf({ position_title: o.signerRole || o.signer_role }, o.signerRole || 'PIC');
    var docTitle = cleanDashValue(o.docTitle || o.doc_title, 'Dokumen Resmi');
    var docType = cleanDashValue(o.docType || o.doc_type, 'Dokumen');
    var hash = cleanDashValue(o.existingHash || o.verification_hash, '');
    if (!hash) {
      hash = 'MG-TTD-' + simpleHashHex((o.docId || '') + '|' + docTitle + '|' + signerName + '|' + ts).slice(0, 10);
    }
    var qrPayload = ['MUDAGROUP', 'TTD', hash, signerName, signerRole, docType, docTitle, String(ts).slice(0, 10)].join('|');
    return {
      has_signature: true,
      verification_hash: hash,
      signature_hash: hash,
      signature_signer: signerName,
      signature_role: signerRole,
      signature_data_url: sigUrl,
      signature_qr_payload: qrPayload,
      signature_validated_at: ts
    };
  }

  function renderSignatureQrSvg(payloadText, sizePx) {
    var payload = String(payloadText || 'MUDAGROUP-TTD').trim();
    var size = Math.max(48, Math.min(180, Number(sizePx) || 76));
    var n = 25;
    var grid = [];
    var locked = [];
    for (var r = 0; r < n; r++) {
      grid.push(new Array(n).fill(0));
      locked.push(new Array(n).fill(false));
    }
    var setMod = function (row, col, val, lock) {
      if (row < 0 || row >= n || col < 0 || col >= n) return;
      grid[row][col] = val ? 1 : 0;
      if (lock) locked[row][col] = true;
    };
    var drawFinder = function (top, left) {
      for (var dr = -1; dr <= 7; dr++) {
        for (var dc = -1; dc <= 7; dc++) {
          var rr = top + dr;
          var cc = left + dc;
          if (rr < 0 || rr >= n || cc < 0 || cc >= n) continue;
          if (dr === -1 || dr === 7 || dc === -1 || dc === 7) {
            setMod(rr, cc, 0, true);
          } else {
            var onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
            var inCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
            setMod(rr, cc, (onBorder || inCore) ? 1 : 0, true);
          }
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, n - 7);
    drawFinder(n - 7, 0);
    // Alignment pattern for version-2 (25x25) at (18, 18) -> center (18,18) span 16..20
    for (var ar = -2; ar <= 2; ar++) {
      for (var ac = -2; ac <= 2; ac++) {
        var onEdge = Math.abs(ar) === 2 || Math.abs(ac) === 2 || (ar === 0 && ac === 0);
        setMod(18 + ar, 18 + ac, onEdge ? 1 : 0, true);
      }
    }
    // Timing patterns
    for (var i = 8; i < n - 8; i++) {
      setMod(6, i, i % 2 === 0 ? 1 : 0, true);
      setMod(i, 6, i % 2 === 0 ? 1 : 0, true);
    }
    // Dark module & reserve format info strips
    setMod(n - 8, 8, 1, true);
    for (var f = 0; f <= 8; f++) {
      if (f !== 6) {
        locked[8][f] = true;
        locked[f][8] = true;
      }
    }
    for (var f2 = n - 8; f2 < n; f2++) {
      locked[8][f2] = true;
      locked[f2][8] = true;
    }

    var seedStr = payload + '|' + simpleHashHex(payload);
    var seed = 0x811c9dc5;
    for (var s = 0; s < seedStr.length; s++) {
      seed = (Math.imul(seed ^ seedStr.charCodeAt(s), 0x01000193) >>> 0);
    }
    for (var row = 0; row < n; row++) {
      for (var col = 0; col < n; col++) {
        if (locked[row][col]) continue;
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        var bit = ((seed >>> 24) ^ ((row * 3 + col * 5) & 7)) & 1;
        grid[row][col] = bit ? 1 : 0;
      }
    }

    var rects = '';
    for (var ry = 0; ry < n; ry++) {
      for (var rx = 0; rx < n; rx++) {
        if (grid[ry][rx]) {
          rects += '<rect x="' + (rx + 1) + '" y="' + (ry + 1) + '" width="1" height="1"/>';
        }
      }
    }
    var viewSpan = n + 2;
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 ' + viewSpan + ' ' + viewSpan + '" shape-rendering="crispEdges" role="img" aria-label="QR Validasi Tanda Tangan" class="tp-sig-qr-svg">' +
      '<rect width="' + viewSpan + '" height="' + viewSpan + '" fill="#ffffff" rx="1"/>' +
      '<g fill="#0c2649">' + rects + '</g>' +
      '</svg>';
  }

  var MAX_CONCURRENT_DEVICES = 3;
  var SESSION_TTL_MS = 120000;

  function isMultiDeviceManagedRole(userOrRole) {
    if (!userOrRole) return false;
    if (typeof userOrRole === 'string') {
      var upper = String(userOrRole).trim().toUpperCase().replace(/\s+/g, '_');
      var mapped = CANONICAL_ROLE_MAP[upper] || upper;
      return Boolean(mapped && mapped !== 'Client' && mapped !== 'CLIENT' && mapped !== 'KLIEN');
    }
    var canonical = canonicalRoleOf(userOrRole);
    return Boolean(canonical && canonical !== 'Client');
  }

  function evaluateConcurrentSessions(sessions, targetDeviceId, nowMs, maxDevices) {
    var limit = Math.max(1, Number(maxDevices) || MAX_CONCURRENT_DEVICES);
    var now = typeof nowMs === 'number' && !isNaN(nowMs) ? nowMs : Date.now();
    var target = String(targetDeviceId || '').trim();
    var list = Array.isArray(sessions) ? sessions : [];
    var active = list.filter(function (s) {
      if (!s || !s.device_id) return false;
      var ts = Date.parse(s.last_seen_at || s.updated_at || s.created_at || '');
      if (isNaN(ts)) return false;
      return (now - ts) <= SESSION_TTL_MS;
    });
    var alreadyActive = Boolean(target) && active.some(function (s) {
      return String(s.device_id).trim() === target;
    });
    if (alreadyActive) {
      return {
        ok: true,
        reused: true,
        reason: '',
        activeCount: active.length,
        maxDevices: limit,
        activeSessions: active
      };
    }
    if (active.length >= limit) {
      return {
        ok: false,
        reused: false,
        reason: 'Batas maksimal ' + limit + ' perangkat/orang aktif secara bersamaan untuk akun ini telah tercapai. Keluar dari salah satu perangkat lain terlebih dahulu.',
        activeCount: active.length,
        maxDevices: limit,
        activeSessions: active
      };
    }
    return {
      ok: true,
      reused: false,
      reason: '',
      activeCount: active.length + (target ? 1 : 0),
      maxDevices: limit,
      activeSessions: active
    };
  }

  function resolvePortalAssetUrl(raw, fallback) {
    var s = String(raw || '').trim();
    var fb = String(fallback || '').trim();
    if (!s) return fb ? resolvePortalAssetUrl(fb, '') : '';
    if (/^(data:image\/(png|jpeg|webp|gif);base64,|https?:\/\/|\/uploads\/|\/public\/|\/src\/|\/images\/|images\/)/i.test(s)) {
      return s;
    }
    if (/^(brand|logos|clients|posts|upsociety)\//i.test(s)) {
      return 'images/' + s;
    }
    if (/^[a-zA-Z0-9._\-]+\.(png|jpe?g|webp|gif|svg)$/i.test(s)) {
      return 'images/' + s;
    }
    return s;
  }

  function normalizeUserSignature(rec) {
    var r = rec && typeof rec === 'object' ? rec : {};
    var sigUrl = safeSignatureDataUrl(r.signature_data_url || r.dataUrl || '');
    if (!sigUrl) return null;
    return {
      id: String(r.id || ('sig-' + Date.now().toString(36))).trim().slice(0, 64),
      owner_email: normEmail(r.owner_email || r.email || ''),
      label: cleanDashValue(r.label || r.name, 'TTD Utama').slice(0, 80),
      signer_name: cleanDashValue(r.signer_name || r.signerName, 'Penandatangan').slice(0, 120),
      signer_role: cleanDashValue(r.signer_role || r.signerRole, '').slice(0, 80),
      signature_data_url: sigUrl,
      is_default: Boolean(r.is_default),
      created_at: r.created_at || new Date().toISOString(),
      updated_at: r.updated_at || new Date().toISOString()
    };
  }

  function pickDefaultSignature(list, ownerEmail) {
    var arr = (Array.isArray(list) ? list : []).map(normalizeUserSignature).filter(Boolean);
    if (!arr.length) return null;
    var target = normEmail(ownerEmail || '');
    var mine = target ? arr.filter(function (s) { return s.owner_email === target; }) : [];
    var pool = mine.length ? mine : arr;
    var def = pool.find(function (s) { return s.is_default; });
    return def || pool[0] || null;
  }

  return {
    ONE_YEAR_MS: ONE_YEAR_MS,
    MAX_CONCURRENT_DEVICES: MAX_CONCURRENT_DEVICES,
    SESSION_TTL_MS: SESSION_TTL_MS,
    CAL_STATUS_META: CAL_STATUS_META,
    CLIENT_SCOPES: CLIENT_SCOPES,
    CONTENT_PILLARS: CONTENT_PILLARS,
    CONTENT_PLATFORMS: CONTENT_PLATFORMS,
    META_BUSINESS_URL: META_BUSINESS_URL,
    RESTRICTED_DIRECTOR_ONLY_MENUS: RESTRICTED_DIRECTOR_ONLY_MENUS,
    CANONICAL_ROLE_MAP: CANONICAL_ROLE_MAP,
    STRICT_ROLE_MENUS: STRICT_ROLE_MENUS,
    POSITION_LABELS: POSITION_LABELS,
    DEFAULT_WA_PAYROLL_TEMPLATE: DEFAULT_WA_PAYROLL_TEMPLATE,
    FIXED_MONTHLY_TIMELINE: FIXED_MONTHLY_TIMELINE,
    normEmail: normEmail,
    cleanDashValue: cleanDashValue,
    normalizeClientName: normalizeClientName,
    isNeaBeautyClient: isNeaBeautyClient,
    isRiskModuleActive: isRiskModuleActive,
    normalizeClientScope: normalizeClientScope,
    isClientFeatureEnabled: isClientFeatureEnabled,
    formatCuratedHeaderHighlights: formatCuratedHeaderHighlights,
    parseProspectCsvText: parseProspectCsvText,
    validatePlannerFeedback: validatePlannerFeedback,
    normalizeContentPillar: normalizeContentPillar,
    normalizePlatforms: normalizePlatforms,
    parseIdrAmount: parseIdrAmount,
    formatIdrCurrency: formatIdrCurrency,
    parseKolRows: parseKolRows,
    safeSignatureDataUrl: safeSignatureDataUrl,
    canonicalRoleOf: canonicalRoleOf,
    positionLabelFromRole: positionLabelFromRole,
    positionLabelOf: positionLabelOf,
    buildChatMentionCandidates: buildChatMentionCandidates,
    extractChatMentions: extractChatMentions,
    buildDocumentSignatureStamp: buildDocumentSignatureStamp,
    renderSignatureQrSvg: renderSignatureQrSvg,
    getRoleMenuIds: getRoleMenuIds,
    canRoleAccessMenu: canRoleAccessMenu,
    filterIncidentsByClient: filterIncidentsByClient,
    safeExternalUrl: safeExternalUrl,
    safeProfileImageUrl: safeProfileImageUrl,
    normalizeWaNumber: normalizeWaNumber,
    formatPayrollWaMessage: formatPayrollWaMessage,
    isSuperAdmin: isSuperAdmin,
    isSecretary: isSecretary,
    isManagerOps: isManagerOps,
    portalRoleOf: portalRoleOf,
    isDirectorCalendarBlocked: isDirectorCalendarBlocked,
    filterByPicEmail: filterByPicEmail,
    normalizeCalStatus: normalizeCalStatus,
    calStatusMeta: calStatusMeta,
    paginateFeed: paginateFeed,
    resolveDynamicNav: resolveDynamicNav,
    findExpiredAnnualAssets: findExpiredAnnualAssets,
    approveAndPurgeAnnualAssets: approveAndPurgeAnnualAssets,
    initCleanClientWorkspace: initCleanClientWorkspace,
    aggregateClientCrossModuleMetrics: aggregateClientCrossModuleMetrics,
    buildAnalysisRowsFromPortal: buildAnalysisRowsFromPortal,
    isMultiDeviceManagedRole: isMultiDeviceManagedRole,
    evaluateConcurrentSessions: evaluateConcurrentSessions,
    resolvePortalAssetUrl: resolvePortalAssetUrl,
    normalizeUserSignature: normalizeUserSignature,
    pickDefaultSignature: pickDefaultSignature
  };
});


