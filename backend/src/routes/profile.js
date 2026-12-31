const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');
const hydrateUser = require('../classes/hydrate');

const router = express.Router();

router.get('/profile', requireAuth, async (req, res) => {
  const result = await pool.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
  const row = result.rows[0];
  if (!row) return res.status(404).json({ error: 'Not found' });

  const user = hydrateUser(row);
  const profile = { name: user.name, role: row.role };

  if (row.role === 'student') {
    profile.studentId = user.id;
  }

  if (row.role === 'visitor') {
    profile.visitorId = user.id;
    profile.tier = user.getTier();
    profile.accommodation = user.accommodation;
    profile.gateQR = user.getQRGate();
  }

  if (row.role === 'sponsor') {
    profile.company = user.company;
    profile.contribution = user.contribution;
    if (user.pointOfContactId) {
      const poc = await pool.query('SELECT name, email FROM users WHERE id = $1', [user.pointOfContactId]);
      profile.pointOfContact = poc.rows[0] || null;
    } else {
      profile.pointOfContact = null;
    }
  }

  res.json(profile);
});

module.exports = router;