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

// Purchase coupons — deducts balance atomically, creates a pending-collection record
router.post('/coupons/purchase', requireAuth, async (req, res) => {
  const { items } = req.body; // [{ denomination: 50, quantity: 4 }, ...]
  const total = items.reduce((sum, i) => sum + i.denomination * i.quantity, 0);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const deduct = await client.query(
      `UPDATE wallets SET balance = balance - $1 WHERE user_id = $2 AND balance >= $1 RETURNING *`,
      [total, req.user.id]
    );
    if (deduct.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    const purchase = await client.query(
      `INSERT INTO coupon_purchases (person_id, items) VALUES ($1, $2) RETURNING *`,
      [req.user.id, JSON.stringify(items)]
    );

    await client.query('COMMIT');
    res.status(201).json(purchase.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
});

// Collect — scanned at the coupon collection point, mints the actual spendable tokens
router.post('/coupons/purchase/:id/collect', requireAuth, async (req, res) => {
  const purchase = await pool.query('SELECT * FROM coupon_purchases WHERE id = $1', [req.params.id]);
  const row = purchase.rows[0];

  if (!row) return res.status(404).json({ error: 'Purchase not found' });
  if (row.status === 'collected') return res.status(409).json({ error: 'Already collected' });

  const minted = [];
  for (const item of row.items) {
    for (let i = 0; i < item.quantity; i++) {
      const coupon = await pool.query(
        `INSERT INTO coupons (coupon_purchase_id, denomination) VALUES ($1, $2) RETURNING *`,
        [row.id, item.denomination]
      );
      minted.push(coupon.rows[0]);
    }
  }

  await pool.query(`UPDATE coupon_purchases SET status = 'collected' WHERE id = $1`, [row.id]);
  res.json({ purchaseId: row.id, coupons: minted });
});

// Redeem — vendor scans a coupon at their stall
router.post('/coupons/:id/redeem', requireAuth, async (req, res) => {
  if (req.user.role !== 'vendor') {
    return res.status(403).json({ error: 'Only vendors can redeem coupons' });
  }

  const coupon = await pool.query('SELECT * FROM coupons WHERE id = $1', [req.params.id]);
  const row = coupon.rows[0];

  if (!row) return res.status(404).json({ error: 'Coupon not found' });
  if (row.status === 'redeemed') {
    return res.status(409).json({ error: 'Coupon already redeemed — rejecting double-spend/forged reuse' });
  }

  try {
    await pool.query(
      `INSERT INTO coupon_redemptions (coupon_id, vendor_id, amount) VALUES ($1, $2, $3)`,
      [row.id, req.user.id, row.denomination]
    );
    await pool.query(`UPDATE coupons SET status = 'redeemed' WHERE id = $1`, [row.id]);
    res.json({ success: true, denomination: row.denomination });
  } catch (err) {
    if (err.code === '23505') {
      // UNIQUE constraint on coupon_redemptions.coupon_id — same race-condition protection as the booking exclusion constraint
      return res.status(409).json({ error: 'Coupon already redeemed (concurrent redemption blocked)' });
    }
    throw err;
  }
});

router.get('/wallet', requireAuth, async (req, res) => {
  const result = await pool.query('SELECT * FROM wallets WHERE user_id = $1', [req.user.id]);
  res.json(result.rows[0] || { user_id: req.user.id, balance: 0 });
});

router.get('/coupons/mine', requireAuth, async (req, res) => {
  const result = await pool.query(
    `SELECT c.id, c.denomination, c.status
     FROM coupons c
     JOIN coupon_purchases cp ON cp.id = c.coupon_purchase_id
     WHERE cp.person_id = $1
     ORDER BY c.denomination DESC`,
    [req.user.id]
  );
  res.json(result.rows);
});

module.exports = router;