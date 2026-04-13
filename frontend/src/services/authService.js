import axios from 'axios';

// 创建axios实例
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // 允许跨域请求携带凭据
});

// 请求拦截器，自动添加token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 认证相关API
export const register = async (username, email, password) => {
  try {
    console.log('Registering user with:', { username, email });

    // 路径修正：基于baseURL，最终请求地址为 http://localhost:5000/api/users/register
    const response = await api.post('/users/register', { username, email, password });

    console.log('Registration response:', response);
    return response.data;
  } catch (error) {
    console.error('Registration error:', error);
    if (error.response) {
      console.error('Error response data:', error.response.data);
      console.error('Error response status:', error.response.status);
      console.error('Error response headers:', error.response.headers);
    } else if (error.request) {
      console.error('Error request:', error.request);
    } else {
      console.error('Error message:', error.message);
    }
    throw error;
  }
};

export const login = async (username, password) => {
  const response = await api.post('/users/login', { username, password });
  return response.data;
};

export const getUserProfile = async () => {
  const response = await api.get('/users/profile/me');
  return response.data;
};

export const updateUserProfile = async (profileData) => {
  const response = await api.put('/users/profile', profileData);
  return response.data;
};

// 获取当前登录用户信息
export const getCurrentUser = async () => {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      return null;
    }

    // 解析token获取用户信息
    const payload = JSON.parse(atob(token.split('.')[1]));
    return {
      id: payload.id
    };
  } catch (error) {
    console.error('获取当前用户信息失败:', error);
    return null;
  }
};

export const changePassword = async (currentPassword, newPassword) => {
  const response = await api.put('/users/change-password', { currentPassword, newPassword });
  return response.data;
};

// 帖子相关API
export const getPostById = async (id) => {
  try {
    const response = await api.get(`/posts/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const likePost = async (id) => {
  try {
    const response = await api.post(`/posts/${id}/like`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const unlikePost = async (id) => {
  try {
    const response = await api.post(`/posts/${id}/unlike`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const favoritePost = async (id) => {
  try {
    const response = await api.post(`/posts/${id}/favorite`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const unfavoritePost = async (id) => {
  try {
    const response = await api.post(`/posts/${id}/unfavorite`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// 食谱相关API
export const getRecipes = async (filters = {}) => {
  try {
    const response = await api.get('/recipes', { params: filters });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getRecipeById = async (id) => {
  try {
    const response = await api.get(`/recipes/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const favoriteRecipe = async (id) => {
  try {
    const response = await api.post(`/recipes/${id}/favorite`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const unfavoriteRecipe = async (id) => {
  try {
    const response = await api.post(`/recipes/${id}/unfavorite`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const rateRecipe = async (id, rating) => {
  try {
    const response = await api.post(`/recipes/${id}/rate`, { rating });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// 上传相关API
export const uploadPost = async (postData, files) => {
  try {
    const formData = new FormData();
    // 添加文本数据
    formData.append('title', postData.title);
    formData.append('description', postData.description);
    formData.append('category', postData.category);
    formData.append('tags', postData.tags.join(','));
    if (postData.ingredients) formData.append('ingredients', postData.ingredients.join(','));
    if (postData.cookingSteps) formData.append('cookingSteps', JSON.stringify(postData.cookingSteps));

    // 添加图片文件
    if (files.images) {
      for (let i = 0; i < files.images.length; i++) {
        formData.append('images', files.images[i]);
      }
    }

    // 添加视频文件
    if (files.video) {
      formData.append('video', files.video);
    }

    const response = await api.post('/posts', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const uploadRecipe = async (recipeData, imageFile) => {
  try {
    const formData = new FormData();
    // 添加文本数据
    formData.append('title', recipeData.title);
    formData.append('description', recipeData.description);
    formData.append('category', recipeData.category);
    formData.append('difficulty', recipeData.difficulty);
    formData.append('prepTime', recipeData.prepTime);
    formData.append('cookTime', recipeData.cookTime);
    formData.append('servings', recipeData.servings);
    formData.append('ingredients', JSON.stringify(recipeData.ingredients));
    formData.append('instructions', JSON.stringify(recipeData.instructions));
    formData.append('tags', recipeData.tags.join(','));

    // 添加图片文件
    if (imageFile) {
      formData.append('image', imageFile);
    }

    const response = await api.post('/recipes', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// 管理员相关API（核心修复：去掉重复的/api前缀）
export const getDashboardStats = async () => {
  try {
    const response = await api.get('/admin/dashboard');
    return response.data;
  } catch (error) {
    console.error('获取仪表盘数据失败:', error);
    throw error;
  }
};

export const getAllUsers = async (params = {}) => {
  try {
    const response = await api.get('/admin/users', { params });
    return response.data;
  } catch (error) {
    console.error('获取用户列表失败:', error);
    throw error;
  }
};

export const updateUserRole = async (id, role) => {
  try {
    const response = await api.put(`/admin/users/${id}/role`, { role });
    return response.data;
  } catch (error) {
    console.error('更新用户角色失败:', error);
    throw error;
  }
};

export const deleteUser = async (id) => {
  try {
    const response = await api.delete(`/admin/users/${id}`);
    return response.data;
  } catch (error) {
    console.error('删除用户失败:', error);
    throw error;
  }
};

export const getPendingPosts = async (params = {}) => {
  try {
    const response = await api.get('/admin/posts/pending', { params });
    return response.data;
  } catch (error) {
    console.error('获取待审核帖子失败:', error);
    throw error;
  }
};

export const approvePost = async (id) => {
  try {
    const response = await api.put(`/admin/posts/${id}/approve`);
    return response.data;
  } catch (error) {
    console.error('审核通过帖子失败:', error);
    throw error;
  }
};

export const rejectPost = async (id, reason) => {
  try {
    const response = await api.put(`/admin/posts/${id}/reject`, { reason });
    return response.data;
  } catch (error) {
    console.error('拒绝帖子失败:', error);
    throw error;
  }
};

export const getPendingRecipes = async (params = {}) => {
  try {
    const response = await api.get('/admin/recipes/pending', { params });
    return response.data;
  } catch (error) {
    console.error('获取待审核食谱失败:', error);
    throw error;
  }
};

export const approveRecipe = async (id) => {
  try {
    const response = await api.put(`/admin/recipes/${id}/approve`);
    return response.data;
  } catch (error) {
    console.error('审核通过食谱失败:', error);
    throw error;
  }
};

export const rejectRecipe = async (id, reason) => {
  try {
    const response = await api.put(`/admin/recipes/${id}/reject`, { reason });
    return response.data;
  } catch (error) {
    console.error('拒绝食谱失败:', error);
    throw error;
  }
};

export const getAllReports = async (params = {}) => {
  try {
    const response = await api.get('/admin/reports', { params });
    return response.data;
  } catch (error) {
    console.error('获取举报列表失败:', error);
    throw error;
  }
};

export const resolveReport = async (id, status, resolution) => {
  try {
    const response = await api.put(`/admin/reports/${id}/resolve`, { status, resolution });
    return response.data;
  } catch (error) {
    console.error('处理举报失败:', error);
    throw error;
  }
};

// ==================== 推荐相关API ====================
export const getRecommendedPosts = async () => {
  const response = await api.get('/recommendations/posts');
  return response.data;
};

export const getRecommendedRecipes = async () => {
  const response = await api.get('/recommendations/recipes');
  return response.data;
};

export const getRecommendedUsers = async () => {
  const response = await api.get('/recommendations/users');
  return response.data;
};

export const getSimilarPosts = async (postId) => {
  const response = await api.get(`/recommendations/similar/posts/${postId}`);
  return response.data;
};

export const getSimilarRecipes = async (recipeId) => {
  const response = await api.get(`/recommendations/similar/recipes/${recipeId}`);
  return response.data;
};

// ==================== 搜索相关API ====================
export const searchContent = async (params = {}) => {
  const response = await api.get('/search/content', { params });
  return response.data;
};

export const getCategories = async (type = 'all') => {
  const response = await api.get('/search/categories', { params: { type } });
  return response.data;
};

export const getTagCloud = async (params = {}) => {
  const response = await api.get('/search/tags', { params });
  return response.data;
};

// ==================== 评论相关API ====================
export const getCommentsByPost = async (postId) => {
  const response = await api.get(`/comments/post/${postId}`);
  return response.data;
};

export const getCommentsByRecipe = async (recipeId) => {
  const response = await api.get(`/comments/recipe/${recipeId}`);
  return response.data;
};

export const createComment = async (postId, content) => {
  const response = await api.post(`/comments/${postId}`, { content });
  return response.data;
};

export const replyToComment = async (commentId, content) => {
  const response = await api.post(`/comments/${commentId}/reply`, { content });
  return response.data;
};

export const deleteComment = async (commentId) => {
  const response = await api.delete(`/comments/${commentId}`);
  return response.data;
};

// ==================== 帖子列表相关API ====================
export const getAllPosts = async (params = {}) => {
  const response = await api.get('/posts', { params });
  return response.data;
};

// 导出所有API方法
export default {
  // 用户认证相关
  register,
  login,
  getUserProfile,
  updateUserProfile,
  changePassword,
  // 帖子相关
  getAllPosts,
  getPostById,
  likePost,
  unlikePost,
  favoritePost,
  unfavoritePost,
  uploadPost,
  // 食谱相关
  getRecipes,
  getRecipeById,
  favoriteRecipe,
  unfavoriteRecipe,
  rateRecipe,
  uploadRecipe,
  // 推荐相关
  getRecommendedPosts,
  getRecommendedRecipes,
  getRecommendedUsers,
  getSimilarPosts,
  getSimilarRecipes,
  // 搜索相关
  searchContent,
  getCategories,
  getTagCloud,
  // 评论相关
  getCommentsByPost,
  getCommentsByRecipe,
  createComment,
  replyToComment,
  deleteComment,
  // 管理员相关
  getDashboardStats,
  getAllUsers,
  updateUserRole,
  deleteUser,
  getPendingPosts,
  approvePost,
  rejectPost,
  getPendingRecipes,
  approveRecipe,
  rejectRecipe,
  getAllReports,
  resolveReport
};