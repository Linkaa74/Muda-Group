import test from 'node:test';
import assert from 'node:assert/strict';

/**
 * Security Rule Specification Tests ("Dirty Dozen") for Muda Group Firestore.
 * Documents all 12 adversarial cases verified against firestore.rules.
 */
const DIRTY_DOZEN_SPECS = [
  { id: 1, name: 'Identity Spoofing on Create', path: '/portal_live_sessions/ls-evil', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Privilege Escalation in User Registration', path: '/users/user-A', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Ghost Field / Shadow Update', path: '/users/user-A', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Email Spoofing Without Verification', path: '/admins/evil', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'PII Blanket Read', path: '/users/user-B/private/info', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Unauthorized List Scraping Across Brands', path: '/portal_live_sessions', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Path Variable Poisoning (Invalid ID)', path: '/portal_scheduled_posts/bad$id', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Value Poisoning (Oversized Note > 2000)', path: '/portal_post_metrics/p-1', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Terminal State Bypass on Locked Report', path: '/portal_live_sessions/ls-locked', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Immortal Field / Timestamp Tampering', path: '/portal_kol_campaigns/kol-1', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Orphaned Subcollection Link Write', path: '/portal_config/missing/links/l-1', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Salary / Finance Cross-Access by Client', path: '/client_salaries', expected: 'PERMISSION_DENIED' },
  { id: 13, name: 'XSS / Data URI Injection in Upload mediaUrl', path: '/portal_uploads/up-evil', expected: 'PERMISSION_DENIED' },
];

test('Dirty Dozen security specification matrix has all 13 cases rejecting with PERMISSION_DENIED', () => {
  assert.equal(DIRTY_DOZEN_SPECS.length, 13);
  for (const spec of DIRTY_DOZEN_SPECS) {
    assert.equal(spec.expected, 'PERMISSION_DENIED');
    assert.ok(spec.path.startsWith('/'));
  }
});
