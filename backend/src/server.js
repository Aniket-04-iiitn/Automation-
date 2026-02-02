require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');

const { authMiddleware } = require('./utils/authMiddleware');
const adminRoutes = require('./routes/admin');
const clientRoutes = require('./routes/client');
const licenseRoutes = require('./routes/license');

const app = express();

// Basic hardening
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000
});
app.use('/api/', apiLimiter);

// Health
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Routes
app.use('/api/license', licenseRoutes);
app.use('/api/admin', authMiddleware('admin'), adminRoutes);
app.use('/api/client', authMiddleware('client'), clientRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error', err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

// Start server
const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/social_blaster';

console.log('[SERVER] Initializing backend server...');
console.log('[SERVER] MONGO_URI:', MONGO_URI);
console.log('[SERVER] PORT:', PORT);
console.log('[SERVER] MONGO_URI:', MONGO_URI);

// Attempt to connect to MongoDB, but don't block server startup
mongoose
  .connect(MONGO_URI, {
    serverSelectionTimeoutMS: 3000,
    connectTimeoutMS: 3000
  })
  .then(() => {
    console.log('[MONGO] Connected successfully');
  })
  .catch((err) => {
    console.warn('[MONGO] Connection failed (server will start without DB):', err.message);
  });

app.listen(PORT, () => {
  console.log(`[SERVER] Listening on port ${PORT}`);
});
