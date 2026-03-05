const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { authenticate, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

const AVATAR_COLORS = [
  '#003399', '#0052cc', '#1a7fe8', '#003366',
  '#006400', '#2d6a4f', '#d62828', '#8338ec',
  '#fb8500', '#023e8a', '#6d597a', '#b5838d'
];

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { username, display_name, email, password, language, gdpr_consent } = req.body;

  if (!username || !display_name || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  if (!gdpr_consent) {
    return res.status(400).json({ error: 'GDPR consent is required' });
  }
  if (username.length < 2 || username.length > 30) {
    return res.status(400).json({ error: 'Username must be 2-30 characters' });
  }
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return res.status(400).json({ error: 'Username can only contain letters, numbers, and underscores' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE username = ? OR email = ?').get(username, email);
  if (existing) {
    return res.status(409).json({ error: 'Username or email already taken' });
  }

  const password_hash = await bcrypt.hash(password, 12);
  const id = uuidv4();
  const created_at = new Date().toISOString();
  const avatar_color = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

  db.prepare(`
    INSERT INTO users (id, username, display_name, email, password_hash, avatar_color, created_at, language, gdpr_consented, gdpr_consented_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
  `).run(id, username.toLowerCase(), display_name, email.toLowerCase(), password_hash, avatar_color, created_at, language || 'en', created_at);

  const token = jwt.sign({ userId: id }, JWT_SECRET, { expiresIn: '30d' });
  const user = db.prepare('SELECT id, username, display_name, email, bio, location, avatar_color, created_at, followers_count, following_count, posts_count, language, is_verified FROM users WHERE id = ?').get(id);

  res.status(201).json({ token, user });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '30d' });
  const { password_hash, ...safeUser } = user;

  res.json({ token, user: safeUser });
});

// GET /api/auth/me
router.get('/me', authenticate, (req, res) => {
  const user = db.prepare('SELECT id, username, display_name, email, bio, location, website, avatar_color, created_at, followers_count, following_count, posts_count, language, is_verified FROM users WHERE id = ?').get(req.userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ user });
});

// PUT /api/auth/profile
router.put('/profile', authenticate, (req, res) => {
  const { display_name, bio, location, website, language } = req.body;
  db.prepare(`
    UPDATE users SET display_name = COALESCE(?, display_name),
    bio = COALESCE(?, bio), location = COALESCE(?, location),
    website = COALESCE(?, website), language = COALESCE(?, language)
    WHERE id = ?
  `).run(display_name, bio, location, website, language, req.userId);

  const user = db.prepare('SELECT id, username, display_name, email, bio, location, website, avatar_color, created_at, followers_count, following_count, posts_count, language, is_verified FROM users WHERE id = ?').get(req.userId);
  res.json({ user });
});

module.exports = router;
