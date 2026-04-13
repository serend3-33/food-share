const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Recipe = require('./recipes');

const RecipeTag = sequelize.define('RecipeTag', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    recipeId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    tag: {
        type: DataTypes.STRING(50),
        allowNull: false
    }
});

// 关联关系
Recipe.hasMany(RecipeTag, { foreignKey: 'recipeId', onDelete: 'CASCADE' });
RecipeTag.belongsTo(Recipe, { foreignKey: 'recipeId' });

module.exports = RecipeTag;