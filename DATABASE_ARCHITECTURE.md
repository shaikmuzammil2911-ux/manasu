# MANASU — Database Architecture

## Overview
- **Production Schema**: `backend/migrations/001_init.sql` (PostgreSQL with UUIDs, foreign keys, `BIGINT` paise / `NUMERIC(12,2)` financial precision, indexes, and constraints).
- **Local Runtime Engine**: `backend/db.js` using Node.js built-in `node:sqlite` (`DatabaseSync`) with foreign keys enabled (`PRAGMA foreign_keys = ON`) and integer-paise/numeric precision.

## Core Tables
1. `users` — `id`, `email`, `phone`, `username`, `password_hash`, `role` (`user|host|agency|bd|ceo`), `status` (`active|suspended|deleted`), `email_verified`, `created_at`.
2. `user_profiles` — `user_id` (FK), `display_name`, `avatar_url`, `cover_url`, `dob`, `age_confirmed`, `gender`, `location`, `bio`, `interests`, `languages`, `visibility` (`public|private`).
3. `friend_requests` & `friendships` — deduplicated connection requests (`pending|accepted|rejected|cancelled`) and bidirectional friendships.
4. `conversations`, `conversation_members`, `messages` — 1-to-1 chat threads, `delivered_at`, `read_at`, `attachment_url`, `deleted_at`.
5. `posts`, `post_likes`, `post_comments`, `saved_posts` — social activity feed with cascading deletes.
6. `notifications` — persisted real-time alerts (`friend_request`, `friend_accepted`, `message`, `like`, `comment`, `call`, `system`).
7. `hosts`, `agencies`, `business_developers` — role-specific entities, verification status, online status, agency codes, BD region assignments.
8. `calls` — server-authoritative call sessions (`audio|video`, `started_at`, `ended_at`, `billable_minutes`, `applied_rate_inr`, `gross_charge_inr`, `agency_commission_inr`, `host_net_earning_inr`, `recording_enabled = 0`).
9. `financial_ledger` — **append-only immutable ledger** with `idempotency_key` (`UNIQUE`), `tx_type`, `account_role`, `account_id`, `amount_inr`, `server_timestamp`.
10. `withdrawals`, `reports`, `blocked_users`, `system_settings`, `audit_logs` — payout workflow, moderation, blocks, CEO rate configuration, and immutable audit trail.
