import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { postcardAPI, postAPI } from '../api';
import { showToast } from '../components/Toast';
import './Community.css';

const HOT_TOPICS = [
  { id: 1, title: '如何平衡工作与带娃', replies: 128, likes: 342, tag: '职场' },
  { id: 2, title: '产后情绪低落怎么办', replies: 96, likes: 289, tag: '情绪' },
  { id: 3, title: '备孕多次失败，我该放弃吗', replies: 74, likes: 251, tag: '备孕' },
  { id: 4, title: '孕期焦虑，如何找到内心平静', replies: 63, likes: 198, tag: '心理' },
  { id: 5, title: '一个人在外地生娃，没有家人陪伴', replies: 55, likes: 176, tag: '孤独' },
];

const WARM_REPLIES = [
  { id: 1, text: '我懂你，我也是这样过来的，都会好起来的 💗', color: '#fde8f0' },
  { id: 2, text: '加油，你已经做得很好了，妈妈都是超人 🌟', color: '#e8f5f0' },
  { id: 3, text: '不要一个人扛，我们都在这里陪着你 🤝', color: '#fef3dc' },
  { id: 4, text: '每一个妈妈都值得被温柔以待，包括你自己 🌸', color: '#f0eaff' },
  { id: 5, text: '那些艰难的日子，终会成为你最勇敢的勋章 ✨', color: '#e8eeff' },
  { id: 6, text: '你不完美，但你是宝宝最好的妈妈 💝', color: '#fde8e8' },
  { id: 7, text: '慢慢来，给自己多一点时间和温柔 🌿', color: '#e8f5e8' },
  { id: 8, text: '今天哭了没关系，明天太阳还是会升起来 🌅', color: '#fff8e8' },
];

const TABS = ['温柔回应墙', '热门话题', '匿名心声'];

export default function Community() {
  const [tab, setTab] = useState(0);
  const [postcards, setPostcards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [forumPosts, setForumPosts] = useState([]);

  useEffect(() => {
    setLoading(true);
    postcardAPI.getAll()
      .then(setPostcards)
      .catch(() => setPostcards([]))
      .finally(() => setLoading(false));

    postAPI.getList({ page: 1, limit: 20 })
      .then(res => setForumPosts(res.posts || []))
      .catch(() => setForumPosts([]));
  }, []);

  const sendPostcard = async () => {
    if (!text.trim()) return showToast('请写点什么吧', 'error');
    if (text.length > 200) return showToast('最多200字', 'error');
    setSending(true);
    try {
      await postcardAPI.create({ content: text.trim() });
      showToast('你的心声已悄悄飘出去了 🌸');
      setText('');
      postcardAPI.getAll().then(setPostcards);
    } catch { showToast('发送失败，请重试', 'error'); }
    finally { setSending(false); }
  };

  return (
    <div className="community-page page-content">
      <div className="page-container">
        <div className="community-header">
          <h1 className="serif">互助与反馈</h1>
          <p>你不是一个人，我们都在这里</p>
        </div>

        <div className="comm-tabs">
          {TABS.map((t, i) => (
            <button key={t} className={`comm-tab ${tab === i ? 'active' : ''}`} onClick={() => setTab(i)}>{t}</button>
          ))}
        </div>

        {/* 温柔回应墙 */}
        {tab === 0 && (
          <div className="reply-wall">
            <p className="wall-desc">每一条留言，都是一束温暖的光</p>
            <div className="reply-waterfall">
              {WARM_REPLIES.map((r, i) => (
                <div key={r.id} className="reply-card fade-in"
                  style={{ background: r.color, animationDelay: `${i * 0.08}s` }}
                >
                  <span className="reply-star">✦</span>
                  <p>{r.text}</p>
                </div>
              ))}
              {postcards.slice(0, 12).map((c, i) => (
                <div key={c.id} className="reply-card postcard fade-in"
                  style={{ background: c.color, animationDelay: `${(i + WARM_REPLIES.length) * 0.06}s` }}
                >
                  <span className="reply-star">💌</span>
                  <p>{c.content}</p>
                  <span className="postcard-time">{c.created_at?.slice(0, 10)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 热门话题 */}
        {tab === 1 && (
          <div className="hot-topics">
            <p className="wall-desc">妈妈们最关心的话题，精选温暖回应</p>
            {HOT_TOPICS.map((topic, i) => {
              const matchedPost = findMatchedForumPost(topic, forumPosts);
              const cardContent = (
                <>
                  <div className="topic-top">
                    <span className="topic-num">{String(i + 1).padStart(2, '0')}</span>
                    <span className="badge badge-pink">{topic.tag}</span>
                  </div>
                  <h3 className="topic-title serif">{topic.title}</h3>
                  <div className="topic-meta">
                    <span>💬 {topic.replies} 条回应</span>
                    <span>❤️ {topic.likes} 人共鸣</span>
                  </div>
                  <div className="topic-replies">
                    {getTopicReplies(topic.id).map((r, j) => (
                      <div key={j} className="topic-reply">
                        <span className="tr-dot">·</span>
                        <p>{r}</p>
                      </div>
                    ))}
                  </div>
                </>
              );

              return matchedPost ? (
                <Link key={topic.id} to={`/forum/${matchedPost.id}`} className="topic-card fade-in topic-link-card" style={{ animationDelay: `${i * 0.1}s` }}>
                  {cardContent}
                  <div className="topic-jump">查看该话题详情 →</div>
                </Link>
              ) : (
                <div key={topic.id} className="topic-card fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
                  {cardContent}
                  <div className="topic-jump disabled">暂无对应帖子（可去话题广场发布）</div>
                </div>
              );
            })}
          </div>
        )}

        {/* 匿名心声 */}
        {tab === 2 && (
          <div className="anon-section">
            <div className="anon-input-area">
              <h3 className="serif">写下你想说的话</h3>
              <p style={{color:'var(--color-text3)',fontSize:14,marginBottom:16}}>
                匿名发送，不收集任何个人信息，让心声自由飞翔<br/>
                你的文字将变成一张情感明信片，展示在温柔回应墙上
              </p>
              <textarea
                className="textarea"
                rows={6}
                maxLength={200}
                placeholder="此刻你想说什么？可以是一句感慨，一声叹息，或者只是想被人看见……"
                value={text}
                onChange={e => setText(e.target.value)}
              />
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:8}}>
                <span style={{fontSize:13,color:'var(--color-text3)'}}>{text.length}/200</span>
                <button className="btn btn-primary" onClick={sendPostcard} disabled={sending || !text.trim()}>
                  {sending ? '发送中...' : '发出我的心声 💌'}
                </button>
              </div>
            </div>

            {loading ? (
              <div className="loading-dots"><span/><span/><span/></div>
            ) : (
              <div className="postcard-grid">
                {postcards.map((c, i) => (
                  <div key={c.id} className="postcard-item fade-in"
                    style={{ background: c.color, animationDelay: `${i * 0.05}s` }}
                  >
                    <span style={{fontSize:20,marginBottom:8,display:'block'}}>💌</span>
                    <p>{c.content}</p>
                    <span className="postcard-time">{c.created_at?.slice(0, 10)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function getTopicReplies(id) {
  const map = {
    1: ['我选择了兼职，虽然少了收入，但陪伴孩子的时光是无价的','和老公商量好轮流接送，职场妈妈也可以很从容','公司有弹性工作，感谢遇到了理解妈妈的上司'],
    2: ['产后第二个月最难，但真的慢慢好了，要对自己有耐心','找心理咨询师聊了几次，很有帮助，不要怕求助','家人的陪伴很重要，一定要开口说出你的感受'],
    3: ['备孕18个月终于成功，中间哭过很多次，但没有放弃','医生说35岁前都有机会，调整心态，跟着医嘱走','不管结果如何，你已经很勇敢了'],
    4: ['冥想和深呼吸真的有用，每天10分钟','把焦虑写下来，看清楚它，它就没那么可怕了','找到一件让自己开心的小事，每天坚持做'],
    5: ['我也是，老公在外地，自己生的，现在回头看，觉得自己真的很厉害','找同城的妈妈群，她们是你的临时家人','记录下这段时光，将来你会为自己骄傲的'],
  };
  return map[id] || [];
}

function findMatchedForumPost(topic, forumPosts) {
  if (!forumPosts || forumPosts.length === 0) return null;

  const normalize = (s) => (s || '').replace(/[？?！!，,。\s]/g, '');
  const topicTitle = normalize(topic.title);

  // 先做严格匹配
  let matched = forumPosts.find(p => normalize(p.title) === topicTitle);
  if (matched) return matched;

  // 再做包含匹配
  matched = forumPosts.find(p => {
    const title = normalize(p.title);
    return title.includes(topicTitle.slice(0, 6)) || topicTitle.includes(title.slice(0, 6));
  });

  return matched || null;
}
