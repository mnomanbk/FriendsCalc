# Security Spec

## Data Invariants
1. A user can only modify their own profile, except for the `username` field after creation (immutable).
2. A friendship links two users. Only users whose IDs are in the `uids` array can read/write the friendship. `status` must be valid.
3. A bill can only be created by someone in the `participantIds` list. `participantIds` must be bounded (<50).
4. Bill `totalAmount` must be > 0.
5. Queries for friendships must use `array-contains` on `uids`. Queries for bills must use `array-contains` on `participantIds` or equality on `createdByUid`/`payerUid`.

## The "Dirty Dozen" Payloads
1. User tries to create account under another user's UID.
2. User tries to update someone else's profile.
3. User tries to read private info of others (N/A, no fully private info, but should enforce only signed-in reads).
4. User tries to change `createdAt` on their profile.
5. User tries to create friendship with themselves.
6. User tries to accept a friendship they didn't receive.
7. User tries to update friendship where they are not in `uids`.
8. User creates a bill but doesn't include themselves in `participantIds`.
9. User creates a bill with 1000 participants (Resource poisoning).
10. User creates bill with negative `totalAmount`.
11. User deletes a bill they didn't create.
12. User modifies bill `shares` without being the creator/payer.

## Tests
Testing will be strictly performed via ESLint validation and visual Red Team audit on the rules logic.
