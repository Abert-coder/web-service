/**
 * Kampala Room Rental Platform - Backend Server
 * Node.js + Express server with security middleware
 */

const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

// Import routes
const roomsRouter = require('./routes/rooms');
const authRouter = require('./routes/auth');

// Initialize express app
const app = express();
const PORT = process.env.PORT || 3000;

// ============== SECURITY MIDDLEWARE ==============

// Helmet: Set security HTTP headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://wa.me"],
      fontSrc: ["'self'", "https:", "data:"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'self'", "https:"],
    },
  },
}));

// Enable CORS for all routes (can be restricted to origin as needed)
app.use(cors());

// Rate limiter: Prevent spam attacks
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});
app.use(limiter);

// Stricter rate limit for POST /rooms (add room endpoint)
const createLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // Max 20 rooms per hour per IP
  message: 'Too many rooms created. Please try again later.',
});

// ============== BODY PARSING MIDDLEWARE ==============

// Parse JSON bodies
app.use(bodyParser.json({ limit: '5mb' }));
app.use(bodyParser.urlencoded({ limit: '5mb', extended: true }));

// ============== STATIC FILES ==============

// Serve static files from public folder
app.use(express.static(path.join(__dirname, 'public')));

// ============== ROUTES ==============

// API routes
app.use('/api/rooms', roomsRouter);
app.use('/api/auth', authRouter);

// Home route - serve index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Listings route
app.get('/listings', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'listings.html'));
});

// Room details route
app.get('/room-details', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'room-details.html'));
});

// Post room route
app.get('/post-room', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'post-room.html'));
});

// Login route
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Profile route
app.get('/profile', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'profile.html'));
});

// ============== ERROR HANDLER ==============

app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// ============== START SERVER ==============

app.listen(PORT, () => {
  console.log(`\n✓ Kampala Room Rental Platform running at http://localhost:${PORT}`);
  console.log(`✓ Open your browser and navigate to http://localhost:${PORT}\n`);
});
