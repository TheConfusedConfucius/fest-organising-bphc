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
const adminRoutes = require('./routes/admin');
const profileRoutes = require('./routes/profile');
const checkinRoutes = require('./routes/checkins');
const feedbackRoutes = require('./routes/feedback');
const accountRoutes = require('./routes/accounts');
const { generalLimiter } = require('./middleware/rateLimit');
//cors() use starts here
app.use(cors());
//Add any other app.use here, and not above app.use(cors());
app.use(generalLimiter);
app.use(accountRoutes);
app.use(adminRoutes);
app.use(eventRoutes);
app.use(express.json());
app.use(authRoutes);
app.use(bookableRoutes);
app.use(bookingRoutes);
app.use(walletRoutes);
app.use(profileRoutes);
app.use(checkinRoutes);
app.use(feedbackRoutes);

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