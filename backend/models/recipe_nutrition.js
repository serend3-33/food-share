const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Recipe = require('./recipes');

const RecipeNutrition = sequelize.define('RecipeNutrition', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    recipeId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    calories: {
        type: DataTypes.FLOAT
    },
    protein: {
        type: DataTypes.FLOAT
    },
    carbs: {
        type: DataTypes.FLOAT
    },
    fat: {
        type: DataTypes.FLOAT
    },
    fiber: {
        type: DataTypes.FLOAT
    }
});

// 关联关系：食谱 1对1 营养信息
Recipe.hasOne(RecipeNutrition, { foreignKey: 'recipeId', onDelete: 'CASCADE' });
RecipeNutrition.belongsTo(Recipe, { foreignKey: 'recipeId' });

module.exports = RecipeNutrition;