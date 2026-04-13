const jwt = require('jsonwebtoken');
const User = require('../models/users'); // 直接导入User模型

const authMiddleware = async (req, res, next) => {
  try {
    // Get token from request headers
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ message: 'Authentication token missing' });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'food_sharing_platform_2026');

    // Find user by decoded ID (Sequelize syntax)
    const user = await User.findByPk(decoded.id, { attributes: { exclude: ['password'] } });

    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    // Set user in request object for further use
    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

module.exports = authMiddleware;