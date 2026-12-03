# Security Specification — Grow My Words (Phase 0 TDD)

## 1. Data Invariants
1. **Identity Ownership**: A `users/{userId}` document can only be created, read, or updated by the authenticated, email-verified user whose `request.auth.uid == userId` (the verified teacher may read profiles).
2. **Record Ownership & Immutability**: A `records/{recordId}` document can only be created by an authenticated, email-verified user where `incoming().userId == request.auth.uid` and `incoming().createdAt == request.time`. Once saved, writing records cannot be modified or deleted by students or teachers (Teacher View is strictly read-only).
3. **Teacher Read-Only Scope**: Only the verified teacher email (`wjstmddnr12378@gmail.com` with `request.auth.token.email_verified == true`) can read/list all students' `records`. Students can only read/list records where `resource.data.userId == request.auth.uid`.
4. **No PII Leaks or Shadow Fields**: Every document write validates exact allowed/required keys (`hasAll` + `hasOnly`), strict types, integer bounds (`level` 1–3, `hintsUsed` 0–3), string length caps, regex ID guards, and server timestamps (`request.time`).

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Read**: Anonymous client attempts `get /records/rec1`.
2. **Cross-Student Record Read**: Student B (`uid: "studentB"`) attempts `get /records/rec_of_studentA`.
3. **Student Blanket List Scrape**: Student B runs `list /records` without filtering to `userId == "studentB"`.
4. **Spoofed Teacher Email (Unverified)**: Attacker with `email: "wjstmddnr12378@gmail.com"` and `email_verified: false` attempts `list /records`.
5. **Identity Spoofing on Create**: Student A creates `/records/rec2` with `{ userId: "studentB", ... }`.
6. **Shadow Field Injection**: Student A creates `/records/rec3` with an extra key `{ isTeacher: true }`.
7. **Resource Exhaustion / Payload Poisoning**: Student A creates `/records/rec4` with a 5,000-character `firstDraft` (> 3000 max).
8. **ID Poisoning**: Student A creates `/records/bad$id!!with..invalid..chars` (fails `isValidId`).
9. **Client Timestamp Forgery**: Student A creates `/records/rec5` with a forged `createdAt` not equal to `request.time`.
10. **Out-of-Bounds Level Manipulation**: Student A updates `/users/studentA` setting `currentLevel: 99`.
11. **Record Tampering After Save**: Student A or Teacher attempts `update /records/rec1` to alter `hintsUsed: 0` or `finalText`.
12. **Teacher Write Attempt**: Verified teacher attempts `delete /records/rec1` (Teacher View must be strictly read-only).
