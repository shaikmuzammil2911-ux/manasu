# MANASU — Project Audit

## 1. Existing Stack & Structure
- **Frontend (`frontend/`)**: React 19 + Vite 6 + Tailwind CSS v4 + Framer Motion + Lucide Icons. Deployed to Vercel (`https://frontend-fawn-eta-72.vercel.app/`).
- **Backend (`backend/`)**: Node.js + Express (`server.js`) with a basic in-memory seed store and `schema.sql`.
- **Flutter Android Apps**: Not present yet; Flutter SDK is not installed in the current build environment. The mobile User & Host experiences are currently delivered via responsive mobile-first React apps (`UserApp.jsx`, `HostApp.jsx`).

## 2. Gaps Identified During Audit
1. **Frontend-to-Backend Disconnect**: `frontend/src/App.jsx` held state in React memory (`mockData.js`) without calling `backend/server.js`. Refreshing the page lost newly created calls, withdrawals, reports, and rate changes.
2. **Authentication & Security**: No real registration, password hashing, JWT session management, protected routes, RBAC enforcement, rate limiting, or account deletion persistence.
3. **Social Networking Features**: Missing persistent user profiles, friend requests/connections, real-time 1-to-1 chat, social feed (posts, likes, comments, bookmarks), and real-time notifications.
4. **Database Persistence**: `backend/server.js` used an in-memory object instead of a persistent relational database.
5. **Real-Time Signaling**: Missing WebSocket server for live chat, typing indicators, online/offline host status, incoming call signaling, and notifications.
6. **Testing**: No automated end-to-end test suite verifying auth, RBAC, ledger idempotency, connections, chat, feed, and moderation.

## 3. Remediation Plan
- Upgrade `backend/` with **SQLite (`node:sqlite`)** for zero-config relational persistence + normalized **PostgreSQL** migrations (`backend/migrations/001_init.sql`).
- Implement `scrypt` password hashing, JWT sessions, RBAC (`user`, `host`, `agency`, `bd`, `ceo`), `helmet`, and `express-rate-limit`.
- Implement **WebSocket** (`ws`) real-time server for chat, presence, notifications, and call signaling.
- Wire all 4 frontend products (`UserApp`, `HostApp`, `AgencyBdPortal`, `CeoAdminDashboard`) to real REST + WebSocket APIs via `frontend/src/api/client.js`.
- Run automated end-to-end tests covering all workflows and document results in `TESTING_REPORT.md`.
