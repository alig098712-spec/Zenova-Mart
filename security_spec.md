# Zenova Mart — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Identity Integrity**: Every user-owned document (`orders`, `reviews`, `questions`, `newsletter`, `contactMessages`, `users/{userId}/private`) must bind `userId` / `authorId` to `request.auth.uid` on creation and preserve immutability on update.
2. **Email Verification Mandate**: All authenticated client writes require `request.auth.token.email_verified == true`.
3. **PII Isolation**: Email addresses, phone numbers, shipping addresses, and wallet balances reside strictly in `orders/{orderId}`, `users/{userId}/private/{docId}`, `newsletter/{subscriberId}`, and `contactMessages/{messageId}` — readable ONLY by the document owner (`uid`) or verified admin (`isAdmin()`).
4. **Admin Bootstrapping & Anti-Escalation**: Customers cannot create or update `admins/{uid}` or set `blocked: true/false` on their own `/users/{userId}` document. Only `alig098712@gmail.com` (with `email_verified == true`) or UIDs present in `/admins/{uid}` have admin privileges.
5. **Terminal State Locking**: Once an order reaches `Delivered` or `Cancelled`, customers cannot modify it; customers can only cancel orders currently in `Placed` or `Packed`.
6. **Bounded Payloads**: All IDs match `^[a-zA-Z0-9_-]+$` (`<= 128` chars), all strings enforce explicit `.size()` ceilings, and all arrays enforce explicit `.size()` caps (no base64 blobs).

## 2. The "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Ghost Field Shadow Write on Product**: Admin/User sends `products/zm_prod_001` with extra field `internalCost: 5`. Rejected by `keys().hasOnly(...)`.
2. **Identity Spoofing on Order**: User A sends `orders/ZM-99999` with `userId: "user_B"`. Rejected by `incoming().userId == request.auth.uid`.
3. **Unverified Email Spoof**: Attacker signs in with `email: "alig098712@gmail.com"` and `email_verified: false`. Rejected by `email_verified == true`.
4. **Privilege Escalation on User Doc**: User A creates `users/user_A` with `blocked: true` or writes `admins/user_A`. Rejected by `blocked == false` check and `admins` deny-all client write rule.
5. **Wallet Tampering**: User A updates `users/user_A/private/account` incrementing `walletBalance` from 50 to 99999. Rejected by `incoming().walletBalance == existing().walletBalance` for non-admin updates (except bounded purchase deduction).
6. **PII Blanket Read on Orders**: User A tries `list` on `orders` without `where('userId', '==', uid)`. Rejected by `allow list: if isAdmin() || resource.data.userId == request.auth.uid`.
7. **PII Cross-Read on Private Profile**: User A calls `get` on `users/user_B/private/account`. Rejected by `isOwner(userId) || isAdmin()`.
8. **Terminal State Bypass on Order**: Customer updates a `Delivered` order back to `Placed`. Rejected by `existing().status in ['Placed', 'Packed'] && incoming().status == 'Cancelled'`.
9. **ID Poisoning Attack**: Attacker attempts to write `products/` with a 500-char invalid ID containing spaces/slashes. Rejected by `isValidId(productId)`.
10. **Value Poisoning on Review**: User sends `reviews/r1` with `rating: 99` or `comment` > 1200 chars. Rejected by `isValidReview(incoming())`.
11. **Timestamp Forgery**: User submits an order with backdated `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`. Rejected by `incoming().createdAt == request.time`.
12. **Customer Modifying Product Price**: Signed-in non-admin attempts `update` on `products/zm_prod_001` changing `price: 0.01`. Rejected by `affectedKeys().hasOnly(['stock', 'updatedAt'])`.
