/**
 * Corporate Partner Vetting API (Officer Console Persistence)
 */

const express = require('express');
const router = express.Router();
const { get, all, run } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { recordAuditLog } = require('../utils/security');

const VALID_VETTING_STATUSES = ['approved', 'pending_review', 'revoked'];

router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const rows = await all('SELECT * FROM company_vetting ORDER BY id ASC');
    const data = rows.map(r => ({
      id: r.id,
      name: r.name,
      domain: r.domain,
      status: r.status,
      internships: r.internships,
      slaCompliance: r.sla_compliance,
      auditDigest: r.audit_digest,
      updatedBy: r.updated_by,
      updatedAt: r.updated_at
    }));
    return res.status(200).json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', authenticateToken, requireRole('placement_officer'), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (!status || !VALID_VETTING_STATUSES.includes(status)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: `Invalid company status. Must be one of: ${VALID_VETTING_STATUSES.join(', ')}`
      });
    }

    const existing = await get('SELECT * FROM company_vetting WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Corporate partner ${id} was not found.`
      });
    }

    await run(
      `UPDATE company_vetting SET status = ?, updated_by = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [status, req.user.name, id]
    );

    await recordAuditLog({
      blockHash: existing.audit_digest,
      action: 'CORPORATE_VETTING_UPDATED',
      performedBy: req.user.name,
      role: req.user.role,
      targetId: id,
      details: `Partner ${existing.name} status updated to ${status.toUpperCase()}`
    });

    const updated = await get('SELECT * FROM company_vetting WHERE id = ?', [id]);
    return res.status(200).json({
      message: `Corporate partner ${existing.name} updated to ${status}.`,
      data: {
        id: updated.id,
        name: updated.name,
        domain: updated.domain,
        status: updated.status,
        internships: updated.internships,
        slaCompliance: updated.sla_compliance,
        auditDigest: updated.audit_digest
      }
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
