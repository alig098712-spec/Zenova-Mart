// Security Rules Test Specification (Dirty Dozen Verification)
// Designed for @firebase/rules-unit-testing against firestore.rules

export const DIRTY_DOZEN_CASES = [
  { name: '1. Ghost field shadow write on product', collection: 'products', op: 'create', expect: 'PERMISSION_DENIED' },
  { name: '2. Identity spoofing on order creation', collection: 'orders', op: 'create', expect: 'PERMISSION_DENIED' },
  { name: '3. Unverified email admin spoof', collection: 'products', op: 'create', expect: 'PERMISSION_DENIED' },
  { name: '4. User privilege escalation via admins/uid or blocked flag', collection: 'users', op: 'create', expect: 'PERMISSION_DENIED' },
  { name: '5. Wallet balance inflation', collection: 'users/uid/private', op: 'update', expect: 'PERMISSION_DENIED' },
  { name: '6. Blanket list query on orders without userId filter', collection: 'orders', op: 'list', expect: 'PERMISSION_DENIED' },
  { name: '7. Cross-user PII read on private profile', collection: 'users/other/private', op: 'get', expect: 'PERMISSION_DENIED' },
  { name: '8. Terminal state bypass on Delivered order', collection: 'orders', op: 'update', expect: 'PERMISSION_DENIED' },
  { name: '9. Invalid ID poisoning', collection: 'products', op: 'create', expect: 'PERMISSION_DENIED' },
  { name: '10. Out-of-range rating value poisoning on review', collection: 'reviews', op: 'create', expect: 'PERMISSION_DENIED' },
  { name: '11. Backdated client timestamp forgery on order', collection: 'orders', op: 'create', expect: 'PERMISSION_DENIED' },
  { name: '12. Customer modifying product price', collection: 'products', op: 'update', expect: 'PERMISSION_DENIED' },
] as const;
