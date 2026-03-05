const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// GET /api/gdpr/export - Download all personal data
router.get('/export', authenticate, (req, res) => {
  const user = db.prepare('SELECT id, username, display_name, email, bio, location, website, created_at, language, gdpr_consented_at FROM users WHERE id = ?').get(req.userId);
  const posts = db.prepare('SELECT id, content, reply_to_id, repost_of_id, created_at, likes_count, reposts_count FROM posts WHERE user_id = ?').all(req.userId);
  const likes = db.prepare('SELECT post_id, created_at FROM likes WHERE user_id = ?').all(req.userId);
  const following = db.prepare(`
    SELECT u.username, u.display_name, f.created_at
    FROM follows f JOIN users u ON u.id = f.following_id
    WHERE f.follower_id = ?
  `).all(req.userId);
  const followers = db.prepare(`
    SELECT u.username, u.display_name, f.created_at
    FROM follows f JOIN users u ON u.id = f.follower_id
    WHERE f.following_id = ?
  `).all(req.userId);

  const exportData = {
    exported_at: new Date().toISOString(),
    gdpr_notice: 'This is all personal data Agora holds about you, in accordance with GDPR Article 20 (Right to Data Portability).',
    user_profile: user,
    posts,
    likes,
    following,
    followers
  };

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="agora-data-export-${user.username}-${new Date().toISOString().split('T')[0]}.json"`);
  res.json(exportData);
});

// DELETE /api/gdpr/account - Delete account (right to erasure)
router.delete('/account', authenticate, async (req, res) => {
  const { password } = req.body;
  if (!password) return res.status(400).json({ error: 'Password required to delete account' });

  const user = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.userId);
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return res.status(401).json({ error: 'Incorrect password' });

  // Cascade delete via foreign keys
  db.prepare('DELETE FROM users WHERE id = ?').run(req.userId);

  res.json({
    success: true,
    message: 'Your account and all associated data have been permanently deleted in accordance with GDPR Article 17 (Right to Erasure).'
  });
});

// GET /api/gdpr/privacy-info
router.get('/privacy-info', (req, res) => {
  res.json({
    platform: 'Agora - The European Public Square',
    data_controller: 'Agora Platform B.V.',
    data_protection_officer: 'dpo@agora.eu',
    legal_basis: 'Legitimate interest and consent (GDPR Article 6)',
    data_retention: '3 years after last activity, or until account deletion',
    rights: [
      'Right of access (Article 15)',
      'Right to rectification (Article 16)',
      'Right to erasure (Article 17)',
      'Right to restriction of processing (Article 18)',
      'Right to data portability (Article 20)',
      'Right to object (Article 21)'
    ],
    dsa_compliance: 'This platform complies with the EU Digital Services Act (DSA)',
    supervisory_authority: 'You may lodge a complaint with your national data protection authority'
  });
});

module.exports = router;
