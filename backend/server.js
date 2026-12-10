import http from 'http';
import crypto from 'crypto';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { WebSocketServer } from 'ws';
import { createDatabase, hashPassword, verifyPassword } from './db.js';
import { createAuthMiddleware, signToken, verifyToken } from './auth.js';

export function createApp(dbPath) {
  const db = createDatabase(dbPath);
  const { requireAuth, requireRole } = createAuthMiddleware(db);

  const app = express();
  app.use(helmet({ crossOriginResourcePolicy: false }));
  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: '2mb' }));

  const limiter = rateLimit({
    windowMs: 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false
  });
  app.use('/api/', limiter);

  // WebSocket client registry: userId -> Set<ws>
  const wsClients = new Map();

  function sendToUser(userId, payload) {
    const sockets = wsClients.get(userId);
    if (!sockets) return;
    const raw = JSON.stringify(payload);
    for (const sock of sockets) {
      if (sock.readyState === 1) sock.send(raw);
    }
  }

  function createNotification(userId, type, title, body) {
    const id = `notif-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO notifications (id, user_id, type, title, body, is_read, created_at)
      VALUES (?, ?, ?, ?, ?, 0, ?)
    `).run(id, userId, type, title, body, now);
    const notif = { id, userId, type, title, body, isRead: false, createdAt: now };
    sendToUser(userId, { event: 'notification:new', data: notif });
    return notif;
  }

  function sanitizeUser(userRow) {
    if (!userRow) return null;
    const profile = db.prepare('SELECT * FROM user_profiles WHERE user_id = ?').get(userRow.id);
    const wallet = db.prepare('SELECT balance_paise FROM wallets WHERE user_id = ?').get(userRow.id);
    return {
      id: userRow.id,
      email: userRow.email,
      phone: userRow.phone,
      username: userRow.username,
      role: userRow.role,
      status: userRow.status,
      emailVerified: Boolean(userRow.email_verified),
      isPremium: Boolean(userRow.is_premium),
      walletBalanceInr: Number(((wallet?.balance_paise || 0) / 100).toFixed(2)),
      profile: profile
        ? {
            displayName: profile.display_name,
            avatarUrl: profile.avatar_url,
            coverUrl: profile.cover_url,
            dob: profile.dob,
            ageConfirmed: Boolean(profile.age_confirmed),
            gender: profile.gender,
            location: profile.location,
            bio: profile.bio,
            interests: JSON.parse(profile.interests || '[]'),
            languages: JSON.parse(profile.languages || '["English"]'),
            distance: profile.distance,
            visibility: profile.visibility
          }
        : null
    };
  }

  function isBlocked(userA, userB) {
    const row = db
      .prepare('SELECT 1 FROM blocked_users WHERE (blocker_id = ? AND blocked_id = ?) OR (blocker_id = ? AND blocked_id = ?)')
      .get(userA, userB, userB, userA);
    return Boolean(row);
  }

  function getSettings() {
    const s = db.prepare('SELECT * FROM system_settings WHERE id = 1').get();
    return {
      videoRatePerMin: s.video_rate_per_min,
      audioRatePerMin: s.audio_rate_per_min,
      agencyCommissionPct: s.agency_commission_pct,
      bdCommissionEnabled: Boolean(s.bd_commission_enabled),
      bdCommissionPct: s.bd_commission_pct,
      minWithdrawalInr: s.min_withdrawal_inr,
      maxWithdrawalInr: s.max_withdrawal_inr,
      updatedAt: s.updated_at
    };
  }

  // Health
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'manasu-api', timestamp: new Date().toISOString() });
  });

  // ---------------- AUTHENTICATION ----------------
  app.post('/api/auth/register', (req, res) => {
    const { email, phone, username, password, displayName, role = 'user', ageConfirmed = true, language = 'English' } = req.body;
    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    if (!email && !phone) {
      return res.status(400).json({ error: 'Email or phone is required' });
    }
    const allowedSelfRoles = ['user', 'host', 'agency', 'bd'];
    const safeRole = allowedSelfRoles.includes(role) ? role : 'user';
    const cleanUsername = (username || (email ? email.split('@')[0] : `user_${Date.now()}`)).toLowerCase().replace(/[^a-z0-9_]/g, '');

    const dup = db
      .prepare('SELECT id FROM users WHERE (email IS NOT NULL AND email = ?) OR (phone IS NOT NULL AND phone = ?) OR username = ?')
      .get(email || null, phone || null, cleanUsername);
    if (dup) {
      return res.status(409).json({ error: 'Account with this email, phone, or username already exists' });
    }

    const id = `user-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    const passHash = hashPassword(password);

    db.prepare(`
      INSERT INTO users (id, email, phone, username, password_hash, role, status, email_verified, is_premium, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 'active', 0, 0, ?)
    `).run(id, email || null, phone || null, cleanUsername, passHash, safeRole, now);

    db.prepare(`
      INSERT INTO user_profiles (user_id, display_name, avatar_url, bio, interests, languages, age_confirmed, visibility, updated_at)
      VALUES (?, ?, ?, '', '[]', ?, ?, 'public', ?)
    `).run(
      id,
      displayName || cleanUsername,
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
      JSON.stringify([language]),
      ageConfirmed ? 1 : 0,
      now
    );

    db.prepare('INSERT INTO wallets (user_id, balance_paise) VALUES (?, 0)').run(id);

    if (safeRole === 'host') {
      db.prepare(`
        INSERT INTO hosts (id, user_id, verification_status, online_status, payout_eligible, created_at)
        VALUES (?, ?, 'pending', 'offline', 0, ?)
      `).run(`host-${crypto.randomUUID().slice(0, 8)}`, id, now);
    }

    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    const token = signToken(userRow);
    res.status(201).json({ token, user: sanitizeUser(userRow) });
  });

  app.post('/api/auth/login', (req, res) => {
    const { identifier, password } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({ error: 'Identifier and password are required' });
    }
    const userRow = db
      .prepare('SELECT * FROM users WHERE email = ? OR phone = ? OR username = ?')
      .get(identifier, identifier, identifier);

    if (!userRow || userRow.status === 'deleted' || !verifyPassword(password, userRow.password_hash)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    if (userRow.status === 'suspended') {
      return res.status(403).json({ error: 'Account is suspended' });
    }

    const token = signToken(userRow, req.body.rememberMe ? '30d' : '7d');
    res.json({ token, user: sanitizeUser(userRow) });
  });

  app.post('/api/auth/otp/send', (req, res) => {
    const { target, purpose = 'login' } = req.body;
    if (!target) return res.status(400).json({ error: 'Phone or email target required' });
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = Date.now() + 10 * 60 * 1000;
    db.prepare('INSERT INTO otp_codes (id, target, code, purpose, expires_at, used) VALUES (?, ?, ?, ?, ?, 0)').run(
      `otp-${crypto.randomUUID().slice(0, 8)}`,
      target,
      code,
      purpose,
      expiresAt
    );
    // In production, integrate Twilio / MSG91 / SMTP here
    const response = { sent: true, expiresInSeconds: 600 };
    if (process.env.NODE_ENV !== 'production') response.devOtp = code;
    res.json(response);
  });

  app.post('/api/auth/otp/verify', (req, res) => {
    const { target, code } = req.body;
    const row = db
      .prepare('SELECT * FROM otp_codes WHERE target = ? AND code = ? AND used = 0 ORDER BY expires_at DESC LIMIT 1')
      .get(target, code);
    if (!row || row.expires_at < Date.now()) {
      return res.status(400).json({ error: 'Invalid or expired OTP code' });
    }
    db.prepare('UPDATE otp_codes SET used = 1 WHERE id = ?').run(row.id);
    const userRow = db.prepare('SELECT * FROM users WHERE email = ? OR phone = ?').get(target, target);
    if (userRow) {
      db.prepare('UPDATE users SET email_verified = 1 WHERE id = ?').run(userRow.id);
      const token = signToken(userRow);
      return res.json({ verified: true, token, user: sanitizeUser(userRow) });
    }
    res.json({ verified: true });
  });

  app.post('/api/auth/forgot-password', (req, res) => {
    const { email } = req.body;
    const user = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (!user) return res.json({ sent: true });
    const code = String(Math.floor(100000 + Math.random() * 900000));
    db.prepare('INSERT INTO otp_codes (id, target, code, purpose, expires_at, used) VALUES (?, ?, ?, ?, ?, 0)').run(
      `otp-${crypto.randomUUID().slice(0, 8)}`,
      email,
      code,
      'reset',
      Date.now() + 15 * 60 * 1000
    );
    const out = { sent: true };
    if (process.env.NODE_ENV !== 'production') out.devResetCode = code;
    res.json(out);
  });

  app.post('/api/auth/reset-password', (req, res) => {
    const { email, code, newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' });
    }
    const row = db
      .prepare("SELECT * FROM otp_codes WHERE target = ? AND code = ? AND purpose = 'reset' AND used = 0 ORDER BY expires_at DESC LIMIT 1")
      .get(email, code);
    if (!row || row.expires_at < Date.now()) {
      return res.status(400).json({ error: 'Invalid or expired reset code' });
    }
    db.prepare('UPDATE otp_codes SET used = 1 WHERE id = ?').run(row.id);
    db.prepare('UPDATE users SET password_hash = ? WHERE email = ?').run(hashPassword(newPassword), email);
    res.json({ reset: true });
  });

  app.get('/api/auth/me', requireAuth, (req, res) => {
    res.json({ user: sanitizeUser(req.user) });
  });

  app.delete('/api/auth/account', requireAuth, (req, res) => {
    db.prepare("UPDATE users SET status = 'deleted' WHERE id = ?").run(req.user.id);
    res.json({ deleted: true });
  });

  // ---------------- PROFILES & DISCOVERY ----------------
  app.get('/api/profiles/me', requireAuth, (req, res) => {
    res.json({ user: sanitizeUser(req.user) });
  });

  app.put('/api/profiles/me', requireAuth, (req, res) => {
    const { displayName, avatarUrl, coverUrl, dob, ageConfirmed, gender, location, bio, interests, languages, visibility } = req.body;
    const current = db.prepare('SELECT * FROM user_profiles WHERE user_id = ?').get(req.user.id);
    if (!current) return res.status(404).json({ error: 'Profile not found' });

    db.prepare(`
      UPDATE user_profiles
      SET display_name = ?, avatar_url = ?, cover_url = ?, dob = ?, age_confirmed = ?, gender = ?, location = ?, bio = ?, interests = ?, languages = ?, visibility = ?, updated_at = ?
      WHERE user_id = ?
    `).run(
      displayName ?? current.display_name,
      avatarUrl ?? current.avatar_url,
      coverUrl ?? current.cover_url,
      dob ?? current.dob,
      ageConfirmed !== undefined ? (ageConfirmed ? 1 : 0) : current.age_confirmed,
      gender ?? current.gender,
      location ?? current.location,
      bio ?? current.bio,
      interests ? JSON.stringify(interests) : current.interests,
      languages ? JSON.stringify(languages) : current.languages,
      visibility === 'private' ? 'private' : 'public',
      new Date().toISOString(),
      req.user.id
    );

    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    res.json({ user: sanitizeUser(updated) });
  });

  app.get('/api/profiles/:id', requireAuth, (req, res) => {
    const targetId = req.params.id;
    if (isBlocked(req.user.id, targetId)) {
      return res.status(403).json({ error: 'Profile unavailable due to block settings' });
    }
    const target = db.prepare("SELECT * FROM users WHERE id = ? AND status = 'active'").get(targetId);
    if (!target) return res.status(404).json({ error: 'User not found' });
    const sanitized = sanitizeUser(target);
    if (sanitized.profile?.visibility === 'private' && targetId !== req.user.id) {
      const isFriend = db.prepare('SELECT 1 FROM friendships WHERE user_id = ? AND friend_id = ?').get(req.user.id, targetId);
      if (!isFriend) {
        return res.json({
          user: {
            id: sanitized.id,
            username: sanitized.username,
            profile: { displayName: sanitized.profile.displayName, avatarUrl: sanitized.profile.avatarUrl, visibility: 'private' }
          }
        });
      }
    }
    res.json({ user: sanitized });
  });

  app.get('/api/users/discover', requireAuth, (req, res) => {
    const { q = '', language = '' } = req.query;
    const rows = db
      .prepare(`
        SELECT u.id, u.username, u.role, p.display_name, p.avatar_url, p.bio, p.interests, p.languages, p.location, p.distance, p.visibility
        FROM users u
        JOIN user_profiles p ON p.user_id = u.id
        WHERE u.status = 'active' AND u.id != ? AND p.visibility = 'public'
      `)
      .all(req.user.id);

    const filtered = rows
      .filter((r) => !isBlocked(req.user.id, r.id))
      .map((r) => ({
        id: r.id,
        username: r.username,
        role: r.role,
        displayName: r.display_name,
        avatarUrl: r.avatar_url,
        bio: r.bio,
        interests: JSON.parse(r.interests || '[]'),
        languages: JSON.parse(r.languages || '[]'),
        location: r.location,
        distance: r.distance
      }))
      .filter((u) => {
        const matchQ =
          !q ||
          u.displayName.toLowerCase().includes(String(q).toLowerCase()) ||
          u.username.toLowerCase().includes(String(q).toLowerCase()) ||
          u.interests.some((i) => i.toLowerCase().includes(String(q).toLowerCase()));
        const matchLang = !language || language === 'All' || u.languages.includes(String(language));
        return matchQ && matchLang;
      });

    res.json({ users: filtered });
  });

  // Public/User discoverable approved hosts
  app.get('/api/hosts/discover', (req, res) => {
    const { language = '', q = '' } = req.query;
    const rows = db
      .prepare(`
        SELECT h.id as host_id, h.user_id, h.agency_id, h.verification_status, h.online_status, h.video_min_today, h.audio_min_today, h.gifts_today_inr,
               p.display_name, p.avatar_url, p.bio, p.languages, p.distance, a.name as agency_name
        FROM hosts h
        JOIN users u ON u.id = h.user_id
        JOIN user_profiles p ON p.user_id = u.id
        LEFT JOIN agencies a ON a.id = h.agency_id
        WHERE u.status = 'active' AND h.verification_status = 'verified'
      `)
      .all();

    const hosts = rows
      .map((r) => ({
        id: r.host_id,
        userId: r.user_id,
        name: r.display_name,
        avatar: r.avatar_url,
        bio: r.bio,
        languages: JSON.parse(r.languages || '["English"]'),
        distance: r.distance || '2 km away',
        onlineStatus: r.online_status,
        verified: r.verification_status === 'verified',
        agencyId: r.agency_id,
        agencyName: r.agency_name || 'Independent',
        videoMinToday: r.video_min_today,
        audioMinToday: r.audio_min_today,
        giftsTodayInr: r.gifts_today_inr
      }))
      .filter((h) => {
        const matchQ = !q || h.name.toLowerCase().includes(String(q).toLowerCase()) || h.languages.some((l) => l.toLowerCase().includes(String(q).toLowerCase()));
        const matchLang = !language || language === 'All' || h.languages.includes(String(language));
        return matchQ && matchLang;
      });

    res.json({ hosts });
  });

  // ---------------- FRIENDS & CONNECTIONS ----------------
  app.get('/api/friends', requireAuth, (req, res) => {
    const rows = db
      .prepare(`
        SELECT u.id, u.username, p.display_name, p.avatar_url, p.bio
        FROM friendships f
        JOIN users u ON u.id = f.friend_id
        JOIN user_profiles p ON p.user_id = u.id
        WHERE f.user_id = ? AND u.status = 'active'
      `)
      .all(req.user.id);
    res.json({ friends: rows });
  });

  app.get('/api/friends/requests', requireAuth, (req, res) => {
    const received = db
      .prepare(`
        SELECT fr.id, fr.sender_id, fr.status, fr.created_at, u.username, p.display_name, p.avatar_url
        FROM friend_requests fr
        JOIN users u ON u.id = fr.sender_id
        JOIN user_profiles p ON p.user_id = u.id
        WHERE fr.receiver_id = ? AND fr.status = 'pending'
      `)
      .all(req.user.id);

    const sent = db
      .prepare(`
        SELECT fr.id, fr.receiver_id, fr.status, fr.created_at, u.username, p.display_name, p.avatar_url
        FROM friend_requests fr
        JOIN users u ON u.id = fr.receiver_id
        JOIN user_profiles p ON p.user_id = u.id
        WHERE fr.sender_id = ? AND fr.status = 'pending'
      `)
      .all(req.user.id);

    res.json({ received, sent });
  });

  app.post('/api/friends/request', requireAuth, (req, res) => {
    const { receiverId } = req.body;
    if (!receiverId || receiverId === req.user.id) {
      return res.status(400).json({ error: 'Invalid receiverId' });
    }
    if (isBlocked(req.user.id, receiverId)) {
      return res.status(403).json({ error: 'Cannot send request to blocked user' });
    }
    const alreadyFriends = db.prepare('SELECT 1 FROM friendships WHERE user_id = ? AND friend_id = ?').get(req.user.id, receiverId);
    if (alreadyFriends) return res.status(409).json({ error: 'Already connected' });

    const existingReq = db
      .prepare("SELECT id FROM friend_requests WHERE ((sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)) AND status = 'pending'")
      .get(req.user.id, receiverId, receiverId, req.user.id);
    if (existingReq) return res.status(409).json({ error: 'Friend request already pending' });

    const id = `fr-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    db.prepare("INSERT OR REPLACE INTO friend_requests (id, sender_id, receiver_id, status, created_at) VALUES (?, ?, ?, 'pending', ?)").run(
      id,
      req.user.id,
      receiverId,
      now
    );

    const senderProfile = db.prepare('SELECT display_name FROM user_profiles WHERE user_id = ?').get(req.user.id);
    createNotification(receiverId, 'friend_request', 'New Friend Request', `${senderProfile?.display_name || req.user.username} sent you a friend request.`);
    res.status(201).json({ request: { id, senderId: req.user.id, receiverId, status: 'pending', createdAt: now } });
  });

  app.post('/api/friends/respond', requireAuth, (req, res) => {
    const { requestId, action } = req.body; // accept | reject | cancel
    const fr = db.prepare('SELECT * FROM friend_requests WHERE id = ?').get(requestId);
    if (!fr) return res.status(404).json({ error: 'Friend request not found' });

    if (action === 'cancel') {
      if (fr.sender_id !== req.user.id) return res.status(403).json({ error: 'Only sender can cancel' });
      db.prepare("UPDATE friend_requests SET status = 'cancelled' WHERE id = ?").run(requestId);
      return res.json({ status: 'cancelled' });
    }

    if (fr.receiver_id !== req.user.id) {
      return res.status(403).json({ error: 'Only receiver can accept or reject' });
    }

    if (action === 'accept') {
      const now = new Date().toISOString();
      db.prepare("UPDATE friend_requests SET status = 'accepted' WHERE id = ?").run(requestId);
      db.prepare('INSERT OR IGNORE INTO friendships (user_id, friend_id, created_at) VALUES (?, ?, ?)').run(fr.sender_id, fr.receiver_id, now);
      db.prepare('INSERT OR IGNORE INTO friendships (user_id, friend_id, created_at) VALUES (?, ?, ?)').run(fr.receiver_id, fr.sender_id, now);
      const accepterProfile = db.prepare('SELECT display_name FROM user_profiles WHERE user_id = ?').get(req.user.id);
      createNotification(fr.sender_id, 'friend_accepted', 'Friend Request Accepted', `${accepterProfile?.display_name || req.user.username} accepted your friend request.`);
      return res.json({ status: 'accepted' });
    }

    db.prepare("UPDATE friend_requests SET status = 'rejected' WHERE id = ?").run(requestId);
    res.json({ status: 'rejected' });
  });

  app.delete('/api/friends/:friendId', requireAuth, (req, res) => {
    db.prepare('DELETE FROM friendships WHERE (user_id = ? AND friend_id = ?) OR (user_id = ? AND friend_id = ?)').run(
      req.user.id,
      req.params.friendId,
      req.params.friendId,
      req.user.id
    );
    res.json({ removed: true });
  });

  // ---------------- SAFETY: BLOCK & REPORT ----------------
  app.get('/api/safety/blocks', requireAuth, (req, res) => {
    const blocks = db
      .prepare(`
        SELECT b.blocked_id, b.created_at, p.display_name, p.avatar_url
        FROM blocked_users b
        JOIN user_profiles p ON p.user_id = b.blocked_id
        WHERE b.blocker_id = ?
      `)
      .all(req.user.id);
    res.json({ blocks });
  });

  app.post('/api/safety/block', requireAuth, (req, res) => {
    const { targetUserId } = req.body;
    if (!targetUserId || targetUserId === req.user.id) return res.status(400).json({ error: 'Invalid targetUserId' });
    db.prepare('INSERT OR IGNORE INTO blocked_users (blocker_id, blocked_id, created_at) VALUES (?, ?, ?)').run(
      req.user.id,
      targetUserId,
      new Date().toISOString()
    );
    res.json({ blocked: true });
  });

  app.delete('/api/safety/block/:targetUserId', requireAuth, (req, res) => {
    db.prepare('DELETE FROM blocked_users WHERE blocker_id = ? AND blocked_id = ?').run(req.user.id, req.params.targetUserId);
    res.json({ unblocked: true });
  });

  app.post('/api/safety/report', requireAuth, (req, res) => {
    const { targetId, targetLabel, reason, details = '' } = req.body;
    if (!reason || !targetLabel) return res.status(400).json({ error: 'targetLabel and reason are required' });
    const id = `REP-${Math.floor(100 + Math.random() * 899)}`;
    const now = new Date().toISOString();
    const reporter = db.prepare('SELECT display_name FROM user_profiles WHERE user_id = ?').get(req.user.id);
    db.prepare(`
      INSERT INTO reports (id, reporter_id, reporter_name, target_id, target_label, reason, details, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'open', ?)
    `).run(id, req.user.id, reporter?.display_name || req.user.username, targetId || null, targetLabel, reason, details, now);
    res.status(201).json({ report: { id, targetLabel, reason, status: 'open', createdAt: now } });
  });

  // ---------------- REAL-TIME CHAT ----------------
  app.get('/api/conversations', requireAuth, (req, res) => {
    const convs = db
      .prepare(`
        SELECT c.id, c.created_at
        FROM conversations c
        JOIN conversation_members cm ON cm.conversation_id = c.id
        WHERE cm.user_id = ?
      `)
      .all(req.user.id);

    const enriched = convs.map((c) => {
      const peer = db
        .prepare(`
          SELECT u.id, u.username, p.display_name, p.avatar_url
          FROM conversation_members cm
          JOIN users u ON u.id = cm.user_id
          JOIN user_profiles p ON p.user_id = u.id
          WHERE cm.conversation_id = ? AND cm.user_id != ?
          LIMIT 1
        `)
        .get(c.id, req.user.id);
      const lastMsg = db
        .prepare('SELECT * FROM messages WHERE conversation_id = ? AND deleted_at IS NULL ORDER BY created_at DESC LIMIT 1')
        .get(c.id);
      const unreadRow = db
        .prepare('SELECT COUNT(*) as cnt FROM messages WHERE conversation_id = ? AND sender_id != ? AND read_at IS NULL AND deleted_at IS NULL')
        .get(c.id, req.user.id);
      return {
        id: c.id,
        peer: peer ? { id: peer.id, username: peer.username, displayName: peer.display_name, avatarUrl: peer.avatar_url } : null,
        lastMessage: lastMsg ? { id: lastMsg.id, body: lastMsg.body, createdAt: lastMsg.created_at, senderId: lastMsg.sender_id } : null,
        unreadCount: unreadRow?.cnt || 0
      };
    });

    res.json({ conversations: enriched });
  });

  app.post('/api/conversations', requireAuth, (req, res) => {
    const { peerUserId } = req.body;
    if (!peerUserId || peerUserId === req.user.id) return res.status(400).json({ error: 'Valid peerUserId required' });
    if (isBlocked(req.user.id, peerUserId)) return res.status(403).json({ error: 'Messaging blocked with this user' });

    const existing = db
      .prepare(`
        SELECT cm1.conversation_id as id
        FROM conversation_members cm1
        JOIN conversation_members cm2 ON cm1.conversation_id = cm2.conversation_id
        WHERE cm1.user_id = ? AND cm2.user_id = ?
        LIMIT 1
      `)
      .get(req.user.id, peerUserId);

    if (existing) return res.json({ conversationId: existing.id });

    const convId = `conv-${crypto.randomUUID().slice(0, 8)}`;
    db.prepare('INSERT INTO conversations (id, created_at) VALUES (?, ?)').run(convId, new Date().toISOString());
    db.prepare('INSERT INTO conversation_members (conversation_id, user_id) VALUES (?, ?)').run(convId, req.user.id);
    db.prepare('INSERT INTO conversation_members (conversation_id, user_id) VALUES (?, ?)').run(convId, peerUserId);
    res.status(201).json({ conversationId: convId });
  });

  app.get('/api/conversations/:id/messages', requireAuth, (req, res) => {
    const isMember = db.prepare('SELECT 1 FROM conversation_members WHERE conversation_id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!isMember) return res.status(403).json({ error: 'Not a member of this conversation' });

    const messages = db
      .prepare('SELECT id, conversation_id, sender_id, body, attachment_url, delivered_at, read_at, created_at FROM messages WHERE conversation_id = ? AND deleted_at IS NULL ORDER BY created_at ASC')
      .all(req.params.id);
    res.json({ messages });
  });

  app.post('/api/conversations/:id/messages', requireAuth, (req, res) => {
    const convId = req.params.id;
    const isMember = db.prepare('SELECT 1 FROM conversation_members WHERE conversation_id = ? AND user_id = ?').get(convId, req.user.id);
    if (!isMember) return res.status(403).json({ error: 'Not a member of this conversation' });

    const peer = db.prepare('SELECT user_id FROM conversation_members WHERE conversation_id = ? AND user_id != ?').get(convId, req.user.id);
    if (peer && isBlocked(req.user.id, peer.user_id)) {
      return res.status(403).json({ error: 'Cannot message a blocked user' });
    }

    const { body, attachmentUrl = null } = req.body;
    if (!body || !String(body).trim()) return res.status(400).json({ error: 'Message body is required' });

    const msgId = `msg-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO messages (id, conversation_id, sender_id, body, attachment_url, delivered_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(msgId, convId, req.user.id, String(body).trim(), attachmentUrl, now, now);

    const msg = { id: msgId, conversation_id: convId, sender_id: req.user.id, body: String(body).trim(), attachment_url: attachmentUrl, delivered_at: now, read_at: null, created_at: now };
    if (peer) {
      sendToUser(peer.user_id, { event: 'chat:message', data: msg });
      const senderProfile = db.prepare('SELECT display_name FROM user_profiles WHERE user_id = ?').get(req.user.id);
      createNotification(peer.user_id, 'message', `New message from ${senderProfile?.display_name || req.user.username}`, String(body).trim().slice(0, 80));
    }
    res.status(201).json({ message: msg });
  });

  app.post('/api/conversations/:id/read', requireAuth, (req, res) => {
    const now = new Date().toISOString();
    db.prepare('UPDATE messages SET read_at = ? WHERE conversation_id = ? AND sender_id != ? AND read_at IS NULL').run(now, req.params.id, req.user.id);
    const peer = db.prepare('SELECT user_id FROM conversation_members WHERE conversation_id = ? AND user_id != ?').get(req.params.id, req.user.id);
    if (peer) sendToUser(peer.user_id, { event: 'chat:read', data: { conversationId: req.params.id, readAt: now } });
    res.json({ read: true });
  });

  app.delete('/api/messages/:id', requireAuth, (req, res) => {
    const msg = db.prepare('SELECT sender_id FROM messages WHERE id = ?').get(req.params.id);
    if (!msg) return res.status(404).json({ error: 'Message not found' });
    if (msg.sender_id !== req.user.id) return res.status(403).json({ error: 'Cannot delete another user message' });
    db.prepare('UPDATE messages SET deleted_at = ? WHERE id = ?').run(new Date().toISOString(), req.params.id);
    res.json({ deleted: true });
  });

  // ---------------- SOCIAL FEED ----------------
  app.get('/api/posts', requireAuth, (req, res) => {
    const rows = db
      .prepare(`
        SELECT p.*, u.username, up.display_name, up.avatar_url
        FROM posts p
        JOIN users u ON u.id = p.author_id
        JOIN user_profiles up ON up.user_id = u.id
        WHERE u.status = 'active'
        ORDER BY p.created_at DESC
        LIMIT 50
      `)
      .all();

    const posts = rows
      .filter((p) => !isBlocked(req.user.id, p.author_id))
      .map((p) => {
        const likesCount = db.prepare('SELECT COUNT(*) as c FROM post_likes WHERE post_id = ?').get(p.id).c;
        const likedByMe = Boolean(db.prepare('SELECT 1 FROM post_likes WHERE post_id = ? AND user_id = ?').get(p.id, req.user.id));
        const savedByMe = Boolean(db.prepare('SELECT 1 FROM saved_posts WHERE post_id = ? AND user_id = ?').get(p.id, req.user.id));
        const comments = db
          .prepare(`
            SELECT c.id, c.body, c.created_at, c.user_id, up.display_name, up.avatar_url
            FROM post_comments c
            JOIN user_profiles up ON up.user_id = c.user_id
            WHERE c.post_id = ?
            ORDER BY c.created_at ASC
          `)
          .all(p.id);
        return {
          id: p.id,
          authorId: p.author_id,
          authorName: p.display_name,
          authorAvatar: p.avatar_url,
          caption: p.caption,
          imageUrl: p.image_url,
          likesCount,
          likedByMe,
          savedByMe,
          comments,
          createdAt: p.created_at
        };
      });

    res.json({ posts });
  });

  app.post('/api/posts', requireAuth, (req, res) => {
    const { caption, imageUrl = null } = req.body;
    if (!caption || !String(caption).trim()) return res.status(400).json({ error: 'Post caption is required' });
    const id = `post-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    db.prepare('INSERT INTO posts (id, author_id, caption, image_url, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)').run(
      id,
      req.user.id,
      String(caption).trim(),
      imageUrl,
      now,
      now
    );
    res.status(201).json({ id, caption: String(caption).trim(), imageUrl, createdAt: now });
  });

  app.put('/api/posts/:id', requireAuth, (req, res) => {
    const post = db.prepare('SELECT author_id FROM posts WHERE id = ?').get(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.author_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    db.prepare('UPDATE posts SET caption = ?, updated_at = ? WHERE id = ?').run(req.body.caption, new Date().toISOString(), req.params.id);
    res.json({ updated: true });
  });

  app.delete('/api/posts/:id', requireAuth, (req, res) => {
    const post = db.prepare('SELECT author_id FROM posts WHERE id = ?').get(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.author_id !== req.user.id && req.user.role !== 'ceo') return res.status(403).json({ error: 'Forbidden' });
    db.prepare('DELETE FROM posts WHERE id = ?').run(req.params.id);
    res.json({ deleted: true });
  });

  app.post('/api/posts/:id/like', requireAuth, (req, res) => {
    const post = db.prepare('SELECT author_id FROM posts WHERE id = ?').get(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    const existing = db.prepare('SELECT 1 FROM post_likes WHERE post_id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (existing) {
      db.prepare('DELETE FROM post_likes WHERE post_id = ? AND user_id = ?').run(req.params.id, req.user.id);
      return res.json({ liked: false });
    }
    db.prepare('INSERT INTO post_likes (post_id, user_id, created_at) VALUES (?, ?, ?)').run(req.params.id, req.user.id, new Date().toISOString());
    if (post.author_id !== req.user.id) {
      const liker = db.prepare('SELECT display_name FROM user_profiles WHERE user_id = ?').get(req.user.id);
      createNotification(post.author_id, 'like', 'New Post Like', `${liker?.display_name || req.user.username} liked your post.`);
    }
    res.json({ liked: true });
  });

  app.post('/api/posts/:id/comments', requireAuth, (req, res) => {
    const post = db.prepare('SELECT author_id FROM posts WHERE id = ?').get(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    const { body } = req.body;
    if (!body || !String(body).trim()) return res.status(400).json({ error: 'Comment body required' });
    const id = `cmt-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    db.prepare('INSERT INTO post_comments (id, post_id, user_id, body, created_at) VALUES (?, ?, ?, ?, ?)').run(id, req.params.id, req.user.id, String(body).trim(), now);
    if (post.author_id !== req.user.id) {
      const commenter = db.prepare('SELECT display_name FROM user_profiles WHERE user_id = ?').get(req.user.id);
      createNotification(post.author_id, 'comment', 'New Comment', `${commenter?.display_name || req.user.username} commented: "${String(body).trim().slice(0, 50)}"`);
    }
    res.status(201).json({ id, body: String(body).trim(), createdAt: now });
  });

  app.post('/api/posts/:id/save', requireAuth, (req, res) => {
    const existing = db.prepare('SELECT 1 FROM saved_posts WHERE post_id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (existing) {
      db.prepare('DELETE FROM saved_posts WHERE post_id = ? AND user_id = ?').run(req.params.id, req.user.id);
      return res.json({ saved: false });
    }
    db.prepare('INSERT INTO saved_posts (post_id, user_id, created_at) VALUES (?, ?, ?)').run(req.params.id, req.user.id, new Date().toISOString());
    res.json({ saved: true });
  });

  // ---------------- NOTIFICATIONS ----------------
  app.get('/api/notifications', requireAuth, (req, res) => {
    const list = db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50').all(req.user.id);
    const unreadCount = list.filter((n) => !n.is_read).length;
    res.json({ notifications: list, unreadCount });
  });

  app.post('/api/notifications/:id/read', requireAuth, (req, res) => {
    db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
    res.json({ read: true });
  });

  app.post('/api/notifications/read-all', requireAuth, (req, res) => {
    db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.user.id);
    res.json({ readAll: true });
  });

  // ---------------- WALLET & CALL FINANCIAL ENGINE ----------------
  app.get('/api/rates', (_req, res) => {
    const rates = getSettings();
    const auditLogs = db.prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 30').all().map((a) => ({
      id: a.id,
      actor: a.actor_name,
      role: a.actor_role,
      action: a.action,
      previousValue: a.previous_value ? JSON.parse(a.previous_value) : null,
      newValue: a.new_value ? JSON.parse(a.new_value) : null,
      timestamp: a.created_at
    }));
    res.json({ rates, auditLogs });
  });

  app.post('/api/wallet/recharge', requireAuth, (req, res) => {
    const { amountInr, idempotencyKey, method = 'UPI' } = req.body;
    const amt = Number(amountInr);
    if (!idempotencyKey || !amt || amt <= 0) {
      return res.status(400).json({ error: 'Valid amountInr and idempotencyKey required' });
    }
    const existing = db.prepare('SELECT * FROM financial_ledger WHERE idempotency_key = ?').get(idempotencyKey);
    if (existing) {
      const wallet = db.prepare('SELECT balance_paise FROM wallets WHERE user_id = ?').get(req.user.id);
      return res.json({ deduplicated: true, balanceInr: Number(((wallet?.balance_paise || 0) / 100).toFixed(2)), ledgerEntry: existing });
    }

    const paise = Math.round(amt * 100);
    const now = new Date().toISOString();
    const txId = `tx-${crypto.randomUUID().slice(0, 8)}`;
    const receiptId = `RCG-${Math.floor(1000 + Math.random() * 9000)}`;

    db.prepare('UPDATE wallets SET balance_paise = balance_paise + ? WHERE user_id = ?').run(paise, req.user.id);
    db.prepare(`
      INSERT INTO financial_ledger (id, idempotency_key, tx_type, account_role, account_id, amount_inr, reference_id, meta, server_timestamp)
      VALUES (?, ?, 'recharge', 'user', ?, ?, ?, ?, ?)
    `).run(txId, idempotencyKey, req.user.id, amt, receiptId, JSON.stringify({ method }), now);

    const wallet = db.prepare('SELECT balance_paise FROM wallets WHERE user_id = ?').get(req.user.id);
    res.status(201).json({
      deduplicated: false,
      receiptId,
      balanceInr: Number((wallet.balance_paise / 100).toFixed(2))
    });
  });

  app.get('/api/wallet/transactions', requireAuth, (req, res) => {
    const transactions = db
      .prepare('SELECT * FROM financial_ledger WHERE account_id = ? ORDER BY server_timestamp DESC LIMIT 50')
      .all(req.user.id);
    res.json({ transactions });
  });

  app.post('/api/calls/settle', requireAuth, (req, res) => {
    const { idempotencyKey, hostId, callType, durationSeconds } = req.body;
    if (!idempotencyKey || !hostId) return res.status(400).json({ error: 'idempotencyKey and hostId required' });

    const existing = db.prepare('SELECT * FROM financial_ledger WHERE idempotency_key = ?').get(idempotencyKey);
    if (existing) {
      const wallet = db.prepare('SELECT balance_paise FROM wallets WHERE user_id = ?').get(req.user.id);
      return res.json({ deduplicated: true, balanceInr: Number(((wallet?.balance_paise || 0) / 100).toFixed(2)), ledgerEntry: existing });
    }

    const host = db.prepare('SELECT * FROM hosts WHERE id = ?').get(hostId);
    if (!host) return res.status(404).json({ error: 'Host not found' });

    const rates = getSettings();
    const billableMinutes = Math.max(1, Math.ceil((Number(durationSeconds) || 0) / 60));
    const rate = callType === 'video' ? rates.videoRatePerMin : rates.audioRatePerMin;
    const grossChargeInr = Number((billableMinutes * rate).toFixed(2));
    const agencyCommissionInr = host.agency_id
      ? Number(((grossChargeInr * rates.agencyCommissionPct) / 100).toFixed(2))
      : 0;
    const hostNetEarningInr = Number((grossChargeInr - agencyCommissionInr).toFixed(2));

    const wallet = db.prepare('SELECT balance_paise FROM wallets WHERE user_id = ?').get(req.user.id);
    const chargePaise = Math.round(grossChargeInr * 100);
    if (!wallet || wallet.balance_paise < chargePaise) {
      return res.status(402).json({ error: 'Insufficient wallet balance for call settlement' });
    }

    const callId = `CALL-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date().toISOString();
    const startedAt = new Date(Date.now() - billableMinutes * 60000).toISOString();

    db.prepare('UPDATE wallets SET balance_paise = balance_paise - ? WHERE user_id = ?').run(chargePaise, req.user.id);
    db.prepare(`
      INSERT INTO calls (id, caller_id, host_id, call_type, started_at, ended_at, billable_minutes, applied_rate_inr, gross_charge_inr, agency_commission_inr, host_net_earning_inr, recording_enabled, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'completed')
    `).run(callId, req.user.id, hostId, callType === 'video' ? 'video' : 'audio', startedAt, now, billableMinutes, rate, grossChargeInr, agencyCommissionInr, hostNetEarningInr);

    if (callType === 'video') {
      db.prepare('UPDATE hosts SET video_min_today = video_min_today + ? WHERE id = ?').run(billableMinutes, hostId);
    } else {
      db.prepare('UPDATE hosts SET audio_min_today = audio_min_today + ? WHERE id = ?').run(billableMinutes, hostId);
    }

    const ledgerId = `tx-${crypto.randomUUID().slice(0, 8)}`;
    db.prepare(`
      INSERT INTO financial_ledger (id, idempotency_key, tx_type, account_role, account_id, amount_inr, reference_id, meta, server_timestamp)
      VALUES (?, ?, 'call_settlement', 'host', ?, ?, ?, ?, ?)
    `).run(ledgerId, idempotencyKey, hostId, hostNetEarningInr, callId, JSON.stringify({ grossChargeInr, agencyCommissionInr, callType }), now);

    const updatedWallet = db.prepare('SELECT balance_paise FROM wallets WHERE user_id = ?').get(req.user.id);
    sendToUser(host.user_id, { event: 'call:settled', data: { callId, hostNetEarningInr } });

    res.status(201).json({
      deduplicated: false,
      callId,
      billableMinutes,
      grossChargeInr,
      agencyCommissionInr,
      hostNetEarningInr,
      balanceInr: Number((updatedWallet.balance_paise / 100).toFixed(2))
    });
  });

  app.get('/api/calls/my', requireAuth, (req, res) => {
    const rows = db
      .prepare(`
        SELECT c.*, up_caller.display_name as caller_name, up_host.display_name as host_name
        FROM calls c
        JOIN user_profiles up_caller ON up_caller.user_id = c.caller_id
        JOIN hosts h ON h.id = c.host_id
        JOIN user_profiles up_host ON up_host.user_id = h.user_id
        WHERE c.caller_id = ? OR h.user_id = ?
        ORDER BY c.started_at DESC
        LIMIT 50
      `)
      .all(req.user.id, req.user.id);
    res.json({ calls: rows });
  });

  // ---------------- HOST APP ENDPOINTS ----------------
  app.get('/api/host/dashboard', requireAuth, requireRole('host', 'ceo'), (req, res) => {
    const host = db.prepare('SELECT * FROM hosts WHERE user_id = ?').get(req.user.id) || db.prepare('SELECT * FROM hosts LIMIT 1').get();
    const profile = db.prepare('SELECT * FROM user_profiles WHERE user_id = ?').get(host.user_id);
    const agency = host.agency_id ? db.prepare('SELECT name FROM agencies WHERE id = ?').get(host.agency_id) : null;
    const withdrawals = db.prepare('SELECT * FROM withdrawals WHERE requester_id = ? ORDER BY created_at DESC').all(host.id);
    const calls = db
      .prepare(`
        SELECT c.*, up.display_name as caller_name
        FROM calls c
        JOIN user_profiles up ON up.user_id = c.caller_id
        WHERE c.host_id = ?
        ORDER BY c.started_at DESC LIMIT 30
      `)
      .all(host.id);

    res.json({
      host: {
        id: host.id,
        name: profile?.display_name,
        avatar: profile?.avatar_url,
        verificationStatus: host.verification_status,
        onlineStatus: host.online_status,
        payoutEligible: Boolean(host.payout_eligible),
        bankAccountMasked: host.bank_account_masked,
        agencyName: agency?.name || 'Independent',
        videoMinToday: host.video_min_today,
        audioMinToday: host.audio_min_today,
        giftsTodayInr: host.gifts_today_inr
      },
      withdrawals,
      calls
    });
  });

  app.put('/api/host/status', requireAuth, requireRole('host', 'ceo'), (req, res) => {
    const { onlineStatus } = req.body;
    if (!['online', 'busy', 'offline'].includes(onlineStatus)) {
      return res.status(400).json({ error: 'Invalid onlineStatus' });
    }
    db.prepare('UPDATE hosts SET online_status = ? WHERE user_id = ?').run(onlineStatus, req.user.id);
    res.json({ onlineStatus });
  });

  app.post('/api/host/withdrawals', requireAuth, requireRole('host', 'ceo'), (req, res) => {
    const { amountInr } = req.body;
    const amt = Number(amountInr);
    const rates = getSettings();
    if (!amt || amt < rates.minWithdrawalInr || amt > rates.maxWithdrawalInr) {
      return res.status(400).json({ error: `Amount must be between ₹${rates.minWithdrawalInr} and ₹${rates.maxWithdrawalInr}` });
    }
    const host = db.prepare('SELECT * FROM hosts WHERE user_id = ?').get(req.user.id) || db.prepare('SELECT * FROM hosts LIMIT 1').get();
    const profile = db.prepare('SELECT display_name FROM user_profiles WHERE user_id = ?').get(host.user_id);
    const id = `WDR-${Math.floor(100 + Math.random() * 899)}`;
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO withdrawals (id, requester_role, requester_id, requester_name, amount_inr, bank_masked, status, created_at)
      VALUES (?, 'host', ?, ?, ?, ?, 'pending', ?)
    `).run(id, host.id, `${profile?.display_name || 'Host'} (Host)`, amt, host.bank_account_masked || 'HDFC •••• 4821', now);
    res.status(201).json({ withdrawal: { id, amountInr: amt, status: 'pending', createdAt: now } });
  });

  // ---------------- AGENCY & BD PORTAL (ROLE-SCOPED) ----------------
  app.get('/api/agency/dashboard', requireAuth, requireRole('agency', 'ceo'), (req, res) => {
    const agency =
      req.user.role === 'agency'
        ? db.prepare('SELECT * FROM agencies WHERE owner_user_id = ?').get(req.user.id)
        : db.prepare('SELECT * FROM agencies LIMIT 1').get();
    if (!agency) return res.status(404).json({ error: 'Agency not found for account' });

    const hosts = db
      .prepare(`
        SELECT h.*, p.display_name, p.avatar_url, p.languages
        FROM hosts h
        JOIN user_profiles p ON p.user_id = h.user_id
        WHERE h.agency_id = ?
      `)
      .all(agency.id)
      .map((h) => ({
        id: h.id,
        name: h.display_name,
        avatar: h.avatar_url,
        languages: JSON.parse(h.languages || '[]'),
        verificationStatus: h.verification_status,
        onlineStatus: h.online_status,
        videoMinToday: h.video_min_today,
        audioMinToday: h.audio_min_today,
        giftsTodayInr: h.gifts_today_inr
      }));

    const withdrawals = db.prepare('SELECT * FROM withdrawals WHERE requester_id = ? ORDER BY created_at DESC').all(agency.id);
    res.json({ agency, hosts, withdrawals, rates: getSettings() });
  });

  app.get('/api/bd/dashboard', requireAuth, requireRole('bd', 'ceo'), (req, res) => {
    const bd =
      req.user.role === 'bd'
        ? db.prepare('SELECT * FROM business_developers WHERE user_id = ?').get(req.user.id)
        : db.prepare('SELECT * FROM business_developers LIMIT 1').get();
    if (!bd) return res.status(404).json({ error: 'BD profile not found' });

    const assignedAgencies = db
      .prepare(`
        SELECT a.*, (SELECT COUNT(*) FROM hosts h WHERE h.agency_id = a.id) as hosts_count
        FROM bd_agency_assignments baa
        JOIN agencies a ON a.id = baa.agency_id
        WHERE baa.bd_id = ?
      `)
      .all(bd.id);

    res.json({
      bd: {
        id: bd.id,
        name: bd.name,
        region: bd.region,
        status: bd.status,
        commissionEnabled: Boolean(bd.commission_enabled),
        commissionRatePct: bd.commission_rate_pct
      },
      assignedAgencies
    });
  });

  // ---------------- CEO ADMIN DASHBOARD (STRICT CEO RBAC) ----------------
  app.get('/api/ceo/overview', requireAuth, requireRole('ceo'), (_req, res) => {
    const totalUsers = db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'user' AND status != 'deleted'").get().c;
    const totalHosts = db.prepare('SELECT COUNT(*) as c FROM hosts').get().c;
    const onlineHosts = db.prepare("SELECT COUNT(*) as c FROM hosts WHERE online_status = 'online'").get().c;
    const pendingHosts = db.prepare("SELECT COUNT(*) as c FROM hosts WHERE verification_status = 'pending'").get().c;
    const totalAgencies = db.prepare('SELECT COUNT(*) as c FROM agencies').get().c;
    const totalBds = db.prepare('SELECT COUNT(*) as c FROM business_developers').get().c;
    const callsStats = db.prepare('SELECT COUNT(*) as cnt, COALESCE(SUM(gross_charge_inr),0) as rev, COALESCE(SUM(host_net_earning_inr),0) as host_pay, COALESCE(SUM(agency_commission_inr),0) as ag_comm FROM calls').get();
    const pendingWithdrawals = db.prepare("SELECT COUNT(*) as c FROM withdrawals WHERE status = 'pending'").get().c;
    const openReports = db.prepare("SELECT COUNT(*) as c FROM reports WHERE status = 'open'").get().c;

    const users = db
      .prepare(`
        SELECT u.id, u.email, u.phone, u.username, u.role, u.status, p.display_name
        FROM users u LEFT JOIN user_profiles p ON p.user_id = u.id
        WHERE u.status != 'deleted'
        ORDER BY u.created_at DESC
      `)
      .all();

    const hosts = db
      .prepare(`
        SELECT h.*, p.display_name, p.avatar_url, p.languages, a.name as agency_name
        FROM hosts h
        JOIN user_profiles p ON p.user_id = h.user_id
        LEFT JOIN agencies a ON a.id = h.agency_id
      `)
      .all();

    const agencies = db.prepare('SELECT * FROM agencies').all();
    const bds = db.prepare('SELECT * FROM business_developers').all();
    const calls = db
      .prepare(`
        SELECT c.*, up_c.display_name as caller_name, up_h.display_name as host_name
        FROM calls c
        JOIN user_profiles up_c ON up_c.user_id = c.caller_id
        JOIN hosts h ON h.id = c.host_id
        JOIN user_profiles up_h ON up_h.user_id = h.user_id
        ORDER BY c.started_at DESC LIMIT 50
      `)
      .all();
    const withdrawals = db.prepare('SELECT * FROM withdrawals ORDER BY created_at DESC').all();
    const reports = db.prepare('SELECT * FROM reports ORDER BY created_at DESC').all();

    res.json({
      stats: {
        totalUsers,
        totalHosts,
        onlineHosts,
        pendingHosts,
        totalAgencies,
        totalBds,
        callsToday: callsStats.cnt,
        platformRevenueInr: Number(callsStats.rev.toFixed(2)),
        hostPayableInr: Number(callsStats.host_pay.toFixed(2)),
        agencyCommissionInr: Number(callsStats.ag_comm.toFixed(2)),
        pendingWithdrawals,
        openReports
      },
      users,
      hosts,
      agencies,
      bds,
      calls,
      withdrawals,
      reports,
      rates: getSettings()
    });
  });

  app.put('/api/ceo/users/:id/status', requireAuth, requireRole('ceo'), (req, res) => {
    const { status } = req.body;
    if (!['active', 'suspended'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
    db.prepare('UPDATE users SET status = ? WHERE id = ?').run(status, req.params.id);
    res.json({ id: req.params.id, status });
  });

  app.put('/api/ceo/hosts/:id/verify', requireAuth, requireRole('ceo'), (req, res) => {
    const { verificationStatus } = req.body;
    if (!['verified', 'rejected', 'pending'].includes(verificationStatus)) return res.status(400).json({ error: 'Invalid verificationStatus' });
    db.prepare('UPDATE hosts SET verification_status = ?, payout_eligible = ? WHERE id = ?').run(
      verificationStatus,
      verificationStatus === 'verified' ? 1 : 0,
      req.params.id
    );
    res.json({ id: req.params.id, verificationStatus });
  });

  app.put('/api/ceo/withdrawals/:id', requireAuth, requireRole('ceo'), (req, res) => {
    const { status } = req.body;
    if (!['approved', 'processing', 'paid', 'rejected'].includes(status)) return res.status(400).json({ error: 'Invalid withdrawal status' });
    db.prepare('UPDATE withdrawals SET status = ?, reviewed_by = ? WHERE id = ?').run(status, req.user.id, req.params.id);
    res.json({ id: req.params.id, status });
  });

  app.put('/api/ceo/reports/:id', requireAuth, requireRole('ceo'), (req, res) => {
    const { status } = req.body;
    if (!['open', 'warning_issued', 'suspended', 'resolved'].includes(status)) return res.status(400).json({ error: 'Invalid report status' });
    db.prepare('UPDATE reports SET status = ? WHERE id = ?').run(status, req.params.id);
    res.json({ id: req.params.id, status });
  });

  app.put('/api/ceo/rates', requireAuth, requireRole('ceo'), (req, res) => {
    const prev = getSettings();
    const { videoRatePerMin, audioRatePerMin, agencyCommissionPct, bdCommissionEnabled, bdCommissionPct, minWithdrawalInr, maxWithdrawalInr } = req.body;
    const now = new Date().toISOString();

    const next = {
      videoRatePerMin: Number(videoRatePerMin ?? prev.videoRatePerMin),
      audioRatePerMin: Number(audioRatePerMin ?? prev.audioRatePerMin),
      agencyCommissionPct: Number(agencyCommissionPct ?? prev.agencyCommissionPct),
      bdCommissionEnabled: Boolean(bdCommissionEnabled ?? prev.bdCommissionEnabled),
      bdCommissionPct: bdCommissionEnabled ? Number(bdCommissionPct ?? 0) : null,
      minWithdrawalInr: Number(minWithdrawalInr ?? prev.minWithdrawalInr),
      maxWithdrawalInr: Number(maxWithdrawalInr ?? prev.maxWithdrawalInr)
    };

    db.prepare(`
      UPDATE system_settings
      SET video_rate_per_min = ?, audio_rate_per_min = ?, agency_commission_pct = ?, bd_commission_enabled = ?, bd_commission_pct = ?, min_withdrawal_inr = ?, max_withdrawal_inr = ?, updated_at = ?
      WHERE id = 1
    `).run(
      next.videoRatePerMin,
      next.audioRatePerMin,
      next.agencyCommissionPct,
      next.bdCommissionEnabled ? 1 : 0,
      next.bdCommissionPct,
      next.minWithdrawalInr,
      next.maxWithdrawalInr,
      now
    );

    const actorProfile = db.prepare('SELECT display_name FROM user_profiles WHERE user_id = ?').get(req.user.id);
    db.prepare(`
      INSERT INTO audit_logs (id, actor_id, actor_name, actor_role, action, previous_value, new_value, created_at)
      VALUES (?, ?, ?, 'ceo', 'UPDATE_PLATFORM_RATES', ?, ?, ?)
    `).run(
      `aud-${crypto.randomUUID().slice(0, 8)}`,
      req.user.id,
      actorProfile?.display_name || 'CEO Admin',
      JSON.stringify(prev),
      JSON.stringify(next),
      now
    );

    const auditLogs = db.prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 30').all().map((a) => ({
      id: a.id,
      actor: a.actor_name,
      role: a.actor_role,
      action: a.action,
      previousValue: a.previous_value ? JSON.parse(a.previous_value) : null,
      newValue: a.new_value ? JSON.parse(a.new_value) : null,
      timestamp: a.created_at
    }));

    res.json({ rates: { ...next, updatedAt: now }, auditLogs });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws, req) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const token = url.searchParams.get('token');
      if (!token) {
        ws.close(4001, 'Missing token');
        return;
      }
      const payload = verifyToken(token);
      const userId = payload.sub;
      if (!wsClients.has(userId)) wsClients.set(userId, new Set());
      wsClients.get(userId).add(ws);

      ws.on('message', (raw) => {
        try {
          const msg = JSON.parse(String(raw));
          if (msg.event === 'chat:typing' && msg.toUserId) {
            sendToUser(msg.toUserId, { event: 'chat:typing', data: { fromUserId: userId, conversationId: msg.conversationId } });
          }
          if (msg.event === 'call:signal' && msg.toUserId) {
            sendToUser(msg.toUserId, { event: 'call:signal', data: { fromUserId: userId, ...msg.data } });
          }
        } catch {
          // Ignore malformed WS frames
        }
      });

      ws.on('close', () => {
        const set = wsClients.get(userId);
        if (set) {
          set.delete(ws);
          if (set.size === 0) wsClients.delete(userId);
        }
      });
    } catch {
      ws.close(4002, 'Invalid token');
    }
  });

  return { app, server, db, wss };
}

// Start server if executed directly
const isMain = process.argv[1] && process.argv[1].endsWith('server.js');
if (isMain) {
  const PORT = process.env.PORT || 4000;
  const { server } = createApp();
  server.listen(PORT, () => {
    console.log(`Manasu API + WebSocket server running on http://localhost:${PORT}`);
  });
}
