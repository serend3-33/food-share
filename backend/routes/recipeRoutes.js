const express = require('express');
const router = express.Router();
const recipeController = require('../controllers/recipeController');
const authMiddleware = require('../middleware/authMiddleware');
const uploadMiddleware = require('../middleware/uploadMiddleware');

// Public routes
router.get('/', recipeController.getAllRecipes);
router.get('/:id', recipeController.getRecipeById);

// Protected routes
router.post('/', authMiddleware, uploadMiddleware.single('image'), recipeController.createRecipe);
router.delete('/:id', authMiddleware, recipeController.deleteRecipe);
router.post('/:id/like', authMiddleware, recipeController.likeRecipe);
router.post('/:id/unlike', authMiddleware, recipeController.unlikeRecipe);
router.post('/:id/favorite', authMiddleware, recipeController.favoriteRecipe);
router.post('/:id/unfavorite', authMiddleware, recipeController.unfavoriteRecipe);

module.exports = router;