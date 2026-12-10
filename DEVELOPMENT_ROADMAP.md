# MANASU — Development Roadmap

## Phase 1: Audit & Database Foundation (Completed)
- Full audit of `frontend/` and `backend/`.
- Normalized PostgreSQL migration (`backend/migrations/001_init.sql`) and live SQLite relational schema (`backend/db.js`).

## Phase 2: Authentication, Security & RBAC (Completed)
- Registration, Login, OTP/Email verification, Forgot/Reset Password, Account Deletion.
- `crypto.scryptSync` password hashing, JWT Bearer auth, `helmet`, `express-rate-limit`, and strict role guards (`user`, `host`, `agency`, `bd`, `ceo`).

## Phase 3: Social Networking Core (Completed)
- **Profiles**: Bio, age confirmation, gender, location, interests, avatar, privacy (`public` / `private`), profile sharing.
- **Connections**: Discover, search, send/accept/reject/cancel friend requests, remove friends, mutual friends, block/unblock, report.
- **Real-Time Chat**: 1-to-1 conversations, WebSocket live delivery, timestamps, read receipts, typing indicators, emoji/image attachments, delete message/conversation, blocked-user enforcement.
- **Social Feed**: Create/edit/delete posts, image URL/caption, like/unlike, comment/delete comment, save/unsave posts.
- **Notifications**: Real-time WebSocket + persisted notifications for friend requests, messages, likes, comments, and call events.

## Phase 4: Four-Product Ecosystem & Financial Engine (Completed)
- **User App**: Auth, Discover Hosts, Language filter, Audio/Video Call sessions, Wallet/Recharge, Social Feed, Friends, Real-Time Chat, Notifications, Settings & Safety.
- **Host App**: KYC status, Online/Offline presence, Incoming/Active call handling, Earnings breakdown, Withdrawals with CEO min/max limits.
- **Agency & BD Portal**: Role-scoped host list, 15% commission statement + CSV export, payout requests, read-only BD dashboard (BD commission disabled/unset).
- **CEO Admin Dashboard**: Live DB KPIs, User/Host/Agency/BD approvals & suspensions, Calls Ledger, Finance & Payout approvals, Moderation resolution, Protected Rate Settings with immutable audit log.

## Phase 5: External Production Integrations (Pending Founder Credentials)
- **Agora RTC** (`AGORA_APP_ID`, `AGORA_APP_CERTIFICATE`) for production media streams.
- **OTP SMS Provider** (Twilio / MSG91) & **SMTP** for production OTP/email delivery.
- **Payment Gateway / Google Play Billing** after founder confirms distribution & billing model.
- **PostgreSQL Cloud** (`DATABASE_URL`) & **S3/Cloudflare R2** for media storage.
