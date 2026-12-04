# Security Specification & TDD Plan — YALESEN Monitor

## 1. Data Invariants
1. **Verified Identity for All Writes & PII**: Every write and every read of PII/auth collections (`members`, `invites`, `admins`) requires an authenticated Google user with `request.auth.token.email_verified == true`. Non-PII dashboard documents (`institutions`, `cells`, `institutionLogs`, `monitoring/timeline`) allow `get` only on fixed whitelisted document IDs (`allow list: if false`).
2. **No Self-Assigned Admin/Ketua Role**: A non-admin user creating `members/{uid}` cannot assign `role == 'ketua'`; they may only claim `TKQ`, `SDIT`, or `MDTU` with an active `inviteCode` from `invites/{inviteCode}` whose `role` matches and whose `emailHint` (if non-empty) matches `request.auth.token.email`.
3. **Institution Isolation for Writes**: A `Kepala Lembaga` (`role == 'TKQ' | 'SDIT' | 'MDTU'`) can only update `institutions/{institutionId}`, `cells/{cellId}`, and `institutionLogs/{institutionId}` belonging to their own institution.
4. **Chairman Review Protection**: Non-admin users cannot modify `reviewerNote` on `cells/{cellId}` or update `monitoring/timeline`.
5. **PII Isolation**: `members/{uid}` (containing `email`) can only be read (`get`) by the owning user (`uid == request.auth.uid`) or an admin (`isAdmin()`).
6. **Strict Schema & Bounds**: All documents enforce `keys().hasAll(...)` and `keys().hasOnly(...)`, regex-guarded document IDs (`^[a-zA-Z0-9_\\-]+$`), bounded strings/arrays, and server timestamps (`request.time`).

## 2. "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated Write / List**: Write to `/cells/TKQ_tupoksi` or `list` `/institutions` with `auth == null` -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: Update `/cells/TKQ_tupoksi` with `email_verified: false` -> `PERMISSION_DENIED`.
3. **Self-Assigned Ketua Role**: Create `/members/attackerUid` with `{ role: 'ketua', inviteCode: 'TKQ-2026' }` -> `PERMISSION_DENIED`.
4. **Inactive Invite Code**: Create `/members/attackerUid` with an `inviteCode` where `active == false` -> `PERMISSION_DENIED`.
5. **Mismatched Email Hint on Invite**: Redeem an invite with `emailHint: 'kepala.tkq@example.com'` using `'other@example.com'` -> `PERMISSION_DENIED`.
6. **Cross-Institution Mutation**: User with `role: 'TKQ'` attempts to update `/cells/SDIT_tupoksi` -> `PERMISSION_DENIED`.
7. **Shadow / Ghost Field Injection**: Update `/cells/TKQ_tupoksi` with extra field `isApprovedByAdmin: true` -> `PERMISSION_DENIED`.
8. **Reviewer Note Tampering**: User with `role: 'TKQ'` attempts to change `reviewerNote` on `/cells/TKQ_tupoksi` -> `PERMISSION_DENIED`.
9. **Timeline Tampering**: Non-admin user attempts to update `/monitoring/timeline` -> `PERMISSION_DENIED`.
10. **PII Scraping (`members` list/get)**: Non-admin user attempts `get` on `/members/otherUid` or `list` on `/members` -> `PERMISSION_DENIED`.
11. **Oversized String / Resource Poisoning**: Update `/cells/TKQ_tupoksi` with `summary` length > 1000 chars or document ID > 128 chars -> `PERMISSION_DENIED`.
12. **Client Timestamp Spoofing**: Create or update any document with `updatedAt` != `request.time` -> `PERMISSION_DENIED`.
