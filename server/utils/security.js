const crypto = require('crypto');
const { run } = require('../db');

/**
 * Shared security validation, sanitization, and audit logging helpers.
 */
function sanitizeServerInput(str) {
  if (!str || typeof str !== 'string') return '';
  return str
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/on\w+\s*=\s*(['"]).*?\1/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/[<>]/g, '')
    .trim();
}

function containsUnsafeHtmlOrXss(str) {
  if (!str || typeof str !== 'string') return false;
  return /<[^>]*>|javascript:|on\w+\s*=/i.test(str);
}

function maskEmail(email) {
  if (!email || typeof email !== 'string' || !email.includes('@')) return '•••••@•••••';
  const [local, domain] = email.split('@');
  const prefix = local.slice(0, Math.min(2, local.length));
  return `${prefix}•••••@${domain}`;
}

function generateSecureId(prefix) {
  return `${prefix}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

async function recordAuditLog({ blockHash, action, performedBy, role, targetId, details }) {
  try {
    await run(
      `INSERT INTO audit_logs (block_hash, action, performed_by, role, target_id, details)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [blockHash, action, performedBy, role, targetId || null, details]
    );
  } catch (err) {
    console.error('[AUDIT LOG ERROR]', err.message);
  }
}

module.exports = {
  sanitizeServerInput,
  containsUnsafeHtmlOrXss,
  maskEmail,
  generateSecureId,
  recordAuditLog
};
