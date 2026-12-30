const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/events', requireAuth, async (req, res) => {
  const result = await pool.query('SELECT * FROM events ORDER BY start_time');
  res.json(result.rows);
});

module.exports = router;