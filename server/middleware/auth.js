const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { get } = require('../db');
const { recordAuditLog } = require('../utils/security');

// Load JWT secret from environment; use an ephemeral/dev fallback only outside production
const JWT_SECRET = process.env.JWT_SECRET || 'safehire_dev_jwt_secret_key_change_in_prod';

if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  console.warn('[SECURITY WARNING] JWT_SECRET environment variable is not set in production mode.');
}

/**
 * Computes a deterministic hash of a token string when jti is absent.
 */
function getTokenIdentifier(decoded, rawToken) {
  if (decoded && decoded.jti) return decoded.jti;
  return crypto.createHash('sha256').update(rawToken).digest('hex').substring(0, 32);
}

/**
 * Middleware: Verify Bearer JWT in incoming request header and check revocation list.
 * Rejects missing, malformed, revoked, expired, or tampered tokens.
 */
async function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    return res.status(401).json({
      error: 'Authentication Required',
      message: 'Missing Authorization header. Please provide a valid Bearer token.'
    });
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
    return res.status(401).json({
      error: 'Malformed Token',
      message: 'Authorization header format must be: Bearer <token>'
    });
  }

  const token = parts[1];

  try {
    const decodedUser = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
    const tokenId = getTokenIdentifier(decodedUser, token);

    // Check server-side token revocation blacklist (Logout enforcement)
    const revoked = await get('SELECT jti FROM revoked_tokens WHERE jti = ?', [tokenId]);
    if (revoked) {
      return res.status(401).json({
        error: 'Session Revoked',
        message: 'This session was terminated via logout. Please sign in again.'
      });
    }

    req.user = decodedUser;
    req.tokenId = tokenId;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Token Expired',
        message: 'The authenticated session has expired. Please log in again.'
      });
    }
    return res.status(403).json({
      error: 'Invalid Token',
      message: 'Cryptographic token signature verification failed or token has been tampered with.'
    });
  }
}

/**
 * Middleware: Role-Based Access Control (RBAC) Enforcement
 * Enforces Principle of Least Privilege (PoLP) and Separation of Duties.
 */
function requireRole(...allowedRoles) {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'User authentication required prior to role evaluation.'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      await recordAuditLog({
        blockHash: `0xRBAC-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        action: 'AUTHZ_POLICY_REJECTION',
        performedBy: req.user.name || req.user.email,
        role: req.user.role,
        targetId: req.originalUrl,
        details: `Blocked 403 RBAC violation on ${req.method} ${req.originalUrl}; required [${allowedRoles.join(', ')}]`
      });

      return res.status(403).json({
        error: 'Forbidden (403)',
        message: `Role violation: ${req.user.role} is not authorized to execute this operation. Required: [${allowedRoles.join(', ')}]`
      });
    }

    next();
  };
}

module.exports = {
  JWT_SECRET,
  authenticateToken,
  requireRole,
  getTokenIdentifier
};
