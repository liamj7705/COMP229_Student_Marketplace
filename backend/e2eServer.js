// Self-contained backend server for Cypress E2E tests.
// Uses an in-memory MongoDB instance so E2E tests never touch real/Atlas data.
const express = require('express');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'coltcart-e2e-jwt-secret';

const app = require('./server');
const User = require('./models/User');
const Listing = require('./models/Listing');

const SEED_PASSWORD = 'password123';

const SEED_USERS = [
  { name: 'Alex Chen', email: 'alex.seed@my.centennialcollege.ca', program: 'Software Engineering Technology' },
  { name: 'Priya Patel', email: 'priya.seed@my.centennialcollege.ca', program: 'Business Administration' },
  { name: 'Jordan Smith', email: 'jordan.seed@my.centennialcollege.ca', program: 'Game Programming' },
  { name: 'Admin User', email: 'admin.seed@my.centennialcollege.ca', program: 'Staff', role: 'admin' },
];

const SEED_LISTINGS = [
  {
    seller: 0,
    title: 'Intro to Java Programming (12th ed.)',
    listingType: 'sale',
    category: 'textbook',
    price: 45,
    condition: 'good',
    courseCode: 'COMP122',
    isbn: '9780136520238',
    location: 'Progress Campus Library',
    description: 'Some highlighting in the first three chapters. Otherwise clean.',
  },
  {
    seller: 1,
    title: 'IKEA desk, white',
    listingType: 'sale',
    category: 'furniture',
    price: 30,
    condition: 'fair',
    location: 'Scarborough, pickup only',
    description: 'Sturdy desk, a few scratches on top. Fits a laptop and monitor.',
  },
  {
    seller: 2,
    title: 'TI-84 Plus graphing calculator',
    listingType: 'rent',
    category: 'electronics',
    price: 10,
    priceUnit: 'week',
    condition: 'like new',
    location: 'Progress Campus',
    description: 'Rent it for exam week. Batteries included.',
  },
  {
    seller: 0,
    title: 'Java and web dev tutoring',
    listingType: 'service',
    category: 'other',
    price: 25,
    priceUnit: 'hour',
    location: 'Online or Progress Campus',
    description: 'Help with COMP229, COMP122 and assignments. First session half price.',
  },
  {
    seller: 1,
    title: 'Winter jacket (size M)',
    listingType: 'trade',
    category: 'clothing',
    tradeFor: 'A size L jacket or a backpack',
    condition: 'good',
    location: 'Story Arts Centre',
    description: 'Warm winter jacket that is a little too small for me.',
  },
  {
    seller: 2,
    title: 'COMP229 study notes (PDF)',
    listingType: 'sale',
    category: 'digital',
    price: 5,
    courseCode: 'COMP229',
    location: 'Morningside Campus',
    description: 'Organized notes for every week, including Express and MongoDB examples.',
  },
  {
    seller: 0,
    title: 'Scientific calculator and geometry set',
    listingType: 'sale',
    category: 'school supplies',
    price: 12,
    condition: 'good',
    status: 'sold',
    location: 'Progress Campus',
    description: 'Already sold. Kept as an example of a closed listing.',
  },
];

async function resetAndSeed() {
  await Promise.all([Listing.deleteMany({}), User.deleteMany({})]);
  const createdUsers = await User.create(
    SEED_USERS.map((u) => ({ ...u, password: SEED_PASSWORD }))
  );
  await Listing.create(
    SEED_LISTINGS.map((l) => ({ ...l, seller: createdUsers[l.seller]._id }))
  );
}

async function start() {
  const mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await resetAndSeed();

  const e2eApp = express();
  e2eApp.get('/api/e2e/health', (req, res) => {
    res.json({ ok: true });
  });
  e2eApp.post('/api/e2e/reset', async (req, res, next) => {
    try {
      await resetAndSeed();
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });
  e2eApp.use(app);

  const port = Number(process.env.E2E_API_PORT || 5001);
  const server = e2eApp.listen(port, '127.0.0.1', () => {
    console.log(`E2E API server running on http://127.0.0.1:${port}`);
  });

  const shutdown = async () => {
    server.close();
    await mongoose.disconnect();
    await mongo.stop();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('Failed to start E2E backend:', err);
  process.exit(1);
});
