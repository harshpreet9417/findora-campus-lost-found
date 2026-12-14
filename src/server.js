const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const logger = require('./utils/logger');

// Route imports
const authRoutes = require('./routes/authRoutes');
const itemRoutes = require('./routes/itemRoutes');
const claimRoutes = require('./routes/claimRoutes');
const modRoutes = require('./routes/modRoutes');
const adminRoutes = require('./routes/adminRoutes');

// Connect to MongoDB
connectDB();

const app = express();

// Global Middlewares
app.use(cors());
app.use(morgan('dev'));
app.use(morgan('combined', { stream: logger.morganStream }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded static files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

const clientDistPath = path.join(__dirname, '../client/dist');
const clientIndexHtml = path.join(clientDistPath, 'index.html');
const serveClientBuild =
  process.env.NODE_ENV === 'production' && fs.existsSync(clientIndexHtml);

// Health Check / API info
app.get('/api', (req, res) => {
  res.status(200).json({
    project: 'Findora - Smart Campus Lost & Found System API',
    institution: 'Chitkara University',
    version: '1.0.0',
    status: 'online',
    documentation: '/api/health',
  });
});

if (!serveClientBuild) {
  app.get('/', (req, res) => {
    res.status(200).json({
      project: 'Findora - Smart Campus Lost & Found System API',
      institution: 'Chitkara University',
      version: '1.0.0',
      status: 'online',
      documentation: '/api/health',
    });
  });
}

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Mount API Endpoints
app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/claims', claimRoutes);
app.use('/api/moderation', modRoutes);
app.use('/api/admin', adminRoutes);

// Serve built React frontend in production (Render single-service deployment)
if (serveClientBuild) {
  app.use(express.static(clientDistPath));
  app.use((req, res, next) => {
    if (
      req.method === 'GET' &&
      !req.path.startsWith('/api') &&
      !req.path.startsWith('/uploads')
    ) {
      return res.sendFile(clientIndexHtml);
    }
    next();
  });
}

// Catch-all 404 handler for undefined routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Resource not found at endpoint: ${req.method} ${req.originalUrl}`,
  });
});

// Central Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(
      `[Findora API] Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`
    );
    console.log(`[Findora API] Base URL: http://localhost:${PORT}`);
  });
}

module.exports = app;
