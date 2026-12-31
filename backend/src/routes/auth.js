const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const hydrateUser = require('../classes/hydrate');
const { authLimiter } = require('../middleware/rateLimit');
const router = express.Router();

//Route for Logging in
router.post('/login', authLimiter, async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  const row = result.rows[0];

  if (!row) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const passwordMatches = await bcrypt.compare(password, row.password_hash);
  if (!passwordMatches) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  if (row.account_status === 'pending') {
    return res.status(403).json({ error: 'Your account is pending admin approval' });
  }
  if (row.account_status === 'rejected') {
    return res.status(403).json({ error: 'Your account request was not approved' });
  }

  const user = hydrateUser(row);

  const token = jwt.sign(
    { id: user.id, role: row.role },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );

  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      role: row.role,
      permissions: user.getPermissions(),
    },
  });
});


//Route for new user to log in

router.post('/register', authLimiter, async (req, res) => {
  const { name, email, password, role, tier } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: 'Name, email, password, and role are required' });
  }
  if (!['student', 'visitor'].includes(role)) {
    return res.status(400).json({ error: 'Self-registration is only available for Student or Visitor' });
  }
  if (role === 'visitor' && !['gold', 'silver', 'bronze'].includes(tier)) {
    return res.status(400).json({ error: 'Visitors must select a tier' });
  }

  const hash = await bcrypt.hash(password, 10);
  const roleProfile = role === 'visitor' ? { tier } : {};

  try {
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, role, role_profile, account_status)
       VALUES ($1, $2, $3, $4, $5, 'pending') RETURNING id, name, role`,
      [name, email, hash, role, roleProfile]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }
    throw err;
  }
});

module.exports = router;