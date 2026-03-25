const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'yunji_secret_2026';
const CORS_ORIGIN = process.env.CORS_ORIGIN || '';

const corsOptions = CORS_ORIGIN
  ? {
      origin: CORS_ORIGIN.split(',').map(s => s.trim()),
      credentials: true,
    }
  : { origin: true, credentials: true };

app.use(cors(corsOptions));
app.use(express.json());

// 请求日志中间件
app.use((req, res, next) => {
  const start = Date.now();
  const time = new Date().toLocaleTimeString('zh-CN');
  res.on('finish', () => {
    const duration = Date.now() - start;
    const statusColor = res.statusCode >= 400 ? '\x1b[31m' : res.statusCode >= 300 ? '\x1b[33m' : '\x1b[32m';
    console.log(`${time} ${statusColor}${res.statusCode}\x1b[0m ${req.method} ${req.path} \x1b[90m${duration}ms\x1b[0m`);
  });
  next();
});

// JWT验证中间件
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: '未登录' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'token无效' });
  }
}

// 可选JWT（登录后有更多功能，不登录也能看）
function optionalAuth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (token) {
    try { req.user = jwt.verify(token, JWT_SECRET); } catch {}
  }
  next();
}

// ========== 用户认证 ==========
app.post('/api/register', (req, res) => {
  const { username, password, nickname, stage, due_date } = req.body;
  if (!username || !password) return res.status(400).json({ error: '用户名和密码不能为空' });
  const exists = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (exists) return res.status(400).json({ error: '用户名已存在' });
  const hash = bcrypt.hashSync(password, 10);
  const result = db.prepare('INSERT INTO users (username, password, nickname, stage, due_date) VALUES (?, ?, ?, ?, ?)').run(username, hash, nickname || username, stage || 'pregnant', due_date || null);
  const token = jwt.sign({ id: result.lastInsertRowid, username }, JWT_SECRET, { expiresIn: '30d' });
  res.json({ token, user: { id: result.lastInsertRowid, username, nickname: nickname || username, stage, due_date } });
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user || !bcrypt.compareSync(password, user.password)) return res.status(401).json({ error: '用户名或密码错误' });
  const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '30d' });
  res.json({ token, user: { id: user.id, username: user.username, nickname: user.nickname, stage: user.stage, due_date: user.due_date, avatar: user.avatar } });
});

app.get('/api/me', authMiddleware, (req, res) => {
  const user = db.prepare('SELECT id, username, nickname, stage, due_date, avatar, created_at FROM users WHERE id = ?').get(req.user.id);
  res.json(user);
});

app.put('/api/me', authMiddleware, (req, res) => {
  const { nickname, stage, due_date } = req.body;
  db.prepare('UPDATE users SET nickname = ?, stage = ?, due_date = ? WHERE id = ?').run(nickname, stage, due_date, req.user.id);
  res.json({ success: true });
});

// ========== 日记 ==========
app.get('/api/journals/public', (req, res) => {
  const { category, page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;
  let query = 'SELECT j.*, u.nickname FROM journals j LEFT JOIN users u ON j.user_id = u.id WHERE j.is_public = 1';
  const params = [];
  if (category) { query += ' AND j.category = ?'; params.push(category); }
  query += ' ORDER BY j.created_at DESC LIMIT ? OFFSET ?';
  params.push(Number(limit), Number(offset));
  const journals = db.prepare(query).all(...params);
  const total = db.prepare('SELECT COUNT(*) as cnt FROM journals WHERE is_public = 1' + (category ? ' AND category = ?' : '')).get(...(category ? [category] : []));
  res.json({ journals, total: total.cnt });
});

app.get('/api/journals/my', authMiddleware, (req, res) => {
  const journals = db.prepare('SELECT * FROM journals WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
  res.json(journals);
});

app.post('/api/journals', authMiddleware, (req, res) => {
  const { title, content, emotion, category, is_public, week_number } = req.body;
  if (!content) return res.status(400).json({ error: '内容不能为空' });
  const result = db.prepare('INSERT INTO journals (user_id, title, content, emotion, category, is_public, week_number) VALUES (?, ?, ?, ?, ?, ?, ?)').run(req.user.id, title || '', content, emotion || '', category || 'daily', is_public ? 1 : 0, week_number || null);
  res.json({ id: result.lastInsertRowid, success: true });
});

app.delete('/api/journals/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM journals WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ success: true });
});

// ========== 情绪天气 ==========
app.get('/api/mood', authMiddleware, (req, res) => {
  const { year, month } = req.query;
  let query = 'SELECT * FROM mood_records WHERE user_id = ?';
  const params = [req.user.id];
  if (year && month) {
    query += ` AND date LIKE ?`;
    params.push(`${year}-${String(month).padStart(2,'0')}%`);
  }
  res.json(db.prepare(query + ' ORDER BY date DESC').all(...params));
});

app.post('/api/mood', authMiddleware, (req, res) => {
  const { date, mood, mood_score, note } = req.body;
  const exists = db.prepare('SELECT id FROM mood_records WHERE user_id = ? AND date = ?').get(req.user.id, date);
  if (exists) {
    db.prepare('UPDATE mood_records SET mood = ?, mood_score = ?, note = ? WHERE id = ?').run(mood, mood_score, note, exists.id);
    return res.json({ success: true, id: exists.id });
  }
  const result = db.prepare('INSERT INTO mood_records (user_id, date, mood, mood_score, note) VALUES (?, ?, ?, ?, ?)').run(req.user.id, date, mood, mood_score || 5, note || '');
  res.json({ success: true, id: result.lastInsertRowid });
});

// ========== 身体数据 ==========
app.get('/api/body', authMiddleware, (req, res) => {
  const records = db.prepare('SELECT * FROM body_records WHERE user_id = ? ORDER BY date DESC LIMIT 30').all(req.user.id);
  res.json(records);
});

app.post('/api/body', authMiddleware, (req, res) => {
  const { date, weight, blood_pressure, fetal_movement, sleep_hours, note } = req.body;
  const result = db.prepare('INSERT INTO body_records (user_id, date, weight, blood_pressure, fetal_movement, sleep_hours, note) VALUES (?, ?, ?, ?, ?, ?, ?)').run(req.user.id, date, weight || null, blood_pressure || null, fetal_movement || null, sleep_hours || null, note || '');
  res.json({ success: true, id: result.lastInsertRowid });
});

// ========== 打卡 ==========
app.get('/api/checkins', authMiddleware, (req, res) => {
  const { year, month } = req.query;
  let query = 'SELECT * FROM checkins WHERE user_id = ?';
  const params = [req.user.id];
  if (year && month) { query += ' AND date LIKE ?'; params.push(`${year}-${String(month).padStart(2,'0')}%`); }
  res.json(db.prepare(query + ' ORDER BY date DESC').all(...params));
});

app.post('/api/checkins', authMiddleware, (req, res) => {
  const { date, type } = req.body;
  const exists = db.prepare('SELECT id FROM checkins WHERE user_id = ? AND date = ? AND type = ?').get(req.user.id, date, type);
  if (exists) return res.json({ success: true, already: true });
  db.prepare('INSERT INTO checkins (user_id, date, type) VALUES (?, ?, ?)').run(req.user.id, date, type);
  res.json({ success: true });
});

// ========== 论坛帖子 ==========
app.get('/api/posts', optionalAuth, (req, res) => {
  const { category, page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;
  let query = 'SELECT p.*, u.nickname as author_nickname, (SELECT COUNT(*) FROM replies WHERE post_id = p.id) as reply_count FROM posts p LEFT JOIN users u ON p.user_id = u.id';
  const params = [];
  if (category) { query += ' WHERE p.category = ?'; params.push(category); }
  query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
  params.push(Number(limit), Number(offset));
  const posts = db.prepare(query).all(...params);
  const total = db.prepare('SELECT COUNT(*) as cnt FROM posts' + (category ? ' WHERE category = ?' : '')).get(...(category ? [category] : []));
  res.json({ posts, total: total.cnt });
});

app.get('/api/posts/:id', optionalAuth, (req, res) => {
  const post = db.prepare('SELECT p.*, u.nickname as author_nickname FROM posts p LEFT JOIN users u ON p.user_id = u.id WHERE p.id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: '帖子不存在' });
  const replies = db.prepare('SELECT r.*, u.nickname as author_nickname FROM replies r LEFT JOIN users u ON r.user_id = u.id WHERE r.post_id = ? ORDER BY r.created_at ASC').all(req.params.id);
  res.json({ post, replies });
});

app.post('/api/posts', authMiddleware, (req, res) => {
  const { title, content, category, is_anonymous } = req.body;
  if (!title || !content) return res.status(400).json({ error: '标题和内容不能为空' });
  const user = db.prepare('SELECT nickname FROM users WHERE id = ?').get(req.user.id);
  const nickname = is_anonymous ? '匿名用户' : (user?.nickname || '用户');
  const result = db.prepare('INSERT INTO posts (user_id, nickname, title, content, category, is_anonymous) VALUES (?, ?, ?, ?, ?, ?)').run(req.user.id, nickname, title, content, category || 'general', is_anonymous ? 1 : 0);
  res.json({ success: true, id: result.lastInsertRowid });
});

app.post('/api/posts/:id/like', authMiddleware, (req, res) => {
  const exists = db.prepare('SELECT id FROM likes WHERE user_id = ? AND target_id = ? AND target_type = ?').get(req.user.id, req.params.id, 'post');
  if (exists) {
    db.prepare('DELETE FROM likes WHERE id = ?').run(exists.id);
    db.prepare('UPDATE posts SET likes = MAX(0, likes - 1) WHERE id = ?').run(req.params.id);
    return res.json({ liked: false });
  }
  db.prepare('INSERT INTO likes (user_id, target_id, target_type) VALUES (?, ?, ?)').run(req.user.id, req.params.id, 'post');
  db.prepare('UPDATE posts SET likes = likes + 1 WHERE id = ?').run(req.params.id);
  res.json({ liked: true });
});

// ========== 论坛回复 ==========
app.post('/api/posts/:id/replies', authMiddleware, (req, res) => {
  const { content, is_anonymous } = req.body;
  if (!content) return res.status(400).json({ error: '回复内容不能为空' });
  const user = db.prepare('SELECT nickname FROM users WHERE id = ?').get(req.user.id);
  const nickname = is_anonymous ? '匿名用户' : (user?.nickname || '用户');
  const result = db.prepare('INSERT INTO replies (post_id, user_id, nickname, content, is_anonymous) VALUES (?, ?, ?, ?, ?)').run(req.params.id, req.user.id, nickname, content, is_anonymous ? 1 : 0);
  res.json({ success: true, id: result.lastInsertRowid });
});

// ========== 匿名明信片 ==========
app.get('/api/postcards', (req, res) => {
  const postcards = db.prepare('SELECT * FROM postcards ORDER BY created_at DESC LIMIT 50').all();
  res.json(postcards);
});

app.post('/api/postcards', (req, res) => {
  const { content, color } = req.body;
  if (!content || content.trim().length === 0) return res.status(400).json({ error: '内容不能为空' });
  if (content.length > 200) return res.status(400).json({ error: '内容不能超过200字' });
  const colors = ['#ffd6e0', '#c9e4de', '#ffeaa7', '#dfe6e9', '#fd79a8', '#a29bfe', '#fdcb6e', '#81ecec'];
  const randomColor = color || colors[Math.floor(Math.random() * colors.length)];
  const result = db.prepare('INSERT INTO postcards (content, color) VALUES (?, ?)').run(content.trim(), randomColor);
  res.json({ success: true, id: result.lastInsertRowid });
});

// ========== 统计数据 ==========
app.get('/api/stats', authMiddleware, (req, res) => {
  const userId = req.user.id;
  const journalCount = db.prepare('SELECT COUNT(*) as cnt FROM journals WHERE user_id = ?').get(userId);
  const checkinCount = db.prepare('SELECT COUNT(*) as cnt FROM checkins WHERE user_id = ?').get(userId);
  const moodCount = db.prepare('SELECT COUNT(*) as cnt FROM mood_records WHERE user_id = ?').get(userId);
  const recentMoods = db.prepare('SELECT mood, date FROM mood_records WHERE user_id = ? ORDER BY date DESC LIMIT 7').all(userId);
  res.json({
    journalCount: journalCount.cnt,
    checkinCount: checkinCount.cnt,
    moodCount: moodCount.cnt,
    recentMoods
  });
});

app.listen(PORT, () => {
  console.log(`孕迹后端服务运行在 http://localhost:${PORT}`);
});
