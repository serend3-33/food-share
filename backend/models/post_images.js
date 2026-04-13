const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Post = require('./posts');

const PostImage = sequelize.define('PostImage', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    postId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    imageUrl: {
        type: DataTypes.STRING(255),
        allowNull: false
    }
});

// 关联关系
Post.hasMany(PostImage, { foreignKey: 'postId', onDelete: 'CASCADE' });
PostImage.belongsTo(Post, { foreignKey: 'postId' });

module.exports = PostImage;