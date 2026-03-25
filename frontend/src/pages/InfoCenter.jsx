import { useState } from 'react';
import { STAGES, TAG_COLORS } from './InfoCenter_constants';
import { INFO_DATA } from './InfoCenter_data';
import './InfoCenter.css';

export default function InfoCenter() {
  const [stage, setStage] = useState('preparing');
  const [search, setSearch] = useState('');
  const current = INFO_DATA[stage];

  const filtered = search
    ? Object.values(INFO_DATA).flatMap(s => s.items).filter(item =>
        item.title.includes(search) || item.desc.includes(search) || item.source.includes(search)
      )
    : current.items;

  return (
    <div className="info-page page-content">
      <div className="page-container">
        <div className="info-header">
          <h1 className="serif">权威信息中心</h1>
          <p>所有信息均来自权威机构，链接至官方网页</p>
          <div className="info-search">
            <input className="input" placeholder="搜索关键词，如：生育津贴、孕期疫苗……"
              value={search} onChange={e => setSearch(e.target.value)} />
            {search && <button className="btn btn-ghost btn-sm" onClick={() => setSearch('')}>清除</button>}
          </div>
        </div>

        {!search && (
          <div className="stage-nav">
            {STAGES.map(s => (
              <button key={s.key}
                className={`stage-btn ${stage === s.key ? 'active' : ''}`}
                onClick={() => setStage(s.key)}
              >
                <span className="stage-icon">{s.icon}</span>
                <span>{s.label}</span>
              </button>
            ))}
          </div>
        )}

        {!search && (
          <div className="stage-intro">
            <h2 className="serif">{current.title}</h2>
            <p>{current.desc}</p>
          </div>
        )}

        {search && (
          <p className="search-result-tip">搜索「{search}」共找到 {filtered.length} 条相关内容</p>
        )}

        <div className="info-grid">
          {filtered.map((item, i) => (
            <a key={i} href={item.url} target="_blank" rel="noopener noreferrer"
              className="info-card fade-in" style={{ animationDelay: `${i * 0.08}s` }}>
              <div className="info-card-top">
                <span className={`badge ${TAG_COLORS[item.tag] || 'badge-yellow'}`}>{item.tag}</span>
                <span className="info-source">{item.source}</span>
              </div>
              <h3 className="info-title serif">{item.title}</h3>
              <p className="info-desc">{item.desc}</p>
              <div className="info-link">查看权威来源 →</div>
            </a>
          ))}
        </div>

        <div className="info-notice">
          <span>ℹ️</span>
          <p>本平台所有信息均链接至国家卫健委、三甲医院、官方政府网站等权威来源，不做站内原创内容，请以官方网站最新信息为准。</p>
        </div>
      </div>
    </div>
  );
}
