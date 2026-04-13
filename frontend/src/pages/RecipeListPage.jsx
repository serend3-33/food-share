import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import authService from '../services/authService';
import Layout from '../components/Layout';

// Mock 数据 已移除：改为通过 API 加载

const RECIPE_EMOJIS = { '家常菜': '🍳', '特色菜': '🍜', '甜品': '🍰', '饮品': '🧋', '烘焙': '🍞', '减脂餐': '🥗' };
const DIFFICULTY_COLOR = { '简单': '#059669', '中等': '#d97706', '困难': '#dc2626' };

const RecipeListPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // 初始化时从 URL 中读取 category/keyword，避免在 effect 中同步 setState
  const paramsInit = new URLSearchParams(location.search);
  const initCategory = paramsInit.get('category') || '';
  const initKeyword = paramsInit.get('keyword') || '';

  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ category: initCategory, difficulty: '', sortBy: 'createdAt' });
  const [searchInput, setSearchInput] = useState(initKeyword);

  // URL 参数已在初始化读取，若后续需要响应 URL 变化可恢复此 effect

  useEffect(() => {
    setLoading(true);
    const fetchRecipes = async () => {
      try {
        const params = { page: 1, limit: 20, sortBy: filters.sortBy };
        if (filters.category) params.category = filters.category;
        if (filters.difficulty) params.difficulty = filters.difficulty;
        const data = await authService.getRecipes(params);
        if (data.recipes && data.recipes.length > 0) setRecipes(data.recipes);
      } catch (err) {
        console.error('获取食谱列表失败:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecipes();
  }, [filters]);

  let filtered = recipes.filter(r => {
    if (filters.category && r.category !== filters.category) return false;
    if (filters.difficulty && r.difficulty !== filters.difficulty) return false;
    if (searchInput && !r.title.includes(searchInput) && !(r.description || '').includes(searchInput)) return false;
    return true;
  });

  if (filters.sortBy === 'views') {
    filtered.sort((a, b) => (b.views || 0) - (a.views || 0));
  } else {
    filtered.sort((a, b) => b.id - a.id);
  }

  const categories = ['全部', '家常菜', '特色菜', '减脂餐', '甜品', '饮品', '烘焙', '小吃', '其他'];

  return (
    <Layout>
      {/* 搜索栏 */}
      <div style={{ background: 'linear-gradient(135deg,#1e40af,#2563eb)', borderRadius: '14px', padding: '32px 36px', marginBottom: '28px', color: '#fff' }}>
        <h1 style={{ fontSize: '26px', fontWeight: '700', color: '#fff', marginBottom: '6px' }}>🍳 美食食谱大全</h1>
        <p style={{ color: '#bfdbfe', fontSize: '14px', marginBottom: '20px' }}>收录数千道精选食谱，总有一道适合你</p>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            placeholder="搜索食谱名称..."
            style={{ flex: 1, padding: '11px 16px', borderRadius: '9px', border: 'none', fontSize: '15px', outline: 'none', fontFamily: 'inherit' }}
          />
          <select
            value={filters.difficulty}
            onChange={e => setFilters(f => ({ ...f, difficulty: e.target.value }))}
            style={{ padding: '11px 14px', borderRadius: '9px', border: 'none', fontSize: '14px', cursor: 'pointer', fontFamily: 'inherit' }}
          >
            <option value="">全部难度</option>
            <option value="简单">简单</option>
            <option value="中等">中等</option>
            <option value="困难">困难</option>
          </select>
          <select
            value={filters.sortBy}
            onChange={e => setFilters(f => ({ ...f, sortBy: e.target.value }))}
            style={{ padding: '11px 14px', borderRadius: '9px', border: 'none', fontSize: '14px', cursor: 'pointer', fontFamily: 'inherit' }}
          >
            <option value="createdAt">最新发布</option>
            <option value="views">最多浏览</option>
          </select>
        </div>
      </div>

      {/* 分类标签 */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {categories.map(cat => {
          const active = (cat === '全部' && !filters.category) || filters.category === cat;
          return (
            <button
              key={cat}
              onClick={() => setFilters(f => ({ ...f, category: cat === '全部' ? '' : cat }))}
              style={{
                padding: '7px 18px', borderRadius: '20px', border: 'none', cursor: 'pointer',
                background: active ? '#2563eb' : '#fff', color: active ? '#fff' : '#64748b',
                fontSize: '14px', fontWeight: active ? '600' : '400',
                border: `1.5px solid ${active ? '#2563eb' : '#e2e8f0'}`,
                transition: 'all 0.15s',
              }}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* 食谱网格 */}
      {loading && <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>加载中...</div>}
      {!loading && filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '80px 20px', color: '#94a3b8' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
          <div style={{ fontSize: '16px' }}>没有找到相关食谱</div>
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))', gap: '20px' }}>
        {filtered.map((recipe) => (
          <RecipeCard key={recipe.id} recipe={recipe} onClick={() => navigate(`/recipes/${recipe.id}`)} />
        ))}
      </div>
    </Layout>
  );
};

const RecipeCard = ({ recipe, onClick }) => {
  const [hovered, setHovered] = useState(false);
  const emoji = RECIPE_EMOJIS[recipe.category] || '🍽️';
  const diffColor = DIFFICULTY_COLOR[recipe.difficulty] || '#64748b';

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: '#fff', borderRadius: '12px', overflow: 'hidden', cursor: 'pointer',
        boxShadow: hovered ? '0 8px 24px rgba(37,99,235,0.14)' : '0 2px 8px rgba(37,99,235,0.07)',
        transform: hovered ? 'translateY(-4px)' : 'none',
        transition: 'all 0.18s', border: '1px solid #e2e8f0',
      }}
    >
      {/* 图片区域 */}
      <div style={{
        height: '160px', background: 'linear-gradient(135deg,#eff6ff,#dbeafe)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '56px',
        position: 'relative',
      }}>
        {recipe.image
          ? <img src={recipe.image.startsWith('http') || recipe.image.startsWith('/') ? recipe.image : `http://localhost:5000/${recipe.image}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : emoji}
        {/* 难度标签 */}
        <span style={{
          position: 'absolute', top: '10px', right: '10px',
          background: diffColor, color: '#fff', borderRadius: '6px',
          padding: '3px 9px', fontSize: '12px', fontWeight: '600',
        }}>
          {recipe.difficulty}
        </span>
      </div>

      <div style={{ padding: '16px' }}>
        <div style={{ display: 'inline-block', padding: '3px 10px', borderRadius: '999px', background: '#eff6ff', color: '#2563eb', fontSize: '12px', fontWeight: '600', marginBottom: '8px' }}>
          {recipe.category}
        </div>
        <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', marginBottom: '6px' }}>{recipe.title}</h3>
        <p style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.5', marginBottom: '12px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {recipe.description}
        </p>
        <div style={{ display: 'flex', gap: '12px', fontSize: '13px', color: '#94a3b8', borderTop: '1px solid #f1f5f9', paddingTop: '10px' }}>
          <span>👤 {recipe.User?.username || '匿名'}</span>
          <span>❤️ {recipe.likesCount || 0}</span>
          <span>⏱ {(recipe.prepTime || 0) + (recipe.cookingTime || 0)}分钟</span>
        </div>
      </div>
    </div>
  );
};

export default RecipeListPage;