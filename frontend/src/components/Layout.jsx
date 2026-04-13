import React from 'react';
import Navbar from './Navbar';

const Layout = ({ children }) => {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#f8fafc' }}>
      <Navbar />
      <main style={{ flex: 1, width: '100%', maxWidth: '1280px', margin: '0 auto', padding: '32px 24px', boxSizing: 'border-box' }}>
        {children}
      </main>
      <footer style={{ background: '#fff', borderTop: '1px solid #e2e8f0', padding: '20px 32px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
        © 2026 美食分享平台 · 基于协同过滤算法的智能推荐
      </footer>
    </div>
  );
};

export default Layout;