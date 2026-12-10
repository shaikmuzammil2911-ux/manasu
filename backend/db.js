import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import { DatabaseSync } from 'node:sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  const [salt, keyHex] = String(storedHash || '').split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function createDatabase(dbPath = process.env.MANASU_DB_PATH || path.join(__dirname, 'manasu.sqlite')) {
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA journal_mode = WAL;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE,
      phone TEXT UNIQUE,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('user', 'host', 'agency', 'bd', 'ceo')),
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'deleted')),
      email_verified INTEGER NOT NULL DEFAULT 0,
      is_premium INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_profiles (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      display_name TEXT NOT NULL,
      avatar_url TEXT,
      cover_url TEXT,
      dob TEXT,
      age_confirmed INTEGER NOT NULL DEFAULT 0,
      gender TEXT DEFAULT '',
      location TEXT DEFAULT '',
      bio TEXT DEFAULT '',
      interests TEXT NOT NULL DEFAULT '[]',
      languages TEXT NOT NULL DEFAULT '["English"]',
      distance TEXT DEFAULT '2 km away',
      visibility TEXT NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'private')),
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS agencies (
      id TEXT PRIMARY KEY,
      owner_user_id TEXT REFERENCES users(id),
      name TEXT NOT NULL,
      agency_code TEXT UNIQUE NOT NULL,
      owner_name TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS business_developers (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id),
      name TEXT NOT NULL,
      region TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      commission_enabled INTEGER NOT NULL DEFAULT 0,
      commission_rate_pct REAL DEFAULT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bd_agency_assignments (
      bd_id TEXT REFERENCES business_developers(id) ON DELETE CASCADE,
      agency_id TEXT REFERENCES agencies(id) ON DELETE CASCADE,
      PRIMARY KEY (bd_id, agency_id)
    );

    CREATE TABLE IF NOT EXISTS hosts (
      id TEXT PRIMARY KEY,
      user_id TEXT UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      agency_id TEXT REFERENCES agencies(id),
      verification_status TEXT NOT NULL DEFAULT 'pending',
      online_status TEXT NOT NULL DEFAULT 'offline',
      payout_eligible INTEGER NOT NULL DEFAULT 0,
      bank_account_masked TEXT,
      video_min_today INTEGER NOT NULL DEFAULT 0,
      audio_min_today INTEGER NOT NULL DEFAULT 0,
      gifts_today_inr REAL NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS otp_codes (
      id TEXT PRIMARY KEY,
      target TEXT NOT NULL,
      code TEXT NOT NULL,
      purpose TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      used INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS friend_requests (
      id TEXT PRIMARY KEY,
      sender_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      receiver_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL,
      UNIQUE (sender_id, receiver_id)
    );

    CREATE TABLE IF NOT EXISTS friendships (
      user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      friend_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL,
      PRIMARY KEY (user_id, friend_id)
    );

    CREATE TABLE IF NOT EXISTS blocked_users (
      blocker_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      blocked_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL,
      PRIMARY KEY (blocker_id, blocked_id)
    );

    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS conversation_members (
      conversation_id TEXT REFERENCES conversations(id) ON DELETE CASCADE,
      user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      PRIMARY KEY (conversation_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT REFERENCES conversations(id) ON DELETE CASCADE,
      sender_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      body TEXT NOT NULL,
      attachment_url TEXT,
      delivered_at TEXT NOT NULL,
      read_at TEXT,
      deleted_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS posts (
      id TEXT PRIMARY KEY,
      author_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      caption TEXT NOT NULL,
      image_url TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS post_likes (
      post_id TEXT REFERENCES posts(id) ON DELETE CASCADE,
      user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL,
      PRIMARY KEY (post_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS post_comments (
      id TEXT PRIMARY KEY,
      post_id TEXT REFERENCES posts(id) ON DELETE CASCADE,
      user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS saved_posts (
      post_id TEXT REFERENCES posts(id) ON DELETE CASCADE,
      user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL,
      PRIMARY KEY (post_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS wallets (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      balance_paise INTEGER NOT NULL DEFAULT 0 CHECK (balance_paise >= 0)
    );

    CREATE TABLE IF NOT EXISTS calls (
      id TEXT PRIMARY KEY,
      caller_id TEXT REFERENCES users(id) NOT NULL,
      host_id TEXT REFERENCES hosts(id) NOT NULL,
      call_type TEXT NOT NULL CHECK (call_type IN ('audio', 'video')),
      started_at TEXT NOT NULL,
      ended_at TEXT,
      billable_minutes INTEGER NOT NULL DEFAULT 0,
      applied_rate_inr REAL NOT NULL,
      gross_charge_inr REAL NOT NULL DEFAULT 0,
      agency_commission_inr REAL NOT NULL DEFAULT 0,
      host_net_earning_inr REAL NOT NULL DEFAULT 0,
      recording_enabled INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'active'
    );

    CREATE TABLE IF NOT EXISTS financial_ledger (
      id TEXT PRIMARY KEY,
      idempotency_key TEXT UNIQUE NOT NULL,
      tx_type TEXT NOT NULL,
      account_role TEXT NOT NULL,
      account_id TEXT NOT NULL,
      amount_inr REAL NOT NULL,
      reference_id TEXT,
      meta TEXT,
      server_timestamp TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS withdrawals (
      id TEXT PRIMARY KEY,
      requester_role TEXT NOT NULL,
      requester_id TEXT NOT NULL,
      requester_name TEXT NOT NULL,
      amount_inr REAL NOT NULL,
      bank_masked TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      reviewed_by TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      reporter_id TEXT,
      reporter_name TEXT,
      target_id TEXT,
      target_label TEXT NOT NULL,
      reason TEXT NOT NULL,
      details TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'open',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS system_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      video_rate_per_min REAL NOT NULL DEFAULT 11,
      audio_rate_per_min REAL NOT NULL DEFAULT 5,
      agency_commission_pct REAL NOT NULL DEFAULT 15,
      bd_commission_enabled INTEGER NOT NULL DEFAULT 0,
      bd_commission_pct REAL DEFAULT NULL,
      min_withdrawal_inr REAL NOT NULL DEFAULT 500,
      max_withdrawal_inr REAL NOT NULL DEFAULT 25000,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor_id TEXT,
      actor_name TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      action TEXT NOT NULL,
      previous_value TEXT,
      new_value TEXT,
      created_at TEXT NOT NULL
    );
  `);

  seedInitialData(db);
  return db;
}

function seedInitialData(db) {
  const existingUser = db.prepare('SELECT id FROM users LIMIT 1').get();
  if (existingUser) return;

  const now = new Date().toISOString();
  const demoPass = hashPassword('Manasu@2026');

  // Seed System Settings (initial values per PDF brief)
  db.prepare(`
    INSERT INTO system_settings (id, video_rate_per_min, audio_rate_per_min, agency_commission_pct, bd_commission_enabled, bd_commission_pct, min_withdrawal_inr, max_withdrawal_inr, updated_at)
    VALUES (1, 11, 5, 15, 0, NULL, 500, 25000, ?)
  `).run(now);

  db.prepare(`
    INSERT INTO audit_logs (id, actor_id, actor_name, actor_role, action, previous_value, new_value, created_at)
    VALUES (?, ?, ?, ?, ?, NULL, ?, ?)
  `).run(
    'aud-init',
    'user-ceo',
    'Koteswarao Gaddam (CEO)',
    'ceo',
    'INITIAL_RATE_CONFIG',
    JSON.stringify({ videoRatePerMin: 11, audioRatePerMin: 5, agencyCommissionPct: 15, bdCommissionEnabled: false }),
    now
  );

  // Users across all 5 roles
  const insertUser = db.prepare(`
    INSERT INTO users (id, email, phone, username, password_hash, role, status, email_verified, is_premium, created_at)
    VALUES (?, ?, ?, ?, ?, ?, 'active', 1, ?, ?)
  `);

  const insertProfile = db.prepare(`
    INSERT INTO user_profiles (user_id, display_name, avatar_url, bio, interests, languages, distance, age_confirmed, location, visibility, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, 'public', ?)
  `);

  const insertWallet = db.prepare(`INSERT INTO wallets (user_id, balance_paise) VALUES (?, ?)`);

  // 1. CEO
  insertUser.run('user-ceo', 'ceo@manasu.app', '+919000000001', 'ceo_manasu', demoPass, 'ceo', 1, now);
  insertProfile.run('user-ceo', 'Koteswarao Gaddam', 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80', 'Founder & CEO at Manasu', '["Leadership","Product"]', '["English","Telugu"]', 'HQ', 'Hyderabad', now);
  insertWallet.run('user-ceo', 0);

  // 2. Primary User
  insertUser.run('user-1', 'muzammilshaik826@gmail.com', '+919876543210', 'muzammil', demoPass, 'user', 0, now);
  insertProfile.run('user-1', 'Shaik Muzammil', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80', 'Exploring new friendships & conversations on Manasu.', '["Music","Tech","Travel"]', '["English","Hindi","Telugu"]', '1 km away', 'Hyderabad', now);
  insertWallet.run('user-1', 15000); // ₹150.00

  // 3. Agency Owner
  insertUser.run('user-agency-1', 'agency@starlight.app', '+919000000002', 'starlight_agency', demoPass, 'agency', 0, now);
  insertProfile.run('user-agency-1', 'Vikram Rao', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80', 'Starlight Talent Agency Partner', '["Talent Management"]', '["English","Telugu"]', 'HQ', 'Hyderabad', now);
  insertWallet.run('user-agency-1', 0);

  // 4. BD User
  insertUser.run('user-bd-1', 'bd@manasu.app', '+919000000003', 'kiran_bd', demoPass, 'bd', 0, now);
  insertProfile.run('user-bd-1', 'Kiran Deshmukh', 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80', 'Regional BD Lead - South India', '["Growth","Partnerships"]', '["English","Telugu","Hindi"]', 'HQ', 'Bengaluru', now);
  insertWallet.run('user-bd-1', 0);

  // Agencies & BDs
  db.prepare(`INSERT INTO agencies (id, owner_user_id, name, agency_code, owner_name, status, created_at) VALUES (?, ?, ?, ?, ?, 'approved', ?)`).run('ag-1', 'user-agency-1', 'Starlight Talent Agency', 'MANASU-AG-104', 'Vikram Rao', now);
  db.prepare(`INSERT INTO agencies (id, owner_user_id, name, agency_code, owner_name, status, created_at) VALUES (?, ?, ?, ?, ?, 'approved', ?)`).run('ag-2', null, 'Aura Creators Hub', 'MANASU-AG-209', 'Ananya Verma', now);

  db.prepare(`INSERT INTO business_developers (id, user_id, name, region, status, commission_enabled, commission_rate_pct, created_at) VALUES (?, ?, ?, ?, 'approved', 0, NULL, ?)`).run('bd-1', 'user-bd-1', 'Kiran Deshmukh', 'South India', now);
  db.prepare(`INSERT INTO business_developers (id, user_id, name, region, status, commission_enabled, commission_rate_pct, created_at) VALUES (?, ?, ?, ?, 'pending', 0, NULL, ?)`).run('bd-2', null, 'Pooja Nair', 'West India', now);
  db.prepare(`INSERT INTO bd_agency_assignments (bd_id, agency_id) VALUES ('bd-1', 'ag-1')`).run();

  // 5. Hosts
  const seedHosts = [
    {
      hostId: 'host-1', userId: 'user-host-1', username: 'sravani', email: 'sravani@manasu.app', phone: '+919111111101',
      name: 'Sravani', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=480&q=80',
      bio: 'Friendly listener & music lover. Always happy to talk about movies, travel, and life.',
      langs: ['Telugu', 'English', 'Hindi'], dist: '2 km away', agencyId: 'ag-1', status: 'online', vMin: 112, aMin: 64, gifts: 240
    },
    {
      hostId: 'host-2', userId: 'user-host-2', username: 'jenifer', email: 'jenifer@manasu.app', phone: '+919111111102',
      name: 'Jenifer', avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=480&q=80',
      bio: 'Warm conversations, positive vibes, and career chats.',
      langs: ['English', 'Tamil', 'Malayalam'], dist: '2 km away', agencyId: 'ag-1', status: 'online', vMin: 85, aMin: 120, gifts: 180
    },
    {
      hostId: 'host-3', userId: 'user-host-3', username: 'riyan', email: 'riyan@manasu.app', phone: '+919111111103',
      name: 'Riyan', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=480&q=80',
      bio: 'Tech enthusiast, fitness buff, and late-night conversation host.',
      langs: ['Hindi', 'English', 'Kannada'], dist: '3 km away', agencyId: 'ag-1', status: 'online', vMin: 60, aMin: 90, gifts: 120
    },
    {
      hostId: 'host-4', userId: 'user-host-4', username: 'maya', email: 'maya@manasu.app', phone: '+919111111104',
      name: 'Maya', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=480&q=80',
      bio: 'Storyteller & foodie. Let us make friends and share laughs!',
      langs: ['Hindi', 'Marathi', 'Bengali', 'English'], dist: '5 km away', agencyId: 'ag-2', status: 'busy', vMin: 140, aMin: 45, gifts: 350
    },
    {
      hostId: 'host-5', userId: 'user-host-5', username: 'ananya', email: 'ananya@manasu.app', phone: '+919111111105',
      name: 'Ananya', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=480&q=80',
      bio: 'Music, travel stories, and chill evening conversations.',
      langs: ['Kannada', 'Telugu', 'Tamil'], dist: '4 km away', agencyId: 'ag-2', status: 'online', vMin: 72, aMin: 55, gifts: 150
    }
  ];

  const insertHost = db.prepare(`
    INSERT INTO hosts (id, user_id, agency_id, verification_status, online_status, payout_eligible, bank_account_masked, video_min_today, audio_min_today, gifts_today_inr, created_at)
    VALUES (?, ?, ?, 'verified', ?, 1, 'HDFC •••• 4821', ?, ?, ?, ?)
  `);

  for (const h of seedHosts) {
    insertUser.run(h.userId, h.email, h.phone, h.username, demoPass, 'host', 0, now);
    insertProfile.run(h.userId, h.name, h.avatar, h.bio, '["Music","Movies","Friends"]', JSON.stringify(h.langs), h.dist, 'India', now);
    insertWallet.run(h.userId, 50000);
    insertHost.run(h.hostId, h.userId, h.agencyId, h.status, h.vMin, h.aMin, h.gifts, now);
  }

  // Initial Calls & Ledger
  db.prepare(`
    INSERT INTO calls (id, caller_id, host_id, call_type, started_at, ended_at, billable_minutes, applied_rate_inr, gross_charge_inr, agency_commission_inr, host_net_earning_inr, recording_enabled, status)
    VALUES ('CALL-9041', 'user-1', 'host-1', 'video', ?, ?, 8, 11, 88, 13.2, 74.8, 0, 'completed')
  `).run(now, now);
  db.prepare(`
    INSERT INTO calls (id, caller_id, host_id, call_type, started_at, ended_at, billable_minutes, applied_rate_inr, gross_charge_inr, agency_commission_inr, host_net_earning_inr, recording_enabled, status)
    VALUES ('CALL-9042', 'user-1', 'host-2', 'audio', ?, ?, 10, 5, 50, 7.5, 42.5, 0, 'completed')
  `).run(now, now);

  db.prepare(`
    INSERT INTO financial_ledger (id, idempotency_key, tx_type, account_role, account_id, amount_inr, reference_id, meta, server_timestamp)
    VALUES ('tx-seed-1', 'seed-recharge-1001', 'recharge', 'user', 'user-1', 150, 'RCG-1001', '{"method":"UPI"}', ?)
  `).run(now);

  // Initial Withdrawals & Reports
  db.prepare(`
    INSERT INTO withdrawals (id, requester_role, requester_id, requester_name, amount_inr, bank_masked, status, created_at)
    VALUES ('WDR-501', 'host', 'host-1', 'Sravani (Host)', 1200, 'HDFC •••• 4821', 'pending', ?)
  `).run(now);
  db.prepare(`
    INSERT INTO withdrawals (id, requester_role, requester_id, requester_name, amount_inr, bank_masked, status, created_at)
    VALUES ('WDR-502', 'agency', 'ag-1', 'Starlight Talent Agency', 3500, 'ICICI •••• 9104', 'approved', ?)
  `).run(now);

  db.prepare(`
    INSERT INTO reports (id, reporter_id, reporter_name, target_id, target_label, reason, status, created_at)
    VALUES ('REP-301', 'user-host-2', 'Jenifer (Host)', 'user-1', 'User #8821', 'Inappropriate language', 'open', ?)
  `).run(now);

  // Sample Social Feed Posts
  db.prepare(`
    INSERT INTO posts (id, author_id, caption, image_url, created_at, updated_at)
    VALUES ('post-1', 'user-host-1', 'Happy evening everyone! Available for Telugu & English voice chats today ✨', 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=700&q=80', ?, ?)
  `).run(now, now);
  db.prepare(`
    INSERT INTO posts (id, author_id, caption, image_url, created_at, updated_at)
    VALUES ('post-2', 'user-host-2', 'Weekend coffee & career conversations. Say hi on Manasu! ☕💜', 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=700&q=80', ?, ?)
  `).run(now, now);

  // Initial Conversation between user-1 and user-host-1
  db.prepare(`INSERT INTO conversations (id, created_at) VALUES ('conv-1', ?)`).run(now);
  db.prepare(`INSERT INTO conversation_members (conversation_id, user_id) VALUES ('conv-1', 'user-1')`).run();
  db.prepare(`INSERT INTO conversation_members (conversation_id, user_id) VALUES ('conv-1', 'user-host-1')`).run();
  db.prepare(`
    INSERT INTO messages (id, conversation_id, sender_id, body, delivered_at, created_at)
    VALUES ('msg-1', 'conv-1', 'user-host-1', 'Hey! Welcome to Manasu 💜 Feel free to message or start a call anytime.', ?, ?)
  `).run(now, now);

  // Initial Notification
  db.prepare(`
    INSERT INTO notifications (id, user_id, type, title, body, is_read, created_at)
    VALUES ('notif-1', 'user-1', 'system', 'Welcome to Manasu!', 'Your wallet has ₹150.00 ready for audio & video calls.', 0, ?)
  `).run(now);
}
