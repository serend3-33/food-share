const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const authMiddleware = require('../middleware/authMiddleware');

// Public routes
router.get('/post/:postId', commentController.getCommentsByPost);
router.get('/recipe/:recipeId', commentController.getCommentsByRecipe);
router.get('/user/:userId', commentController.getCommentsByUser);

// Protected routes
router.post('/:postId', authMiddleware, commentController.createComment);
router.put('/:id', authMiddleware, commentController.updateComment);
router.delete('/:id', authMiddleware, commentController.deleteComment);
router.post('/:id/reply', authMiddleware, commentController.replyToComment);

module.exports = router;