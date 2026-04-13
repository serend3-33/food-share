const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Recipe = require('./recipes');

const RecipeIngredient = sequelize.define('RecipeIngredient', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    recipeId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    name: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    quantity: {
        type: DataTypes.STRING(50),
        allowNull: false
    },
    unit: {
        type: DataTypes.STRING(20)
    }
});

// 关联关系：食谱 1对多 食材  删除食谱时同时删除食材
Recipe.hasMany(RecipeIngredient, { foreignKey: 'recipeId', onDelete: 'CASCADE' });
RecipeIngredient.belongsTo(Recipe, { foreignKey: 'recipeId' });

module.exports = RecipeIngredient;