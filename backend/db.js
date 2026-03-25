const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'yun ji.db'));

// 启用WAL模式提升性能
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// 初始化数据库表
db.exec(`
  -- 用户表
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    nickname TEXT,
    avatar TEXT,
    due_date TEXT,
    stage TEXT DEFAULT 'pregnant',
    created_at TEXT DEFAULT (datetime('now','localtime'))
  );

  -- 日记表
  CREATE TABLE IF NOT EXISTS journals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    title TEXT,
    content TEXT NOT NULL,
    emotion TEXT,
    category TEXT DEFAULT 'daily',
    is_public INTEGER DEFAULT 0,
    week_number INTEGER,
    created_at TEXT DEFAULT (datetime('now','localtime')),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  -- 情绪天气表
  CREATE TABLE IF NOT EXISTS mood_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    date TEXT NOT NULL,
    mood TEXT NOT NULL,
    mood_score INTEGER,
    note TEXT,
    created_at TEXT DEFAULT (datetime('now','localtime')),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  -- 身体数据表
  CREATE TABLE IF NOT EXISTS body_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    date TEXT NOT NULL,
    weight REAL,
    blood_pressure TEXT,
    fetal_movement INTEGER,
    sleep_hours REAL,
    note TEXT,
    created_at TEXT DEFAULT (datetime('now','localtime')),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  -- 打卡记录表
  CREATE TABLE IF NOT EXISTS checkins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    date TEXT NOT NULL,
    type TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now','localtime')),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  -- 论坛帖子表
  CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    nickname TEXT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT DEFAULT 'general',
    likes INTEGER DEFAULT 0,
    is_anonymous INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now','localtime')),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  -- 论坛回复表
  CREATE TABLE IF NOT EXISTS replies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    post_id INTEGER,
    user_id INTEGER,
    nickname TEXT,
    content TEXT NOT NULL,
    is_anonymous INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now','localtime')),
    FOREIGN KEY (post_id) REFERENCES posts(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  -- 匿名情感明信片表
  CREATE TABLE IF NOT EXISTS postcards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    content TEXT NOT NULL,
    color TEXT DEFAULT '#f9c6d0',
    created_at TEXT DEFAULT (datetime('now','localtime'))
  );

  -- 点赞记录表
  CREATE TABLE IF NOT EXISTS likes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    target_id INTEGER,
    target_type TEXT,
    created_at TEXT DEFAULT (datetime('now','localtime'))
  );
`);

// 插入示例数据（仅首次）
const userCount = db.prepare('SELECT COUNT(*) as cnt FROM users').get();
if (userCount.cnt === 0) {
  const bcrypt = require('bcryptjs');
  const hash = bcrypt.hashSync('demo123', 10);

  // 示例用户
  const insertUser = db.prepare(`INSERT INTO users (username, password, nickname, stage, due_date) VALUES (?, ?, ?, ?, ?)`);
  const u1 = insertUser.run('demo', hash, '小橙子妈妈', 'pregnant', '2026-06-15');
  const u2 = insertUser.run('user2', hash, '糖糖妈', 'postpartum', null);
  const u3 = insertUser.run('user3', hash, '豆豆妈妈', 'pregnant', '2026-08-20');

  // 示例日记
  const insertJournal = db.prepare(`INSERT INTO journals (user_id, title, content, emotion, category, is_public, week_number) VALUES (?, ?, ?, ?, ?, ?, ?)`);
  insertJournal.run(u1.lastInsertRowid, '今天感觉好多了', '孕22周，终于不那么恶心了，下午和老公一起听了胎心，宝宝的心跳声让我好感动，那一刻觉得所有的辛苦都是值得的。', '喜悦', 'joy', 1, 22);
  insertJournal.run(u1.lastInsertRowid, '睡不好的夜晚', '肚子越来越大，侧躺也不舒服，昨晚只睡了三四个小时。但看着宝宝在B超里的小脸，又觉得，撑下去吧。', '疲惫', 'tired', 1, 20);
  insertJournal.run(u2.lastInsertRowid, '产后第30天', '月子快结束了，身体恢复得还好，但情绪时不时会崩溃。婆婆和妈妈照顾方式不一样，夹在中间好累。宝宝笑了一次，所有委屈瞬间消散。', '复杂', 'anxiety', 1, null);
  insertJournal.run(u3.lastInsertRowid, '备孕两年，终于等到你', '看到那两条线的时候，我哭了很久。两年，无数次失望，无数次重燃希望，终于，宝宝你来了。', '幸福', 'joy', 1, 6);
  insertJournal.run(u1.lastInsertRowid, '和自己和解', '产检说宝宝偏大，医生让我控制饮食，我忍不住又担心起来。深呼吸，告诉自己，我已经尽力了，宝宝很健康。', '焦虑', 'anxiety', 1, 28);
  insertJournal.run(u2.lastInsertRowid, '第一次叫妈妈', '今天宝宝含混地叫了一声"妈妈"，我整个人都愣住了，然后眼眶就红了。这一声，值得所有的牺牲。', '感动', 'joy', 1, null);

  // 示例帖子
  const insertPost = db.prepare(`INSERT INTO posts (user_id, nickname, title, content, category, likes, is_anonymous) VALUES (?, ?, ?, ?, ?, ?, ?)`);
  const p1 = insertPost.run(u1.lastInsertRowid, '小橙子妈妈', '孕晚期失眠怎么办？求经验分享', '最近孕30周，每晚都睡不好，翻来覆去，肚子又大，侧睡也不舒服。有没有妈妈有好的方法分享？抱枕买了也没用😭', 'qa', 42, 0);
  const p2 = insertPost.run(u2.lastInsertRowid, '糖糖妈', '产后复工好纠结，有同款妈妈吗', '宝宝三个月，产假要结束了。一边是工作，一边是宝宝，每天都在纠结，真的好难抉择。', 'emotion', 67, 0);
  const p3 = insertPost.run(u3.lastInsertRowid, '豆豆妈妈', '推荐几个靠谱的孕期食谱！', '整理了一些营养师推荐的孕期食谱，特别适合孕中期，分享给大家～都是我自己做过的，好吃又营养！', 'experience', 89, 0);
  insertPost.run(u1.lastInsertRowid, '小橙子妈妈', '第一次胎动是什么感觉？', '今天好像感觉到胎动了，像气泡一样，又不确定，妈妈们第一次胎动是什么感觉呀？', 'qa', 55, 0);
  insertPost.run(u2.lastInsertRowid, '匿名用户', '产后情绪真的很崩，我是不是得了产后抑郁', '总是莫名哭泣，对什么都提不起兴趣，但又不知道怎么跟家人开口。有没有经历过的妈妈？', 'emotion', 103, 1);

  // 示例回复
  const insertReply = db.prepare(`INSERT INTO replies (post_id, user_id, nickname, content, is_anonymous) VALUES (?, ?, ?, ?, ?)`);
  insertReply.run(p1.lastInsertRowid, u2.lastInsertRowid, '糖糖妈', '我当时用了个U型抱枕，效果还不错！另外睡前泡脚也有帮助，加油！', 0);
  insertReply.run(p1.lastInsertRowid, u3.lastInsertRowid, '豆豆妈妈', '我孕晚期也是这样，后来医生建议我左侧卧，下面垫个枕头，好一些了。你不是一个人～', 0);
  insertReply.run(p2.lastInsertRowid, u1.lastInsertRowid, '小橙子妈妈', '我也快要面临这个问题了，一起加油吧。我觉得不管怎么选，妈妈幸福了宝宝才能幸福。', 0);
  insertReply.run(p3.lastInsertRowid, u1.lastInsertRowid, '小橙子妈妈', '太感谢了！收藏了，这正是我需要的！', 0);

  // 示例明信片
  const insertPostcard = db.prepare(`INSERT INTO postcards (content, color) VALUES (?, ?)`);
  insertPostcard.run('今天又哭了，但没关系，我知道我还在努力。', '#ffd6e0');
  insertPostcard.run('宝宝，谢谢你选择了我做你的妈妈。', '#c9e4de');
  insertPostcard.run('一个人撑着好累，但我还是撑过来了。', '#ffeaa7');
  insertPostcard.run('第一次听到胎心的声音，我的世界安静了。', '#dfe6e9');
  insertPostcard.run('不管多难，都要好好爱自己。', '#fd79a8');
  insertPostcard.run('妈妈不完美，但爱你是真实的。', '#a29bfe');

  console.log('示例数据初始化完成');
}

module.exports = db;
