-- Manasu PostgreSQL Database Schema
-- Immutable financial ledger, role-based access, rate audit history, and compliance

CREATE TABLE users (
  id UUID PRIMARY KEY,
  phone VARCHAR(20) UNIQUE NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  email VARCHAR(150),
  avatar_url TEXT,
  language VARCHAR(50) DEFAULT 'English',
  age_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  wallet_balance_paise BIGINT NOT NULL DEFAULT 0,
  is_premium BOOLEAN NOT NULL DEFAULT FALSE,
  status VARCHAR(20) NOT NULL DEFAULT 'active', -- active | suspended | deletion_requested
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE agencies (
  id UUID PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  agency_code VARCHAR(32) UNIQUE NOT NULL,
  owner_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending | approved | suspended | rejected
  bd_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE bds (
  id UUID PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  region VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending | approved | suspended
  -- BD commission is intentionally unset/disabled until CEO confirms percentage and base
  commission_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  commission_rate_bps INT DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE hosts (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  agency_id UUID REFERENCES agencies(id),
  display_name VARCHAR(100) NOT NULL,
  dob DATE NOT NULL,
  languages TEXT[] NOT NULL,
  bio TEXT,
  avatar_url TEXT,
  verification_status VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending | verified | rejected
  online_status VARCHAR(20) NOT NULL DEFAULT 'offline', -- online | busy | offline
  payout_eligible BOOLEAN NOT NULL DEFAULT FALSE,
  bank_account_masked VARCHAR(32),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE platform_rate_settings (
  id SERIAL PRIMARY KEY,
  video_rate_per_min_inr NUMERIC(10, 2) NOT NULL DEFAULT 11.00,
  audio_rate_per_min_inr NUMERIC(10, 2) NOT NULL DEFAULT 5.00,
  agency_commission_pct NUMERIC(5, 2) NOT NULL DEFAULT 15.00,
  bd_commission_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  bd_commission_pct NUMERIC(5, 2) DEFAULT NULL,
  min_withdrawal_inr NUMERIC(10, 2) NOT NULL DEFAULT 500.00,
  max_withdrawal_inr NUMERIC(10, 2) NOT NULL DEFAULT 25000.00,
  effective_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by VARCHAR(100) NOT NULL
);

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY,
  actor_id VARCHAR(100) NOT NULL,
  actor_role VARCHAR(30) NOT NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id VARCHAR(100) NOT NULL,
  previous_value JSONB,
  new_value JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE calls (
  id UUID PRIMARY KEY,
  caller_id UUID REFERENCES users(id) NOT NULL,
  host_id UUID REFERENCES hosts(id) NOT NULL,
  call_type VARCHAR(10) NOT NULL CHECK (call_type IN ('audio', 'video')),
  started_at TIMESTAMPTZ NOT NULL,
  ended_at TIMESTAMPTZ,
  billable_minutes INT NOT NULL DEFAULT 0,
  applied_rate_inr NUMERIC(10, 2) NOT NULL,
  gross_charge_inr NUMERIC(10, 2) NOT NULL DEFAULT 0,
  agency_commission_inr NUMERIC(10, 2) NOT NULL DEFAULT 0,
  host_net_earning_inr NUMERIC(10, 2) NOT NULL DEFAULT 0,
  recording_enabled BOOLEAN NOT NULL DEFAULT FALSE, -- No recording by default
  status VARCHAR(20) NOT NULL DEFAULT 'active' -- active | completed | disconnected
);

-- Immutable Ledger: append-only, never updated or deleted by agencies/BDs
CREATE TABLE financial_ledger (
  id UUID PRIMARY KEY,
  idempotency_key VARCHAR(120) UNIQUE NOT NULL,
  tx_type VARCHAR(40) NOT NULL, -- recharge | call_debit | host_earning | agency_commission | gift | withdrawal | refund
  account_role VARCHAR(20) NOT NULL, -- user | host | agency | platform
  account_id UUID NOT NULL,
  amount_inr NUMERIC(12, 2) NOT NULL,
  reference_id UUID,
  meta JSONB,
  server_timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE withdrawal_requests (
  id UUID PRIMARY KEY,
  requester_role VARCHAR(20) NOT NULL CHECK (requester_role IN ('host', 'agency')),
  requester_id UUID NOT NULL,
  amount_inr NUMERIC(12, 2) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending | approved | processing | paid | rejected
  reviewed_by VARCHAR(100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE moderation_reports (
  id UUID PRIMARY KEY,
  reporter_id UUID NOT NULL,
  target_id UUID NOT NULL,
  reason VARCHAR(120) NOT NULL,
  details TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'open', -- open | warning_issued | suspended | resolved | appeal
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
