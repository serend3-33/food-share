const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./users');

const UserInterest = sequelize.define('UserInterest', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    interest: {
        type: DataTypes.STRING(50),
        allowNull: false
    }
});

// 关联关系：用户 1对多 兴趣
User.hasMany(UserInterest, { foreignKey: 'userId', onDelete: 'CASCADE' });
UserInterest.belongsTo(User, { foreignKey: 'userId' });

module.exports = UserInterest;