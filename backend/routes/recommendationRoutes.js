const express = require('express');
const router = express.Router();
const recommendationController = require('../controllers/recommendationController');
const authMiddleware = require('../middleware/authMiddleware');

// Protected routes (require authentication)
router.get('/posts', authMiddleware, recommendationController.getRecommendedPosts);
router.get('/recipes', authMiddleware, recommendationController.getRecommendedRecipes);
router.get('/users', authMiddleware, recommendationController.getRecommendedUsers);
router.get('/similar/posts/:postId', authMiddleware, recommendationController.getSimilarPosts);
router.get('/similar/recipes/:recipeId', authMiddleware, recommendationController.getSimilarRecipes);

module.exports = router;