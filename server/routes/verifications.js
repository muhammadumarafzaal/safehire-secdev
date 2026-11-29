/**
 * Development Activity 6 & Final Activity 8 — Module 2 (Part B)
 * Lead Developer: Musa Rehan (23F-3093)
 * Module Name: Institutional Academic Credential Verification & Signing API
 *
 * Responsibilities:
 * - Role-Partitioned Verification Queue Retrieval (Prevents Horizontal IDOR Exposure)
 * - Institutional Cryptographic Signing (SHA-256 HMAC)
 * - Strict Role-Based Access Control (Placement Officer Clearance Only)
 * - Tamper-Evident Ledger Audit Block Anchoring
 */

const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { run, get, all } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { recordAuditLog } = require('../utils/security');

const INSTITUTIONAL_SIGNING_SECRET =
  process.env.INSTITUTIONAL_SIGNING_SECRET || 'safehire-dev-institutional-signing-secret';

function formatVerificationRow(r) {
  return {
    id: r.id,
    name: r.student_name,
    rollNo: r.roll_no,
    degree: r.degree,
    cgpa: r.cgpa,
    submittedAt: r.submitted_at,
    status: r.status,
    auditHash: r.audit_hash,
    auditId: r.audit_id,
    signedBy: r.signed_by,
    signedAt: r.signed_at,
    academicNotes: r.academic_notes
  };
}

/**
 * GET /api/verifications
 * Protected + Role-Partitioned:
 * - Placement Officers retrieve the full institutional verification queue.
 * - Students retrieve ONLY their own academic verification record (prevents horizontal PII/GPA disclosure).
 */
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    let rows;
    if (req.user.role === 'placement_officer') {
      rows = await all('SELECT * FROM verifications ORDER BY submitted_at DESC');
    } else {
      rows = await all('SELECT * FROM verifications WHERE roll_no = ? ORDER BY submitted_at DESC', [req.user.rollNo || '']);
    }

    const queue = rows.map(formatVerificationRow);

    return res.status(200).json({
      success: true,
      count: queue.length,
      data: queue
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/verifications/:id
 * IDOR-Protected Single Verification Record Retrieval
 */
router.get('/:id', authenticateToken, async (req, res, next) => {
  try {
    const { id } = req.params;
    const row = await get('SELECT * FROM verifications WHERE id = ?', [id]);
    if (!row) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Verification record ${id} was not found.`
      });
    }

    if (req.user.role === 'student' && row.roll_no !== req.user.rollNo) {
      await recordAuditLog({
        blockHash: `0xIDOR-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        action: 'IDOR_ACCESS_BLOCKED',
        performedBy: req.user.name,
        role: req.user.role,
        targetId: id,
        details: `Blocked student attempt to read another student's verification record (${id})`
      });
      return res.status(403).json({
        error: 'Forbidden (403)',
        message: 'Access denied: you are not authorized to view another student\'s verification record.'
      });
    }

    return res.status(200).json({
      success: true,
      data: formatVerificationRow(row)
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/verifications/:id/sign
 * Protected + Role Restricted: Only Placement Officers can issue cryptographic transcript signatures
 */
router.post('/:id/sign', authenticateToken, requireRole('placement_officer'), async (req, res, next) => {
  try {
    const { id } = req.params;

    const student = await get('SELECT * FROM verifications WHERE id = ?', [id]);
    if (!student) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Student verification record with ID ${id} was not found.`
      });
    }

    if (student.status === 'verified') {
      return res.status(400).json({
        error: 'Already Verified',
        message: `Student record ${student.roll_no} has already been cryptographically signed.`
      });
    }

    // Cryptographic Signing Algorithm: SHA-256 HMAC using server-side secret
    const payload = `${student.roll_no}:${student.degree}:${student.cgpa}:${Date.now()}`;
    const hmacHash = crypto.createHmac('sha256', INSTITUTIONAL_SIGNING_SECRET).update(payload).digest('hex');
    const fullAuditHash = `sha256:${hmacHash}`;
    const auditBlockId = `0x${hmacHash.substring(0, 6).toUpperCase()}`;
    const signedAt = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' PKT';
    const signer = `${req.user.name} (${req.user.officerId || 'PO-FAST-092'})`;

    await run(
      `UPDATE verifications 
       SET status = 'verified', audit_hash = ?, audit_id = ?, signed_by = ?, signed_at = ?
       WHERE id = ?`,
      [fullAuditHash, auditBlockId, signer, signedAt, id]
    );

    await recordAuditLog({
      blockHash: fullAuditHash,
      action: 'TRANSCRIPT_CRYPTOGRAPHICALLY_SIGNED',
      performedBy: req.user.name,
      role: req.user.role,
      targetId: id,
      details: `Placement officer signed academic credentials for ${student.student_name} (${student.roll_no})`
    });

    return res.status(200).json({
      message: `Transcript for ${student.student_name} (${student.roll_no}) cryptographically signed.`,
      data: {
        id: student.id,
        name: student.student_name,
        rollNo: student.roll_no,
        status: 'verified',
        auditHash: fullAuditHash,
        auditId: auditBlockId,
        signedBy: signer,
        signedAt
      }
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
