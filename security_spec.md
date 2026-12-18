# Security Specification — AMN Soluções Integradas (Firestore Rules & RBAC)

## 1. Data Invariants

1. **Public vs Private Isolation**: Visitors can read only published public entities (`site_content`, published `services` / `projects`, active `socials`, visible `pages`, `media`, `public_seo`) and can only `create` new `contact_messages` with forced initial state (`status == 'nova'`, `internalNote == ''`).
2. **PII & Admin Isolation**: `contact_messages`, `settings`, `users`, `invites`, and `system` documents are strictly inaccessible to unauthenticated visitors or unauthorized signed-in accounts.
3. **Zero Client-Claim Trust**: Admin and Editor privileges (`ADMIN`, `EDITOR`) are verified solely through server-trusted verified email (`request.auth.token.email_verified == true`) checked against `users/{uid}`, `invites/{email}`, or the bootstrapped owner account—never from client payloads or custom JWT claims alone.
4. **No Role Self-Escalation**: Non-admin users cannot create or update `users/{uid}` to elevate `role` or `active`, and all document mutations validate strict key allowlists (`hasAll` + `hasOnly` + `affectedKeys().hasOnly(...)`), types, length limits, and `request.time` timestamps.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)

1. Unauthenticated `list` on `/contact_messages` (PII scraping).
2. Unauthenticated `get` on `/users/{uid}` or `/settings/general`.
3. Visitor `create` on `/contact_messages` with pre-forged `status: "respondida"` or `internalNote: "hacked"`.
4. Visitor `create` on `/contact_messages` with shadow field `{ isAdmin: true }`.
5. Visitor `create` on `/contact_messages` with spoofed past `createdAt` (violating `request.time`).
6. Visitor `create` on `/contact_messages` with 2KB junk document ID (ID poisoning guard).
7. Non-admin authenticated user with `email_verified: false` attempting `get` on `/invites/{email}` (Email spoofing).
8. Non-invited authenticated Google user attempting to self-create `/users/{uid}` with `role: "ADMIN"`.
9. Active `EDITOR` attempting `update` on `/users/{uid}` to promote themselves to `ADMIN`.
10. Active `EDITOR` attempting `create` or `delete` on `/invites/{email}` (RBAC escalation).
11. Staff user attempting shadow field update on `/services/{id}` (`{ secretFlag: true }`).
12. Visitor attempting `update` or `delete` on `/site_content/company`, `/services/{id}`, or `/projects/{id}`.
