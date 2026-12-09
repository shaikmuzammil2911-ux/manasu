# Manasu — Connect • Chat • Make Friends

Full-stack implementation of the **Manasu** platform per the UI/UX & Developer Handoff Brief:

- **User App (Mobile-First)**: 2.5s auto-advancing Splash Screen (no status-bar/battery/Wi-Fi clutter), Onboarding, Social/Phone Login, OTP Verification, Profile Setup, Discover/Home, Host Profile, Audio Call (₹5/min), Video Call (₹11/min), Video Ranks, Wallet & Go Premium, History, Settings/Safety, and Refer Page.
- **Host App (Mobile-First)**: Online/Offline toggle, KYC verification status, Incoming Call, Active Call (server-calculated earnings), Daily/Weekly/Monthly Earnings with 15% Agency Commission breakdown, Withdrawals with CEO min/max rules, and Help & Safety.
- **Agency / BD Portal (Responsive Web)**: Agency host list, eligible minutes, 15% commission statement with CSV export, payout requests, and read-only BD dashboard (BD commission disabled/unset until CEO confirmation).
- **CEO Admin Dashboard (Responsive Web)**: Founder overview, Users & Hosts management, Agencies & BDs, Calls Ledger (no recording by default), Finance & Payout approvals, Moderation queue, and Protected Rate Settings with immutable audit log.
- **Backend API & PostgreSQL Schema**: Express REST API (`backend/server.js`) with idempotent call settlement and PostgreSQL schema (`backend/schema.sql`).

## Local Setup

### 1. Backend
```bash
cd backend
npm install
npm start
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
