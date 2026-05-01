# Security Specification - Ether Expense Tracker

## 1. Data Invariants
- An expense must always belong to a authenticated user (`userId`).
- Zero or negative amounts are forbidden.
- `createdAt` and `userId` are immutable after creation.
- Expenses can only be read, updated, or deleted by their owner.

## 2. The Dirty Dozen Payloads
1. **The Hijacker**: Create expense with someone else's `userId`.
2. **The Time Traveler**: Update `createdAt` to a backdated timestamp.
3. **The Infinite Spender**: Add an expense with a negative amount to artificially reduce totals.
4. **The Shadow Field**: Add `isVerified: true` or other admin fields to an expense.
5. **The Ghost Edit**: Update an expense owned by another user.
6. **The Mass Exposure**: Try to list all expenses without filtering by `userId` (should be blocked by query enforcer).
7. **The ID Poisoning**: Create an expense with a 2MB string as its ID.
8. **The Garbage Collector**: Update an expense and remove the `amount` field.
9. **The Identity Thief**: Change the `userId` of an existing expense to own it.
10. **The Spam Attack**: Create an expense with a 1MB string in the `name` field.
11. **The Invalid Category**: Create an expense with an empty category string.
12. **The Unverified Leap**: Create an expense with an unverified email account (if email verification is forced).

## 3. Test Runner (Draft)
- `test('The Hijacker')` -> `PERMISSION_DENIED`
- `test('The Ghost Edit')` -> `PERMISSION_DENIED`
- ... (All tests must pass in firestore.rules.test.ts)
