/**
 * Tamper-Evident Audit Ledger API
 */

const express = require('express');
const router = express.Router();
const { all } = require('../db');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, async (req, res, next) => {
  try {
    let rows;
    if (req.user.role === 'placement_officer') {
      rows = await all('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 40');
    } else {
      // Principle of Least Privilege: students see their own actions and their institutional anchor record
      rows = await all(
        `SELECT * FROM audit_logs
         WHERE performed_by = ? OR target_id = ? OR block_hash = '0x8F22A'
         ORDER BY id DESC LIMIT 25`,
        [req.user.name, req.user.id]
      );
    }

    const data = rows.map(r => ({
      id: r.id,
      blockHash: r.block_hash,
      action: r.action,
      performedBy: r.performed_by,
      role: r.role,
      targetId: r.target_id,
      details: r.details,
      timestamp: r.timestamp
    }));

    return res.status(200).json({
      success: true,
      count: data.length,
      data
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
