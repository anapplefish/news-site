import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { journalAPI, moodAPI, bodyAPI, statsAPI } from '../api';
import { showToast } from '../components/Toast';
import JournalList from '../components/journal/JournalList';
import WriteJournal from '../components/journal/WriteJournal';
import MoodSection from '../components/journal/MoodSection';
import BodySection from '../components/journal/BodySection';
import './Journal.css';

export const MOODS = [
  { key: 'great', label: '很好', emoji: '🌟', score: 5, color: '#ffd700' },
  { key: 'good',  label: '不错', emoji: '😊', score: 4, color: '#7aada0' },
  { key: 'okay',  label: '一般', emoji: '😐', score: 3, color: '#a0a0c0' },
  { key: 'tired', label: '疲惫', emoji: '😔', score: 2, color: '#c9a87a' },
  { key: 'sad',   label: '难过', emoji: '😢', score: 1, color: '#8090c0' },
  { key: 'anxious',label:'焦虑', emoji: '😰', score: 2, color: '#c08090' },
];

export const CATEGORIES = [
  { key: 'daily',    label: '日常碎片' },
  { key: 'tired',    label: '疲惫与自我关怀' },
  { key: 'joy',      label: '喜悦与幸福' },
  { key: 'anxiety',  label: '焦虑与求助' },
  { key: 'sacrifice',label: '伟大与牺牲' },
];

const TABS = ['日志广场', '写日记', '情绪天气', '身体记录'];

function today() { return new Date().toISOString().slice(0, 10); }

export default function Journal() {
  const { user } = useAuth();
  const [tab, setTab] = useState(0);
  const [journals, setJournals] = useState([]);
  const [myJournals, setMyJournals] = useState([]);
  const [stats, setStats] = useState(null);
  const [form, setForm] = useState({ title:'', content:'', category:'daily', is_public:true, week_number:'' });
  const [submitting, setSubmitting] = useState(false);
  const [moods, setMoods] = useState({});
  const [selectedMood, setSelectedMood] = useState(null);
  const [moodNote, setMoodNote] = useState('');
  const [savingMood, setSavingMood] = useState(false);
  const [bodyForm, setBodyForm] = useState({ date:today(), weight:'', blood_pressure:'', fetal_movement:'', sleep_hours:'', note:'' });
  const [bodyRecords, setBodyRecords] = useState([]);
  const [savingBody, setSavingBody] = useState(false);

  const loadPublic = () => journalAPI.getPublic({ limit: 20 }).then(r => setJournals(r.journals || []));

  useEffect(() => {
    loadPublic();
    if (user) {
      journalAPI.getMy().then(setMyJournals).catch(() => {});
      statsAPI.get().then(setStats).catch(() => {});
      const now = new Date();
      moodAPI.get({ year: now.getFullYear(), month: now.getMonth() + 1 })
        .then(list => { const map = {}; list.forEach(m => { map[m.date] = m; }); setMoods(map); })
        .catch(() => {});
      bodyAPI.get().then(setBodyRecords).catch(() => {});
    }
  }, [user]);

  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const setBF = (k, v) => setBodyForm(f => ({ ...f, [k]: v }));

  const submitJournal = async (e) => {
    e.preventDefault();
    if (!user) return showToast('请先登录', 'error');
    setSubmitting(true);
    try {
      await journalAPI.create({ ...form, week_number: form.week_number || null });
      showToast('日记发布成功 🌸');
      setForm({ title:'', content:'', category:'daily', is_public:true, week_number:'' });
      journalAPI.getMy().then(setMyJournals);
      if (form.is_public) loadPublic();
    } catch { showToast('发布失败', 'error'); }
    finally { setSubmitting(false); }
  };

  const saveMood = async () => {
    if (!user) return showToast('请先登录', 'error');
    if (!selectedMood) return showToast('请选择今天的心情', 'error');
    setSavingMood(true);
    try {
      const mood = MOODS.find(m => m.key === selectedMood);
      await moodAPI.save({ date: today(), mood: selectedMood, mood_score: mood.score, note: moodNote });
      showToast('心情记录成功 ✨');
      setMoods(prev => ({ ...prev, [today()]: { date: today(), mood: selectedMood, note: moodNote } }));
    } catch { showToast('记录失败', 'error'); }
    finally { setSavingMood(false); }
  };

  const saveBody = async (e) => {
    e.preventDefault();
    if (!user) return showToast('请先登录', 'error');
    setSavingBody(true);
    try {
      await bodyAPI.save(bodyForm);
      showToast('身体数据记录成功 💪');
      bodyAPI.get().then(setBodyRecords);
      setBodyForm({ date:today(), weight:'', blood_pressure:'', fetal_movement:'', sleep_hours:'', note:'' });
    } catch { showToast('记录失败', 'error'); }
    finally { setSavingBody(false); }
  };

  const deleteJournal = async (id) => {
    if (!confirm('确定删除这篇日记吗？')) return;
    await journalAPI.delete(id);
    setMyJournals(prev => prev.filter(j => j.id !== id));
    showToast('已删除');
  };

  return (
    <div className="journal-page page-content">
      <div className="page-container">
        <div className="journal-header">
          <h1 className="serif">数字生育日志</h1>
          <p>记录这段珍贵的旅程，每一刻都值得被铭记</p>
        </div>
        {user && stats && (
          <div className="stats-bar">
            {[['📔', stats.journalCount, '篇日记'], ['✅', stats.checkinCount, '次打卡'], ['🌈', stats.moodCount, '天心情']].map(([icon, num, label]) => (
              <div key={label} className="stat-item"><span>{icon}</span><strong>{num}</strong><span>{label}</span></div>
            ))}
          </div>
        )}
        <div className="journal-tabs">
          {TABS.map((t, i) => (
            <button key={t} className={`journal-tab ${tab === i ? 'active' : ''}`} onClick={() => setTab(i)}>{t}</button>
          ))}
        </div>
        {tab === 0 && <JournalList journals={journals} />}
        {tab === 1 && <WriteJournal user={user} form={form} setF={setF} submitting={submitting} onSubmit={submitJournal} myJournals={myJournals} onDelete={deleteJournal} />}
        {tab === 2 && <MoodSection user={user} moods={moods} selectedMood={selectedMood} setSelectedMood={setSelectedMood} moodNote={moodNote} setMoodNote={setMoodNote} saveMood={saveMood} savingMood={savingMood} />}
        {tab === 3 && <BodySection user={user} bodyForm={bodyForm} setBF={setBF} saveBody={saveBody} savingBody={savingBody} bodyRecords={bodyRecords} />}
      </div>
    </div>
  );
}
