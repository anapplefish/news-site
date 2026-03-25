import { MOODS } from '../../pages/Journal';

export default function MoodSection({ user, moods, selectedMood, setSelectedMood, moodNote, setMoodNote, saveMood, savingMood }) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const renderCalendar = () => {
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(<div key={`e${i}`} />);
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const rec = moods[dateStr];
      const moodInfo = rec ? MOODS.find(m => m.key === rec.mood) : null;
      const isToday = d === now.getDate();
      cells.push(
        <div key={d}
          className={`cal-cell ${isToday ? 'today' : ''} ${rec ? 'has-mood' : ''}`}
          style={rec ? { background: moodInfo?.color + '33' } : {}}
          title={rec ? `${moodInfo?.label}${rec.note ? ': ' + rec.note : ''}` : ''}
        >
          <span className="cal-day">{d}</span>
          {moodInfo && <span className="cal-emoji">{moodInfo.emoji}</span>}
        </div>
      );
    }
    return cells;
  };

  return (
    <div className="mood-section">
      <div className="mood-today">
        <h3 className="serif">今天的心情是？</h3>
        {!user && <p style={{color:'var(--color-text3)',marginBottom:12}}>登录后可保存记录</p>}
        <div className="mood-grid">
          {MOODS.map(m => (
            <button key={m.key}
              className={`mood-btn ${selectedMood === m.key ? 'selected' : ''}`}
              style={selectedMood === m.key ? { background: m.color + '33', borderColor: m.color } : {}}
              onClick={() => setSelectedMood(m.key)}
            >
              <span className="mood-emoji">{m.emoji}</span>
              <span>{m.label}</span>
            </button>
          ))}
        </div>
        <textarea className="textarea" rows={3}
          placeholder="写下今天的心情备注（选填）..."
          value={moodNote} onChange={e => setMoodNote(e.target.value)} />
        <button className="btn btn-primary" onClick={saveMood} disabled={savingMood}>
          {savingMood ? '保存中...' : '记录今天的心情'}
        </button>
      </div>

      <div className="mood-calendar">
        <h3 className="serif">{year}年{month + 1}月 情绪日历</h3>
        <div className="cal-weekdays">
          {['日', '一', '二', '三', '四', '五', '六'].map(d => (
            <div key={d} className="cal-wd">{d}</div>
          ))}
        </div>
        <div className="cal-grid">{renderCalendar()}</div>
        <div className="mood-legend">
          {MOODS.map(m => (
            <span key={m.key} className="legend-item">{m.emoji} {m.label}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
