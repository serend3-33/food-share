import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

// NOTE: 移除首页大量 mock 数据，页面将优先使用后端 API 返回的数据

const POST_IMAGE_GRADIENTS = [
  'linear-gradient(135deg,#2563eb,#60a5fa)',
  'linear-gradient(135deg,#7c3aed,#a78bfa)',
  'linear-gradient(135deg,#059669,#34d399)',
  'linear-gradient(135deg,#d97706,#fbbf24)',
];

const RECIPE_EMOJIS = ['🍗', '🍝', '🥩', '🍰', '🍜', '🥗', '🍣', '🍲'];

// ============ 样式工具函数 ============
const card = (extra = {}) => ({
  background: '#fff',
  borderRadius: '12px',
  boxShadow: '0 2px 8px rgba(37,99,235,0.07)',
  overflow: 'hidden',
  cursor: 'pointer',
  transition: 'transform 0.18s, box-shadow 0.18s',
  border: '1px solid #e2e8f0',
  ...extra,
});

const tagBadge = (color = '#2563eb') => ({
  display: 'inline-block',
  padding: '3px 10px',
  borderRadius: '999px',
  background: color + '18',
  color,
  fontSize: '12px',
  fontWeight: '600',
});

const metaText = { fontSize: '13px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' };

const sectionTitle = {
  fontSize: '20px',
  fontWeight: '700',
  color: '#0f172a',
  marginBottom: '16px',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
};

const grid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))',
  gap: '20px',
};

const HomePage = () => {
  const [posts, setPosts] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [hoveredCard, setHoveredCard] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // 从 API 获取数据（不要把 mock 作为默认数据）
    let cancelled = false;
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [postsRes, recipesRes] = await Promise.all([
          axios.get(`${API_BASE}/posts?limit=4`),
          axios.get(`${API_BASE}/recipes?limit=4`),
        ]);
        if (!cancelled) {
          if (postsRes.data && postsRes.data.posts) setPosts(postsRes.data.posts);
          if (recipesRes.data && recipesRes.data.recipes) setRecipes(recipesRes.data.recipes);
        }
      } catch (err) {
        // 保持空数组并打印错误；在开发阶段可选择打开 fallback
        console.error('首页获取数据失败:', err.message || err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchAll();

    return () => { cancelled = true; };
  }, []);

  const handleSearch = () => {
    if (searchKeyword.trim()) navigate(`/recipes?keyword=${encodeURIComponent(searchKeyword)}`);
  };

  const categories = [
    { name: '家常菜', icon: '🍳', color: '#2563eb' },
    { name: '甜品', icon: '🍰', color: '#7c3aed' },
    { name: '减脂餐', icon: '🥗', color: '#059669' },
    { name: '饮品', icon: '🧋', color: '#0891b2' },
    { name: '烘焙', icon: '🍞', color: '#d97706' },
    { name: '特色菜', icon: '🍜', color: '#dc2626' },
  ];

  return (
    <Layout>
      {/* Hero Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #1e40af 0%, #2563eb 50%, #3b82f6 100%)',
        borderRadius: '16px',
        padding: '56px 48px',
        color: '#fff',
        textAlign: 'center',
        marginBottom: '36px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: '300px', height: '300px', background: 'rgba(255,255,255,0.06)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: '-40px', left: '-40px', width: '200px', height: '200px', background: 'rgba(255,255,255,0.05)', borderRadius: '50%' }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 style={{ fontSize: '36px', fontWeight: '800', color: '#fff', marginBottom: '10px', letterSpacing: '-0.5px' }}>
            发现美食的乐趣 🍽️
          </h1>
          <p style={{ fontSize: '16px', opacity: 0.9, marginBottom: '28px', color: '#bfdbfe' }}>
            基于协同过滤算法，为你智能推荐最合口味的美食与食谱
          </p>
          <div style={{ display: 'flex', gap: '10px', maxWidth: '540px', margin: '0 auto' }}>
            <input
              value={searchKeyword}
              onChange={e => setSearchKeyword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              placeholder="搜索食谱、美食分享..."
              style={{
                flex: 1, padding: '12px 18px', borderRadius: '10px', border: 'none',
                fontSize: '15px', outline: 'none', background: 'rgba(255,255,255,0.95)',
              }}
            />
            <button
              onClick={handleSearch}
              style={{
                padding: '12px 24px', borderRadius: '10px', border: 'none',
                background: '#fff', color: '#2563eb', fontWeight: '700',
                fontSize: '15px', cursor: 'pointer', whiteSpace: 'nowrap',
              }}
            >
              搜索
            </button>
          </div>
        </div>
      </div>

      {/* 分类 */}
      <div style={{ marginBottom: '36px' }}>
        <h2 style={sectionTitle}>🗂️ 美食分类</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '12px' }}>
          {categories.map(cat => (
            <div
              key={cat.name}
              onClick={() => navigate(`/recipes?category=${encodeURIComponent(cat.name)}`)}
              style={{
                background: '#fff',
                border: `1.5px solid ${cat.color}22`,
                borderRadius: '12px',
                padding: '20px 10px',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = cat.color; e.currentTarget.style.background = cat.color + '08'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = cat.color + '22'; e.currentTarget.style.background = '#fff'; e.currentTarget.style.transform = 'none'; }}
            >
              <div style={{ fontSize: '28px', marginBottom: '8px' }}>{cat.icon}</div>
              <div style={{ fontSize: '13px', fontWeight: '600', color: cat.color }}>{cat.name}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 热门分享 */}
      <div style={{ marginBottom: '36px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ ...sectionTitle, marginBottom: 0 }}>🔥 热门美食分享</h2>
          <span style={{ fontSize: '13px', color: '#2563eb', cursor: 'pointer', fontWeight: '600' }} onClick={() => navigate('/recipes')}>查看全部 →</span>
        </div>
        <div style={grid}>
          {loading && posts.length === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '24px', color: '#94a3b8' }}>加载中...</div>
          )}
          {!loading && posts.length === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '24px', color: '#94a3b8' }}>暂无分享</div>
          )}
          {posts.map((post, idx) => (
            <div
              key={post.id}
              style={card(hoveredCard === `p${post.id}` ? { transform: 'translateY(-4px)', boxShadow: '0 8px 24px rgba(37,99,235,0.14)' } : {})}
              onMouseEnter={() => setHoveredCard(`p${post.id}`)}
              onMouseLeave={() => setHoveredCard(null)}
              onClick={() => navigate(`/posts/${post.id}`)}
            >
              <div style={{
                height: '160px', background: POST_IMAGE_GRADIENTS[idx % POST_IMAGE_GRADIENTS.length],
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '48px',
              }}>
                {post.PostImages && post.PostImages[0]
                  ? <img src={post.PostImages[0].imageUrl.startsWith('http') || post.PostImages[0].imageUrl.startsWith('/') ? post.PostImages[0].imageUrl : `http://localhost:5000/${post.PostImages[0].imageUrl}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : '📸'}
              </div>
              <div style={{ padding: '16px' }}>
                <div style={{ ...tagBadge('#2563eb'), marginBottom: '8px' }}>{post.category || '美食分享'}</div>
                <h3 style={{ fontSize: '15px', fontWeight: '600', color: '#0f172a', marginBottom: '10px', lineHeight: '1.4' }}>{post.title}</h3>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <span style={metaText}>👤 {post.User?.username || '匿名'}</span>
                  <span style={metaText}>❤️ {post.likesCount || 0}</span>
                  <span style={metaText}>💬 {post.commentsCount || 0}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 推荐食谱 */}
      <div style={{ marginBottom: '36px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ ...sectionTitle, marginBottom: 0 }}>✨ 智能推荐食谱</h2>
          <span style={{ fontSize: '13px', color: '#2563eb', cursor: 'pointer', fontWeight: '600' }} onClick={() => navigate('/recipes')}>查看全部 →</span>
        </div>
        <div style={grid}>
          {loading && recipes.length === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '24px', color: '#94a3b8' }}>加载中...</div>
          )}
          {!loading && recipes.length === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '24px', color: '#94a3b8' }}>暂无推荐食谱</div>
          )}
          {recipes.map((recipe, idx) => (
            <div
              key={recipe.id}
              style={card(hoveredCard === `r${recipe.id}` ? { transform: 'translateY(-4px)', boxShadow: '0 8px 24px rgba(37,99,235,0.14)' } : {})}
              onMouseEnter={() => setHoveredCard(`r${recipe.id}`)}
              onMouseLeave={() => setHoveredCard(null)}
              onClick={() => navigate(`/recipes/${recipe.id}`)}
            >
              <div style={{
                height: '160px', background: 'linear-gradient(135deg, #eff6ff, #dbeafe)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '56px',
              }}>
                {recipe.image
                  ? <img src={recipe.image.startsWith('http') || recipe.image.startsWith('/') ? recipe.image : `http://localhost:5000/${recipe.image}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : RECIPE_EMOJIS[idx % RECIPE_EMOJIS.length]}
              </div>
              <div style={{ padding: '16px' }}>
                <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                  <span style={tagBadge('#2563eb')}>{recipe.category}</span>
                  <span style={tagBadge('#059669')}>{recipe.difficulty}</span>
                </div>
                <h3 style={{ fontSize: '15px', fontWeight: '600', color: '#0f172a', marginBottom: '10px' }}>{recipe.title}</h3>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <span style={metaText}>👤 {recipe.User?.username || '匿名'}</span>
                  <span style={metaText}>❤️ {recipe.likesCount || 0}</span>
                  <span style={metaText}>⏱ {recipe.cookingTime || 30}分钟</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 平台数据小横幅 */}
      <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '28px 40px', display: 'flex', justifyContent: 'space-around', textAlign: 'center' }}>
        {[
          { icon: '🍽️', num: '1,200+', label: '精选食谱' },
          { icon: '👨‍🍳', num: '580+', label: '注册用户' },
          { icon: '❤️', num: '8,600+', label: '累计点赞' },
          { icon: '🤖', num: 'AI 驱动', label: '协同过滤推荐' },
        ].map(item => (
          <div key={item.label}>
            <div style={{ fontSize: '28px', marginBottom: '6px' }}>{item.icon}</div>
            <div style={{ fontSize: '22px', fontWeight: '800', color: '#2563eb', marginBottom: '4px' }}>{item.num}</div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>{item.label}</div>
          </div>
        ))}
      </div>
    </Layout>
  );
};

export default HomePage;