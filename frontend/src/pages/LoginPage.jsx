import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Layout from '../components/Layout';

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { login, loading, error } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('尝试登录:', { username, password });
    try {
      await login(username, password);
      console.log('登录成功，跳转到首页');
      navigate('/');
    } catch (err) {
      console.error('登录失败:', err);
      console.error('错误详情:', err.response?.data);
    }
  };

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div style={{ background: '#fff', borderRadius: '16px', boxShadow: '0 4px 24px rgba(37,99,235,0.1)', padding: '48px 44px', width: '100%', maxWidth: '420px', border: '1px solid #e2e8f0' }}>
          {/* 顶部图标 */}
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <div style={{ fontSize: '40px', marginBottom: '10px' }}>🍽️</div>
            <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#0f172a', margin: 0 }}>欢迎回来</h2>
            <p style={{ color: '#64748b', fontSize: '14px', marginTop: '6px' }}>登录以探索更多美食内容</p>
          </div>

          {error && (
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '500', fontSize: '14px', color: '#334155' }}>用户名</label>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
                placeholder="请输入用户名"
                style={{
                  width: '100%', padding: '11px 14px', borderRadius: '9px',
                  border: '1.5px solid #e2e8f0', fontSize: '15px', outline: 'none',
                  boxSizing: 'border-box', transition: 'border-color 0.15s',
                  fontFamily: 'inherit',
                }}
                onFocus={e => e.target.style.borderColor = '#2563eb'}
                onBlur={e => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '500', fontSize: '14px', color: '#334155' }}>密码</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                placeholder="请输入密码"
                style={{
                  width: '100%', padding: '11px 14px', borderRadius: '9px',
                  border: '1.5px solid #e2e8f0', fontSize: '15px', outline: 'none',
                  boxSizing: 'border-box', transition: 'border-color 0.15s',
                  fontFamily: 'inherit',
                }}
                onFocus={e => e.target.style.borderColor = '#2563eb'}
                onBlur={e => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', padding: '13px', borderRadius: '10px', border: 'none',
                background: loading ? '#93c5fd' : '#2563eb', color: '#fff',
                fontSize: '16px', fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'background 0.15s',
              }}
            >
              {loading ? '登录中...' : '登录'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#64748b' }}>
            还没有账号？{' '}
            <Link to="/register" style={{ color: '#2563eb', fontWeight: '600' }}>立即注册</Link>
          </p>
        </div>
      </div>
    </Layout>
  );
};

export default LoginPage;