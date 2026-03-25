import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI, checkinAPI, statsAPI } from '../api';
import { showToast } from '../components/Toast';
import './Profile.css';

const STAGE_LABELS = {
  preparing: '备孕中', pregnant: '孕期中', postpartum: '产后恢复', parenting: '育儿阶段'
};

const CHECKIN_TYPES = [
  { key: 'read', label: '阅读文章', icon: '📖' },
  { key: 'journal', label: '书写日记', icon: '✍️' },
  { key: 'mood', label: '记录心情', icon: '🌈' },
  { key: 'body', label: '身体打卡', icon: '💪' },
];

function today() { return new Date().toISOString().slice(0, 10); }

export default function Profile() {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [checkins, setCheckins] = useState([]);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ nickname: '', stage: '', due_date: '' });
  const [saving, setSaving] = useState(false);
  const [todayCheckins, setTodayCheckins] = useState(new Set());

  useEffect(() => {
    if (!user) { navigate('/'); return; }
    setForm({ nickname: user.nickname || '', stage: user.stage || 'pregnant', due_date: user.due_date || '' });
    statsAPI.get().then(setStats).catch(() => {});
    const now = new Date();
    checkinAPI.get({ year: now.getFullYear(), month: now.getMonth() + 1 })
      .then(list => {
        setCheckins(list);
        const todaySet = new Set(list.filter(c => c.date === today()).map(c => c.type));
        setTodayCheckins(todaySet);
      }).catch(() => {});
  }, [user]);

  const handleCheckin = async (type) => {
    if (todayCheckins.has(type)) return;
    try {
      await checkinAPI.checkin({ date: today(), type });
      setTodayCheckins(prev => new Set([...prev, type]));
      showToast('打卡成功！继续加油 ✨');
      statsAPI.get().then(setStats).catch(() => {});
    } catch { showToast('打卡失败', 'error'); }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await authAPI.updateMe(form);
      updateUser(form);
      showToast('资料更新成功 🌸');
      setEditing(false);
    } catch { showToast('更新失败', 'error'); }
    finally { setSaving(false); }
  };

  const handleLogout = () => { logout(); navigate('/'); };

  // 生成本月打卡日历
  const renderCheckinCalendar = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    const checkinDates = new Set(checkins.map(c => c.date));
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(<div key={`e${i}`} />);
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const done = checkinDates.has(dateStr);
      const isToday = d === now.getDate();
      cells.push(
        <div key={d} className={`pcal-cell ${done ? 'done' : ''} ${isToday ? 'today' : ''}`}>
          {done ? '✓' : d}
        </div>
      );
    }
    return cells;
  };

  if (!user) return null;

  return (
    <div className="profile-page page-content">
      <div className="page-container">
        <div className="profile-grid">
          {/* 左侧：用户信息 */}
          <div className="profile-left">
            <div className="profile-card">
              <div className="profile-avatar">{user.nickname?.[0] || '我'}</div>
              <h2 className="serif">{user.nickname}</h2>
              <span className="badge badge-pink">{STAGE_LABELS[user.stage] || user.stage}</span>
              {user.due_date && <p className="due-date">预产期：{user.due_date}</p>}
              <button className="btn btn-outline btn-sm" style={{marginTop:16}} onClick={() => setEditing(v=>!v)}>
                {editing ? '取消编辑' : '编辑资料'}
              </button>
            </div>

            {editing && (
              <form onSubmit={saveProfile} className="edit-form">
                <h3 className="serif">编辑个人资料</h3>
                <div><label>昵称</label>
                  <input className="input" value={form.nickname} onChange={e=>setForm(f=>({...f,nickname:e.target.value}))} />
                </div>
                <div><label>当前阶段</label>
                  <select className="input" value={form.stage} onChange={e=>setForm(f=>({...f,stage:e.target.value}))} >
                    <option value="preparing">备孕中</option>
                    <option value="pregnant">孕期中</option>
                    <option value="postpartum">产后恢复</option>
                    <option value="parenting">育儿阶段</option>
                  </select>
                </div>
                {form.stage === 'pregnant' && (
                  <div><label>预产期</label>
                    <input className="input" type="date" value={form.due_date} onChange={e=>setForm(f=>({...f,due_date:e.target.value}))} />
                  </div>
                )}
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? '保存中...' : '保存'}
                </button>
              </form>
            )}

            {stats && (
              <div className="stats-card">
                <h3 className="serif">我的记录</h3>
                <div className="stats-list">
                  {[['📔','日记',stats.journalCount,'篇'],['✅','打卡',stats.checkinCount,'次'],['🌈','情绪',stats.moodCount,'天']].map(([icon,label,num,unit])=>(
                    <div key={label} className="stats-row">
                      <span>{icon} {label}</span><strong>{num} {unit}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button className="btn btn-ghost" style={{width:'100%',marginTop:8}} onClick={handleLogout}>退出登录</button>
          </div>

          {/* 右侧：打卡 + 日历 */}
          <div className="profile-right">
            <div className="checkin-card">
              <h3 className="serif">今日打卡</h3>
              <p style={{fontSize:13,color:'var(--color-text3)',marginBottom:16}}>每日打卡，记录你的成长</p>
              <div className="checkin-grid">
                {CHECKIN_TYPES.map(ct => {
                  const done = todayCheckins.has(ct.key);
                  return (
                    <button key={ct.key}
                      className={`checkin-btn ${done ? 'done' : ''}`}
                      onClick={() => handleCheckin(ct.key)}
                    >
                      <span className="ci-icon">{ct.icon}</span>
                      <span>{ct.label}</span>
                      {done && <span className="ci-done">已完成</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pcal-card">
              <h3 className="serif">本月打卡记录</h3>
              <div className="cal-weekdays">
                {['日','一','二','三','四','五','六'].map(d => <div key={d} className="cal-wd">{d}</div>)}
              </div>
              <div className="pcal-grid">{renderCheckinCalendar()}</div>
              <p style={{fontSize:12,color:'var(--color-text3)',marginTop:12,textAlign:'center'}}>
                本月已打卡 {checkins.filter(c=>c.date.startsWith(today().slice(0,7))).length} 次
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
