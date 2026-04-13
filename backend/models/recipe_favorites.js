const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Recipe = require('./recipes');
const User = require('./users');

const RecipeFavorite = sequelize.define('RecipeFavorite', {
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
Recipe.hasMany(RecipeFavorite, { foreignKey: 'recipeId', onDelete: 'CASCADE' });
User.hasMany(RecipeFavorite, { foreignKey: 'userId', onDelete: 'CASCADE' });
RecipeFavorite.belongsTo(Recipe, { foreignKey: 'recipeId' });
RecipeFavorite.belongsTo(User, { foreignKey: 'userId' });

module.exports = RecipeFavorite;