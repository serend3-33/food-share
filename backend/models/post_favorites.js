const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./users');
const Post = require('./posts');

const PostFavorite = sequelize.define('PostFavorite', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    postId: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
});

// 关联关系
User.hasMany(PostFavorite, { foreignKey: 'userId', onDelete: 'CASCADE' });
Post.hasMany(PostFavorite, { foreignKey: 'postId', onDelete: 'CASCADE' });
PostFavorite.belongsTo(User, { foreignKey: 'userId' });
PostFavorite.belongsTo(Post, { foreignKey: 'postId' });

module.exports = PostFavorite;
