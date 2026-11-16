const jwt = require('jsonwebtoken');

// Secret key for JWT signing & verification (can be loaded from environment)
const JWT_SECRET = process.env.JWT_SECRET || 'safehire_production_secdev_2026_super_secret_key_fast_nuces';

/**
 * Middleware: Verify Bearer JWT in incoming request header
 * Rejects missing, malformed, or tampered tokens with appropriate HTTP codes
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    return res.status(401).json({
      error: 'Authentication Required',
      message: 'Missing Authorization header. Please provide a valid Bearer token.'
    });
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({
      error: 'Malformed Token',
      message: 'Authorization header format must be: Bearer <token>'
    });
  }

  const token = parts[1];

  jwt.verify(token, JWT_SECRET, (err, decodedUser) => {
    if (err) {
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

    req.user = decodedUser;
    next();
  });
}

/**
 * Middleware: Role-Based Access Control (RBAC) Enforcement
 * Enforces least privilege (PoLP) and Separation of Duties
 */
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'User authentication required prior to role evaluation.'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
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
  requireRole
};
