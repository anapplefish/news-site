import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthModal from './AuthModal';
import './Navbar.css';

const navLinks = [
  { to: '/', label: '首页' },
  { to: '/journal', label: '生育日志' },
  { to: '/community', label: '互助社群' },
  { to: '/forum', label: '话题广场' },
  { to: '/info', label: '信息中心' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [showAuth, setShowAuth] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      <nav className="navbar">
        <div className="navbar-inner page-container">
          <Link to="/" className="navbar-logo">
            <span className="logo-icon">🌸</span>
            <span className="logo-text serif">孕迹</span>
          </Link>

          <div className="navbar-links">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`navbar-link ${location.pathname === link.to ? 'active' : ''}`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="navbar-actions">
            {user ? (
              <div className="user-menu">
                <Link to="/profile" className="user-btn">
                  <span className="user-avatar">{user.nickname?.[0] || '我'}</span>
                  <span className="user-name">{user.nickname}</span>
                </Link>
                <button className="btn btn-ghost btn-sm" onClick={handleLogout}>退出</button>
              </div>
            ) : (
              <button className="btn btn-primary btn-sm" onClick={() => setShowAuth(true)}>
                登录 / 注册
              </button>
            )}
          </div>

          <button className="menu-toggle" onClick={() => setMenuOpen(v => !v)}>
            <span></span><span></span><span></span>
          </button>
        </div>

        {menuOpen && (
          <div className="mobile-menu">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to} className="mobile-link" onClick={() => setMenuOpen(false)}>
                {link.label}
              </Link>
            ))}
            {!user && (
              <button className="btn btn-primary" style={{margin:'12px 16px'}} onClick={() => { setShowAuth(true); setMenuOpen(false); }}>
                登录 / 注册
              </button>
            )}
          </div>
        )}
      </nav>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </>
  );
}
