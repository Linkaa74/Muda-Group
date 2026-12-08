import test from 'node:test';
import assert from 'node:assert/strict';
import schema from '../js/fb-schema.js';

const {
  FB_LIMITS,
  FB_PATTERNS,
  sanitizeId,
  toSafeUploadUrl,
  buildLiveSessionDoc,
  buildPostMetricDoc,
  buildScheduledPostDoc,
  buildDesignAssetDoc,
  buildPlannerLinkDoc,
  buildEmployeeDoc,
  buildEmployeePrivateDoc,
  buildClientSalaryDoc,
  buildContactInquiryDoc,
  buildPortalUploadDoc,
  mergeById,
} = schema;

test('sanitizeId strips unsafe characters and respects 128 char Firestore ID bound', () => {
  const dirty = 'bad$id with spaces/../../../' + 'x'.repeat(200);
  const clean = sanitizeId(dirty, 'ls');
  assert.ok(clean.length <= FB_LIMITS.idMax);
  assert.match(clean, FB_PATTERNS.id);
});

test('buildLiveSessionDoc enforces ownerId, bounds, and truncates long notes', () => {
  const longNote = 'A'.repeat(3500);
  const doc = buildLiveSessionDoc(
    {
      id: 'ls-001',
      owner: 'pic_live',
      date: '2026-11-29',
      brand: 'Neabeauty',
      platform: 'Shopee Live',
      durationMinutes: 9999,
      views: -50,
      picNote: longNote,
    },
    'uid_123'
  );
  assert.equal(doc.ownerId, 'uid_123');
  assert.equal(doc.durationMinutes, 1440);
  assert.equal(doc.views, 0);
  assert.equal(doc.picNote.length, FB_LIMITS.noteMax);
});

test('buildScheduledPostDoc strips base64 thumb blobs and keeps compact metadata only', () => {
  const doc = buildScheduledPostDoc(
    {
      id: 'sp-01',
      date: '2026-12-03',
      brand: 'Alto',
      format: 'Video',
      status: 'terjadwal',
      material: {
        name: 'poster-final.png',
        type: 'image/png',
        size: 204800,
        thumb: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD...',
      },
    },
    'uid_123'
  );
  assert.equal(doc.materialName, 'poster-final.png');
  assert.equal(doc.materialType, 'image/png');
  assert.equal(doc.materialSize, 204800);
  assert.equal('thumb' in doc, false);
  assert.equal('material' in doc, false);
});

test('buildPlannerLinkDoc rejects invalid/javascript URLs and accepts https URLs', () => {
  assert.equal(buildPlannerLinkDoc({ id: 'l1', title: 'Bad', url: 'javascript:alert(1)' }, 'uid_1'), null);
  const valid = buildPlannerLinkDoc({ id: 'l2', title: 'Content Sheet', url: 'docs.google.com/document/d/abc' }, 'uid_1');
  assert.ok(valid);
  assert.equal(valid.url, 'https://docs.google.com/document/d/abc');
});

test('buildEmployeeDoc isolates phone PII into buildEmployeePrivateDoc', () => {
  const raw = {
    id: 'emp-talent_video',
    roleId: 'talent_video',
    position: 'Talent Video',
    name: 'Dinda',
    phone: '081234567890',
    status: 'Aktif',
    baseSalary: 750000,
  };
  const emp = buildEmployeeDoc(raw, 'uid_admin');
  const pii = buildEmployeePrivateDoc(raw, 'uid_admin');
  assert.equal('phone' in emp, false);
  assert.equal(pii.phone, '081234567890');
  assert.equal(pii.ownerId, 'uid_admin');
});

test('buildClientSalaryDoc & buildPostMetricDoc & buildContactInquiryDoc conform to blueprint constraints', () => {
  const sal = buildClientSalaryDoc({ id: 'cs-alto-tv', clientName: 'Alto', roleId: 'talent_video', position: 'Talent Video', employeeId: 'emp-talent_video', amount: 750000 }, 'uid_admin');
  assert.equal(sal.amount, 750000);
  assert.equal(sal.clientName, 'Alto');

  const post = buildPostMetricDoc({ id: 'post-1', date: 'bad-date', title: 'Video Uji', views: 500 }, 'uid_pic');
  assert.match(post.date, FB_PATTERNS.isoDate);

  const inq = buildContactInquiryDoc({ nama: 'Budi', email: 'secret@example.com', pesan: 'Halo' }, 'uid_user');
  assert.equal('email' in inq, false);
  assert.equal(inq.ownerId, 'uid_user');
});

test('mergeById merges remote records onto local defaults without dropping existing items', () => {
  const merged = mergeById(
    [{ id: 'a', v: 1 }, { id: 'b', v: 2 }],
    [{ id: 'b', v: 99 }, { id: 'c', v: 3 }]
  );
  assert.deepEqual(merged, [{ id: 'a', v: 1 }, { id: 'b', v: 99 }, { id: 'c', v: 3 }]);
});

test('toSafeUploadUrl accepts /uploads/... and https URLs while rejecting data:, blob:, and javascript:', () => {
  assert.equal(toSafeUploadUrl('/uploads/up-demo_01.mp4'), '/uploads/up-demo_01.mp4');
  assert.equal(toSafeUploadUrl('https://cdn.example.com/poster.png'), 'https://cdn.example.com/poster.png');
  assert.equal(toSafeUploadUrl('data:image/png;base64,AAAA'), '');
  assert.equal(toSafeUploadUrl('blob:http://localhost:3000/1234'), '');
  assert.equal(toSafeUploadUrl('javascript:alert(1)'), '');
});

test('buildPortalUploadDoc, buildPostMetricDoc & buildDesignAssetDoc retain upload metadata and strip unsafe URIs', () => {
  const up = buildPortalUploadDoc(
    {
      id: 'up-poster-1',
      ownerRole: 'pic_desain',
      brand: 'Neabeauty',
      category: 'poster',
      title: 'Poster Promo Desember',
      fileName: 'poster-des.png',
      mimeType: 'image/png',
      fileSize: 512000,
      mediaUrl: '/uploads/up-abc123.png',
      externalUrl: 'javascript:alert(1)',
    },
    'uid_desain'
  );
  assert.equal(up.category, 'poster');
  assert.equal(up.mediaUrl, '/uploads/up-abc123.png');
  assert.equal('externalUrl' in up, false);

  const postWithEvilMedia = buildPostMetricDoc(
    {
      id: 'post-vid',
      date: '2026-12-07',
      title: 'Reels Baru',
      mediaUrl: 'data:text/html,<script>alert(1)</script>',
      mediaName: 'reels.mp4',
      mediaType: 'video/mp4',
      mediaSize: 4000000,
      mediaDurationSec: 45,
    },
    'uid_konten'
  );
  assert.equal('mediaUrl' in postWithEvilMedia, false);
  assert.equal(postWithEvilMedia.mediaDurationSec, 45);

  const asset = buildDesignAssetDoc(
    {
      id: 'ds-poster-1',
      date: '2026-12-07',
      brand: 'Alto',
      type: 'Poster',
      title: 'Poster Promo',
      mediaUrl: '/uploads/up-poster1.png',
      mediaName: 'poster.png',
      mediaType: 'image/png',
      mediaSize: 120000,
    },
    'uid_desain'
  );
  assert.equal(asset.mediaUrl, '/uploads/up-poster1.png');
  assert.equal(asset.type, 'Poster');

  const plPdf = buildPlannerLinkDoc(
    { id: 'pl-pdf', title: 'Planner PDF', kind: 'PDF', brand: 'ALL', url: '/uploads/up-plan1.pdf' },
    'uid_manajer'
  );
  assert.ok(plPdf);
  assert.equal(plPdf.url, '/uploads/up-plan1.pdf');
});
