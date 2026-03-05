const express = require('express');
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
  let reply_to = null;
  if (post.reply_to_id) {
    const parent = db.prepare('SELECT id, user_id FROM posts WHERE id = ?').get(post.reply_to_id);
    if (parent) {
      const parentAuthor = db.prepare('SELECT username FROM users WHERE id = ?').get(parent.user_id);
      reply_to = { id: parent.id, username: parentAuthor?.username };
    }
  }
  return { ...post, author, liked, reposted, repost_of, reply_to };
}

// GET /api/feed/home - posts from followed users
router.get('/home', authenticate, (req, res) => {
  const { cursor, limit = 20 } = req.query;
  const lim = Math.min(parseInt(limit), 50);

  let posts;
  if (cursor) {
    posts = db.prepare(`
      SELECT p.* FROM posts p
      WHERE (p.user_id = ? OR p.user_id IN (SELECT following_id FROM follows WHERE follower_id = ?))
      AND p.reply_to_id IS NULL AND p.created_at < ?
      ORDER BY p.created_at DESC LIMIT ?
    `).all(req.userId, req.userId, cursor, lim);
  } else {
    posts = db.prepare(`
      SELECT p.* FROM posts p
      WHERE (p.user_id = ? OR p.user_id IN (SELECT following_id FROM follows WHERE follower_id = ?))
      AND p.reply_to_id IS NULL
      ORDER BY p.created_at DESC LIMIT ?
    `).all(req.userId, req.userId, lim);
  }

  res.json({ posts: posts.map(p => enrichPost(p, req.userId)), next_cursor: posts.length === lim ? posts[posts.length - 1].created_at : null });
});

// GET /api/feed/explore - trending/public posts
router.get('/explore', optionalAuth, (req, res) => {
  const { cursor, limit = 20 } = req.query;
  const lim = Math.min(parseInt(limit), 50);

  let posts;
  if (cursor) {
    posts = db.prepare(`
      SELECT * FROM posts WHERE reply_to_id IS NULL AND repost_of_id IS NULL AND created_at < ?
      ORDER BY created_at DESC LIMIT ?
    `).all(cursor, lim);
  } else {
    posts = db.prepare(`
      SELECT * FROM posts WHERE reply_to_id IS NULL AND repost_of_id IS NULL
      ORDER BY created_at DESC LIMIT ?
    `).all(lim);
  }

  res.json({ posts: posts.map(p => enrichPost(p, req.userId)), next_cursor: posts.length === lim ? posts[posts.length - 1].created_at : null });
});

// GET /api/feed/trending - trending hashtags
router.get('/trending', (req, res) => {
  const hashtags = db.prepare('SELECT name, posts_count FROM hashtags ORDER BY posts_count DESC LIMIT 10').all();
  res.json({ hashtags });
});

// GET /api/feed/hashtag/:tag
router.get('/hashtag/:tag', optionalAuth, (req, res) => {
  const tag = req.params.tag.toLowerCase();
  const hashtag = db.prepare('SELECT * FROM hashtags WHERE name = ?').get(tag);

  const { cursor, limit = 20 } = req.query;
  const lim = Math.min(parseInt(limit), 50);

  let posts;
  if (cursor) {
    posts = db.prepare(`
      SELECT p.* FROM posts p
      JOIN post_hashtags ph ON ph.post_id = p.id
      JOIN hashtags h ON h.id = ph.hashtag_id
      WHERE h.name = ? AND p.created_at < ?
      ORDER BY p.created_at DESC LIMIT ?
    `).all(tag, cursor, lim);
  } else {
    posts = db.prepare(`
      SELECT p.* FROM posts p
      JOIN post_hashtags ph ON ph.post_id = p.id
      JOIN hashtags h ON h.id = ph.hashtag_id
      WHERE h.name = ?
      ORDER BY p.created_at DESC LIMIT ?
    `).all(tag, lim);
  }

  res.json({ hashtag, posts: posts.map(p => enrichPost(p, req.userId)), next_cursor: posts.length === lim ? posts[posts.length - 1].created_at : null });
});

// GET /api/feed/search
router.get('/search', optionalAuth, (req, res) => {
  const { q, type = 'posts' } = req.query;
  if (!q || q.trim().length === 0) return res.json({ results: [] });

  const query = `%${q.trim()}%`;

  if (type === 'users') {
    const users = db.prepare(`
      SELECT id, username, display_name, bio, avatar_color, is_verified, followers_count
      FROM users WHERE username LIKE ? OR display_name LIKE ?
      ORDER BY followers_count DESC LIMIT 20
    `).all(query, query);

    const enriched = users.map(u => ({
      ...u,
      is_following: req.userId ? !!db.prepare('SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?').get(req.userId, u.id) : false
    }));
    return res.json({ results: enriched });
  }

  const posts = db.prepare(`
    SELECT * FROM posts WHERE content LIKE ? AND reply_to_id IS NULL
    ORDER BY created_at DESC LIMIT 20
  `).all(query);

  res.json({ results: posts.map(p => enrichPost(p, req.userId)) });
});

module.exports = router;
