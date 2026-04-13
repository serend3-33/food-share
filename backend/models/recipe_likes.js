const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Recipe = require('./recipes');
const User = require('./users');

const RecipeLike = sequelize.define('RecipeLike', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    recipeId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    timestamps: true,
    createdAt: true,
    updatedAt: false
});

// 关联关系
Recipe.hasMany(RecipeLike, { foreignKey: 'recipeId', onDelete: 'CASCADE' });
User.hasMany(RecipeLike, { foreignKey: 'userId', onDelete: 'CASCADE' });
RecipeLike.belongsTo(Recipe, { foreignKey: 'recipeId' });
RecipeLike.belongsTo(User, { foreignKey: 'userId' });

module.exports = RecipeLike;