const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// Admin routes (protected by admin middleware)
router.get('/dashboard', authMiddleware, adminMiddleware, adminController.getDashboardStats);
router.get('/users', authMiddleware, adminMiddleware, adminController.getAllUsers);
router.put('/users/:id/role', authMiddleware, adminMiddleware, adminController.updateUserRole);
router.delete('/users/:id', authMiddleware, adminMiddleware, adminController.deleteUser);
router.get('/posts/pending', authMiddleware, adminMiddleware, adminController.getPendingPosts);
router.put('/posts/:id/approve', authMiddleware, adminMiddleware, adminController.approvePost);
router.put('/posts/:id/reject', authMiddleware, adminMiddleware, adminController.rejectPost);
router.get('/recipes/pending', authMiddleware, adminMiddleware, adminController.getPendingRecipes);
router.put('/recipes/:id/approve', authMiddleware, adminMiddleware, adminController.approveRecipe);
router.put('/recipes/:id/reject', authMiddleware, adminMiddleware, adminController.rejectRecipe);
router.get('/reports', authMiddleware, adminMiddleware, adminController.getAllReports);
router.put('/reports/:id/resolve', authMiddleware, adminMiddleware, adminController.resolveReport);

module.exports = router;