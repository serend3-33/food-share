const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Post = require('./posts');

const PostTag = sequelize.define('PostTag', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    postId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    tag: {
        type: DataTypes.STRING(50),
        allowNull: false
    }
});

// 关联关系
Post.hasMany(PostTag, { foreignKey: 'postId', onDelete: 'CASCADE' });
PostTag.belongsTo(Post, { foreignKey: 'postId' });

module.exports = PostTag;