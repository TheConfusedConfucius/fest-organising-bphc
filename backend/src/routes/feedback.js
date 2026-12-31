const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/feedback', requireAuth, async (req, res) => {
  const { category, message } = req.body;
  if (!message || !message.trim()) {
    return res.status(400).json({ error: 'Message is required' });
  }
  const result = await pool.query(
    `INSERT INTO feedback (user_id, category, message) VALUES ($1, $2, $3) RETURNING *`,
    [req.user.id, category || 'other', message]
  );
  res.status(201).json(result.rows[0]);
});

router.get('/feedback', requireAuth, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access only' });
  }
  const result = await pool.query(
    `SELECT f.*, u.name AS user_name FROM feedback f JOIN users u ON u.id = f.user_id ORDER BY f.created_at DESC`
  );
  res.json(result.rows);
});

module.exports = router;