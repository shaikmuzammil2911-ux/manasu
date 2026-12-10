import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'manasu-dev-secret-change-in-production-2026';

export function signToken(user, expiresIn = '7d') {
  return jwt.sign(
    { sub: user.id, role: user.role, username: user.username },
    JWT_SECRET,
    { expiresIn }
  );
}

export function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

export function createAuthMiddleware(db) {
  function requireAuth(req, res, next) {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    try {
      const payload = verifyToken(token);
      const user = db.prepare('SELECT id, email, phone, username, role, status, email_verified, is_premium FROM users WHERE id = ?').get(payload.sub);
      if (!user || user.status === 'deleted') {
        return res.status(401).json({ error: 'Account not found or deleted' });
      }
      if (user.status === 'suspended') {
        return res.status(403).json({ error: 'Account is suspended by moderation' });
      }
      req.user = user;
      next();
    } catch {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  }

  function requireRole(...allowedRoles) {
    return (req, res, next) => {
      if (!req.user) {
        return res.status(401).json({ error: 'Authentication required' });
      }
      if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ error: `Forbidden: requires role ${allowedRoles.join(' or ')}` });
      }
      next();
    };
  }

  return { requireAuth, requireRole };
}
