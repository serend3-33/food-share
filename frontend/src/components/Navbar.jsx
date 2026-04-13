import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = React.useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setDropdownOpen(false);
  };

  const navStyle = {
    background: '#fff',
    borderBottom: '1px solid #e2e8f0',
    padding: '0 32px',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    boxShadow: '0 1px 4px rgba(37,99,235,0.07)',
  };

  const navContentStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: '64px',
    maxWidth: '1280px',
    margin: '0 auto',
  };

  const logoStyle = {
    fontSize: '20px',
    fontWeight: '700',
    color: '#2563eb',
    textDecoration: 'none',
    letterSpacing: '-0.3px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  };

  const navLinksStyle = {
    display: 'flex',
    gap: '4px',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  };

  const navLinkStyle = (active) => ({
    textDecoration: 'none',
    color: active ? '#2563eb' : '#64748b',
    fontWeight: '500',
    fontSize: '15px',
    padding: '6px 14px',
    borderRadius: '8px',
    transition: 'all 0.15s',
    background: active ? '#eff6ff' : 'transparent',
  });

  const userSectionStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  };

  const btnStyle = (primary) => ({
    padding: primary ? '8px 20px' : '8px 16px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    border: primary ? 'none' : '1.5px solid #e2e8f0',
    background: primary ? '#2563eb' : '#fff',
    color: primary ? '#fff' : '#334155',
    transition: 'all 0.15s',
  });

  const avatarStyle = {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: '#2563eb',
    color: '#fff',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontWeight: '700',
    fontSize: '15px',
    cursor: 'pointer',
  };

  const currentPath = window.location.pathname;

  return (
    <nav style={navStyle}>
      <div style={navContentStyle}>
        <Link to="/" style={logoStyle}>
          🍽️ 美食分享平台
        </Link>

        <div style={navLinksStyle}>
          <Link to="/" style={navLinkStyle(currentPath === '/')}>首页</Link>
          <Link to="/recipes" style={navLinkStyle(currentPath.startsWith('/recipes'))}>食谱</Link>
          <Link to="/upload" style={navLinkStyle(currentPath === '/upload')}>发布</Link>
        </div>

        <div style={userSectionStyle}>
          {user ? (
            <div style={{ position: 'relative' }}>
              <div style={avatarStyle} onClick={() => setDropdownOpen(!dropdownOpen)}>
                {user.username.charAt(0).toUpperCase()}
              </div>
              {dropdownOpen && (
                <div style={{
                  position: 'absolute', top: '44px', right: 0,
                  background: '#fff', border: '1px solid #e2e8f0',
                  borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                  minWidth: '160px', overflow: 'hidden', zIndex: 1001,
                }}>
                  {[
                    { label: '个人主页', icon: '👤', path: '/profile' },
                    { label: '设置', icon: '⚙️', path: '/settings' },
                    ...(user.role === 'admin' ? [{ label: '管理后台', icon: '🛡️', path: '/admin' }] : []),
                  ].map(item => (
                    <div key={item.path}
                      onClick={() => { navigate(item.path); setDropdownOpen(false); }}
                      style={{ padding: '12px 16px', cursor: 'pointer', fontSize: '14px', color: '#334155', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #f1f5f9' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      {item.icon} {item.label}
                    </div>
                  ))}
                  <div onClick={handleLogout}
                    style={{ padding: '12px 16px', cursor: 'pointer', fontSize: '14px', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '8px' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#fef2f2'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    🚪 退出登录
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <button style={btnStyle(false)} onClick={() => navigate('/login')}>登录</button>
              <button style={btnStyle(true)} onClick={() => navigate('/register')}>注册</button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;