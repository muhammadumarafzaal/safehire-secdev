/**
 * Development Activity 6 — Module 2 (Part B)
 * Lead Developer: Musa Rehan (23F-3093)
 * Module Name: Institutional Academic Credential Verification & Signing API
 *
 * Responsibilities:
 * - Verification Queue Ingestion & Status Tracking
 * - Institutional Cryptographic Signing (SHA-256 HMAC)
 * - Strict Role-Based Access Control (Placement Officer Clearance Only)
 * - Tamper-Evident Ledger Audit Block Anchoring
 */

const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { run, get, all } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

/**
 * GET /api/verifications
 * Protected: Retrieves student verification queue
 */
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const rows = await all('SELECT * FROM verifications ORDER BY submitted_at DESC');

    const queue = rows.map(r => ({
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
    }));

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
 * POST /api/verifications/:id/sign
 * Protected + Role Restricted: Only Placement Officers can issue cryptographic transcript signatures (Task 5 RBAC)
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

    // Cryptographic Signing Algorithm: SHA-256 HMAC using Institutional Key
    const institutionalSecret = 'FAST-ED25519-INSTITUTIONAL-ROOT-KEY-2026';
    const payload = `${student.roll_no}:${student.degree}:${student.cgpa}:${Date.now()}`;
    const hmacHash = crypto.createHmac('sha256', institutionalSecret).update(payload).digest('hex');
    const fullAuditHash = `sha256:${hmacHash}`;
    const auditBlockId = `0x${hmacHash.substring(0, 6).toUpperCase()}`;
    const signedAt = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' PKT';
    const signer = `${req.user.name} (${req.user.officerId || 'PO-FAST-092'})`;

    // Update SQLite database with parameterized query
    await run(
      `UPDATE verifications 
       SET status = 'verified', audit_hash = ?, audit_id = ?, signed_by = ?, signed_at = ?
       WHERE id = ?`,
      [fullAuditHash, auditBlockId, signer, signedAt, id]
    );

    // Record immutable audit log
    await run(
      `INSERT INTO audit_logs (block_hash, action, performed_by, role, target_id, details)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        fullAuditHash,
        'TRANSCRIPT_CRYPTOGRAPHICALLY_SIGNED',
        req.user.name,
        req.user.role,
        id,
        `Placement officer signed academic credentials for ${student.student_name} (${student.roll_no})`
      ]
    );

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
