# MANASU — API Documentation

Base URL: `http://localhost:4000` (Production: configure `VITE_API_URL`)
WebSocket URL: `ws://localhost:4000/ws?token=<JWT>`

## Authentication (`/api/auth`)
- `POST /api/auth/register` — Register user/host/agency/bd with `scrypt` hashed password.
- `POST /api/auth/login` — Login via email, phone, or username; returns JWT + user profile.
- `POST /api/auth/otp/send` & `POST /api/auth/otp/verify` — Send & verify 6-digit OTP.
- `POST /api/auth/forgot-password` & `POST /api/auth/reset-password` — Password recovery flow.
- `GET /api/auth/me` — Get current authenticated user.
- `DELETE /api/auth/account` — Soft-delete user account.

## Profiles & Discovery
- `GET /api/profiles/me` & `PUT /api/profiles/me` — Read/update profile, bio, interests, languages, visibility.
- `GET /api/profiles/:id` — View user profile (respects `private` visibility & blocks).
- `GET /api/users/discover?q=&language=` — Search users by name, username, interests, language.
- `GET /api/hosts/discover?q=&language=` — Discover verified hosts.

## Connections, Chat & Feed
- `GET /api/friends`, `GET /api/friends/requests`, `POST /api/friends/request`, `POST /api/friends/respond`, `DELETE /api/friends/:friendId`
- `GET /api/safety/blocks`, `POST /api/safety/block`, `DELETE /api/safety/block/:targetUserId`, `POST /api/safety/report`
- `GET /api/conversations`, `POST /api/conversations`, `GET /api/conversations/:id/messages`, `POST /api/conversations/:id/messages`, `POST /api/conversations/:id/read`, `DELETE /api/messages/:id`
- `GET /api/posts`, `POST /api/posts`, `PUT /api/posts/:id`, `DELETE /api/posts/:id`, `POST /api/posts/:id/like`, `POST /api/posts/:id/comments`, `POST /api/posts/:id/save`
- `GET /api/notifications`, `POST /api/notifications/:id/read`, `POST /api/notifications/read-all`

## Financial Engine, Host, Agency/BD & CEO Admin
- `GET /api/rates` — Active rates (`₹11/min` video, `₹5/min` audio, `15%` agency commission) + audit logs.
- `POST /api/wallet/recharge` — Idempotent wallet recharge (`idempotencyKey` required).
- `POST /api/calls/settle` — Idempotent server-side call billing & immutable ledger entry.
- `GET /api/host/dashboard`, `PUT /api/host/status`, `POST /api/host/withdrawals` (Role: `host|ceo`).
- `GET /api/agency/dashboard` (Role: `agency|ceo`), `GET /api/bd/dashboard` (Role: `bd|ceo`).
- `GET /api/ceo/overview`, `PUT /api/ceo/users/:id/status`, `PUT /api/ceo/hosts/:id/verify`, `PUT /api/ceo/withdrawals/:id`, `PUT /api/ceo/reports/:id`, `PUT /api/ceo/rates` (Role: `ceo` only).
