const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./users');
const Recipe = require('./recipes');
const Post = require('./posts');

const Comment = sequelize.define('Comment', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    recipeId: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    postId: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    parentId: {
        type: DataTypes.INTEGER,
        allowNull: true
    }
});

// 关联关系：评论可以属于用户、食谱、帖子，也可以有父评论
User.hasMany(Comment, { foreignKey: 'userId', onDelete: 'CASCADE' });
Recipe.hasMany(Comment, { foreignKey: 'recipeId', onDelete: 'CASCADE' });
Post.hasMany(Comment, { foreignKey: 'postId', onDelete: 'CASCADE' });
Comment.belongsTo(Comment, { foreignKey: 'parentId', as: 'parentComment' });
Comment.belongsTo(User, { foreignKey: 'userId' });
Comment.belongsTo(Recipe, { foreignKey: 'recipeId' });
Comment.belongsTo(Post, { foreignKey: 'postId' });

module.exports = Comment;