const adminMiddleware = (req, res, next) => {
  try {
    // Check if user exists and is an admin
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    next();
  } catch (error) {
    res.status(403).json({ message: 'Admin access required' });
  }
};

module.exports = adminMiddleware;