const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { authenticate, optionalAuth } = require('../middleware/auth');

const router = express.Router();
const MAX_POST_LENGTH = 500;

function extractHashtags(content) {
  const matches = content.match(/#([a-zA-Z0-9_]+)/g) || [];
  return matches.map(h => h.slice(1).toLowerCase());
}

function enrichPost(post, userId) {
  const author = db.prepare('SELECT id, username, display_name, avatar_color, is_verified FROM users WHERE id = ?').get(post.user_id);
  let liked = false;
  let reposted = false;
  if (userId) {
    liked = !!db.prepare('SELECT 1 FROM likes WHERE user_id = ? AND post_id = ?').get(userId, post.id);
    reposted = !!db.prepare('SELECT 1 FROM posts WHERE user_id = ? AND repost_of_id = ?').get(userId, post.id);
  }
  let reply_to = null;
  if (post.reply_to_id) {
    const parent = db.prepare('SELECT id, user_id, content FROM posts WHERE id = ?').get(post.reply_to_id);
    if (parent) {
      const parentAuthor = db.prepare('SELECT username FROM users WHERE id = ?').get(parent.user_id);
      reply_to = { id: parent.id, username: parentAuthor?.username };
    }
  }
  let repost_of = null;
  if (post.repost_of_id) {
    const original = db.prepare('SELECT * FROM posts WHERE id = ?').get(post.repost_of_id);
    if (original) {
      const origAuthor = db.prepare('SELECT id, username, display_name, avatar_color, is_verified FROM users WHERE id = ?').get(original.user_id);
      repost_of = { ...original, author: origAuthor };
    }
  }
  return { ...post, author, liked, reposted, reply_to, repost_of };
}

// GET /api/posts/:id
router.get('/:id', optionalAuth, (req, res) => {
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  res.json({ post: enrichPost(post, req.userId) });
});

// GET /api/posts/:id/replies
router.get('/:id/replies', optionalAuth, (req, res) => {
  const replies = db.prepare('SELECT * FROM posts WHERE reply_to_id = ? ORDER BY created_at ASC').all(req.params.id);
  res.json({ replies: replies.map(p => enrichPost(p, req.userId)) });
});

// POST /api/posts
router.post('/', authenticate, (req, res) => {
  const { content, reply_to_id } = req.body;
  if (!content || content.trim().length === 0) {
    return res.status(400).json({ error: 'Content is required' });
  }
  if (content.length > MAX_POST_LENGTH) {
    return res.status(400).json({ error: `Post cannot exceed ${MAX_POST_LENGTH} characters` });
  }

  if (reply_to_id) {
    const parent = db.prepare('SELECT id FROM posts WHERE id = ?').get(reply_to_id);
    if (!parent) return res.status(404).json({ error: 'Parent post not found' });
  }

  const id = uuidv4();
  const created_at = new Date().toISOString();

  db.prepare('INSERT INTO posts (id, user_id, content, reply_to_id, created_at) VALUES (?, ?, ?, ?, ?)').run(id, req.userId, content.trim(), reply_to_id || null, created_at);
  db.prepare('UPDATE users SET posts_count = posts_count + 1 WHERE id = ?').run(req.userId);

  if (reply_to_id) {
    db.prepare('UPDATE posts SET replies_count = replies_count + 1 WHERE id = ?').run(reply_to_id);
    const parent = db.prepare('SELECT user_id FROM posts WHERE id = ?').get(reply_to_id);
    if (parent && parent.user_id !== req.userId) {
      db.prepare('INSERT OR IGNORE INTO notifications (id, user_id, type, actor_id, post_id, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(uuidv4(), parent.user_id, 'reply', req.userId, id, created_at);
    }
  }

  // Handle hashtags
  const hashtags = extractHashtags(content);
  for (const tag of hashtags) {
    const existing = db.prepare('SELECT id FROM hashtags WHERE name = ?').get(tag);
    let hashtagId;
    if (existing) {
      hashtagId = existing.id;
      db.prepare('UPDATE hashtags SET posts_count = posts_count + 1 WHERE id = ?').run(hashtagId);
    } else {
      hashtagId = uuidv4();
      db.prepare('INSERT INTO hashtags (id, name, posts_count) VALUES (?, ?, 1)').run(hashtagId, tag);
    }
    db.prepare('INSERT OR IGNORE INTO post_hashtags (post_id, hashtag_id) VALUES (?, ?)').run(id, hashtagId);
  }

  // Handle mentions
  const mentions = content.match(/@([a-zA-Z0-9_]+)/g) || [];
  for (const mention of mentions) {
    const mentionedUser = db.prepare('SELECT id FROM users WHERE username = ?').get(mention.slice(1).toLowerCase());
    if (mentionedUser && mentionedUser.id !== req.userId) {
      db.prepare('INSERT OR IGNORE INTO notifications (id, user_id, type, actor_id, post_id, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(uuidv4(), mentionedUser.id, 'mention', req.userId, id, created_at);
    }
  }

  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(id);
  res.status(201).json({ post: enrichPost(post, req.userId) });
});

// DELETE /api/posts/:id
router.delete('/:id', authenticate, (req, res) => {
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  if (post.user_id !== req.userId) return res.status(403).json({ error: 'Not authorized' });

  db.prepare('DELETE FROM posts WHERE id = ?').run(req.params.id);
  db.prepare('UPDATE users SET posts_count = MAX(0, posts_count - 1) WHERE id = ?').run(req.userId);
  if (post.reply_to_id) {
    db.prepare('UPDATE posts SET replies_count = MAX(0, replies_count - 1) WHERE id = ?').run(post.reply_to_id);
  }

  res.json({ success: true });
});

// POST /api/posts/:id/like
router.post('/:id/like', authenticate, (req, res) => {
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  const existing = db.prepare('SELECT 1 FROM likes WHERE user_id = ? AND post_id = ?').get(req.userId, req.params.id);
  if (existing) {
    db.prepare('DELETE FROM likes WHERE user_id = ? AND post_id = ?').run(req.userId, req.params.id);
    db.prepare('UPDATE posts SET likes_count = MAX(0, likes_count - 1) WHERE id = ?').run(req.params.id);
    return res.json({ liked: false });
  }

  db.prepare('INSERT INTO likes (user_id, post_id, created_at) VALUES (?, ?, ?)').run(req.userId, req.params.id, new Date().toISOString());
  db.prepare('UPDATE posts SET likes_count = likes_count + 1 WHERE id = ?').run(req.params.id);

  if (post.user_id !== req.userId) {
    db.prepare('INSERT OR IGNORE INTO notifications (id, user_id, type, actor_id, post_id, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(uuidv4(), post.user_id, 'like', req.userId, post.id, new Date().toISOString());
  }

  res.json({ liked: true });
});

// POST /api/posts/:id/repost
router.post('/:id/repost', authenticate, (req, res) => {
  const original = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
  if (!original) return res.status(404).json({ error: 'Post not found' });
  if (original.repost_of_id) return res.status(400).json({ error: 'Cannot repost a repost' });

  const existing = db.prepare('SELECT id FROM posts WHERE user_id = ? AND repost_of_id = ?').get(req.userId, req.params.id);
  if (existing) {
    db.prepare('DELETE FROM posts WHERE id = ?').run(existing.id);
    db.prepare('UPDATE posts SET reposts_count = MAX(0, reposts_count - 1) WHERE id = ?').run(req.params.id);
    db.prepare('UPDATE users SET posts_count = MAX(0, posts_count - 1) WHERE id = ?').run(req.userId);
    return res.json({ reposted: false });
  }

  const id = uuidv4();
  const created_at = new Date().toISOString();
  db.prepare('INSERT INTO posts (id, user_id, content, repost_of_id, created_at) VALUES (?, ?, ?, ?, ?)').run(id, req.userId, original.content, req.params.id, created_at);
  db.prepare('UPDATE posts SET reposts_count = reposts_count + 1 WHERE id = ?').run(req.params.id);
  db.prepare('UPDATE users SET posts_count = posts_count + 1 WHERE id = ?').run(req.userId);

  if (original.user_id !== req.userId) {
    db.prepare('INSERT OR IGNORE INTO notifications (id, user_id, type, actor_id, post_id, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(uuidv4(), original.user_id, 'repost', req.userId, original.id, created_at);
  }

  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(id);
  res.json({ reposted: true, post: enrichPost(post, req.userId) });
});

module.exports = router;
