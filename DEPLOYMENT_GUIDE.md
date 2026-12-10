# MANASU — Deployment Guide & Required Credentials

## 1. Frontend (Vercel)
- Root Directory: `frontend`
- Build Command: `npm run build`
- Output Directory: `dist`
- Environment Variable:
  - `VITE_API_URL=https://your-manasu-api-domain.com`

## 2. Backend (Node.js API + WebSocket Server)
- Root Directory: `backend`
- Start Command: `npm start`
- Database Migration (PostgreSQL): run `backend/migrations/001_init.sql`
- Local/Staging Zero-Config Mode: uses built-in `node:sqlite` (`MANASU_DB_PATH`).

## 3. Environment Variables Required From Project Owner
To enable external production providers (replacing dev/sandbox defaults):
1. `JWT_SECRET` — Strong random 64-char secret for signing JWT tokens.
2. `DATABASE_URL` — Production PostgreSQL connection string (Supabase / Neon / RDS).
3. `AGORA_APP_ID` & `AGORA_APP_CERTIFICATE` — Real-time audio/video media streams.
4. `TWILIO_ACCOUNT_SID` / `MSG91_AUTH_KEY` — Production SMS OTP delivery.
5. `FIREBASE_SERVICE_ACCOUNT_JSON` — Firebase Cloud Messaging push notifications.
6. `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` (or Google Play Billing service account) — After founder confirms payment/Play distribution model.
7. `S3_BUCKET` / `R2_BUCKET` credentials — Encrypted profile & KYC document storage.

## 4. Open Founder Policy Confirmations
1. Confirm whether the 15% agency commission is deducted from host earnings or paid separately by the company.
2. Confirm BD commission percentage and calculation base (currently disabled/unset).
3. Confirm partial-minute billing, free seconds/grace period, and gift conversion rules.
4. Confirm Google Play Billing vs external payment model.
