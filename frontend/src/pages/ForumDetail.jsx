import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { postAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import { showToast } from '../components/Toast';
import './Forum.css';

const CAT_LABELS = { emotion:'情感倾诉', qa:'互助问答', experience:'经验分享', general:'综合讨论' };
const CAT_COLORS = { emotion:'badge-pink', qa:'badge-blue', experience:'badge-green', general:'badge-yellow' };

export default function ForumDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState('');
  const [isAnon, setIsAnon] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [liked, setLiked] = useState(false);

  const load = () => {
    setLoading(true);
    postAPI.getDetail(id)
      .then(setData)
      .catch(() => showToast('加载失败', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const submitReply = async (e) => {
    e.preventDefault();
    if (!user) return showToast('请先登录', 'error');
    if (!reply.trim()) return showToast('回复内容不能为空', 'error');
    setSubmitting(true);
    try {
      await postAPI.reply(id, { content: reply, is_anonymous: isAnon });
      showToast('回复成功 💬');
      setReply('');
      load();
    } catch { showToast('回复失败', 'error'); }
    finally { setSubmitting(false); }
  };

  const handleLike = async () => {
    if (!user) return showToast('请先登录', 'error');
    try {
      const res = await postAPI.like(id);
      setLiked(res.liked);
      setData(prev => ({ ...prev, post: { ...prev.post, likes: prev.post.likes + (res.liked ? 1 : -1) } }));
    } catch {}
  };

  if (loading) return (
    <div className="page-content"><div className="loading-dots"><span/><span/><span/></div></div>
  );
  if (!data) return null;
  const { post, replies } = data;

  return (
    <div className="page-content">
      <div className="page-container">
        <div className="forum-detail">
          <div className="detail-back" onClick={() => navigate(-1)}>← 返回话题广场</div>
          <div className="detail-post">
            <div className="detail-post-meta">
              <span className={`badge ${CAT_COLORS[post.category] || 'badge-yellow'}`}>{CAT_LABELS[post.category] || '综合'}</span>
              <span style={{fontSize:14,color:'var(--color-primary)',fontWeight:600}}>{post.is_anonymous ? '匿名用户' : post.nickname}</span>
              <span style={{fontSize:13,color:'var(--color-text3)'}}>{post.created_at?.slice(0,10)}</span>
            </div>
            <h1 className="serif">{post.title}</h1>
            <p className="detail-content">{post.content}</p>
            <div className="detail-actions">
              <button className={`btn ${liked?'btn-primary':'btn-outline'} btn-sm`} onClick={handleLike}>
                ❤️ {post.likes} 点赞
              </button>
              <span style={{fontSize:13,color:'var(--color-text3)'}}>💬 {replies.length} 条回复</span>
            </div>
          </div>

          <div className="replies-section">
            <h3 className="serif">全部回复 ({replies.length})</h3>
            {replies.length === 0 ? (
              <div className="empty-state" style={{padding:'32px'}}>
                <div className="empty-icon">💬</div><p>还没有回复，来说第一句吧</p>
              </div>
            ) : replies.map(r => (
              <div key={r.id} className="reply-item fade-in">
                <div className="reply-meta">
                  <span className="reply-author">{r.is_anonymous ? '匿名用户' : r.nickname}</span>
                  <span className="reply-time">{r.created_at?.slice(0,16)}</span>
                </div>
                <p className="reply-text">{r.content}</p>
              </div>
            ))}
            <div className="reply-form">
              <h4 className="serif">写下你的回应</h4>
              {!user ? (
                <p style={{color:'var(--color-text3)',fontSize:14}}>请先登录后再回复</p>
              ) : (
                <form onSubmit={submitReply}>
                  <textarea className="textarea" rows={4}
                    placeholder="写下你的理解、经历或鼓励……"
                    value={reply} onChange={e => setReply(e.target.value)} />
                  <div className="reply-form-opts">
                    <label className="toggle-label">
                      <input type="checkbox" checked={isAnon} onChange={e => setIsAnon(e.target.checked)} />
                      匿名回复
                    </label>
                    <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
                      {submitting ? '发送中...' : '发送回复'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
