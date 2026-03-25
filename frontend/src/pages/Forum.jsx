import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { postAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import { showToast } from '../components/Toast';
import './Forum.css';

const CATEGORIES = [
  { key: '', label: '全部' },
  { key: 'emotion', label: '情感倾诉' },
  { key: 'qa', label: '互助问答' },
  { key: 'experience', label: '经验分享' },
  { key: 'general', label: '综合讨论' },
];

const CAT_COLORS = {
  emotion: 'badge-pink',
  qa: 'badge-blue',
  experience: 'badge-green',
  general: 'badge-yellow',
};

export default function Forum() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [total, setTotal] = useState(0);
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', category: 'general', is_anonymous: false });
  const [submitting, setSubmitting] = useState(false);

  const loadPosts = () => {
    setLoading(true);
    postAPI.getList({ category, page, limit: 10 })
      .then(res => { setPosts(res.posts || []); setTotal(res.total || 0); })
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadPosts(); }, [category, page]);

  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submitPost = async (e) => {
    e.preventDefault();
    if (!user) return showToast('请先登录', 'error');
    setSubmitting(true);
    try {
      await postAPI.create(form);
      showToast('帖子发布成功 🌿');
      setShowForm(false);
      setForm({ title: '', content: '', category: 'general', is_anonymous: false });
      loadPosts();
    } catch { showToast('发布失败', 'error'); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="forum-page page-content">
      <div className="page-container">
        <div className="forum-header">
          <div>
            <h1 className="serif">话题广场</h1>
            <p>分享、倾诉、互助，找到同频的妈妈</p>
          </div>
          <button className="btn btn-primary" onClick={() => user ? setShowForm(true) : showToast('请先登录', 'error')}>
            + 发布话题
          </button>
        </div>

        <div className="category-tabs">
          {CATEGORIES.map(c => (
            <button key={c.key}
              className={`tab-btn ${category === c.key ? 'active' : ''}`}
              onClick={() => { setCategory(c.key); setPage(1); }}
            >{c.label}</button>
          ))}
        </div>

        {showForm && (
          <div className="post-form-wrap">
            <form onSubmit={submitPost} className="post-form">
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
                <h3 className="serif">发布新话题</h3>
                <button type="button" className="modal-close" onClick={() => setShowForm(false)}>×</button>
              </div>
              <input className="input" placeholder="话题标题" value={form.title} onChange={e => setF('title', e.target.value)} required />
              <textarea className="textarea" rows={6} placeholder="详细描述你的问题或想法……" value={form.content} onChange={e => setF('content', e.target.value)} required />
              <div className="post-form-options">
                <select className="input" value={form.category} onChange={e => setF('category', e.target.value)}>
                  {CATEGORIES.filter(c => c.key).map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
                </select>
                <label className="toggle-label">
                  <input type="checkbox" checked={form.is_anonymous} onChange={e => setF('is_anonymous', e.target.checked)} />
                  匿名发布
                </label>
              </div>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? '发布中...' : '发布话题'}
              </button>
            </form>
          </div>
        )}

        {loading ? (
          <div className="loading-dots"><span/><span/><span/></div>
        ) : posts.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">🌿</div><p>暂无话题，来发第一个吧</p></div>
        ) : (
          <div className="posts-list">
            {posts.map((post, i) => (
              <Link key={post.id} to={`/forum/${post.id}`} className="post-card fade-in" style={{animationDelay:`${i*0.05}s`}}>
                <div className="post-card-top">
                  <span className={`badge ${CAT_COLORS[post.category] || 'badge-yellow'}`}>
                    {CATEGORIES.find(c => c.key === post.category)?.label || '综合'}
                  </span>
                  <span className="post-author">{post.is_anonymous ? '匿名用户' : post.nickname}</span>
                  <span className="post-time">{post.created_at?.slice(0,10)}</span>
                </div>
                <h3 className="post-title">{post.title}</h3>
                <p className="post-preview">{post.content.slice(0,100)}{post.content.length>100?'...':''}</p>
                <div className="post-footer">
                  <span>💬 {post.reply_count} 回复</span>
                  <span>❤️ {post.likes} 点赞</span>
                  <span className="post-more">查看详情 →</span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {total > 10 && (
          <div className="pagination">
            <button className="btn btn-ghost btn-sm" disabled={page===1} onClick={()=>setPage(p=>p-1)}>上一页</button>
            <span style={{color:'var(--color-text3)',fontSize:14}}>第 {page} 页 / 共 {Math.ceil(total/10)} 页</span>
            <button className="btn btn-ghost btn-sm" disabled={page*10>=total} onClick={()=>setPage(p=>p+1)}>下一页</button>
          </div>
        )}
      </div>
    </div>
  );
}
