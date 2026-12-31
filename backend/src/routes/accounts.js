const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/accounts/pending', requireAuth, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access only' });
  }
  const result = await pool.query(
    `SELECT id, name, email, role, role_profile, created_at FROM users WHERE account_status = 'pending' ORDER BY created_at`
  );
  res.json(result.rows);
});

router.patch('/accounts/:id/approve', requireAuth, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access only' });
  }
  const result = await pool.query(
    `UPDATE users SET account_status = 'approved' WHERE id = $1 RETURNING id, name, role`,
    [req.params.id]
  );
  res.json(result.rows[0]);
});

router.patch('/accounts/:id/reject', requireAuth, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access only' });
  }
  const result = await pool.query(
    `UPDATE users SET account_status = 'rejected' WHERE id = $1 RETURNING id, name, role`,
    [req.params.id]
  );
  res.json(result.rows[0]);
});

module.exports = router;