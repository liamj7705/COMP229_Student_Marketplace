const request = require('supertest');
const app = require('../server');
const User = require('../models/User');

// Registers a user through the API and returns { user, token }
const registerUser = async (overrides = {}) => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Test Student',
      email: 'student@my.centennialcollege.ca',
      password: 'secret123',
      program: 'Software Engineering',
      ...overrides,
    });
  return res.body;
};

// Creates an admin user (role can't be set through /register, so we set it directly)
const registerAdmin = async () => {
  const { user } = await registerUser({ name: 'Admin', email: 'admin@centennialcollege.ca' });
  await User.findByIdAndUpdate(user._id, { role: 'admin' });
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@centennialcollege.ca', password: 'secret123' });
  return res.body;
};

const sampleListing = {
  title: 'Calculus Textbook',
  description: 'Used for MATH 101, good condition',
  category: 'textbook',
  price: 40,
};

module.exports = { app, request, registerUser, registerAdmin, sampleListing };
