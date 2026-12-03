# Roamly Security Specification

## 1. Data Invariants
1. All Firestore paths are denied by default unless explicitly permitted.
2. Users can only read, create, update, or delete their own `/users/{userId}` profile and `/users/{userId}/pins/{pinId}` documents (`request.auth.uid == userId` and `email_verified == true`).
3. A `PinnedPlace` cannot be created unless its parent `/users/{userId}` document exists (Master Gate), and `ownerId` must strictly match `request.auth.uid`.
4. All document IDs (`userId`, `pinId`) must pass `isValidId()` (`^[a-zA-Z0-9_\-]+$`, `size <= 128`).
5. No shadow/ghost fields are allowed (`keys().hasAll(...)` + `keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update).
6. `uid`, `ownerId`, and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
7. Coordinates and camera POV angles (`lat`, `lng`, `heading`, `pitch`, `zoom`) must be valid numbers within physical geographic/camera bounds.

## 2. The "Dirty Dozen" Adversarial Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read or write on `/users/{userId}/pins/{pinId}`.
2. Cross-user read (`get` or `list`) on `/users/{otherUid}/pins`.
3. Identity spoofing on create: `ownerId` set to another user's UID inside `/users/{myUid}/pins/{pinId}`.
4. Unverified email account attempting write (`email_verified == false`).
5. Orphaned pin write when `/users/{userId}` parent profile does not exist.
6. Shadow field injection on create: adding `isAdmin: true` or `role: "admin"` to `UserProfile` or `PinnedPlace`.
7. Shadow field injection on update: updating `title` along with an unallowed field.
8. Resource poisoning: `title` > 120 chars, `notes` > 1000 chars, or `pinId` > 128 chars or containing invalid characters (`../`).
9. Type poisoning: setting `lat` to a string `"40.7"` or `notes` to an array.
10. Out-of-bounds coordinates: `lat: 120` or `lng: -250` or `pitch: 180`.
11. Timestamp forgery: setting `createdAt` or `updatedAt` to a past/future client timestamp instead of `request.time`.
12. Immutable field mutation: attempting to alter `ownerId` or `createdAt` during an update.
