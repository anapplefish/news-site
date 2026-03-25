import { CATEGORIES } from '../../pages/Journal';

export default function WriteJournal({ user, form, setF, submitting, onSubmit, myJournals, onDelete }) {
  if (!user) return (
    <div className="login-prompt"><p>请先登录后再写日记 🌸</p></div>
  );
  return (
    <div className="write-section">
      <form onSubmit={onSubmit} className="write-form">
        <h3 className="serif">写下今天</h3>
        <input className="input" placeholder="标题（选填）" value={form.title}
          onChange={e => setF('title', e.target.value)} />
        <textarea className="textarea" rows={8} required
          placeholder="写下你此刻的心情、感受、故事……"
          value={form.content} onChange={e => setF('content', e.target.value)} />
        <div className="write-options">
          <select className="input" value={form.category} onChange={e => setF('category', e.target.value)}>
            {CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
          <input className="input" type="number" placeholder="当前孕周（选填）"
            min={1} max={42} value={form.week_number}
            onChange={e => setF('week_number', e.target.value)} />
          <label className="toggle-label">
            <input type="checkbox" checked={form.is_public}
              onChange={e => setF('is_public', e.target.checked)} />
            公开分享到日志广场
          </label>
        </div>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? '发布中...' : '发布日记 🌸'}
        </button>
      </form>

      {myJournals.length > 0 && (
        <div className="my-journals">
          <h3 className="serif">我的日记</h3>
          {myJournals.map(j => (
            <div key={j.id} className="my-journal-item">
              <div>
                {j.title && <strong>{j.title}</strong>}
                <p>{j.content.slice(0, 80)}{j.content.length > 80 ? '...' : ''}</p>
                <span style={{ fontSize: 12, color: 'var(--color-text3)' }}>
                  {j.created_at?.slice(0, 10)} · {j.is_public ? '公开' : '私密'}
                </span>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => onDelete(j.id)}>删除</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
