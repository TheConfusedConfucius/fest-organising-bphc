const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Top up own wallet
router.post('/wallet/topup', requireAuth, async (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0) {
    return res.status(400).json({ error: 'Amount must be positive' });
  }

  const result = await pool.query(
    `INSERT INTO wallets (user_id, balance) VALUES ($1, $2)
     ON CONFLICT (user_id) DO UPDATE SET balance = wallets.balance + $2
     RETURNING *`,
    [req.user.id, amount]
  );
  res.json(result.rows[0]);
});

router.get('/wallet', requireAuth, async (req, res) => {
  const result = await pool.query('SELECT * FROM wallets WHERE user_id = $1', [req.user.id]);
  res.json(result.rows[0] || { user_id: req.user.id, balance: 0 });
});

module.exports = router;