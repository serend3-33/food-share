const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./users');

const Recipe = sequelize.define('Recipe', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    title: {
        type: DataTypes.STRING(200),
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT
    },
    image: {
        type: DataTypes.STRING,
        allowNull: false
    },
    category: {
        type: DataTypes.ENUM('家常菜', '特色菜', '减脂餐', '甜品', '饮品', '烘焙', '小吃', '节日餐', '其他'),
        allowNull: false
    },
    cookingTime: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    prepTime: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    servings: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    difficulty: {
        type: DataTypes.ENUM('简单', '中等', '困难'),
        allowNull: false
    },
    views: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    status: {
        type: DataTypes.ENUM('pending', 'approved', 'rejected'),
        defaultValue: 'pending'
    },
    rejectReason: {
        type: DataTypes.TEXT
    }
});

// 关联关系：用户 1对多 食谱
User.hasMany(Recipe, { foreignKey: 'userId', onDelete: 'CASCADE' });
Recipe.belongsTo(User, { foreignKey: 'userId' });

module.exports = Recipe;