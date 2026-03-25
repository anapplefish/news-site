import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { showToast } from './Toast';

export default function AuthModal({ onClose }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    username: '', password: '', nickname: '',
    stage: 'pregnant', due_date: ''
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.username, form.password);
        showToast('登录成功，欢迎回来 🌸');
      } else {
        await register(form);
        showToast('注册成功，欢迎加入孕迹 🌸');
      }
      onClose();
    } catch (err) {
      showToast(err?.error || '操作失败，请重试', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-header">
          <h2 className="serif" style={{fontSize:20,color:'var(--color-primary)'}}>
            {mode === 'login' ? '欢迎回来' : '加入孕迹'}
          </h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div style={{display:'flex',gap:8,marginBottom:24,background:'var(--color-bg)',borderRadius:'var(--radius-md)',padding:4}}>
            {['login','register'].map(m => (
              <button key={m}
                onClick={() => setMode(m)}
                style={{
                  flex:1, padding:'8px 0', borderRadius:'var(--radius-sm)',
                  background: mode===m ? 'white' : 'transparent',
                  color: mode===m ? 'var(--color-primary)' : 'var(--color-text3)',
                  fontWeight: mode===m ? 600 : 400,
                  border:'none', cursor:'pointer', transition:'all 0.2s',
                  boxShadow: mode===m ? 'var(--shadow-sm)' : 'none'
                }}
              >{m==='login'?'登录':'注册'}</button>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={{display:'flex',flexDirection:'column',gap:14}}>
            <div>
              <label style={{fontSize:13,color:'var(--color-text2)',marginBottom:6,display:'block'}}>用户名</label>
              <input className="input" placeholder="请输入用户名" value={form.username}
                onChange={e=>set('username',e.target.value)} required />
            </div>
            <div>
              <label style={{fontSize:13,color:'var(--color-text2)',marginBottom:6,display:'block'}}>密码</label>
              <input className="input" type="password" placeholder="请输入密码" value={form.password}
                onChange={e=>set('password',e.target.value)} required />
            </div>

            {mode === 'register' && (<>
              <div>
                <label style={{fontSize:13,color:'var(--color-text2)',marginBottom:6,display:'block'}}>昵称</label>
                <input className="input" placeholder="你想被叫做什么？" value={form.nickname}
                  onChange={e=>set('nickname',e.target.value)} />
              </div>
              <div>
                <label style={{fontSize:13,color:'var(--color-text2)',marginBottom:6,display:'block'}}>当前阶段</label>
                <select className="input" value={form.stage} onChange={e=>set('stage',e.target.value)}>
                  <option value="preparing">备孕中</option>
                  <option value="pregnant">孕期中</option>
                  <option value="postpartum">产后恢复</option>
                  <option value="parenting">育儿阶段</option>
                </select>
              </div>
              {form.stage === 'pregnant' && (
                <div>
                  <label style={{fontSize:13,color:'var(--color-text2)',marginBottom:6,display:'block'}}>预产期（选填）</label>
                  <input className="input" type="date" value={form.due_date}
                    onChange={e=>set('due_date',e.target.value)} />
                </div>
              )}
            </>)}

            <button type="submit" className="btn btn-primary" style={{marginTop:8,width:'100%'}} disabled={loading}>
              {loading ? '处理中...' : (mode==='login'?'登录':'注册')}
            </button>
          </form>

          <p style={{textAlign:'center',marginTop:16,fontSize:13,color:'var(--color-text3)'}}>
            {mode==='login' ? '还没有账号？' : '已有账号？'}
            <button onClick={()=>setMode(mode==='login'?'register':'login')}
              style={{background:'none',border:'none',color:'var(--color-primary)',cursor:'pointer',fontWeight:600}}>
              {mode==='login'?'立即注册':'去登录'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
