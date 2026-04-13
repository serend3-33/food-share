const Recipe = require('../models/recipes');
const RecipeIngredient = require('../models/recipe_ingredients');
const RecipeStep = require('../models/recipe_steps');
const RecipeNutrition = require('../models/recipe_nutrition');
const RecipeTag = require('../models/recipe_tags');
const RecipeLike = require('../models/recipe_likes');
const RecipeFavorite = require('../models/recipe_favorites');
const Comment = require('../models/comments');
const User = require('../models/users');
const fs = require('fs');

// 获取所有食谱
exports.getAllRecipes = async (req, res) => {
  try {
    const { page = 1, limit = 20, category, difficulty, sortBy = 'createdAt' } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const where = { status: 'approved' };
    if (category) where.category = category;
    if (difficulty) where.difficulty = difficulty;

    const { count, rows: recipes } = await Recipe.findAndCountAll({
      where,
      include: [
        { model: User, attributes: ['id', 'username', 'avatar'] },
        { model: RecipeTag }
      ],
      order: [[sortBy, 'DESC']],
      limit: parseInt(limit),
      offset
    });

    // 附加统计数据
    const recipesWithCounts = await Promise.all(recipes.map(async (recipe) => {
      const likesCount = await RecipeLike.count({ where: { recipeId: recipe.id } });
      const favoritesCount = await RecipeFavorite.count({ where: { recipeId: recipe.id } });
      const commentsCount = await Comment.count({ where: { recipeId: recipe.id } });
      return {
        ...recipe.toJSON(),
        likesCount,
        favoritesCount,
        commentsCount
      };
    }));

    res.status(200).json({ recipes: recipesWithCounts, total: count });
  } catch (error) {
    console.error('获取食谱失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取单个食谱（含食材、步骤、营养信息）
exports.getRecipeById = async (req, res) => {
  try {
    const { id } = req.params;
    const recipe = await Recipe.findByPk(id, {
      include: [
        { model: User, attributes: ['id', 'username', 'avatar'] },
        { model: RecipeIngredient },
        { model: RecipeStep, separate: true, order: [['stepNumber', 'ASC']] },
        { model: RecipeNutrition },
        { model: RecipeTag }
      ]
    });

    if (!recipe) {
      return res.status(404).json({ message: '食谱不存在' });
    }

    // 增加浏览量
    await recipe.increment('views');

    const likesCount = await RecipeLike.count({ where: { recipeId: id } });
    const favoritesCount = await RecipeFavorite.count({ where: { recipeId: id } });
    const commentsCount = await Comment.count({ where: { recipeId: id } });

    // 检查当前用户是否点赞/收藏
    let isLiked = false;
    let isFavorited = false;
    if (req.user) {
      isLiked = await RecipeLike.findOne({ where: { recipeId: id, userId: req.user.id } }) !== null;
      isFavorited = await RecipeFavorite.findOne({ where: { recipeId: id, userId: req.user.id } }) !== null;
    }

    res.status(200).json({
      ...recipe.toJSON(),
      likesCount,
      favoritesCount,
      commentsCount,
      isLiked,
      isFavorited
    });
  } catch (error) {
    console.error('获取食谱详情失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 创建食谱
exports.createRecipe = async (req, res) => {
  try {
    const { title, description, prepTime, cookTime, servings, difficulty, category, ingredients, instructions, tags } = req.body;
    const image = req.file ? req.file.path.replace(/\\/g, '/') : null;

    if (!image) {
      return res.status(400).json({ message: '请上传食谱图片' });
    }

    const recipe = await Recipe.create({
      userId: req.user.id,
      title,
      description,
      image,
      prepTime: parseInt(prepTime),
      cookingTime: parseInt(cookTime),
      servings: parseInt(servings),
      difficulty,
      category,
      status: 'approved'
    });

    // 保存食材
    if (ingredients) {
      const ingredientList = typeof ingredients === 'string' ? JSON.parse(ingredients) : ingredients;
      for (const ing of ingredientList) {
        await RecipeIngredient.create({
          recipeId: recipe.id,
          name: ing.name,
          quantity: ing.quantity || '',
          unit: ing.unit || ''
        });
      }
    }

    // 保存步骤
    if (instructions) {
      const stepList = typeof instructions === 'string' ? JSON.parse(instructions) : instructions;
      for (let i = 0; i < stepList.length; i++) {
        await RecipeStep.create({
          recipeId: recipe.id,
          stepNumber: i + 1,
          description: typeof stepList[i] === 'string' ? stepList[i] : stepList[i].description || stepList[i].content
        });
      }
    }

    // 保存标签
    if (tags) {
      const tagList = typeof tags === 'string' ? tags.split(',') : tags;
      for (const tag of tagList) {
        if (tag.trim()) {
          await RecipeTag.create({ recipeId: recipe.id, tag: tag.trim() });
        }
      }
    }

    res.status(201).json({ message: '食谱创建成功', recipe });
  } catch (error) {
    console.error('创建食谱失败:', error);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

// 删除食谱
exports.deleteRecipe = async (req, res) => {
  try {
    const { id } = req.params;
    const recipe = await Recipe.findByPk(id);

    if (recipe && recipe.image) {
      try { fs.unlinkSync(recipe.image); } catch (e) { /* ignore */ }
    }

    await RecipeIngredient.destroy({ where: { recipeId: id } });
    await RecipeStep.destroy({ where: { recipeId: id } });
    await RecipeNutrition.destroy({ where: { recipeId: id } });
    await RecipeTag.destroy({ where: { recipeId: id } });
    await RecipeLike.destroy({ where: { recipeId: id } });
    await RecipeFavorite.destroy({ where: { recipeId: id } });
    await Comment.destroy({ where: { recipeId: id } });
    await Recipe.destroy({ where: { id } });

    res.status(200).json({ message: '食谱删除成功' });
  } catch (error) {
    console.error('删除食谱失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 点赞食谱
exports.likeRecipe = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await RecipeLike.findOne({ where: { recipeId: id, userId: req.user.id } });
    if (existing) {
      return res.status(400).json({ message: '已经点赞过了' });
    }
    await RecipeLike.create({ recipeId: id, userId: req.user.id });
    const likesCount = await RecipeLike.count({ where: { recipeId: id } });
    res.status(200).json({ message: '点赞成功', likesCount });
  } catch (error) {
    console.error('点赞失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 取消点赞
exports.unlikeRecipe = async (req, res) => {
  try {
    const { id } = req.params;
    await RecipeLike.destroy({ where: { recipeId: id, userId: req.user.id } });
    const likesCount = await RecipeLike.count({ where: { recipeId: id } });
    res.status(200).json({ message: '取消点赞成功', likesCount });
  } catch (error) {
    console.error('取消点赞失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 收藏食谱
exports.favoriteRecipe = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await RecipeFavorite.findOne({ where: { recipeId: id, userId: req.user.id } });
    if (existing) {
      return res.status(400).json({ message: '已经收藏过了' });
    }
    await RecipeFavorite.create({ recipeId: id, userId: req.user.id });
    const favoritesCount = await RecipeFavorite.count({ where: { recipeId: id } });
    res.status(200).json({ message: '收藏成功', favoritesCount });
  } catch (error) {
    console.error('收藏失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 取消收藏
exports.unfavoriteRecipe = async (req, res) => {
  try {
    const { id } = req.params;
    await RecipeFavorite.destroy({ where: { recipeId: id, userId: req.user.id } });
    const favoritesCount = await RecipeFavorite.count({ where: { recipeId: id } });
    res.status(200).json({ message: '取消收藏成功', favoritesCount });
  } catch (error) {
    console.error('取消收藏失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};