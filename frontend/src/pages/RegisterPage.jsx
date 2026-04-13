import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Layout from '../components/Layout';

const inputStyle = {
  width: '100%', padding: '11px 14px', borderRadius: '9px',
  border: '1.5px solid #e2e8f0', fontSize: '15px', outline: 'none',
  boxSizing: 'border-box', fontFamily: 'inherit',
};

const RegisterPage = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [debugError, setDebugError] = useState(null);
  const { register, loading, error } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setDebugError(null);
    console.log('尝试注册:', { username, email, password });
    try {
      await register(username, email, password);
      console.log('注册成功，跳转到首页');
      navigate('/');
    } catch (err) {
      console.error('注册失败:', err);
      console.error('错误详情:', err.response?.data);
      setDebugError({
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
        code: err.code
      });
    }
  };

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div style={{ background: '#fff', borderRadius: '16px', boxShadow: '0 4px 24px rgba(37,99,235,0.1)', padding: '48px 44px', width: '100%', maxWidth: '420px', border: '1px solid #e2e8f0' }}>
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <div style={{ fontSize: '40px', marginBottom: '10px' }}>🍳</div>
            <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#0f172a', margin: 0 }}>创建账号</h2>
            <p style={{ color: '#64748b', fontSize: '14px', marginTop: '6px' }}>加入美食分享社区，探索无限美味</p>
          </div>

          {(error || debugError) && (
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' }}>
              ⚠️ {error}
              {debugError && (
                <details style={{ marginTop: '8px', fontSize: '12px' }}>
                  <summary>查看详细错误信息</summary>
                  <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all', marginTop: '8px', background: '#fee', padding: '8px', borderRadius: '4px' }}>
                    {JSON.stringify(debugError, null, 2)}
                  </pre>
                </details>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {[
              { label: '用户名', type: 'text', value: username, setter: setUsername, placeholder: '3-20个字符' },
              { label: '邮箱', type: 'email', value: email, setter: setEmail, placeholder: '请输入邮箱地址' },
              { label: '密码', type: 'password', value: password, setter: setPassword, placeholder: '至少6位' },
            ].map(field => (
              <div key={field.label} style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '500', fontSize: '14px', color: '#334155' }}>{field.label}</label>
                <input
                  type={field.type}
                  value={field.value}
                  onChange={e => field.setter(e.target.value)}
                  required
                  placeholder={field.placeholder}
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#2563eb'}
                  onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                />
              </div>
            ))}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', padding: '13px', borderRadius: '10px', border: 'none',
                background: loading ? '#93c5fd' : '#2563eb', color: '#fff',
                fontSize: '16px', fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer', marginTop: '6px',
              }}
            >
              {loading ? '注册中...' : '注册'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#64748b' }}>
            已有账号？ <Link to="/login" style={{ color: '#2563eb', fontWeight: '600' }}>立即登录</Link>
          </p>
        </div>
      </div>
    </Layout>
  );
};

export default RegisterPage;