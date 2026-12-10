# MANASU — Testing Report

## Automated Backend End-to-End Suite (`backend/tests/e2e.test.js`)
Executed via `cd backend; npm test` (`node --test tests/e2e.test.js`) against an isolated SQLite database and live HTTP + WebSocket server:

1. **Registration, Login & Bad Credentials**: PASSED (`201` on register, `401` on invalid password).
2. **Protected Routes & RBAC**: PASSED (`401` unauthenticated, `403` for `user`/`agency`/`bd` on CEO endpoints, `200` for `ceo`).
3. **Profiles & Privacy Controls**: PASSED (`private` visibility hides bio from non-friends).
4. **Friend Requests & Notifications**: PASSED (`201` request, `409` duplicate prevention, `200` accept, friendship created).
5. **Real-Time WebSocket Chat & Block Enforcement**: PASSED (real-time WS delivery, DB persistence, `403` when blocked).
6. **Social Feed (Posts, Likes, Comments, Save)**: PASSED.
7. **Idempotent Wallet Recharge, Call Billing & CEO Rate Audit Log**: PASSED (duplicate `idempotencyKey` deduplicated, `2 min` video call billed at `₹22` gross / `₹3.30` 15% agency / `₹18.70` host net, host withdrawal min/max enforced, CEO rate update logged).
8. **Account Deletion**: PASSED (`DELETE /api/auth/account` invalidates subsequent `GET /api/auth/me` with `401`).

**Result**: 8/8 tests passed, 0 failures, 0 skipped.

## Frontend Build Verification
- Executed `cd frontend; npm run build` (`vite build`).
- Production bundle compiled with exit code `0`.
