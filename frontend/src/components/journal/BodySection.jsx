export default function BodySection({ user, bodyForm, setBF, saveBody, savingBody, bodyRecords }) {
  if (!user) return (
    <div className="login-prompt"><p>请先登录后再记录身体数据 🌸</p></div>
  );
  return (
    <div className="body-section">
      <form onSubmit={saveBody} className="body-form">
        <h3 className="serif">今日身体记录</h3>
        <div className="body-grid">
          <div><label>日期</label>
            <input className="input" type="date" value={bodyForm.date} onChange={e => setBF('date', e.target.value)} />
          </div>
          <div><label>体重 (kg)</label>
            <input className="input" type="number" step="0.1" placeholder="如：58.5" value={bodyForm.weight} onChange={e => setBF('weight', e.target.value)} />
          </div>
          <div><label>血压</label>
            <input className="input" placeholder="如：120/80" value={bodyForm.blood_pressure} onChange={e => setBF('blood_pressure', e.target.value)} />
          </div>
          <div><label>胎动次数</label>
            <input className="input" type="number" placeholder="如：10" value={bodyForm.fetal_movement} onChange={e => setBF('fetal_movement', e.target.value)} />
          </div>
          <div><label>睡眠时长 (h)</label>
            <input className="input" type="number" step="0.5" placeholder="如：7.5" value={bodyForm.sleep_hours} onChange={e => setBF('sleep_hours', e.target.value)} />
          </div>
          <div className="body-note"><label>备注</label>
            <input className="input" placeholder="其他身体感受..." value={bodyForm.note} onChange={e => setBF('note', e.target.value)} />
          </div>
        </div>
        <button type="submit" className="btn btn-primary" disabled={savingBody}>
          {savingBody ? '保存中...' : '保存记录'}
        </button>
      </form>

      {bodyRecords.length > 0 && (
        <div className="body-records">
          <h3 className="serif">近期记录</h3>
          <div className="body-table">
            <div className="bt-header">
              <span>日期</span><span>体重</span><span>血压</span><span>胎动</span><span>睡眠</span>
            </div>
            {bodyRecords.slice(0, 10).map(r => (
              <div key={r.id} className="bt-row">
                <span>{r.date}</span>
                <span>{r.weight ? r.weight + 'kg' : '-'}</span>
                <span>{r.blood_pressure || '-'}</span>
                <span>{r.fetal_movement ?? '-'}</span>
                <span>{r.sleep_hours ? r.sleep_hours + 'h' : '-'}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
