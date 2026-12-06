require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const compression = require('compression');
const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const listingRoutes = require('./routes/listingRoutes');

const app = express();

// CORS: which websites may call this API.
// CLIENT_URL = comma-separated list, e.g. "https://coltcart.vercel.app,http://localhost:5173"
// If CLIENT_URL is not set, every website is allowed (handy during development).
const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((url) => url.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length ? allowedOrigins : true,
  })
);

// Middleware
app.use(compression()); // gzip responses so they download faster
app.use(express.json({ limit: '10mb' }));

// Health check: always available at /api/health.
// It is also shown at / when the React frontend has not been built (see below).
const healthCheck = (req, res) => {
  res.json({
    message: 'Welcome to the ColtCart API - Centennial College Student Marketplace',
    status: 'running',
    version: '1.2.0',
  });
};
app.get('/api/health', healthCheck);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/listings', listingRoutes);

// 404 handler for unknown API routes
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Serve built React frontend in single-service deployments (when frontend/dist exists)
const frontendDist = path.resolve(__dirname, '../frontend/dist');
const frontendIndex = path.join(frontendDist, 'index.html');

if (fs.existsSync(frontendIndex)) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res) => {
    res.sendFile(frontendIndex);
  });
} else {
  app.get('/', healthCheck);
  app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
  });
}

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

const PORT = process.env.PORT || 5000;

// Only connect and start listening when run directly (npm start / npm run dev).
// Tests import the app without starting the server or touching the real database.
if (require.main === module) {
  connectDB().then(() => {
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  });
}

module.exports = app;
