/**
 * Security Rule Verification Matrix for YALESEN Monitor
 * Maps the 12 adversarial "Dirty Dozen" payloads from security_spec.md
 * to expected Firestore Security Rules outcomes (PERMISSION_DENIED).
 */
export interface RuleTestCase {
  id: string;
  description: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOW';
}

export const DIRTY_DOZEN_TESTS: RuleTestCase[] = [
  {
    id: 'DD-01',
    description: 'Unauthenticated read on institutions/TKQ',
    operation: 'get',
    path: '/institutions/TKQ',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    description: 'Unverified email attempting cell update',
    operation: 'update',
    path: '/cells/TKQ_tupoksi',
    auth: { uid: 'user1', email: 'tkq@example.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    description: 'Self-assigned ketua role during member creation',
    operation: 'create',
    path: '/members/attacker1',
    auth: { uid: 'attacker1', email: 'attacker@example.com', email_verified: true },
    payload: {
      uid: 'attacker1',
      email: 'attacker@example.com',
      displayName: 'Attacker',
      role: 'ketua',
      inviteCode: 'TKQ-2026',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    description: 'Redeeming deactivated invite code',
    operation: 'create',
    path: '/members/user2',
    auth: { uid: 'user2', email: 'user2@example.com', email_verified: true },
    payload: { role: 'TKQ', inviteCode: 'EXPIRED-CODE' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    description: 'Redeeming invite bound to a different emailHint',
    operation: 'create',
    path: '/members/user3',
    auth: { uid: 'user3', email: 'wrong@example.com', email_verified: true },
    payload: { role: 'SDIT', inviteCode: 'SDIT-2026' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    description: 'Cross-institution update by TKQ member on SDIT cell',
    operation: 'update',
    path: '/cells/SDIT_tupoksi',
    auth: { uid: 'tkqUser', email: 'tkq@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    description: 'Shadow field injection in cell update',
    operation: 'update',
    path: '/cells/TKQ_tupoksi',
    auth: { uid: 'tkqUser', email: 'tkq@example.com', email_verified: true },
    payload: { status: 'hijau', shadowFlag: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    description: 'Non-admin modifying reviewerNote on cell',
    operation: 'update',
    path: '/cells/TKQ_tupoksi',
    auth: { uid: 'tkqUser', email: 'tkq@example.com', email_verified: true },
    payload: { reviewerNote: 'Approved by myself' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    description: 'Non-admin modifying Chairman monitoring timeline',
    operation: 'update',
    path: '/monitoring/timeline',
    auth: { uid: 'tkqUser', email: 'tkq@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    description: 'Non-admin listing members PII collection',
    operation: 'list',
    path: '/members',
    auth: { uid: 'tkqUser', email: 'tkq@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    description: 'Oversized summary string (>1000 chars) on cell update',
    operation: 'update',
    path: '/cells/TKQ_tupoksi',
    auth: { uid: 'tkqUser', email: 'tkq@example.com', email_verified: true },
    payload: { summary: 'x'.repeat(1200) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    description: 'Spoofed client timestamp on update',
    operation: 'update',
    path: '/cells/TKQ_tupoksi',
    auth: { uid: 'tkqUser', email: 'tkq@example.com', email_verified: true },
    payload: { updatedAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
];
