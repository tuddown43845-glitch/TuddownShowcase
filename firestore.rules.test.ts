/**
 * Phase 0 Security Rules Verification Spec (Dirty Dozen Test Matrix)
 * Verifies every adversarial payload against firestore.rules expectations.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  actor: 'unauthenticated' | 'verified_visitor' | 'unverified_admin_spoof' | 'verified_admin';
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
  enforcedByPillar: string;
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated booth creation',
    operation: 'create',
    path: '/booths/booth-99',
    actor: 'unauthenticated',
    payload: { title: 'Unauthorized Booth', published: true },
    expected: 'PERMISSION_DENIED',
    enforcedByPillar: 'Pillar 4 (Auth & Tiered Identity)',
  },
  {
    id: 2,
    name: 'Non-admin booth creation',
    operation: 'create',
    path: '/booths/booth-99',
    actor: 'verified_visitor',
    payload: { title: 'Visitor Hijack Booth', published: true },
    expected: 'PERMISSION_DENIED',
    enforcedByPillar: 'Pillar 4 (Admin Role Gate)',
  },
  {
    id: 3,
    name: 'Unverified admin email spoofing',
    operation: 'update',
    path: '/gallerySettings/main',
    actor: 'unverified_admin_spoof',
    payload: { exhibitionTitle: 'Hacked Hall' },
    expected: 'PERMISSION_DENIED',
    enforcedByPillar: 'Email Verification Gate (email_verified == true)',
  },
  {
    id: 4,
    name: 'Shadow ghost field injection on booth',
    operation: 'update',
    path: '/booths/booth-1',
    actor: 'verified_admin',
    payload: { title: 'Valid Title', isGhostAdmin: true },
    expected: 'PERMISSION_DENIED',
    enforcedByPillar: 'Pillar 2 (Strict Keys hasOnly)',
  },
  {
    id: 5,
    name: 'Self-assigned admin privilege escalation',
    operation: 'create',
    path: '/admins/visitor-uid-1',
    actor: 'verified_visitor',
    payload: { userId: 'visitor-uid-1', role: 'teacher_admin' },
    expected: 'PERMISSION_DENIED',
    enforcedByPillar: 'Pillar 4 (No Self-Assigned Roles)',
  },
  {
    id: 6,
    name: 'Immutable createdBy tampering on update',
    operation: 'update',
    path: '/booths/booth-1',
    actor: 'verified_admin',
    payload: { createdBy: 'another-uid' },
    expected: 'PERMISSION_DENIED',
    enforcedByPillar: 'Immortal Field Rule',
  },
  {
    id: 7,
    name: 'Client-forged createdAt timestamp',
    operation: 'create',
    path: '/booths/booth-10',
    actor: 'verified_admin',
    payload: { createdAt: '1999-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
    enforcedByPillar: 'Temporal Integrity (request.time)',
  },
  {
    id: 8,
    name: 'Non-atomic like count increment without like record',
    operation: 'update',
    path: '/booths/booth-1',
    actor: 'verified_visitor',
    payload: { likesCount: 29 },
    expected: 'PERMISSION_DENIED',
    enforcedByPillar: 'Pillar 7 (Atomicity existsAfter)',
  },
  {
    id: 9,
    name: 'Multi-increment like count inflation (+50)',
    operation: 'update',
    path: '/booths/booth-1',
    actor: 'verified_visitor',
    payload: { likesCount: 78 },
    expected: 'PERMISSION_DENIED',
    enforcedByPillar: 'Pillar 4 & 7 (Exact +1 Increment)',
  },
  {
    id: 10,
    name: 'Orphaned like document without parent booth increment',
    operation: 'create',
    path: '/booths/booth-1/likes/visitor-uid-1',
    actor: 'verified_visitor',
    payload: { userId: 'visitor-uid-1', boothId: 'booth-1' },
    expected: 'PERMISSION_DENIED',
    enforcedByPillar: 'Pillar 7 (Atomicity getAfter)',
  },
  {
    id: 11,
    name: 'Value poisoning with javascript: URL and oversized description',
    operation: 'update',
    path: '/booths/booth-1',
    actor: 'verified_admin',
    payload: { imageUrl: 'javascript:alert(1)', description: 'x'.repeat(2500) },
    expected: 'PERMISSION_DENIED',
    enforcedByPillar: 'Pillar 2 (Validation Blueprint & Size/Regex Guards)',
  },
  {
    id: 12,
    name: 'ID poisoning and unpublished draft scraping',
    operation: 'get',
    path: '/booths/bad..id$$$',
    actor: 'unauthenticated',
    expected: 'PERMISSION_DENIED',
    enforcedByPillar: 'Pillar 3 & 8 (Path Hardening & Query Enforcer)',
  },
];
