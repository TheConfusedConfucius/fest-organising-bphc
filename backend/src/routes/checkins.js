const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/checkins', requireAuth, async (req, res) => {
  if (!['admin', 'fob'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Only gate staff can check guests in' });
  }
  const { personId } = req.body;
  const result = await pool.query(
    `INSERT INTO checkins (person_id, guard_id) VALUES ($1, $2) RETURNING *`,
    [personId, req.user.id]
  );
  res.status(201).json(result.rows[0]);
});

module.exports = router;