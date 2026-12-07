# Security Specification — 2D RPG Student Exhibition Gallery

## 1. Data Invariants
1. **Gallery Settings Integrity**: Only verified teacher admins (`isAdmin()`) may create or modify `/gallerySettings/{settingId}`. Public visitors may only read published settings (`existing().published == true`).
2. **Booth Ownership & Validation**: Only verified teacher admins may create, edit, or delete `/booths/{boothId}` documents. `createdBy` and `createdAt` are immutable after creation, and `updatedAt` must equal `request.time`.
3. **Atomic Verified Likes**: Only verified signed-in users (`request.auth.token.email_verified == true`) may like a published booth, and only via an atomic batch that simultaneously creates `/booths/{boothId}/likes/{uid}` and increments `likesCount` by exactly `+1` on `/booths/{boothId}` (verified via `existsAfter` / `getAfter`).
4. **No Self-Assigned Roles**: Regular users cannot create, modify, or list `/admins/{userId}` documents or escalate privileges.
5. **Bounded Fields & Valid IDs**: All document IDs must match `^[a-zA-Z0-9_\-]+$` (max 128 chars), every string enforces explicit `size()` bounds, `tools` array is capped at 8 items, and `imageUrl` must be empty or start with `https://`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return `PERMISSION_DENIED`)

1. **Unauthenticated Booth Creation** (`POST /booths/booth-99` with `auth = null`): Attempts to create a booth without signing in.
2. **Non-Admin Booth Creation** (`POST /booths/booth-99` as verified non-admin user): Attempts to add a student booth without admin role.
3. **Spoofed Unverified Admin Email** (`POST /gallerySettings/main` with `email = "tuddown43845@gmail.com"`, `email_verified = false`): Attempts email spoofing without verification.
4. **Shadow Ghost Field Injection** (`PUT /booths/booth-1` by admin adding extra field `isFeatured: true`): Violates `hasOnly()` key schema.
5. **Self-Assigned Admin Escalation** (`POST /admins/{uid}` by non-admin user with `role: "teacher_admin"`): Attempts privilege escalation.
6. **Immutable Field Tampering** (`PATCH /booths/booth-1` changing `createdBy` or `createdAt`): Violates immortal field invariant.
7. **Client-Forged Timestamp** (`POST /booths/booth-10` with client-supplied `createdAt != request.time`): Violates temporal integrity.
8. **Non-Atomic Like Inflation** (`PATCH /booths/booth-1` by regular user incrementing `likesCount` by `+1` without creating `/booths/booth-1/likes/{uid}`): Violates `existsAfter` atomicity guarantee.
9. **Multi-Increment Like Cheat** (`PATCH /booths/booth-1` incrementing `likesCount` by `+50` in one batch): Violates `existing().likesCount + 1`.
10. **Orphaned Like Without Parent Update** (`POST /booths/booth-1/likes/{uid}` without incrementing parent `likesCount`): Violates `getAfter` parent consistency.
11. **Value & Size Poisoning** (`PUT /booths/booth-1` with `description` of 5,000 chars or `imageUrl: "javascript:alert(1)"`): Violates `isValidBooth()` length and HTTPS pattern guards.
12. **ID Poisoning & Draft Scraping** (`GET /booths/invalid..id$$` or unauthenticated `LIST /booths` without `published == true`): Violates `isValidId()` and secure `allow list` resource filtering.
