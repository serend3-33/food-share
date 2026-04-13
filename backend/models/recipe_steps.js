const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Recipe = require('./recipes');

const RecipeStep = sequelize.define('RecipeStep', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    recipeId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    stepNumber: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    image: {
        type: DataTypes.STRING
    }
});

// 关联关系
Recipe.hasMany(RecipeStep, { foreignKey: 'recipeId', onDelete: 'CASCADE' });
RecipeStep.belongsTo(Recipe, { foreignKey: 'recipeId' });

module.exports = RecipeStep;