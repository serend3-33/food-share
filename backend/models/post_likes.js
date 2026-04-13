const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./users');
const Post = require('./posts');

const PostLike = sequelize.define('PostLike', {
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
User.hasMany(PostLike, { foreignKey: 'userId', onDelete: 'CASCADE' });
Post.hasMany(PostLike, { foreignKey: 'postId', onDelete: 'CASCADE' });
PostLike.belongsTo(User, { foreignKey: 'userId' });
PostLike.belongsTo(Post, { foreignKey: 'postId' });

module.exports = PostLike;
