const User = require('../models/users');
const Post = require('../models/posts');
const Recipe = require('../models/recipes');
const RecipeLike = require('../models/recipe_likes');
const RecipeFavorite = require('../models/recipe_favorites');
const RecipeTag = require('../models/recipe_tags');
const PostTag = require('../models/post_tags');
const Comment = require('../models/comments');
const UserInterest = require('../models/user_interests');

// ======================== 核心算法：余弦相似度 ========================

/**
 * 基于用户的协同过滤 - 余弦相似度计算
 * @param {Object} user1Interactions - 用户1的交互向量 { itemId: score }
 * @param {Object} user2Interactions - 用户2的交互向量 { itemId: score }
 * @returns {number} 相似度 [0, 1]
 */
const calculateCosineSimilarity = (vec1, vec2) => {
  const allKeys = new Set([...Object.keys(vec1), ...Object.keys(vec2)]);
  
  let dotProduct = 0;
  let magnitude1 = 0;
  let magnitude2 = 0;

  allKeys.forEach(key => {
    const v1 = vec1[key] || 0;
    const v2 = vec2[key] || 0;
    dotProduct += v1 * v2;
    magnitude1 += v1 * v1;
    magnitude2 += v2 * v2;
  });

  if (magnitude1 === 0 || magnitude2 === 0) return 0;
  return dotProduct / (Math.sqrt(magnitude1) * Math.sqrt(magnitude2));
};

// ======================== 构建用户-物品交互矩阵 ========================

/**
 * 获取所有用户对食谱的交互矩阵
 * 交互权重: 收藏=5, 评论=4, 点赞=3, 浏览=1
 */
const buildRecipeInteractionMatrix = async () => {
  const interactions = {};

  // 收藏行为 (权重=5)
  const favorites = await RecipeFavorite.findAll({ raw: true });
  favorites.forEach(fav => {
    if (!interactions[fav.userId]) interactions[fav.userId] = {};
    interactions[fav.userId][fav.recipeId] = (interactions[fav.userId][fav.recipeId] || 0) + 5;
  });

  // 点赞行为 (权重=3)
  const likes = await RecipeLike.findAll({ raw: true });
  likes.forEach(like => {
    if (!interactions[like.userId]) interactions[like.userId] = {};
    interactions[like.userId][like.recipeId] = (interactions[like.userId][like.recipeId] || 0) + 3;
  });

  // 评论行为 (权重=4)
  const comments = await Comment.findAll({ where: { recipeId: { [require('sequelize').Op.ne]: null } }, raw: true });
  comments.forEach(comment => {
    if (!interactions[comment.userId]) interactions[comment.userId] = {};
    interactions[comment.userId][comment.recipeId] = (interactions[comment.userId][comment.recipeId] || 0) + 4;
  });

  return interactions;
};

// ======================== 推荐接口 ========================

// 获取推荐帖子（基于用户的协同过滤）
exports.getRecommendedPosts = async (req, res) => {
  try {
    const userId = req.user.id;

    // 构建帖子交互矩阵（基于评论）
    const allComments = await Comment.findAll({
      where: { postId: { [require('sequelize').Op.ne]: null } },
      raw: true
    });

    const interactions = {};
    allComments.forEach(comment => {
      if (!interactions[comment.userId]) interactions[comment.userId] = {};
      interactions[comment.userId][comment.postId] = (interactions[comment.userId][comment.postId] || 0) + 4;
    });

    // 当前用户的交互
    const userInteractions = interactions[userId] || {};

    // 计算与所有其他用户的相似度
    const similarities = [];
    for (const [otherUserId, otherInteractions] of Object.entries(interactions)) {
      if (parseInt(otherUserId) === userId) continue;
      const similarity = calculateCosineSimilarity(userInteractions, otherInteractions);
      if (similarity > 0) {
        similarities.push({ userId: parseInt(otherUserId), similarity });
      }
    }

    // 取 Top-10 相似用户
    similarities.sort((a, b) => b.similarity - a.similarity);
    const topSimilarUsers = similarities.slice(0, 10);

    // 收集相似用户互动过但当前用户未互动的帖子
    const userInteractedPosts = new Set(Object.keys(userInteractions));
    const recommendedPostIds = new Set();

    topSimilarUsers.forEach(({ userId: simUserId }) => {
      const simInteractions = interactions[simUserId] || {};
      Object.keys(simInteractions).forEach(postId => {
        if (!userInteractedPosts.has(postId)) {
          recommendedPostIds.add(parseInt(postId));
        }
      });
    });

    let recommendedPosts = [];
    if (recommendedPostIds.size > 0) {
      recommendedPosts = await Post.findAll({
        where: { id: Array.from(recommendedPostIds).slice(0, 20) },
        include: [{ model: User, attributes: ['id', 'username', 'avatar'] }],
        order: [['createdAt', 'DESC']]
      });
    }

    // 如果推荐不够，补充热门帖子
    if (recommendedPosts.length < 10) {
      const existingIds = recommendedPosts.map(p => p.id);
      const hotPosts = await Post.findAll({
        where: { id: { [require('sequelize').Op.notIn]: existingIds.length > 0 ? existingIds : [0] } },
        include: [{ model: User, attributes: ['id', 'username', 'avatar'] }],
        order: [['views', 'DESC'], ['createdAt', 'DESC']],
        limit: 10 - recommendedPosts.length
      });
      recommendedPosts = [...recommendedPosts, ...hotPosts];
    }

    res.status(200).json({
      message: '推荐帖子获取成功',
      posts: recommendedPosts
    });
  } catch (error) {
    console.error('推荐帖子失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取推荐食谱（基于用户的协同过滤）
exports.getRecommendedRecipes = async (req, res) => {
  try {
    const userId = req.user.id;
    const interactions = await buildRecipeInteractionMatrix();

    const userInteractions = interactions[userId] || {};

    // 计算与所有其他用户的相似度
    const similarities = [];
    for (const [otherUserId, otherInteractions] of Object.entries(interactions)) {
      if (parseInt(otherUserId) === userId) continue;
      const similarity = calculateCosineSimilarity(userInteractions, otherInteractions);
      if (similarity > 0) {
        similarities.push({ userId: parseInt(otherUserId), similarity });
      }
    }

    similarities.sort((a, b) => b.similarity - a.similarity);
    const topSimilarUsers = similarities.slice(0, 10);

    // 收集推荐食谱
    const userInteractedRecipes = new Set(Object.keys(userInteractions));
    const recommendedRecipeIds = new Set();

    topSimilarUsers.forEach(({ userId: simUserId }) => {
      const simInteractions = interactions[simUserId] || {};
      Object.keys(simInteractions).forEach(recipeId => {
        if (!userInteractedRecipes.has(recipeId)) {
          recommendedRecipeIds.add(parseInt(recipeId));
        }
      });
    });

    let recommendedRecipes = [];
    if (recommendedRecipeIds.size > 0) {
      recommendedRecipes = await Recipe.findAll({
        where: {
          id: Array.from(recommendedRecipeIds).slice(0, 20),
          status: 'approved'
        },
        include: [{ model: User, attributes: ['id', 'username', 'avatar'] }],
        order: [['createdAt', 'DESC']]
      });
    }

    // 冷启动：推荐不够时补充热门食谱
    if (recommendedRecipes.length < 10) {
      const existingIds = recommendedRecipes.map(r => r.id);
      const hotRecipes = await Recipe.findAll({
        where: {
          id: { [require('sequelize').Op.notIn]: existingIds.length > 0 ? existingIds : [0] },
          status: 'approved'
        },
        include: [{ model: User, attributes: ['id', 'username', 'avatar'] }],
        order: [['views', 'DESC'], ['createdAt', 'DESC']],
        limit: 10 - recommendedRecipes.length
      });
      recommendedRecipes = [...recommendedRecipes, ...hotRecipes];
    }

    res.status(200).json({
      message: '推荐食谱获取成功',
      recipes: recommendedRecipes
    });
  } catch (error) {
    console.error('推荐食谱失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取推荐用户（基于兴趣标签的相似度）
exports.getRecommendedUsers = async (req, res) => {
  try {
    const userId = req.user.id;

    // 获取当前用户的兴趣标签
    const userInterests = await UserInterest.findAll({
      where: { userId },
      raw: true
    });
    const myInterests = userInterests.map(i => i.interest);

    // 获取所有其他用户及其兴趣
    const allUsers = await User.findAll({
      where: { id: { [require('sequelize').Op.ne]: userId } },
      attributes: ['id', 'username', 'avatar', 'bio']
    });

    const userSimilarities = [];

    for (const otherUser of allUsers) {
      const otherInterests = await UserInterest.findAll({
        where: { userId: otherUser.id },
        raw: true
      });
      const otherInterestList = otherInterests.map(i => i.interest);

      // 兴趣交集相似度（Jaccard）
      if (myInterests.length === 0 && otherInterestList.length === 0) continue;

      const intersection = myInterests.filter(i => otherInterestList.includes(i));
      const union = new Set([...myInterests, ...otherInterestList]);
      const similarity = union.size > 0 ? intersection.length / union.size : 0;

      if (similarity > 0) {
        userSimilarities.push({
          id: otherUser.id,
          username: otherUser.username,
          avatar: otherUser.avatar,
          bio: otherUser.bio,
          similarity: parseFloat(similarity.toFixed(4))
        });
      }
    }

    userSimilarities.sort((a, b) => b.similarity - a.similarity);

    res.status(200).json({
      message: '推荐用户获取成功',
      users: userSimilarities.slice(0, 10)
    });
  } catch (error) {
    console.error('推荐用户失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取相似帖子（基于标签和分类）
exports.getSimilarPosts = async (req, res) => {
  try {
    const { postId } = req.params;

    const post = await Post.findByPk(postId);
    if (!post) return res.status(404).json({ message: '帖子不存在' });

    // 获取当前帖子的标签
    const postTags = await PostTag.findAll({ where: { postId }, raw: true });
    const myTags = postTags.map(t => t.tag);

    // 获取所有其他帖子
    const allPosts = await Post.findAll({
      where: { id: { [require('sequelize').Op.ne]: postId } },
      include: [{ model: User, attributes: ['id', 'username', 'avatar'] }]
    });

    const postSimilarities = [];

    for (const otherPost of allPosts) {
      const otherTags = await PostTag.findAll({ where: { postId: otherPost.id }, raw: true });
      const otherTagList = otherTags.map(t => t.tag);

      // 标签相似度
      let tagSimilarity = 0;
      if (myTags.length > 0 && otherTagList.length > 0) {
        const commonTags = myTags.filter(t => otherTagList.includes(t));
        tagSimilarity = commonTags.length / Math.max(myTags.length, otherTagList.length);
      }

      const totalSimilarity = tagSimilarity;
      if (totalSimilarity > 0) {
        postSimilarities.push({ post: otherPost, similarity: totalSimilarity });
      }
    }

    postSimilarities.sort((a, b) => b.similarity - a.similarity);
    const similarPosts = postSimilarities.slice(0, 10).map(item => item.post);

    res.status(200).json({
      message: '相似帖子获取成功',
      posts: similarPosts
    });
  } catch (error) {
    console.error('获取相似帖子失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取相似食谱（基于标签+分类+难度的加权相似度）
exports.getSimilarRecipes = async (req, res) => {
  try {
    const { recipeId } = req.params;

    const recipe = await Recipe.findByPk(recipeId);
    if (!recipe) return res.status(404).json({ message: '食谱不存在' });

    // 获取当前食谱的标签
    const recipeTags = await RecipeTag.findAll({ where: { recipeId }, raw: true });
    const myTags = recipeTags.map(t => t.tag);

    const allRecipes = await Recipe.findAll({
      where: {
        id: { [require('sequelize').Op.ne]: recipeId },
        status: 'approved'
      },
      include: [{ model: User, attributes: ['id', 'username', 'avatar'] }]
    });

    const recipeSimilarities = [];

    for (const otherRecipe of allRecipes) {
      const otherTags = await RecipeTag.findAll({ where: { recipeId: otherRecipe.id }, raw: true });
      const otherTagList = otherTags.map(t => t.tag);

      // 标签相似度 (权重 0.5)
      let tagSimilarity = 0;
      if (myTags.length > 0 && otherTagList.length > 0) {
        const commonTags = myTags.filter(t => otherTagList.includes(t));
        tagSimilarity = commonTags.length / Math.max(myTags.length, otherTagList.length);
      }

      // 分类相似度 (权重 0.3)
      const categorySimilarity = recipe.category === otherRecipe.category ? 1 : 0;

      // 难度相似度 (权重 0.2)
      const difficultySimilarity = recipe.difficulty === otherRecipe.difficulty ? 1 : 0;

      const totalSimilarity = (tagSimilarity * 0.5) + (categorySimilarity * 0.3) + (difficultySimilarity * 0.2);

      if (totalSimilarity > 0) {
        recipeSimilarities.push({ recipe: otherRecipe, similarity: totalSimilarity });
      }
    }

    recipeSimilarities.sort((a, b) => b.similarity - a.similarity);
    const similarRecipes = recipeSimilarities.slice(0, 10).map(item => item.recipe);

    res.status(200).json({
      message: '相似食谱获取成功',
      recipes: similarRecipes
    });
  } catch (error) {
    console.error('获取相似食谱失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};