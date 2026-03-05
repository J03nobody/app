const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// GET /api/notifications
router.get('/', authenticate, (req, res) => {
  const { cursor, limit = 30 } = req.query;
  const lim = Math.min(parseInt(limit), 50);

  let notifications;
  if (cursor) {
    notifications = db.prepare(`
      SELECT n.*, u.username as actor_username, u.display_name as actor_display_name, u.avatar_color as actor_avatar_color,
      p.content as post_content
      FROM notifications n
      JOIN users u ON u.id = n.actor_id
      LEFT JOIN posts p ON p.id = n.post_id
      WHERE n.user_id = ? AND n.created_at < ?
      ORDER BY n.created_at DESC LIMIT ?
    `).all(req.userId, cursor, lim);
  } else {
    notifications = db.prepare(`
      SELECT n.*, u.username as actor_username, u.display_name as actor_display_name, u.avatar_color as actor_avatar_color,
      p.content as post_content
      FROM notifications n
      JOIN users u ON u.id = n.actor_id
      LEFT JOIN posts p ON p.id = n.post_id
      WHERE n.user_id = ?
      ORDER BY n.created_at DESC LIMIT ?
    `).all(req.userId, lim);
  }

  const unread_count = db.prepare('SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0').get(req.userId).count;

  res.json({
    notifications,
    unread_count,
    next_cursor: notifications.length === lim ? notifications[notifications.length - 1].created_at : null
  });
});

// POST /api/notifications/read
router.post('/read', authenticate, (req, res) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.userId);
  res.json({ success: true });
});

module.exports = router;
