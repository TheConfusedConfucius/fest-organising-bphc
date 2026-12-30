require('dotenv').config();
const bcrypt = require('bcrypt');
const pool = require('./db');

const SEED_PASSWORD = 'password123'; // same password for every seed user, demo convenience only

async function seed() {
  const hash = await bcrypt.hash(SEED_PASSWORD, 10);

  const users = [
    { name: 'Dr. Admin',      email: 'admin@fest.com',     role: 'admin',         profile: { subtype: 'professor' } },
    { name: 'Riya POR',       email: 'por@fest.com',       role: 'fob',           profile: { canViewDashboard: true, canScanEntry: false } },
    { name: 'Guard Sam',      email: 'guard@fest.com',     role: 'fob',           profile: { canViewDashboard: false, canScanEntry: true } },
    { name: 'Novan Student',  email: 'student@fest.com',   role: 'student',       profile: {} },
    { name: 'Snack Co',       email: 'vendor@fest.com',    role: 'vendor',        profile: { stallCategory: 'food' } },
    { name: 'Acme Sponsor',   email: 'sponsor@fest.com',   role: 'sponsor',       profile: { company: 'Acme Inc', pointOfContactId: null, contribution: 50000 } },
    { name: 'Gold Visitor',   email: 'gold@fest.com',      role: 'visitor',       profile: { tier: 'gold' } },
    { name: 'Silver Visitor', email: 'silver@fest.com',    role: 'visitor',       profile: { tier: 'silver' } },
    { name: 'Bronze Visitor', email: 'bronze@fest.com',    role: 'visitor',       profile: { tier: 'bronze' } },
    { name: 'Dr. Rao',        email: 'speaker@fest.com',   role: 'special_guest', profile: { guestType: 'speaker', pointOfContactId: null, topicOrActType: 'AI Ethics', honorarium: 15000 } },
    { name: 'DJ Someone',     email: 'performer@fest.com', role: 'special_guest', profile: { guestType: 'performer', pointOfContactId: null, topicOrActType: 'DJ', honorarium: 25000 } },
  ];

  for (const u of users) {
    await pool.query(
      `INSERT INTO users (name, email, password_hash, role, role_profile)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING`,
      [u.name, u.email, hash, u.role, u.profile]
    );
  }

  await pool.query(
    `INSERT INTO bookables (name, resource_type, capacity, location)
     VALUES ('Main Auditorium', 'auditorium', 500, 'Block A')`
  );

  await pool.query(
    `INSERT INTO events (name, description, start_time, end_time, fest, price, organizer_phone, clubs)
     VALUES ('Opening Ceremony', 'Kickoff event', '2027-02-01 18:00+05:30', '2027-02-01 20:00+05:30', 'ATMoS', 0, '9876543210', ARRAY['Cultural Committee'])`
  );

  console.log('Seed complete. All seed users share password:', SEED_PASSWORD);
  await pool.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  pool.end();
});