const express = require('express');
const router = express.Router();
const searchController = require('../controllers/searchController');

// 公共路由
router.get('/content', searchController.searchContent);
router.get('/categories', searchController.getCategories);
router.get('/tags', searchController.getTagCloud);

module.exports = router;