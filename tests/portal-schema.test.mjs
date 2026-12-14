import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const PortalSchema = require('../js/portal-schema.js');

test('role classification and director calendar restriction', () => {
  const director = { id: 'direktur', rbacRole: 'SUPER_ADMIN', email: 'ariqoh@direktur.id' };
  const pic = { id: 'konten', rbacRole: 'PIC', email: 'samudra@konten.id' };
  const client = { id: 'klien', rbacRole: 'Client', email: 'klien.alto@demo.test', brand: 'Alto' };

  assert.equal(PortalSchema.isSuperAdmin(director), true);
  assert.equal(PortalSchema.portalRoleOf(director), 'SUPER_ADMIN');
  assert.equal(PortalSchema.isDirectorCalendarBlocked(director), true);

  assert.equal(PortalSchema.isSuperAdmin(pic), false);
  assert.equal(PortalSchema.portalRoleOf(pic), 'PIC');
  assert.equal(PortalSchema.isDirectorCalendarBlocked(pic), false);

  assert.equal(PortalSchema.isSuperAdmin(client), false);
  assert.equal(PortalSchema.portalRoleOf(client), 'Client');
  assert.equal(PortalSchema.isDirectorCalendarBlocked(client), false);
});

test('filterByPicEmail enforces strict PIC isolation, Client brand filter, universal calendar, and SUPER_ADMIN bypass', () => {
  const records = [
    { id: 'r1', brand: 'Alto', pic_email: 'samudra@konten.id', owner: 'konten' },
    { id: 'r2', brand: 'Alto', pic_email: 'other@desain.id', owner: 'desain' },
    { id: 'r3', brand: 'Bima', pic_email: 'samudra@konten.id', owner: 'konten' },
    { id: 'r4', brand: 'Bima', owner: 'video' }
  ];

  const director = { id: 'direktur', rbacRole: 'SUPER_ADMIN', email: 'ariqoh@direktur.id' };
  const pic = { id: 'konten', rbacRole: 'PIC', email: 'SAMUDRA@konten.id' };
  const client = { id: 'klien', rbacRole: 'Client', email: 'klien.alto@demo.test', brand: 'Alto' };

  assert.deepEqual(
    PortalSchema.filterByPicEmail(records, director).map((r) => r.id),
    ['r1', 'r2', 'r3', 'r4']
  );

  assert.deepEqual(
    PortalSchema.filterByPicEmail(records, pic).map((r) => r.id),
    ['r1', 'r3']
  );

  assert.deepEqual(
    PortalSchema.filterByPicEmail(records, pic, { universalCalendar: true }).map((r) => r.id),
    ['r1', 'r2', 'r3', 'r4']
  );

  assert.deepEqual(
    PortalSchema.filterByPicEmail(records, client).map((r) => r.id),
    ['r1', 'r2']
  );

  assert.deepEqual(
    PortalSchema.filterByPicEmail(records, client, { universalCalendar: true }).map((r) => r.id),
    ['r1', 'r2']
  );
});

test('normalizeCalStatus and calStatusMeta map GREEN, YELLOW, RED and overdue state', () => {
  assert.equal(PortalSchema.normalizeCalStatus('tayang'), 'GREEN');
  assert.equal(PortalSchema.normalizeCalStatus('Completed'), 'GREEN');
  assert.equal(PortalSchema.calStatusMeta('GREEN').color, '#10B981');

  assert.equal(PortalSchema.normalizeCalStatus('tertunda'), 'YELLOW');
  assert.equal(PortalSchema.normalizeCalStatus('draft'), 'YELLOW');
  assert.equal(PortalSchema.calStatusMeta('YELLOW').color, '#F59E0B');

  assert.equal(PortalSchema.normalizeCalStatus('dibatalkan'), 'RED');
  assert.equal(PortalSchema.normalizeCalStatus('Cancelled'), 'RED');
  assert.equal(PortalSchema.calStatusMeta('RED').color, '#EF4444');

  const overdueMeta = PortalSchema.calStatusMeta({ status: 'YELLOW', date: '2025-01-01' }, '2026-12-09');
  assert.equal(overdueMeta.code, 'YELLOW');
  assert.equal(overdueMeta.color, '#F59E0B');
  assert.match(overdueMeta.label, /Overdue/i);
});

test('paginateFeed caps initial render at 5 items and advances in batches', () => {
  const items = Array.from({ length: 12 }, (_, idx) => ({ id: `item-${idx + 1}` }));

  const page1 = PortalSchema.paginateFeed(items, 5);
  assert.equal(page1.visible.length, 5);
  assert.equal(page1.remaining, 7);
  assert.equal(page1.hasMore, true);

  const page2 = PortalSchema.paginateFeed(items, 10);
  assert.equal(page2.visible.length, 10);
  assert.equal(page2.remaining, 2);
  assert.equal(page2.hasMore, true);

  const page3 = PortalSchema.paginateFeed(items, 15);
  assert.equal(page3.visible.length, 12);
  assert.equal(page3.remaining, 0);
  assert.equal(page3.hasMore, false);
});

test('resolveDynamicNav respects customSubmenus, navOverrides, navOrder, allowed_submenus, and keeps admin for SUPER_ADMIN', () => {
  const baseIds = ['home', 'konten', 'kalender', 'uploads', 'pengaturan'];
  const systemConfigs = {
    customSubmenus: [
      { id: 'custom-sop', label: 'SOP', enabled: true, roles: ['PIC'] },
      { id: 'custom-off', label: 'Off', enabled: false, roles: ['PIC'] }
    ],
    navOverrides: {
      uploads: { visible: false },
      konten: { hidden: true }
    },
    navOrder: ['kalender', 'custom-sop', 'home', 'pengaturan']
  };

  const picSess = { id: 'konten', rbacRole: 'PIC', email: 'samudra@konten.id' };
  const picUser = { allowed_submenus: ['kalender', 'custom-sop'] };
  assert.deepEqual(
    PortalSchema.resolveDynamicNav(baseIds, systemConfigs, picUser, picSess),
    ['kalender', 'custom-sop', 'home', 'pengaturan']
  );

  const dirSess = { id: 'direktur', rbacRole: 'SUPER_ADMIN', email: 'ariqoh@direktur.id' };
  const dirNav = PortalSchema.resolveDynamicNav(baseIds, systemConfigs, null, dirSess);
  assert.ok(dirNav.includes('admin'));
  assert.ok(!dirNav.includes('uploads'));
});

test('findExpiredAnnualAssets and approveAndPurgeAnnualAssets enforce 1-year retention and Director approval', () => {
  const nowMs = Date.parse('2026-12-09T00:00:00.000Z');
  const assets = [
    { id: 'old-1', created_at: '2025-01-10T08:00:00.000Z', file_name: 'archive-2025.mp4' },
    { id: 'old-2', created_at: '2025-11-01T00:00:00.000Z', file_name: 'archive-nov.png' },
    { id: 'fresh-1', created_at: '2026-10-01T00:00:00.000Z', file_name: 'recent.png' },
    { id: 'already-purged', created_at: '2024-01-01T00:00:00.000Z', purged_at: '2026-01-01T00:00:00.000Z' }
  ];

  const expired = PortalSchema.findExpiredAnnualAssets(assets, nowMs);
  assert.deepEqual(expired.map((a) => a.id), ['old-1', 'old-2']);

  const res = PortalSchema.approveAndPurgeAnnualAssets(assets, ['old-1'], 'ariqoh@direktur.id', '2026-12-09T00:00:00.000Z');
  assert.equal(res.purged.length, 1);
  assert.equal(res.purged[0].id, 'old-1');
  assert.equal(res.purged[0].annual_refresh_acc, true);
  assert.equal(res.purged[0].annual_refresh_acc_by, 'ariqoh@direktur.id');
  assert.deepEqual(res.remaining.map((a) => a.id), ['old-2', 'fresh-1', 'already-purged']);
});

test('cleanDashValue, normalizeClientName, and isRiskModuleActive enforce Nea Beauty exclusivity and clean placeholders', () => {
  assert.equal(PortalSchema.cleanDashValue('-', 'Belum ada'), 'Belum ada');
  assert.equal(PortalSchema.cleanDashValue('—', ''), '');
  assert.equal(PortalSchema.cleanDashValue('  Alto  ', ''), 'Alto');

  assert.equal(PortalSchema.normalizeClientName('Neabeauty'), 'Nea Beauty');
  assert.equal(PortalSchema.isNeaBeautyClient('Nea Beauty'), true);
  assert.equal(PortalSchema.isNeaBeautyClient('Alto'), false);

  const director = { id: 'direktur', rbacRole: 'SUPER_ADMIN', email: 'ariqoh@direktur.id' };
  const clientAlto = { id: 'klien', rbacRole: 'Client', brand: 'Alto' };
  const clientNea = { id: 'klien', rbacRole: 'Client', brand: 'Neabeauty' };

  assert.equal(PortalSchema.isRiskModuleActive(director, 'Alto'), false);
  assert.equal(PortalSchema.isRiskModuleActive(director, 'Nea Beauty'), true);
  assert.equal(PortalSchema.isRiskModuleActive(director, 'ALL'), true);
  assert.equal(PortalSchema.isRiskModuleActive(clientAlto, 'Alto'), false);
  assert.equal(PortalSchema.isRiskModuleActive(clientNea, 'Neabeauty'), true);
});

test('normalizeClientScope, isClientFeatureEnabled, formatCuratedHeaderHighlights, parseProspectCsvText, and validatePlannerFeedback', () => {
  assert.equal(PortalSchema.normalizeClientScope(['Konten Saja']), 'Konten Saja');
  assert.equal(PortalSchema.isClientFeatureEnabled('Konten Saja', 'konten'), true);
  assert.equal(PortalSchema.isClientFeatureEnabled('Konten Saja', 'live'), false);
  assert.equal(PortalSchema.isClientFeatureEnabled('Integrasi Penuh', 'kol'), true);

  const curated = PortalSchema.formatCuratedHeaderHighlights(
    { full_name: 'Ariqoh Pratama', employee_id: 'DIR-001', avatar_url: '/uploads/ava.png', bio: 'Rahasia bio tidak tampil di header', email: 'ariqoh@direktur.id' },
    { id: 'direktur', rbacRole: 'SUPER_ADMIN' }
  );
  assert.equal(curated.name, 'Ariqoh Pratama');
  assert.equal(curated.avatarUrl, '/uploads/ava.png');
  assert.equal(curated.roleOrNik, 'Direktur Utama · NIK DIR-001');
  assert.equal(Object.prototype.hasOwnProperty.call(curated, 'bio'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(curated, 'email'), false);

  const csvRes = PortalSchema.parseProspectCsvText('name,email,phone,service_scopes\nKlien Baru,hi@baru.id,08123,KOL Saja\n');
  assert.equal(csvRes.errors.length, 0);
  assert.equal(csvRes.prospects.length, 1);
  assert.equal(csvRes.prospects[0].status, 'PROSPECT');
  assert.deepEqual(csvRes.prospects[0].service_scopes, ['KOL Saja']);

  const badFb = PortalSchema.validatePlannerFeedback({ postId: 'sp1', email: 'invalid', clientBrand: 'Nea Beauty', revisionNote: 'Ok' });
  assert.equal(badFb.ok, false);
  const goodFb = PortalSchema.validatePlannerFeedback({ postId: 'sp1', email: 'client@nea.id', clientBrand: 'Neabeauty', revisionNote: 'Ganti CTA' });
  assert.equal(goodFb.ok, true);
  assert.equal(goodFb.normalized.clientBrand, 'Nea Beauty');
});

test('restricted director-only menus, secretary financial menus, 9-role strict RBAC matrix, client_id isolation, incidents per client, pillars, safeExternalUrl, and Fonnte WA helpers', () => {
  const director = { id: 'direktur', rbacRole: 'SUPER_ADMIN', email: 'ariqoh@direktur.id' };
  const secretary = { id: 'sekretaris', rbacRole: 'SEKRETARIS', email: 'sekretaris@upsociety.id' };
  const manajer = { id: 'manajer', rbacRole: 'MANAJER_OPERASIONAL', email: 'okta@manajemen.id' };
  const graphic = { id: 'pic_desain', rbacRole: 'GRAPHIC_DESIGN', email: 'arofi@desain.id' };
  const creator = { id: 'pic_konten', rbacRole: 'CONTENT_CREATOR', email: 'samudra@konten.id' };
  const livePic = { id: 'pic_live', rbacRole: 'LIVE', email: 'rizky@live.id' };
  const kolPic = { id: 'pic_kol', rbacRole: 'KOL', email: 'faiza@kol.id' };
  const adminHandling = { id: 'admin_handling', rbacRole: 'ADMIN_HANDLING', email: 'bagas@admin.id' };
  const marcom = { id: 'pic_mc', rbacRole: 'MARCOM', email: 'nadia@mc.id' };
  const clientAlto = { id: 'klien', rbacRole: 'Client', client_id: 'alto', brand: 'Alto' };

  assert.equal(PortalSchema.isSecretary(secretary), true);
  assert.equal(PortalSchema.portalRoleOf(secretary), 'SEKRETARIS');
  assert.equal(PortalSchema.canRoleAccessMenu(secretary, 'bayar'), true);
  ['bayar', 'karyawan', 'pph', 'surat', 'chat', 'pengaturan'].forEach((m) => {
    assert.equal(PortalSchema.canRoleAccessMenu(director, m), true);
    assert.equal(PortalSchema.canRoleAccessMenu(secretary, m), true);
  });
  ['ringkasan', 'kalender', 'uploads', 'validasi', 'infoclient', 'dataklien', 'template', 'admin'].forEach((m) => {
    assert.equal(PortalSchema.canRoleAccessMenu(secretary, m), false);
  });
  ['pph', 'bayar', 'surat', 'template', 'karyawan', 'admin', 'dataklien', 'infoclient'].forEach((m) => {
    assert.equal(PortalSchema.canRoleAccessMenu(manajer, m), false);
  });
  [graphic, creator, livePic, kolPic, adminHandling, marcom, clientAlto].forEach((sess) => {
    assert.equal(PortalSchema.canRoleAccessMenu(sess, 'bayar'), false);
    assert.equal(PortalSchema.canRoleAccessMenu(sess, 'pph'), false);
    assert.equal(PortalSchema.canRoleAccessMenu(sess, 'surat'), false);
    assert.equal(PortalSchema.canRoleAccessMenu(sess, 'karyawan'), false);
    assert.equal(PortalSchema.canRoleAccessMenu(sess, 'dataklien'), false);
    assert.equal(PortalSchema.canRoleAccessMenu(sess, 'admin'), false);
  });
  assert.equal(PortalSchema.canRoleAccessMenu(marcom, 'infoclient'), true);
  assert.equal(PortalSchema.canRoleAccessMenu(clientAlto, 'infoclient'), true);
  assert.equal(PortalSchema.canRoleAccessMenu(graphic, 'infoclient'), false);

  const manajerResolved = PortalSchema.resolveDynamicNav(['ringkasan', 'kalender', 'pph', 'bayar', 'surat', 'template', 'karyawan', 'infoclient', 'dataklien'], {}, null, manajer);
  assert.deepEqual(manajerResolved, ['ringkasan', 'kalender']);

  const secResolved = PortalSchema.resolveDynamicNav(['ringkasan', 'bayar', 'pph', 'karyawan', 'chat', 'validasi'], {}, null, secretary);
  assert.deepEqual(secResolved, ['bayar', 'pph', 'karyawan', 'chat']);

  assert.deepEqual(PortalSchema.getRoleMenuIds(graphic), ['ringkasan', 'kalender', 'visit', 'uploads', 'riwayat', 'risiko', 'chat', 'pengaturan']);
  assert.deepEqual(PortalSchema.getRoleMenuIds(creator), ['ringkasan', 'kalender', 'visit', 'uploads', 'riwayat', 'risiko', 'chat', 'pengaturan']);
  assert.deepEqual(PortalSchema.getRoleMenuIds(livePic), ['ringkasan', 'live', 'kalender', 'visit', 'riwayat', 'risiko', 'chat', 'pengaturan']);
  assert.deepEqual(PortalSchema.getRoleMenuIds(kolPic), ['ringkasan', 'kol', 'kalender', 'visit', 'riwayat', 'risiko', 'chat', 'pengaturan']);
  assert.deepEqual(PortalSchema.getRoleMenuIds(adminHandling), ['ringkasan', 'kalender', 'visit', 'uploads', 'risiko', 'riwayat', 'pantau', 'chat', 'pengaturan']);
  assert.deepEqual(PortalSchema.getRoleMenuIds(marcom), ['ringkasan', 'kalender', 'visit', 'pantau', 'risiko', 'riwayat', 'chat', 'konten', 'infoclient', 'pengaturan']);
  assert.deepEqual(PortalSchema.getRoleMenuIds(clientAlto), ['ringkasan', 'konten', 'live', 'kol', 'kalender', 'infoclient', 'risiko', 'riwayat', 'chat', 'pengaturan']);

  const clientScoped = PortalSchema.filterByPicEmail([
    { id: 'c1', client_id: 'alto', brand: 'Alto' },
    { id: 'c2', client_id: 'other-id', brand: 'Alto' },
    { id: 'c3', client_id: 'neabeauty', brand: 'Nea Beauty' }
  ], clientAlto);
  assert.deepEqual(clientScoped.map((x) => x.id), ['c1']);

  const incidents = [
    { id: 'inc1', client_id: 'alto', brand: 'Alto', pic_email: 'rizky@live.id' },
    { id: 'inc2', client_id: 'neabeauty', brand: 'Nea Beauty', pic_email: 'rizky@live.id' }
  ];
  assert.deepEqual(PortalSchema.filterIncidentsByClient(incidents, clientAlto, 'ALL').map((x) => x.id), ['inc1']);
  assert.deepEqual(PortalSchema.filterIncidentsByClient(incidents, director, 'Nea Beauty').map((x) => x.id), ['inc2']);
  assert.deepEqual(PortalSchema.filterIncidentsByClient(incidents, director, 'ALL').map((x) => x.id), ['inc1', 'inc2']);

  assert.deepEqual(PortalSchema.CONTENT_PILLARS, ['Awareness', 'Promotion', 'Engagement', 'Branding', 'Education']);
  assert.deepEqual(PortalSchema.CONTENT_PLATFORMS, ['Facebook', 'Instagram', 'YouTube', 'LinkedIn', 'Threads', 'X', 'TikTok']);
  assert.equal(PortalSchema.META_BUSINESS_URL, 'https://share.google/flwRBKmxvJe3GqpjE');
  assert.equal(PortalSchema.normalizeContentPillar('education'), 'Education');
  assert.equal(PortalSchema.safeExternalUrl('javascript:alert(1)'), '');
  assert.equal(PortalSchema.safeExternalUrl('https://instagram.com/p/123'), 'https://instagram.com/p/123');
  assert.equal(PortalSchema.normalizeWaNumber('0812-3456-7890'), '6281234567890');
  assert.equal(PortalSchema.normalizeWaNumber('+62 889 9178 3835'), '6288991783835');

  const waMsg = PortalSchema.formatPayrollWaMessage('', {
    nama: 'Samudra',
    posisi: 'PIC Konten',
    gajiPokok: 3000000,
    clientPays: [{ client: 'Alto', amount: 750000 }],
    total: 3750000
  });
  assert.match(waMsg, /Samudra/);
  assert.match(waMsg, /Klien Alto: Rp 750\.000/);
  assert.match(waMsg, /Rp 3\.750\.000/);
});

test('Rupiah currency parsing/formatting, platform multi-select normalization, and KOL import parser', () => {
  assert.equal(PortalSchema.parseIdrAmount('Rp 1.500.000'), 1500000);
  assert.equal(PortalSchema.parseIdrAmount('2.500.000'), 2500000);
  assert.equal(PortalSchema.parseIdrAmount('750000.00'), 750000);
  assert.equal(PortalSchema.parseIdrAmount(4250000), 4250000);
  assert.equal(PortalSchema.formatIdrCurrency('1.500.000'), 'Rp 1.500.000');
  assert.equal(PortalSchema.formatIdrCurrency(0), 'Rp 0');

  assert.deepEqual(
    PortalSchema.normalizePlatforms(['instagram', 'TikTok', 'x', 'YouTube', 'threads', 'linkedin', 'facebook']),
    ['Instagram', 'TikTok', 'X', 'YouTube', 'Threads', 'LinkedIn', 'Facebook']
  );
  assert.deepEqual(PortalSchema.normalizePlatforms('ig, tiktok, twitter'), ['Instagram', 'TikTok', 'X']);

  const kolRes = PortalSchema.parseKolRows([
    { 'Nama KOL': 'Rania Putri', Platform: 'TikTok', Link: 'https://tiktok.com/@rania', Kontak: '08123456789', Fee: 'Rp 2.750.000', Status: 'Aktif', Brand: 'Alto' },
    { 'Nama KOL': '', Platform: 'Instagram' }
  ], 'Nea Beauty', 'faiza@kol.id');
  assert.equal(kolRes.rows.length, 1);
  assert.equal(kolRes.errors.length, 1);
  assert.equal(kolRes.rows[0].fee, 2750000);
  assert.equal(kolRes.rows[0].kol_name, 'Rania Putri');
  assert.equal(kolRes.rows[0].brand, 'Alto');
});

test('FIXED_MONTHLY_TIMELINE defines exact fixed schedule applied across all calendar months', () => {
  assert.equal(Array.isArray(PortalSchema.FIXED_MONTHLY_TIMELINE), true);
  assert.equal(PortalSchema.FIXED_MONTHLY_TIMELINE.length, 6);
  assert.deepEqual(
    PortalSchema.FIXED_MONTHLY_TIMELINE.map((x) => x.dateLabel),
    ['Tanggal 1–5', 'Tanggal 6', 'Tanggal 7', 'Tanggal 8', 'Tanggal 8–13', 'Tanggal 15']
  );
  assert.match(PortalSchema.FIXED_MONTHLY_TIMELINE[0].text, /Content Planner dikirim ke client/);
  assert.match(PortalSchema.FIXED_MONTHLY_TIMELINE[2].text, /Grup DIV Kreatif/);
  assert.match(PortalSchema.FIXED_MONTHLY_TIMELINE[5].text, /Mulai upload konten/);
});

test('initCleanClientWorkspace initializes zero-data client workspace and buildAnalysisRowsFromPortal isolates per brand', () => {
  const extState = {
    data: {
      rekomendasi: [{ id: 'r1', klien: 'Brand Baru', rekomendasi: 'Old' }, { id: 'r2', klien: 'Alto', rekomendasi: 'Keep' }],
      monitoring: [{ id: 'm1', klien: 'Brand Baru', metrik: 'Views', nilai: '10' }, { id: 'm2', klien: 'Alto', metrik: 'Views', nilai: '20' }]
    },
    clientSalaries: [
      { id: 'cs1', clientName: 'Brand Baru', amount: 500000 },
      { id: 'cs2', clientName: 'Alto', amount: 1500000 }
    ]
  };
  const tpState = {
    postMetrics: [{ id: 'p1', brand: 'Brand Baru', format: 'Video', date: '2026-05-01', views: 500, likes: 10 }, { id: 'p2', brand: 'Alto', format: 'Video', date: '2026-05-02', views: 1200, likes: 40 }],
    liveSessions: [{ id: 'l1', brand: 'Alto', date: '2026-05-03', durationMinutes: 60, views: 300, peakViewers: 50, orders: 4 }],
    kolCampaigns: [],
    kolDetails: [{ id: 'kd1', brand: 'Brand Baru', kol_name: 'Old KOL', fee: 500000 }],
    scheduledPosts: [],
    designAssets: [],
    incidentTickets: [],
    brandFollowers: [{ brand: 'Alto', month: '2026-05', followers: 4500 }],
    uploads: []
  };

  PortalSchema.initCleanClientWorkspace('Brand Baru', extState, tpState);
  assert.equal(extState.clientSalaries.length, 1);
  assert.equal(extState.clientSalaries[0].clientName, 'Alto');

  const newClientMetrics = PortalSchema.aggregateClientCrossModuleMetrics(tpState, extState, 'Brand Baru');
  assert.equal(newClientMetrics.postsCount, 0);
  assert.equal(newClientMetrics.videosCount, 0);
  assert.equal(newClientMetrics.liveSessionsCount, 0);
  assert.equal(newClientMetrics.kolDetailsCount, 0);
  assert.equal(newClientMetrics.recommendationsCount, 0);
  assert.equal(newClientMetrics.monitoringCount, 0);

  const altoMetrics = PortalSchema.aggregateClientCrossModuleMetrics(tpState, extState, 'Alto');
  assert.equal(altoMetrics.postsCount, 1);
  assert.equal(altoMetrics.liveSessionsCount, 1);
  assert.equal(altoMetrics.recommendationsCount, 1);
  assert.equal(altoMetrics.monitoringCount, 1);

  const brandBaruSess = { id: 'klien', rbacRole: 'Client', brand: 'Brand Baru' };
  const altoSess = { id: 'klien', rbacRole: 'Client', brand: 'Alto' };
  assert.deepEqual(PortalSchema.buildAnalysisRowsFromPortal(tpState, 'portofolio', brandBaruSess), []);
  const altoRows = PortalSchema.buildAnalysisRowsFromPortal(tpState, 'portofolio', altoSess);
  assert.equal(altoRows.length, 1);
  assert.equal(altoRows[0].followers, 4500);
  assert.equal(PortalSchema.buildAnalysisRowsFromPortal(tpState, 'live', altoSess).length, 1);
});

test('position labels hide raw SQL role enums, buildChatMentionCandidates resolves JS team members without SQL, and QR TTD stamp generates deterministic SVG', () => {
  assert.equal(PortalSchema.positionLabelOf({ role: 'SUPER_ADMIN', position_title: 'SUPER_ADMIN' }), 'Direktur Utama');
  assert.equal(PortalSchema.positionLabelOf({ role: 'MANAJER_OPERASIONAL', position_title: '' }), 'Manajer Operasional');
  assert.equal(PortalSchema.positionLabelOf({ role: 'PIC', portal_role_id: 'pic_desain', position_title: 'Graphic Desain' }), 'Graphic Desain');

  const candidates = PortalSchema.buildChatMentionCandidates(
    [
      { email: 'ariqoh@direktur.id', full_name: 'Ariqoh Salma', role: 'SUPER_ADMIN', position_title: 'Direktur Utama', active: true },
      { email: 'okta@manajemen.id', name: 'Okta Wijaya', role: 'MANAJER_OPERASIONAL', active: true }
    ],
    [{ nama: 'Samudra Pratama', posisi: 'PIC Konten', email: 'samudra@konten.id', aktif: true }],
    { pic_desain: { id: 'pic_desain', pic: 'Arofi Nugroho', role: 'Graphic Desain', email: 'arofi@desain.id' } }
  );
  assert.equal(candidates.length, 4);
  assert.equal(candidates[0].position, 'Direktur Utama');
  assert.equal(candidates[1].position, 'Manajer Operasional');

  const mentions = PortalSchema.extractChatMentions('Halo @Ariqoh Salma (Direktur Utama) dan @Samudra Pratama tolong cek jadwal', candidates);
  assert.equal(mentions.length, 2);
  assert.equal(mentions[0].email, 'ariqoh@direktur.id');
  assert.equal(mentions[1].email, 'samudra@konten.id');

  const sigPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const stamp = PortalSchema.buildDocumentSignatureStamp({
    docId: 'up-123',
    docTitle: 'Brief Kampanye',
    docType: 'Dokumen PDF',
    signerName: 'Ariqoh Salma',
    signerRole: 'Direktur Utama',
    signerEmail: 'ariqoh@direktur.id',
    signatureDataUrl: sigPng,
    validatedAt: '2026-12-12T00:00:00.000Z'
  });
  assert.equal(stamp.has_signature, true);
  assert.match(stamp.verification_hash, /^MG-TTD-/);
  assert.match(stamp.signature_qr_payload, /MUDAGROUP\|TTD\|/);

  const svg = PortalSchema.renderSignatureQrSvg(stamp.signature_qr_payload, 72);
  assert.match(svg, /^<svg /);
  assert.match(svg, /width="72" height="72"/);
  assert.match(svg, /<rect /);
});

test('multi-device concurrent session limit allows up to 3 active devices, renews existing, prunes stale, and rejects 4th', () => {
  assert.equal(PortalSchema.MAX_CONCURRENT_DEVICES, 3);
  assert.equal(PortalSchema.isMultiDeviceManagedRole('SUPER_ADMIN'), true);
  assert.equal(PortalSchema.isMultiDeviceManagedRole('PIC'), true);
  assert.equal(PortalSchema.isMultiDeviceManagedRole('GRAPHIC_DESIGN'), true);
  assert.equal(PortalSchema.isMultiDeviceManagedRole('Client'), false);

  const now = Date.parse('2026-12-14T02:00:00.000Z');
  const freshTs = new Date(now - 20000).toISOString();
  const staleTs = new Date(now - 300000).toISOString();

  const threeActive = [
    { device_id: 'dev-1', last_seen_at: freshTs },
    { device_id: 'dev-2', last_seen_at: freshTs },
    { device_id: 'dev-3', last_seen_at: freshTs },
    { device_id: 'dev-stale', last_seen_at: staleTs }
  ];

  // Existing device renewal succeeds even at 3 active
  const renewRes = PortalSchema.evaluateConcurrentSessions(threeActive, 'dev-2', now, 3);
  assert.equal(renewRes.ok, true);
  assert.equal(renewRes.reused, true);
  assert.equal(renewRes.activeCount, 3);

  // 4th distinct device is blocked
  const fourthRes = PortalSchema.evaluateConcurrentSessions(threeActive, 'dev-4', now, 3);
  assert.equal(fourthRes.ok, false);
  assert.equal(fourthRes.activeCount, 3);
  assert.match(fourthRes.reason, /Maksimal 3 perangkat/i);

  // With only 2 fresh + 1 stale, new device 3 succeeds
  const twoActive = [
    { device_id: 'dev-1', last_seen_at: freshTs },
    { device_id: 'dev-2', last_seen_at: freshTs },
    { device_id: 'dev-stale', last_seen_at: staleTs }
  ];
  const thirdRes = PortalSchema.evaluateConcurrentSessions(twoActive, 'dev-3', now, 3);
  assert.equal(thirdRes.ok, true);
  assert.equal(thirdRes.activeCount, 3);
});

test('resolvePortalAssetUrl and user signature library helpers normalize paths and pick default signature', () => {
  assert.equal(PortalSchema.resolvePortalAssetUrl('brand/logo-upsociety.png'), 'images/brand/logo-upsociety.png');
  assert.equal(PortalSchema.resolvePortalAssetUrl('logos/sub-econ-navy.png'), 'images/logos/sub-econ-navy.png');
  assert.equal(PortalSchema.resolvePortalAssetUrl('/public/assets/aistudio/20261130_011638_9df387d6.png'), '/public/assets/aistudio/20261130_011638_9df387d6.png');
  assert.equal(PortalSchema.resolvePortalAssetUrl('hero-team-transparent.png'), 'images/hero-team-transparent.png');
  assert.equal(PortalSchema.resolvePortalAssetUrl('', 'brand/logo-muda-group.png'), 'images/brand/logo-muda-group.png');

  const sigPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const picked = PortalSchema.pickDefaultSignature([
    { id: 's1', owner_email: 'other@pic.id', label: 'Other', signature_data_url: sigPng, is_default: true },
    { id: 's2', owner_email: 'ariqoh@direktur.id', label: 'Paraf', signature_data_url: sigPng, is_default: false },
    { id: 's3', owner_email: 'ariqoh@direktur.id', label: 'TTD Utama', signature_data_url: sigPng, is_default: true }
  ], 'ariqoh@direktur.id');
  assert.equal(picked.id, 's3');
  assert.equal(picked.label, 'TTD Utama');
});

test('portfolio /src/assets/ URLs pass safeProfileImageUrl and CONTENT_CREATOR / talent_video include visit calendar', () => {
  const imgUrl = '/src/assets/images/portfolio_trily_lifestyle_1797243070468.jpg';
  assert.equal(PortalSchema.safeProfileImageUrl(imgUrl), imgUrl);

  const creatorMenus = PortalSchema.getRoleMenuIds({ id: 'pic_konten', rbacRole: 'CONTENT_CREATOR' });
  const talentMenus = PortalSchema.getRoleMenuIds({ id: 'talent_video', rbacRole: 'CONTENT_CREATOR' });
  assert.ok(creatorMenus.includes('kalender') && creatorMenus.includes('visit'));
  assert.ok(talentMenus.includes('kalender') && talentMenus.includes('visit'));

  const resolvedNav = PortalSchema.resolveDynamicNav(
    ['ringkasan', 'kalender', 'visit', 'uploads', 'chat', 'pengaturan'],
    { navOrder: ['ringkasan', 'kalender', 'visit'] },
    null,
    { id: 'pic_konten', rbacRole: 'CONTENT_CREATOR' }
  );
  assert.equal(resolvedNav.indexOf('visit'), resolvedNav.indexOf('kalender') + 1);
});
