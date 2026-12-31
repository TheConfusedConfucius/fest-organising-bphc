const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/admin/stats', requireAuth, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access only' });
  }

  const [pending, approved, sales, footfall] = await Promise.all([
    pool.query(`SELECT COUNT(*) FROM bookings WHERE status = 'pending'`),
    pool.query(`SELECT COUNT(*) FROM bookings WHERE status = 'approved'`),
    pool.query(`SELECT COALESCE(SUM(amount), 0) AS total FROM coupon_redemptions`),
    pool.query(
      `SELECT COUNT(DISTINCT ci.person_id) FROM checkins ci
       JOIN users u ON u.id = ci.person_id
       WHERE u.role IN ('student', 'visitor')`
    ),
  ]);

  res.json({
    pendingBookings: Number(pending.rows[0].count),
    approvedBookings: Number(approved.rows[0].count),
    totalSales: Number(sales.rows[0].total),
    footfall: Number(footfall.rows[0].count),
  });
});

module.exports = router;