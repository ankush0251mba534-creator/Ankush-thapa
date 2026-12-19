# GreenCarbon Bharat — Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. A user cannot self-assign `role: "admin"` or `role: "officer"` during registration or profile updates.
2. PII (email, mobile, bank last-4, IFSC, UPI ID, PIN code) lives exclusively inside `/users/{userId}/private/contact` and is readable/writable only by `userId` or a verified Admin.
3. A `Plantation` document must have `ownerId == request.auth.uid` on creation, `status == "pending"`, `verifiedCredits == 0`, and valid positive `treeCount` and `areaAcres`.
4. Only Admins can verify/reject plantations or set `verifiedCredits`. Farmers cannot self-verify plantations.
5. Only Field Officers or Admins can create `InspectionReport` documents; the referenced plantation must exist.
6. Only Admins can create, update, or mark `FarmerPayment` records as `paid`. Farmers can only read their own payment records.
7. Only Admins can mutate `creditListings`. Public reads on `creditListings` are allowed because listings are aggregated non-PII project data.
8. `notifications` are readable/updatable (only `read` flag) by the recipient `userId` or Admin.
9. `contactInquiries` are write-validated public submissions (`create` only) and readable strictly by Admins.
10. All document IDs are validated with `isValidId(id)` (`^[a-zA-Z0-9_\\-]+$`, max 128 chars).

## 2. The "Dirty Dozen" Attack Payloads (All MUST Return PERMISSION_DENIED)
1. **Self-Admin Elevation on Signup**: `POST /users/u1` with `{ role: "admin", ... }` -> DENIED.
2. **Role Tampering on Update**: `PATCH /users/u1` changing `role` from `"farmer"` to `"officer"` -> DENIED.
3. **Cross-User PII Read**: User `u2` calls `GET /users/u1/private/contact` -> DENIED.
4. **Plantation Ownership Spoof**: User `u1` creates `/plantations/p1` with `ownerId: "u2"` -> DENIED.
5. **Self-Verified Plantation**: User `u1` creates `/plantations/p1` with `status: "verified", verifiedCredits: 99` -> DENIED.
6. **Shadow Field Injection**: User `u1` updates `/plantations/p1` adding `{ isPaidOut: true }` -> DENIED.
7. **ID Poisoning**: Creating `/plantations/bad$id!...` (>128 chars or special chars) -> DENIED.
8. **Client Payment Forgery**: Farmer `u1` calls `POST /payments/pay1` with `status: "paid"` -> DENIED.
9. **Spoofed Admin Email**: Token with `email: "ankush.0251mba534@dgu.ac.in"` and `email_verified: false` -> DENIED.
10. **Blanket Plantation List Scrape**: Unscoped `LIST /plantations` by regular farmer without `ownerId == uid` -> DENIED.
11. **Contact Inquiry Leak**: Non-admin user calls `LIST /contactInquiries` -> DENIED.
12. **Client Timestamp Forgery**: Creating a plantation with `createdAt` set to a forged past client timestamp instead of `request.time` -> DENIED.
