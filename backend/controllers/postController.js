const Post = require('../models/posts');
const PostLike = require('../models/post_likes');
const PostFavorite = require('../models/post_favorites');
const PostImage = require('../models/post_images');
const PostTag = require('../models/post_tags');
const Comment = require('../models/comments');
const User = require('../models/users');

// 获取所有帖子
exports.getAllPosts = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows: posts } = await Post.findAndCountAll({
      include: [
        { model: User, attributes: ['id', 'username', 'avatar'] },
        { model: PostImage },
        { model: PostTag }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset
    });

    // 给每个帖子附加点赞数和评论数
    const postsWithCounts = await Promise.all(posts.map(async (post) => {
      const likesCount = await PostLike.count({ where: { postId: post.id } });
      const commentsCount = await Comment.count({ where: { postId: post.id } });
      const favoritesCount = await PostFavorite.count({ where: { postId: post.id } });
      return {
        ...post.toJSON(),
        likesCount,
        commentsCount,
        favoritesCount
      };
    }));

    res.status(200).json({ posts: postsWithCounts, total: count });
  } catch (error) {
    console.error('获取帖子失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

// 获取单个帖子
exports.getPostById = async (req, res) => {
  try {
    const { id } = req.params;
    const post = await Post.findByPk(id, {
      include: [
        { model: User, attributes: ['id', 'username', 'avatar'] },
        { model: PostImage },
        { model: PostTag }
      ]
    });

    if (!post) {
      return res.status(404).json({ message: '帖子不存在' });
    }

    // 增加浏览量
    await post.increment('views');

    const likesCount = await PostLike.count({ where: { postId: id } });
    const commentsCount = await Comment.count({ where: { postId: id } });
    const favoritesCount = await PostFavorite.count({ where: { postId: id } });

    // 检查当前用户是否点赞/收藏
    let isLiked = false;
    let isFavorited = false;
    if (req.user) {
      isLiked = await PostLike.findOne({ where: { postId: id, userId: req.user.id } }) !== null;
      isFavorited = await PostFavorite.findOne({ where: { postId: id, userId: req.user.id } }) !== null;
    }

    res.status(200).json({
      ...post.toJSON(),
      likesCount,
      commentsCount,
      favoritesCount,
      isLiked,
      isFavorited
    });
  } catch (error) {
    console.error('获取帖子详情失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 创建帖子
exports.createPost = async (req, res) => {
  try {
    const { title, description, tags, category } = req.body;

    const post = await Post.create({
      userId: req.user.id,
      title,
      content: description
    });

    // 保存图片
    if (req.files && req.files.images) {
      for (const file of req.files.images) {
        await PostImage.create({
          postId: post.id,
          imageUrl: file.path.replace(/\\/g, '/')
        });
      }
    }

    // 保存标签
    if (tags) {
      const tagList = typeof tags === 'string' ? tags.split(',') : tags;
      for (const tag of tagList) {
        if (tag.trim()) {
          await PostTag.create({ postId: post.id, tag: tag.trim() });
        }
      }
    }

    res.status(201).json({ message: '帖子创建成功', post });
  } catch (error) {
    console.error('创建帖子失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 删除帖子
exports.deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    await PostImage.destroy({ where: { postId: id } });
    await PostTag.destroy({ where: { postId: id } });
    await PostLike.destroy({ where: { postId: id } });
    await PostFavorite.destroy({ where: { postId: id } });
    await Comment.destroy({ where: { postId: id } });
    await Post.destroy({ where: { id } });
    res.status(200).json({ message: '帖子删除成功' });
  } catch (error) {
    console.error('删除帖子失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 点赞帖子
exports.likePost = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await PostLike.findOne({ where: { postId: id, userId: req.user.id } });
    if (existing) {
      return res.status(400).json({ message: '已经点赞过了' });
    }
    await PostLike.create({ postId: id, userId: req.user.id });
    const likesCount = await PostLike.count({ where: { postId: id } });
    res.status(200).json({ message: '点赞成功', likesCount });
  } catch (error) {
    console.error('点赞失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 取消点赞
exports.unlikePost = async (req, res) => {
  try {
    const { id } = req.params;
    await PostLike.destroy({ where: { postId: id, userId: req.user.id } });
    const likesCount = await PostLike.count({ where: { postId: id } });
    res.status(200).json({ message: '取消点赞成功', likesCount });
  } catch (error) {
    console.error('取消点赞失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 收藏帖子
exports.favoritePost = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await PostFavorite.findOne({ where: { postId: id, userId: req.user.id } });
    if (existing) {
      return res.status(400).json({ message: '已经收藏过了' });
    }
    await PostFavorite.create({ postId: id, userId: req.user.id });
    const favoritesCount = await PostFavorite.count({ where: { postId: id } });
    res.status(200).json({ message: '收藏成功', favoritesCount });
  } catch (error) {
    console.error('收藏失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 取消收藏
exports.unfavoritePost = async (req, res) => {
  try {
    const { id } = req.params;
    await PostFavorite.destroy({ where: { postId: id, userId: req.user.id } });
    const favoritesCount = await PostFavorite.count({ where: { postId: id } });
    res.status(200).json({ message: '取消收藏成功', favoritesCount });
  } catch (error) {
    console.error('取消收藏失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};