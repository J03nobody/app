const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { authenticate, optionalAuth } = require('../middleware/auth');

const router = express.Router();

function enrichPost(post, userId) {
  const author = db.prepare('SELECT id, username, display_name, avatar_color, is_verified FROM users WHERE id = ?').get(post.user_id);
  let liked = false, reposted = false;
  if (userId) {
    liked = !!db.prepare('SELECT 1 FROM likes WHERE user_id = ? AND post_id = ?').get(userId, post.id);
    reposted = !!db.prepare('SELECT 1 FROM posts WHERE user_id = ? AND repost_of_id = ?').get(userId, post.id);
  }
  let repost_of = null;
  if (post.repost_of_id) {
    const original = db.prepare('SELECT * FROM posts WHERE id = ?').get(post.repost_of_id);
    if (original) {
      const origAuthor = db.prepare('SELECT id, username, display_name, avatar_color, is_verified FROM users WHERE id = ?').get(original.user_id);
      repost_of = { ...original, author: origAuthor };
    }
  }
  return { ...post, author, liked, reposted, repost_of };
}

// GET /api/users/:username
router.get('/:username', optionalAuth, (req, res) => {
  const user = db.prepare('SELECT id, username, display_name, bio, location, website, avatar_color, created_at, followers_count, following_count, posts_count, is_verified FROM users WHERE username = ?').get(req.params.username.toLowerCase());
  if (!user) return res.status(404).json({ error: 'User not found' });

  let is_following = false;
  let is_follower = false;
  if (req.userId) {
    is_following = !!db.prepare('SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?').get(req.userId, user.id);
    is_follower = !!db.prepare('SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?').get(user.id, req.userId);
  }

  res.json({ user: { ...user, is_following, is_follower } });
});

// GET /api/users/:username/posts
router.get('/:username/posts', optionalAuth, (req, res) => {
  const user = db.prepare('SELECT id FROM users WHERE username = ?').get(req.params.username.toLowerCase());
  if (!user) return res.status(404).json({ error: 'User not found' });

  const { cursor, limit = 20 } = req.query;
  const lim = Math.min(parseInt(limit), 50);

  let posts;
  if (cursor) {
    posts = db.prepare('SELECT * FROM posts WHERE user_id = ? AND created_at < ? ORDER BY created_at DESC LIMIT ?').all(user.id, cursor, lim);
  } else {
    posts = db.prepare('SELECT * FROM posts WHERE user_id = ? ORDER BY created_at DESC LIMIT ?').all(user.id, lim);
  }

  const enriched = posts.map(p => enrichPost(p, req.userId));
  const nextCursor = posts.length === lim ? posts[posts.length - 1].created_at : null;

  res.json({ posts: enriched, next_cursor: nextCursor });
});

// GET /api/users/:username/followers
router.get('/:username/followers', optionalAuth, (req, res) => {
  const user = db.prepare('SELECT id FROM users WHERE username = ?').get(req.params.username.toLowerCase());
  if (!user) return res.status(404).json({ error: 'User not found' });

  const followers = db.prepare(`
    SELECT u.id, u.username, u.display_name, u.bio, u.avatar_color, u.is_verified, u.followers_count
    FROM follows f JOIN users u ON u.id = f.follower_id
    WHERE f.following_id = ? ORDER BY f.created_at DESC LIMIT 50
  `).all(user.id);

  const enriched = followers.map(u => ({
    ...u,
    is_following: req.userId ? !!db.prepare('SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?').get(req.userId, u.id) : false
  }));

  res.json({ users: enriched });
});

// GET /api/users/:username/following
router.get('/:username/following', optionalAuth, (req, res) => {
  const user = db.prepare('SELECT id FROM users WHERE username = ?').get(req.params.username.toLowerCase());
  if (!user) return res.status(404).json({ error: 'User not found' });

  const following = db.prepare(`
    SELECT u.id, u.username, u.display_name, u.bio, u.avatar_color, u.is_verified, u.followers_count
    FROM follows f JOIN users u ON u.id = f.following_id
    WHERE f.follower_id = ? ORDER BY f.created_at DESC LIMIT 50
  `).all(user.id);

  const enriched = following.map(u => ({
    ...u,
    is_following: req.userId ? !!db.prepare('SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?').get(req.userId, u.id) : false
  }));

  res.json({ users: enriched });
});

// POST /api/users/:username/follow
router.post('/:username/follow', authenticate, (req, res) => {
  const user = db.prepare('SELECT id FROM users WHERE username = ?').get(req.params.username.toLowerCase());
  if (!user) return res.status(404).json({ error: 'User not found' });
  if (user.id === req.userId) return res.status(400).json({ error: 'Cannot follow yourself' });

  const existing = db.prepare('SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?').get(req.userId, user.id);
  if (existing) {
    db.prepare('DELETE FROM follows WHERE follower_id = ? AND following_id = ?').run(req.userId, user.id);
    db.prepare('UPDATE users SET followers_count = MAX(0, followers_count - 1) WHERE id = ?').run(user.id);
    db.prepare('UPDATE users SET following_count = MAX(0, following_count - 1) WHERE id = ?').run(req.userId);
    return res.json({ following: false });
  }

  db.prepare('INSERT INTO follows (follower_id, following_id, created_at) VALUES (?, ?, ?)').run(req.userId, user.id, new Date().toISOString());
  db.prepare('UPDATE users SET followers_count = followers_count + 1 WHERE id = ?').run(user.id);
  db.prepare('UPDATE users SET following_count = following_count + 1 WHERE id = ?').run(req.userId);

  db.prepare('INSERT OR IGNORE INTO notifications (id, user_id, type, actor_id, post_id, created_at) VALUES (?, ?, ?, ?, NULL, ?)').run(uuidv4(), user.id, 'follow', req.userId, new Date().toISOString());

  res.json({ following: true });
});

module.exports = router;
