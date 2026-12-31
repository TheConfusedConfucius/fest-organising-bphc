const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();


router.post('/bookings', requireAuth, async (req, res) => {
  const allowedRoles = ['admin', 'fob', 'vendor', 'sponsor'];
  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Your role cannot request bookings' });
  }
  //Commenting here to ensure booking issue solves
  const { bookableId, startTime, endTime, purpose, headcount, requirements } = req.body;
  const result = await pool.query(
    `INSERT INTO bookings (bookable_id, requester_id, time_range, purpose, headcount, requirements)
     VALUES ($1, $2, tstzrange($3, $4), $5, $6, $7)
     RETURNING *`,
    [bookableId, req.user.id, startTime, endTime, purpose, headcount, requirements]
  );
  res.status(201).json(result.rows[0]);
});

router.get('/bookings', requireAuth, async (req, res) => {
  const result = await pool.query('SELECT * FROM bookings ORDER BY time_range');
  res.json(result.rows);
});

router.patch('/bookings/:id/approve', requireAuth, async (req, res) => {
  if (!['admin', 'fob'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Insufficient permissions' });
  }
  try {
    const result = await pool.query(
      `UPDATE bookings SET status = 'approved' WHERE id = $1 RETURNING *`,
      [req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23P01') {
      return res.status(409).json({ error: 'This slot conflicts with an already-approved booking' });
    }
    throw err;
  }
});

router.patch('/bookings/:id/reject', requireAuth, async (req, res) => {
  if (!['admin', 'fob'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Insufficient permissions' });
  }
  const result = await pool.query(
    `UPDATE bookings SET status = 'rejected' WHERE id = $1 RETURNING *`,
    [req.params.id]
  );
  res.json(result.rows[0]);
});

module.exports = router;