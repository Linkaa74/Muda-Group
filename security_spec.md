# Firestore Security Specification — Muda Group Portal & Website

## 1. Data Invariants & Master Source of Truth

1. **Default-Deny Catch-All**: Every path not explicitly matched under `/databases/{database}/documents` is rejected (`allow read, write: if false;`).
2. **Verified Identity Gate**: Every client write requires `request.auth != null && request.auth.token.email_verified == true`.
3. **Bootstrapped Admin & Registry (`admins/{userId}`)**: Admin governance is recognized strictly via `admins/{uid}` existence or the verified runtime admin email (`narukiazaruka8b@gmail.com` with `email_verified == true`). Client roles cannot self-escalate to admin or staff.
4. **Privilege Escalation Guard (`users/{userId}`)**: Self-registration of a `UserProfile` enforces `roleId == 'klien'` and `brand == ''`. Only admins may update `roleId` or `brand`.
5. **PII Isolation (Split Collections)**:
   - User emails and phone numbers reside strictly under `/users/{userId}/private/{docId}` (readable/writable only by `isOwner(userId)` or `isAdmin()`).
   - Employee phone numbers reside strictly under `/employees/{employeeId}/private/{docId}` (readable/writable only by `isAdmin()`).
6. **Immutability & Temporal Integrity**:
   - `ownerId` and `createdAt` are immutable once created (`incoming().ownerId == existing().ownerId`, `incoming().createdAt == existing().createdAt`).
   - `createdAt == request.time` on `create`; `updatedAt == request.time` on `update`.
7. **Terminal State Locking**:
   - Approved portal reports (`portal_live_sessions`, `portal_post_metrics`, `portal_kol_campaigns`, `portal_design_assets`) with `isLocked == true` or `status == 'verified'` cannot be modified by non-admin accounts.
   - `payments` with terminal states (`ditolak` or `dibayar`) cannot be modified by non-admin accounts.
   - `portal_activity_logs` are strictly append-only (no `update` or `delete`).
8. **Master Gate & Relational Existence**:
   - `portal_config/{configId}/links/{linkId}` requires `exists(/databases/$(database)/documents/portal_config/$(configId))`.
   - `portal_incident_tickets` requires `exists(/databases/$(database)/documents/portal_live_sessions/$(incoming().sessionId))`.
9. **Secure List Queries**:
   - Every `allow list` rule evaluates `resource.data` against `request.auth.uid`, user's bound `brand`, or verified staff/admin lookup. No blanket `allow list: if isSignedIn()`.
10. **Upload URL Hardening (`portal_uploads` & media attachments)**:
   - Uploaded media references (`mediaUrl`) only accept safe `https://...`, `http://...`, or `/uploads/<safe-filename>` paths and strictly reject `data:`, `javascript:`, or unbounded base64 payloads.

## 2. "Dirty Dozen" Adversarial Test Payloads

1. **Identity Spoofing on Create**: Verified non-admin signs in as UID `user-A` and tries to create `/portal_live_sessions/ls-evil` with `ownerId: "user-B"`. Expect `PERMISSION_DENIED`.
2. **Privilege Escalation in User Registration**: Verified user `user-A` creates `/users/user-A` with `roleId: "direktur"` and `brand: "ALL"`. Expect `PERMISSION_DENIED`.
3. **Ghost Field / Shadow Update**: Verified user updates `/users/user-A` adding `isAdmin: true` or `shadowToken: "abc"`. Expect `PERMISSION_DENIED` (`keys().hasOnly` + `affectedKeys().hasOnly`).
4. **Email Spoofing Without Verification**: Unverified auth token (`email_verified: false`) claims email `narukiazaruka8b@gmail.com` and attempts write to `/admins/evil`. Expect `PERMISSION_DENIED`.
5. **PII Blanket Read**: Verified user `user-A` calls `get` or `list` on `/users/user-B/private/info` or `/employees/emp-manajer/private/contact`. Expect `PERMISSION_DENIED`.
6. **Unauthorized List Scraping**: Client account (`roleId: "klien"`, `brand: "Alto"`) queries `/portal_live_sessions` without filtering to `brand == "Alto"` (exposing `Neabeauty` docs). Expect `PERMISSION_DENIED`.
7. **Path Variable Poisoning (Overlong / Invalid ID)**: User writes `/portal_scheduled_posts/bad$id!!withspaces`. Expect `PERMISSION_DENIED` (`isValidId`).
8. **Value Poisoning (1MB String Exhaustion)**: User writes `picNote` with length `2500` (> `2000` maxLength) to `/portal_post_metrics/p-1`. Expect `PERMISSION_DENIED`.
9. **Terminal State Bypass**: User attempts to update `/portal_live_sessions/ls-locked` where `existing().isLocked == true` to change `views` or unlock `isLocked: false`. Expect `PERMISSION_DENIED`.
10. **Immortal Field / Timestamp Tampering**: User creates doc with forged `createdAt` or updates doc altering `ownerId` or `createdAt` or omitting `request.time`. Expect `PERMISSION_DENIED`.
11. **Orphaned Subcollection Write**: User creates `/portal_config/nonexistent/links/link-1` when parent `/portal_config/nonexistent` does not exist. Expect `PERMISSION_DENIED`.
12. **Salary / Finance Cross-Access**: Verified external client (`roleId: "klien"`) attempts to `list` or `get` `/client_salaries` or `/payments` or `/finance_entries`. Expect `PERMISSION_DENIED`.
13. **XSS / Data URI Injection in Upload**: User writes `mediaUrl: "javascript:alert(1)"` or `data:image/png;base64,...` to `/portal_uploads/up-evil`. Expect `PERMISSION_DENIED`.
