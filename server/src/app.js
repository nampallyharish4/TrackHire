const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { isDbConnected } = require('./config/db');
const AppError = require('./utils/AppError');
const errorMiddleware = require('./middleware/error.middleware');
const authRoutes = require('./routes/auth.routes');
const applicationRoutes = require('./routes/application.routes');

const app = express();

app.set('trust proxy', 1);

const normalizeOrigin = (value) => (value || '').trim().replace(/\/+$/, '');

const allowedOrigins = [process.env.CLIENT_URL, process.env.APP_URL]
  .filter(Boolean)
  .flatMap((entry) => entry.split(','))
  .map(normalizeOrigin)
  .filter(Boolean);

const corsOptionsDelegate = (req, callback) => {
  const origin = normalizeOrigin(req.header('Origin'));
  const secFetchSite = req.header('Sec-Fetch-Site');
  const forwardedHost = (req.header('X-Forwarded-Host') || '').split(',')[0].trim();
  const forwardedProto = (req.header('X-Forwarded-Proto') || req.protocol).split(',')[0].trim();
  const requestHostOrigin = normalizeOrigin(`${req.protocol}://${req.get('host')}`);
  const forwardedOrigin = forwardedHost
    ? normalizeOrigin(`${forwardedProto}://${forwardedHost}`)
    : '';

  if (
    !origin ||
    secFetchSite === 'same-origin' ||
    origin === requestHostOrigin ||
    (forwardedOrigin && origin === forwardedOrigin) ||
    allowedOrigins.length === 0 ||
    allowedOrigins.includes(origin)
  ) {
    return callback(null, { origin: true, credentials: true });
  }

  return callback(null, { origin: false });
};

app.use(
  helmet({
    contentSecurityPolicy: false,
    frameguard: false,
    crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: false,
  })
);
app.use('/api', cors(corsOptionsDelegate));
app.use(express.json({ limit: '100kb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'TrackHire API is healthy',
    environment: process.env.NODE_ENV || 'development',
    database: isDbConnected() ? 'connected' : 'memory',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);

// Serve built React frontend in single-process mode
const clientDistPath = path.resolve(__dirname, '../../client/dist');
const clientIndexPath = path.join(clientDistPath, 'index.html');

if (fs.existsSync(clientDistPath)) {
  app.use(
    express.static(clientDistPath, {
      maxAge: process.env.NODE_ENV === 'production' ? '7d' : 0,
      index: false,
    })
  );

  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api') && fs.existsSync(clientIndexPath)) {
      res.set('Cache-Control', 'no-cache');
      return res.sendFile(clientIndexPath);
    }
    return next();
  });
}

app.use((req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
});

app.use(errorMiddleware);

module.exports = app;
