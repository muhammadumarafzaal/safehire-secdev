const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { get, run } = require('../db');
const { JWT_SECRET, authenticateToken, getTokenIdentifier } = require('../middleware/auth');
const { recordAuditLog } = require('../utils/security');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Sliding-window brute-force rate limiter keyed by client IP + email
const failedLoginAttempts = new Map();
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const MAX_FAILED_ATTEMPTS = 8;

function getRateLimitKey(req, normalizedEmail) {
  const ip = req.ip || req.socket?.remoteAddress || 'local';
  return `${ip}:${normalizedEmail}`;
}

function isRateLimited(key) {
  const now = Date.now();
  const timestamps = (failedLoginAttempts.get(key) || []).filter(ts => now - ts < RATE_LIMIT_WINDOW_MS);
  failedLoginAttempts.set(key, timestamps);
  return timestamps.length >= MAX_FAILED_ATTEMPTS;
}

function recordFailedAttempt(key) {
  const now = Date.now();
  const timestamps = (failedLoginAttempts.get(key) || []).filter(ts => now - ts < RATE_LIMIT_WINDOW_MS);
  timestamps.push(now);
  failedLoginAttempts.set(key, timestamps);
}

function clearRateLimit(key) {
  failedLoginAttempts.delete(key);
}

/**
 * Formats user profile with Data Minimization (never exposes password_hash or raw CNIC by default).
 */
function buildMinimizedUserProfile(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role_label,
    roleKey: user.role,
    rollNo: user.roll_no,
    officerId: user.officer_id,
    university: user.university,
    degree: user.degree,
    cgpa: user.cgpa,
    phone: user.phone,
    maskedPhone: user.masked_phone,
    maskedCnic: user.masked_cnic,
    signingKeyId: user.signing_key_id
  };
}

/**
 * POST /api/auth/login
 * Verifies credentials, enforces rate limiting, compares bcrypt hashes, and issues signed JWT with jti.
 */
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || typeof email !== 'string' || email.trim().length > 100 || !EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'A valid institutional email address (max 100 characters) is required.'
      });
    }

    if (!password || typeof password !== 'string' || password.length < 6 || password.length > 128) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Password must be between 6 and 128 characters.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const rateKey = getRateLimitKey(req, normalizedEmail);

    if (isRateLimited(rateKey)) {
      return res.status(429).json({
        error: 'Too Many Requests',
        message: 'Rate limit exceeded due to repeated failed login attempts. Please wait 60 seconds.'
      });
    }

    // Safe Parameterized Query (SQL Injection Defense)
    const user = await get('SELECT * FROM users WHERE LOWER(email) = ?', [normalizedEmail]);

    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      recordFailedAttempt(rateKey);
      await recordAuditLog({
        blockHash: `0xAUTH-FAIL-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
        action: 'AUTH_LOGIN_FAILED',
        performedBy: normalizedEmail,
        role: 'anonymous',
        targetId: normalizedEmail,
        details: 'Rejected invalid login credentials'
      });

      return res.status(401).json({
        error: 'Authentication Failed',
        message: 'Invalid email or password credentials.'
      });
    }

    clearRateLimit(rateKey);

    const jti = crypto.randomUUID();
    const tokenPayload = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      roleLabel: user.role_label,
      rollNo: user.roll_no,
      officerId: user.officer_id,
      jti
    };

    const token = jwt.sign(tokenPayload, JWT_SECRET, {
      expiresIn: '24h',
      algorithm: 'HS256'
    });

    await recordAuditLog({
      blockHash: `0xAUTH-${jti.substring(0, 6).toUpperCase()}`,
      action: 'AUTH_LOGIN_SUCCESS',
      performedBy: user.name,
      role: user.role,
      targetId: user.id,
      details: `Issued HS256 JWT session for ${user.role_label}`
    });

    return res.status(200).json({
      message: 'Authentication successful. JWT generated.',
      token,
      user: buildMinimizedUserProfile(user)
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/auth/logout
 * Revokes the active JWT server-side so it cannot be replayed after sign-out.
 */
router.post('/logout', authenticateToken, async (req, res, next) => {
  try {
    const tokenId = req.tokenId || getTokenIdentifier(req.user, '');
    const expiresAt = req.user.exp || Math.floor(Date.now() / 1000) + 86400;

    await run(
      `INSERT OR IGNORE INTO revoked_tokens (jti, user_id, expires_at) VALUES (?, ?, ?)`,
      [tokenId, req.user.id, expiresAt]
    );

    await recordAuditLog({
      blockHash: `0xLOGOUT-${tokenId.substring(0, 6).toUpperCase()}`,
      action: 'USER_LOGOUT_REVOKED',
      performedBy: req.user.name,
      role: req.user.role,
      targetId: req.user.id,
      details: 'Session terminated and JWT added to server revocation blacklist'
    });

    return res.status(200).json({
      message: 'Signed out successfully. JWT session revoked on server.'
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/auth/me
 * Protected endpoint to retrieve authenticated user profile.
 */
router.get('/me', authenticateToken, async (req, res, next) => {
  try {
    const user = await get('SELECT * FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    return res.status(200).json({ user: buildMinimizedUserProfile(user) });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/auth/pii
 * Owner-only endpoint allowing an authenticated user to view their own unmasked CNIC/phone.
 */
router.get('/pii', authenticateToken, async (req, res, next) => {
  try {
    const user = await get('SELECT id, phone, masked_phone, cnic, masked_cnic FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    return res.status(200).json({
      phone: user.phone,
      maskedPhone: user.masked_phone,
      cnic: user.cnic,
      maskedCnic: user.masked_cnic
    });
  } catch (err) {
    next(err);
  }
});

router.clearRateLimitsForTest = () => failedLoginAttempts.clear();

module.exports = router;
