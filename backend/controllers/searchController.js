const Post = require('../models/posts');
const Recipe = require('../models/recipes');
const User = require('../models/users');
const PostTag = require('../models/post_tags');
const RecipeTag = require('../models/recipe_tags');
const { Op } = require('sequelize');
const sequelize = require('../config/database');

// 统一的搜索功能
exports.searchContent = async (req, res) => {
  try {
    const {
      keyword,
      category,
      type = 'all',
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 10,
      recipeDifficulty
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    let results = [];

    // 搜索帖子
    if (type === 'post' || type === 'all') {
      const postWhere = {};

      if (keyword) {
        postWhere[Op.or] = [
          { title: { [Op.like]: `%${keyword}%` } },
          { content: { [Op.like]: `%${keyword}%` } }
        ];
      }

      const { count, rows: posts } = await Post.findAndCountAll({
        where: postWhere,
        include: [{ model: User, attributes: ['id', 'username', 'avatar'] }],
        order: [[sortBy === 'relevance' ? 'createdAt' : sortBy, sortOrder.toUpperCase()]],
        limit: parseInt(limit),
        offset
      });

      results.push({ type: 'post', data: posts, total: count });
    }

    // 搜索食谱
    if (type === 'recipe' || type === 'all') {
      const recipeWhere = { status: 'approved' };

      if (keyword) {
        recipeWhere[Op.or] = [
          { title: { [Op.like]: `%${keyword}%` } },
          { description: { [Op.like]: `%${keyword}%` } }
        ];
      }
      if (category) recipeWhere.category = category;
      if (recipeDifficulty) recipeWhere.difficulty = recipeDifficulty;

      const { count, rows: recipes } = await Recipe.findAndCountAll({
        where: recipeWhere,
        include: [{ model: User, attributes: ['id', 'username', 'avatar'] }],
        order: [[sortBy === 'relevance' ? 'createdAt' : sortBy, sortOrder.toUpperCase()]],
        limit: parseInt(limit),
        offset
      });

      results.push({ type: 'recipe', data: recipes, total: count });
    }

    res.status(200).json({
      message: '搜索成功',
      results,
      page: parseInt(page),
      limit: parseInt(limit)
    });
  } catch (error) {
    console.error('搜索失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取分类列表
exports.getCategories = async (req, res) => {
  try {
    // 直接返回预定义分类
    const categories = ['家常菜', '特色菜', '减脂餐', '甜品', '饮品', '烘焙', '小吃', '节日餐', '其他'];

    res.status(200).json({
      message: '获取分类列表成功',
      categories
    });
  } catch (error) {
    console.error('获取分类列表失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取标签云
exports.getTagCloud = async (req, res) => {
  try {
    const { limit = 50 } = req.query;

    // 从 recipe_tags 表统计标签
    const recipeTags = await RecipeTag.findAll({
      attributes: [
        'tag',
        [sequelize.fn('COUNT', sequelize.col('tag')), 'count']
      ],
      group: ['tag'],
      order: [[sequelize.fn('COUNT', sequelize.col('tag')), 'DESC']],
      limit: parseInt(limit),
      raw: true
    });

    // 从 post_tags 表统计标签
    const postTags = await PostTag.findAll({
      attributes: [
        'tag',
        [sequelize.fn('COUNT', sequelize.col('tag')), 'count']
      ],
      group: ['tag'],
      order: [[sequelize.fn('COUNT', sequelize.col('tag')), 'DESC']],
      limit: parseInt(limit),
      raw: true
    });

    // 合并标签
    const tagMap = new Map();
    recipeTags.forEach(tag => {
      tagMap.set(tag.tag, { name: tag.tag, count: parseInt(tag.count), types: ['recipe'] });
    });
    postTags.forEach(tag => {
      if (tagMap.has(tag.tag)) {
        const existing = tagMap.get(tag.tag);
        existing.count += parseInt(tag.count);
        existing.types.push('post');
      } else {
        tagMap.set(tag.tag, { name: tag.tag, count: parseInt(tag.count), types: ['post'] });
      }
    });

    const tagCloud = Array.from(tagMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, parseInt(limit));

    res.status(200).json({
      message: '获取标签云成功',
      tagCloud
    });
  } catch (error) {
    console.error('获取标签云失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};