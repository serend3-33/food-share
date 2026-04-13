const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
    process.env.MYSQL_DATABASE || 'food_sharing_platform',
    process.env.MYSQL_USER || 'root',
    process.env.MYSQL_PASSWORD || '',
    {
        host: process.env.MYSQL_HOST || 'localhost',
        dialect: 'mysql',
        port: process.env.MYSQL_PORT || 3306,
        logging: false,
        define: {
            timestamps: true,
            underscored: false
        }
    }
);

module.exports = sequelize;