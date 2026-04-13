const Comment = require('../models/comments');
const Post = require('../models/posts');
const Recipe = require('../models/recipes');
const User = require('../models/users');

// 获取指定帖子的所有评论
exports.getCommentsByPost = async (req, res) => {
  try {
    const { postId } = req.params;

    const post = await Post.findByPk(postId);
    if (!post) {
      return res.status(404).json({ message: '帖子不存在' });
    }

    // 获取顶级评论（parentId 为 null）
    const comments = await Comment.findAll({
      where: { postId, parentId: null },
      include: [
        { model: User, attributes: ['id', 'username', 'avatar'] },
        {
          model: Comment,
          as: 'replies',
          include: [{ model: User, attributes: ['id', 'username', 'avatar'] }]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json(comments);
  } catch (error) {
    console.error('获取评论失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取指定食谱的所有评论
exports.getCommentsByRecipe = async (req, res) => {
  try {
    const { recipeId } = req.params;

    const recipe = await Recipe.findByPk(recipeId);
    if (!recipe) {
      return res.status(404).json({ message: '食谱不存在' });
    }

    const comments = await Comment.findAll({
      where: { recipeId, parentId: null },
      include: [
        { model: User, attributes: ['id', 'username', 'avatar'] },
        {
          model: Comment,
          as: 'replies',
          include: [{ model: User, attributes: ['id', 'username', 'avatar'] }]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json(comments);
  } catch (error) {
    console.error('获取食谱评论失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取指定用户的所有评论
exports.getCommentsByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    const comments = await Comment.findAll({
      where: { userId },
      include: [
        { model: Post, attributes: ['id', 'title'] },
        { model: Recipe, attributes: ['id', 'title'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json(comments);
  } catch (error) {
    console.error('获取用户评论失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 创建评论
exports.createComment = async (req, res) => {
  try {
    const { postId } = req.params;
    const { content, recipeId } = req.body;

    // 检查目标是否存在
    if (postId) {
      const post = await Post.findByPk(postId);
      if (!post) return res.status(404).json({ message: '帖子不存在' });
    } else if (recipeId) {
      const recipe = await Recipe.findByPk(recipeId);
      if (!recipe) return res.status(404).json({ message: '食谱不存在' });
    } else {
      return res.status(400).json({ message: '必须指定帖子或食谱ID' });
    }

    const comment = await Comment.create({
      userId: req.user.id,
      content,
      postId: postId || null,
      recipeId: recipeId || null
    });

    // 重新查询以包含用户信息
    const populatedComment = await Comment.findByPk(comment.id, {
      include: [{ model: User, attributes: ['id', 'username', 'avatar'] }]
    });

    res.status(201).json(populatedComment);
  } catch (error) {
    console.error('创建评论失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 更新评论
exports.updateComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    const comment = await Comment.findByPk(id);
    if (!comment) {
      return res.status(404).json({ message: '评论不存在' });
    }

    if (comment.userId !== req.user.id) {
      return res.status(403).json({ message: '无权限更新此评论' });
    }

    await comment.update({ content });

    const populatedComment = await Comment.findByPk(comment.id, {
      include: [{ model: User, attributes: ['id', 'username', 'avatar'] }]
    });

    res.status(200).json(populatedComment);
  } catch (error) {
    console.error('更新评论失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 删除评论
exports.deleteComment = async (req, res) => {
  try {
    const { id } = req.params;

    const comment = await Comment.findByPk(id);
    if (!comment) {
      return res.status(404).json({ message: '评论不存在' });
    }

    if (comment.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: '无权限删除此评论' });
    }

    // 如果是父评论，同时删除所有回复
    if (!comment.parentId) {
      await Comment.destroy({ where: { parentId: id } });
    }

    await comment.destroy();
    res.status(200).json({ message: '评论删除成功' });
  } catch (error) {
    console.error('删除评论失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 回复评论
exports.replyToComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    const parentComment = await Comment.findByPk(id);
    if (!parentComment) {
      return res.status(404).json({ message: '父评论不存在' });
    }

    const reply = await Comment.create({
      userId: req.user.id,
      content,
      postId: parentComment.postId,
      recipeId: parentComment.recipeId,
      parentId: id
    });

    const populatedReply = await Comment.findByPk(reply.id, {
      include: [{ model: User, attributes: ['id', 'username', 'avatar'] }]
    });

    res.status(201).json(populatedReply);
  } catch (error) {
    console.error('回复评论失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};