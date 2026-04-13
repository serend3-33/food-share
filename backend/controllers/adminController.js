const User = require('../models/users');
const Post = require('../models/posts');
const Recipe = require('../models/recipes');
const Comment = require('../models/comments');
const Report = require('../models/reports');

// 获取仪表盘统计数据
exports.getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const adminUsers = await User.count({ where: { role: 'admin' } });
    const regularUsers = await User.count({ where: { role: 'user' } });

    const totalPosts = await Post.count();
    const totalRecipes = await Recipe.count();
    const approvedRecipes = await Recipe.count({ where: { status: 'approved' } });
    const pendingRecipes = await Recipe.count({ where: { status: 'pending' } });
    const rejectedRecipes = await Recipe.count({ where: { status: 'rejected' } });

    const totalComments = await Comment.count();
    const totalReports = await Report.count();
    const pendingReports = await Report.count({ where: { status: 'pending' } });

    res.status(200).json({
      posts: {
        total: totalPosts,
        pending: 0,
        approved: totalPosts,
        rejected: 0
      },
      recipes: {
        total: totalRecipes,
        pending: pendingRecipes,
        approved: approvedRecipes,
        rejected: rejectedRecipes
      },
      users: {
        total: totalUsers,
        admins: adminUsers,
        regular: regularUsers
      },
      comments: {
        total: totalComments
      },
      reports: {
        total: totalReports,
        pending: pendingReports,
        resolved: 0,
        dismissed: 0
      }
    });
  } catch (error) {
    console.error('获取仪表盘统计数据失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取所有用户
exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      limit: parseInt(limit),
      offset: offset,
      order: [['createdAt', 'DESC']]
    });

    const total = await User.count();

    res.status(200).json({
      users,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit))
    });
  } catch (error) {
    console.error('获取用户列表失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 更新用户角色
exports.updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: '无效的角色' });
    }

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    user.role = role;
    await user.save();

    const { password, ...userWithoutPassword } = user.dataValues;
    res.status(200).json({ message: '用户角色更新成功', user: userWithoutPassword });
  } catch (error) {
    console.error('更新用户角色失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 删除用户
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    await user.destroy();
    res.status(200).json({ message: '用户删除成功' });
  } catch (error) {
    console.error('删除用户失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取待审核帖子
exports.getPendingPosts = async (req, res) => {
  try {
    const posts = await Post.findAll({
      include: [{ model: User, attributes: ['id', 'username', 'avatar'] }],
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json({
      posts,
      total: posts.length,
      page: 1,
      pages: 1
    });
  } catch (error) {
    console.error('获取待审核帖子失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 审核通过帖子
exports.approvePost = async (req, res) => {
  try {
    res.status(200).json({ message: '帖子审核通过' });
  } catch (error) {
    console.error('审核通过帖子失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 拒绝帖子
exports.rejectPost = async (req, res) => {
  try {
    res.status(200).json({ message: '帖子已拒绝' });
  } catch (error) {
    console.error('拒绝帖子失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取待审核食谱
exports.getPendingRecipes = async (req, res) => {
  try {
    const recipes = await Recipe.findAll({
      where: { status: 'pending' },
      include: [{ model: User, attributes: ['id', 'username', 'avatar'] }],
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json({
      recipes,
      total: recipes.length,
      page: 1,
      pages: 1
    });
  } catch (error) {
    console.error('获取待审核食谱失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 审核通过食谱
exports.approveRecipe = async (req, res) => {
  try {
    const { id } = req.params;
    const recipe = await Recipe.findByPk(id);
    if (!recipe) return res.status(404).json({ message: '食谱不存在' });
    
    recipe.status = 'approved';
    await recipe.save();
    res.status(200).json({ message: '食谱审核通过' });
  } catch (error) {
    console.error('审核通过食谱失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 拒绝食谱
exports.rejectRecipe = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const recipe = await Recipe.findByPk(id);
    if (!recipe) return res.status(404).json({ message: '食谱不存在' });
    
    recipe.status = 'rejected';
    recipe.rejectReason = reason || '';
    await recipe.save();
    res.status(200).json({ message: '食谱已拒绝' });
  } catch (error) {
    console.error('拒绝食谱失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取所有举报
exports.getAllReports = async (req, res) => {
  try {
    const reports = await Report.findAll({
      include: [{ model: User, attributes: ['id', 'username'] }],
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json({
      reports,
      total: reports.length,
      page: 1,
      pages: 1
    });
  } catch (error) {
    console.error('获取举报列表失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 处理举报
exports.resolveReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const report = await Report.findByPk(id);
    if (!report) return res.status(404).json({ message: '举报不存在' });
    
    report.status = status || 'resolved';
    await report.save();
    res.status(200).json({ message: '举报已处理' });
  } catch (error) {
    console.error('处理举报失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};