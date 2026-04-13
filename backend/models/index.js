// models/index.js - 所有模型统一导出
const sequelize = require('../config/database');

// 按依赖顺序导入所有模型
const User = require('./users');
const UserInterest = require('./user_interests');
const Recipe = require('./recipes');
const RecipeIngredient = require('./recipe_ingredients');
const RecipeStep = require('./recipe_steps');
const RecipeNutrition = require('./recipe_nutrition');
const RecipeTag = require('./recipe_tags');
const RecipeLike = require('./recipe_likes');
const RecipeFavorite = require('./recipe_favorites');
const Post = require('./posts');
const PostImage = require('./post_images');
const PostTag = require('./post_tags');
const PostLike = require('./post_likes');
const PostFavorite = require('./post_favorites');
const Comment = require('./comments');
const Report = require('./reports');

// Comment 自引用关联（父评论 → 子评论/回复）
Comment.hasMany(Comment, { foreignKey: 'parentId', as: 'replies' });

module.exports = {
    sequelize,
    User,
    UserInterest,
    Recipe,
    RecipeIngredient,
    RecipeStep,
    RecipeNutrition,
    RecipeTag,
    RecipeLike,
    RecipeFavorite,
    Post,
    PostImage,
    PostTag,
    PostLike,
    PostFavorite,
    Comment,
    Report
};