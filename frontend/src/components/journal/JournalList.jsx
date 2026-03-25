import { CATEGORIES } from '../../pages/Journal';

export default function JournalList({ journals }) {
  if (journals.length === 0) return (
    <div className="empty-state"><div className="empty-icon">🌷</div><p>暂无公开日志</p></div>
  );
  return (
    <div className="journal-list">
      {journals.map(j => (
        <article key={j.id} className="journal-item fade-in">
          <div className="ji-meta">
            <span className="ji-author">{j.nickname || '匿名妈妈'}</span>
            <span className="ji-cat badge badge-pink">
              {CATEGORIES.find(c => c.key === j.category)?.label || '日常'}
            </span>
            {j.week_number && <span className="badge badge-green">孕{j.week_number}周</span>}
          </div>
          {j.title && <h3 className="ji-title serif">{j.title}</h3>}
          <p className="ji-content">{j.content}</p>
          <span className="ji-date">{j.created_at?.slice(0, 10)}</span>
        </article>
      ))}
    </div>
  );
}
