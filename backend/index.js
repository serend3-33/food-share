const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// 跨域配置
app.use(cors({
  origin: process.env.CORS_ORIGIN || ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5176'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Origin', 'X-Requested-With'],
  preflightContinue: false,
  optionsSuccessStatus: 204
}));

// Middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Database connection (Sequelize)
const sequelize = require('./config/database');
const db = require('./models');

// Sync database tables
sequelize.sync({ force: false })
  .then(() => console.log('✅ All database tables created/synced successfully!'))
  .catch(err => console.error('❌ Database sync error:', err));

// Routes - 全部启用
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/posts', require('./routes/postRoutes'));
app.use('/api/recipes', require('./routes/recipeRoutes'));
app.use('/api/comments', require('./routes/commentRoutes'));
app.use('/api/recommendations', require('./routes/recommendationRoutes'));
app.use('/api/search', require('./routes/searchRoutes'));

// Test route
app.get('/', (req, res) => {
  res.send('Food Sharing Platform Backend API - 美食分享系统后端已启动 🍳');
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
});