import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { journalAPI } from '../api';
import './Home.css';

const CATEGORIES = [
  { key: '', label: '全部' },
  { key: 'tired', label: '疲惫与自我关怀' },
  { key: 'joy', label: '喜悦与幸福' },
  { key: 'anxiety', label: '焦虑与求助' },
  { key: 'sacrifice', label: '伟大与牺牲' },
];

const EMOTION_COLORS = {
  tired: { bg: '#fef3dc', accent: '#e0a84a', label: '疲惫' },
  joy: { bg: '#fde8f0', accent: '#c97d6e', label: '喜悦' },
  anxiety: { bg: '#e8f0ff', accent: '#5a7fc2', label: '焦虑' },
  sacrifice: { bg: '#e8f5e9', accent: '#5a9e6e', label: '牺牲' },
  daily: { bg: '#f5f0ff', accent: '#9c6eca', label: '日常' },
  复杂: { bg: '#f0f5ff', accent: '#6e8eca', label: '复杂' },
};

function getColor(category, emotion) {
  return EMOTION_COLORS[category] || EMOTION_COLORS[emotion] || { bg: '#fdf8f4', accent: '#c97d6e', label: '日记' };
}

export default function Home() {
  const [journals, setJournals] = useState([]);
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    setLoading(true);
    journalAPI.getPublic({ category, page, limit: 9 })
      .then(res => {
        setJournals(res.journals || []);
        setTotal(res.total || 0);
      })
      .catch(() => setJournals([]))
      .finally(() => setLoading(false));
  }, [category, page]);

  return (
    <div className="home page-content">
      {/* Hero */}
      <section className="home-hero">
        <div className="hero-bg">
          <div className="hero-circle c1"></div>
          <div className="hero-circle c2"></div>
          <div className="hero-circle c3"></div>
        </div>
        <div className="page-container hero-content">
          <div className="hero-text">
            <h1 className="serif">
              每一个生命的到来<br/>
              <span>都值得被温柔记录</span>
            </h1>
            <p>为生育女性提供真实的情感共鸣、专业的信息支持与温暖的社群陪伴</p>
            <div className="hero-btns">
              <Link to="/journal" className="btn btn-primary btn-lg">开始记录</Link>
              <Link to="/community" className="btn btn-outline btn-lg">找到同伴</Link>
            </div>
          </div>
          <div className="hero-stats">
            {[['🌸','真实故事','来自妈妈们的分享'],['💬','互助社群','你不是一个人'],['📚','权威信息','专业导航中心']].map(([icon,title,sub]) => (
              <div key={title} className="stat-card">
                <span className="stat-icon">{icon}</span>
                <div><strong>{title}</strong><p>{sub}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 日志流 */}
      <section className="home-journal page-container">
        <div className="section-header">
          <h2 className="serif">数字生育日志</h2>
          <p>她们的故事，也是你的故事</p>
        </div>

        <div className="category-tabs">
          {CATEGORIES.map(c => (
            <button key={c.key}
              className={`tab-btn ${category === c.key ? 'active' : ''}`}
              onClick={() => { setCategory(c.key); setPage(1); }}
            >{c.label}</button>
          ))}
        </div>

        {loading ? (
          <div className="loading-dots"><span/><span/><span/></div>
        ) : journals.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">🌷</div><p>暂无日志</p></div>
        ) : (
          <div className="journal-grid">
            {journals.map((j, i) => {
              const color = getColor(j.category, j.emotion);
              return (
                <article key={j.id} className="journal-card fade-in" style={{'--delay': `${i*0.06}s`, animationDelay:`${i*0.06}s`, background: color.bg}}>
                  <div className="journal-card-top">
                    <span className="journal-badge" style={{background: color.accent+'22', color: color.accent}}>{color.label}</span>
                    {j.week_number && <span className="journal-week">孕{j.week_number}周</span>}
                  </div>
                  {j.title && <h3 className="journal-title serif">{j.title}</h3>}
                  <p className="journal-content">{j.content}</p>
                  <div className="journal-footer">
                    <span className="journal-author">— {j.nickname || '匿名妈妈'}</span>
                    <span className="journal-date">{j.created_at?.slice(0,10)}</span>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {total > 9 && (
          <div className="pagination">
            <button className="btn btn-ghost btn-sm" disabled={page===1} onClick={()=>setPage(p=>p-1)}>上一页</button>
            <span style={{color:'var(--color-text3)',fontSize:14}}>第 {page} 页</span>
            <button className="btn btn-ghost btn-sm" disabled={page*9>=total} onClick={()=>setPage(p=>p+1)}>下一页</button>
          </div>
        )}
      </section>

      {/* 快捷入口 */}
      <section className="home-features page-container">
        <div className="features-grid">
          {[
            { to:'/journal', icon:'📔', title:'生育日志', desc:'记录你的孕期点滴，情绪天气，身体变化', color:'#fde8e8' },
            { to:'/community', icon:'💌', title:'互助社区', desc:'温柔回应墙、匿名心声、热门话题讨论', color:'#e8f5f0' },
            { to:'/forum', icon:'🌿', title:'话题广场', desc:'与妈妈们交流育儿经验、分享生活感悟', color:'#fef3dc' },
            { to:'/info', icon:'📋', title:'信息中心', desc:'权威生育知识、政策解读、FAQ解答', color:'#e8eeff' },
          ].map(f => (
            <Link key={f.to} to={f.to} className="feature-card" style={{background:f.color}}>
              <span className="feature-icon">{f.icon}</span>
              <strong className="serif">{f.title}</strong>
              <p>{f.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
