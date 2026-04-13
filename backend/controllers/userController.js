const User = require('../models/users');
const jwt = require('jsonwebtoken');
const sequelize = require('../config/database');
const { Op } = require('sequelize');

// 生成token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'food_sharing_platform_2026', { expiresIn: '30d' });
};

// 用户注册
const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // 检查用户名是否存在
    const userExists = await User.findOne({ where: { email } });
    if (userExists) {
      return res.status(400).json({ msg: '该邮箱已被注册，请更换邮箱！' });
    }

    // 检查邮箱是否存在
    const nameExists = await User.findOne({ where: { username } });
    if (nameExists) {
      return res.status(400).json({ msg: '该用户名已被占用，请更换用户名！' });
    }

    // 检查用户数量，第一个用户自动成为管理员
    const userCount = await User.count();
    const role = userCount === 0 ? 'admin' : 'user';

    // 创建用户 - 密码自动加密（models里的hooks已配置）
    const user = await User.create({ username, email, password, role });

    res.status(201).json({
      id: user.id,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      role: user.role,
      token: generateToken(user.id),
      msg: '注册成功！正在为您跳转...'
    });
  } catch (error) {
    // 捕获数据库唯一约束错误 + 其他错误
    if (error.name === 'SequelizeUniqueConstraintError') {
      const field = error.errors[0].path;
      res.status(400).json({ msg: field === 'username' ? '用户名已存在' : '邮箱已存在' });
    } else {
      res.status(500).json({ msg: '服务器注册失败，请稍后重试！', error: error.message });
    }
  }
};

// 用户登录
const loginUser = async (req, res) => {
  try {
    const { username, password } = req.body;
    // 只支持用户名登录
    const user = await User.findOne({ where: { username } });

    if (!user) {
      return res.status(400).json({ msg: '用户名或密码错误！' });
    }

    // 验证密码
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ msg: '用户名或密码错误！' });
    }

    res.json({
      id: user.id,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      role: user.role,
      token: generateToken(user.id),
      msg: '登录成功！'
    });
  } catch (error) {
    res.status(500).json({ msg: '服务器登录失败，请稍后重试！', error: error.message });
  }
};

// 获取用户信息
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (user) {
      res.json({
        id: user.id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        bio: user.bio,
        role: user.role
      });
    } else {
      res.status(404).json({ msg: '用户不存在！' });
    }
  } catch (error) {
    res.status(500).json({ msg: '获取用户信息失败！', error: error.message });
  }
};

module.exports = { registerUser, loginUser, getUserProfile };