const express = require('express');
require('dotenv').config();
const pool = require('./db');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const bookableRoutes = require('./routes/bookables');
const bookingRoutes = require('./routes/bookings');
const walletRoutes = require('./routes/wallet');
const app = express();
const eventRoutes = require('./routes/events');

app.use(eventRoutes);
app.use(cors());
app.use(express.json());
app.use(authRoutes);
app.use(bookableRoutes);
app.use(bookingRoutes);
app.use(walletRoutes);
const PORT = process.env.PORT || 5000;

pool.query('SELECT NOW()')
  .then(() => console.log('Database connected'))
  .catch((err) => console.error('Database connection failed:', err.message));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});