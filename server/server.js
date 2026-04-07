require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const path = require('path');

// Initialize database
require('./database/init');

const morningRoutineRoutes = require('./routes/morningRoutine');
const coffeeReadingRoutes = require('./routes/coffeeReading');
const collegeAttendanceRoutes = require('./routes/collegeAttendance');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type'],
}));
app.use(express.json());

// Rate limiting — 200 requests per 15 minutes per IP
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests, please try again later.' },
});
app.use('/api/', apiLimiter);

// API Routes
app.use('/api/morning-routine', morningRoutineRoutes);
app.use('/api/coffee-reading', coffeeReadingRoutes);
app.use('/api/college-attendance', collegeAttendanceRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Global error handler
app.use((err, req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Daily Tracker API server running on http://localhost:${PORT}`);
});

module.exports = app;
