const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const authMiddleware = require('../middleware/authMiddleware');
const uploadMiddleware = require('../middleware/uploadMiddleware');

// Public routes
router.get('/', postController.getAllPosts);
router.get('/:id', postController.getPostById);

// Protected routes
router.post('/', authMiddleware, uploadMiddleware.fields([{ name: 'images', maxCount: 10 }, { name: 'video', maxCount: 1 }]), postController.createPost);
router.delete('/:id', authMiddleware, postController.deletePost);
router.post('/:id/like', authMiddleware, postController.likePost);
router.post('/:id/unlike', authMiddleware, postController.unlikePost);
router.post('/:id/favorite', authMiddleware, postController.favoritePost);
router.post('/:id/unfavorite', authMiddleware, postController.unfavoritePost);

module.exports = router;