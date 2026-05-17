require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { port, frontendUrl, nodeEnv } = require('./config');
const { limiter } = require('./middleware/rateLimiter');
const { errorHandler, notFound } = require('./middleware/errorHandler');

// ── Routes ────────────────────────────────────────────────────────────────────
const authRoutes = require('./routes/auth.routes');
const goalsRoutes = require('./routes/goals.routes');
const checkinsRoutes = require('./routes/checkins.routes');
const adminRoutes = require('./routes/admin.routes');
const reportsRoutes = require('./routes/reports.routes');
const automationRoutes = require('./routes/automation.routes');

const app = express();

// ── Security Middleware ───────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: [frontendUrl, 'http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ── General Middleware ────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(nodeEnv === 'development' ? 'dev' : 'combined'));
app.use(limiter);

// ── Health Check ──────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    success: true,
    service: 'AtomQuest Goal Portal API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    environment: nodeEnv,
  });
});

// ── API Routes ────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/goals', goalsRoutes);
app.use('/api/checkins', checkinsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api', automationRoutes); // Mounts: /api/escalations/pending, /api/checkins/missed, etc.

// ── 404 & Error Handlers ──────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── Start Server ──────────────────────────────────────────────────────────────
app.listen(port, () => {
  console.log(`
  ╔══════════════════════════════════════════════════╗
  ║   AtomQuest Goal Portal API                      ║
  ║   Running on http://localhost:${port}                ║
  ║   Environment: ${nodeEnv.toUpperCase().padEnd(32)}║
  ╚══════════════════════════════════════════════════╝
  `);
});

module.exports = app;
