const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/bookables', requireAuth, async (req, res) => {
  const result = await pool.query('SELECT * FROM bookables ORDER BY name');
  res.json(result.rows);
});

router.post('/bookables', requireAuth, async (req, res) => {
  if (!['admin', 'fob'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Insufficient permissions' });
  }
  const { name, resourceType, capacity, location } = req.body;
  const result = await pool.query(
    `INSERT INTO bookables (name, resource_type, capacity, location) VALUES ($1, $2, $3, $4) RETURNING *`,
    [name, resourceType, capacity, location]
  );
  res.status(201).json(result.rows[0]);
});

module.exports = router;