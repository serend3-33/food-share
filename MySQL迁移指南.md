# 从MongoDB迁移到MySQL的详细指南

## 1. 迁移可行性分析

### 1.1 技术差异

| 特性 | MongoDB | MySQL |
|------|---------|-------|
| 数据库类型 | 文档数据库 | 关系型数据库 |
| 数据模型 | 嵌套文档 | 表结构+关联关系 |
| 查询语言 | MongoDB Query Language | SQL |
| 事务支持 | 有限支持 | 完整ACID支持 |
| 扩展性 | 水平扩展 | 垂直扩展为主 |
| 数据完整性 | 灵活 | 严格 |

### 1.2 迁移复杂度评估

| 模块 | 复杂度 | 主要挑战 |
|------|--------|----------|
| 用户管理 | 低 | 简单的单表结构 |
| 食谱管理 | 高 | 嵌套数组（ingredients, steps等） |
| 帖子管理 | 中 | 关联关系和评论嵌套 |
| 评论系统 | 中 | 嵌套评论结构 |
| 推荐系统 | 中 | 偏好数据结构 |

## 2. 迁移准备工作

### 2.1 安装所需依赖

```bash
cd backend
npm install mysql2 sequelize sequelize-cli
```

### 2.2 初始化Sequelize

```bash
npx sequelize-cli init
```

## 3. 数据模型设计

### 3.1 表结构设计

#### 3.1.1 users表

| 字段名 | 类型 | 约束 | 描述 |
|--------|------|------|------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | 用户ID |
| username | VARCHAR(30) | UNIQUE, NOT NULL | 用户名 |
| email | VARCHAR(255) | UNIQUE, NOT NULL | 邮箱 |
| password | VARCHAR(255) | NOT NULL | 密码（加密） |
| avatar | VARCHAR(255) | | 头像URL |
| bio | TEXT | | 个人简介 |
| role | ENUM('user','admin') | DEFAULT 'user' | 用户角色 |
| createdAt | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updatedAt | DATETIME | DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

#### 3.1.2 user_interests表

| 字段名 | 类型 | 约束 | 描述 |
|--------|------|------|------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | 兴趣ID |
| userId | INT | FOREIGN KEY (users.id) | 用户ID |
| interest | VARCHAR(50) | NOT NULL | 兴趣标签 |

#### 3.1.3 recipes表

| 字段名 | 类型 | 约束 | 描述 |
|--------|------|------|------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | 食谱ID |
| userId | INT | FOREIGN KEY (users.id) | 作者ID |
| title | VARCHAR(200) | NOT NULL | 标题 |
| description | TEXT | | 描述 |
| image | VARCHAR(255) | NOT NULL | 封面图片 |
| category | ENUM('家常菜','特色菜','减脂餐','甜品','饮品','烘焙','小吃','节日餐','其他') | NOT NULL | 分类 |
| cookingTime | INT | NOT NULL | 烹饪时间（分钟） |
| prepTime | INT | NOT NULL | 准备时间（分钟） |
| servings | INT | NOT NULL | 份量 |
| difficulty | ENUM('简单','中等','困难') | NOT NULL | 难度 |
| views | INT | DEFAULT 0 | 浏览量 |
| status | ENUM('pending','approved','rejected') | DEFAULT 'pending' | 状态 |
| rejectReason | TEXT | | 拒绝原因 |
| createdAt | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updatedAt | DATETIME | DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

#### 3.1.4 recipe_ingredients表

| 字段名 | 类型 | 约束 | 描述 |
|--------|------|------|------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | 食材ID |
| recipeId | INT | FOREIGN KEY (recipes.id) | 食谱ID |
| name | VARCHAR(100) | NOT NULL | 食材名称 |
| quantity | VARCHAR(50) | NOT NULL | 数量 |
| unit | VARCHAR(20) | | 单位 |

#### 3.1.5 recipe_steps表

| 字段名 | 类型 | 约束 | 描述 |
|--------|------|------|------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | 步骤ID |
| recipeId | INT | FOREIGN KEY (recipes.id) | 食谱ID |
| stepNumber | INT | NOT NULL | 步骤序号 |
| description | TEXT | NOT NULL | 步骤描述 |
| image | VARCHAR(255) | | 步骤图片 |

#### 3.1.6 recipe_nutrition表

| 字段名 | 类型 | 约束 | 描述 |
|--------|------|------|------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | 营养ID |
| recipeId | INT | FOREIGN KEY (recipes.id) | 食谱ID |
| calories | FLOAT | | 卡路里 |
| protein | FLOAT | | 蛋白质（克） |
| carbs | FLOAT | | 碳水化合物（克） |
| fat | FLOAT | | 脂肪（克） |
| fiber | FLOAT | | 纤维素（克） |

#### 3.1.7 recipe_tags表

| 字段名 | 类型 | 约束 | 描述 |
|--------|------|------|------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | 标签ID |
| recipeId | INT | FOREIGN KEY (recipes.id) | 食谱ID |
| tag | VARCHAR(50) | NOT NULL | 标签内容 |

#### 3.1.8 recipe_likes表

| 字段名 | 类型 | 约束 | 描述 |
|--------|------|------|------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | 点赞ID |
| recipeId | INT | FOREIGN KEY (recipes.id) | 食谱ID |
| userId | INT | FOREIGN KEY (users.id) | 用户ID |
| createdAt | DATETIME | DEFAULT CURRENT_TIMESTAMP | 点赞时间 |

#### 3.1.9 recipe_favorites表

| 字段名 | 类型 | 约束 | 描述 |
|--------|------|------|------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | 收藏ID |
| recipeId | INT | FOREIGN KEY (recipes.id) | 食谱ID |
| userId | INT | FOREIGN KEY (users.id) | 用户ID |
| createdAt | DATETIME | DEFAULT CURRENT_TIMESTAMP | 收藏时间 |

#### 3.1.10 posts表

| 字段名 | 类型 | 约束 | 描述 |
|--------|------|------|------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | 帖子ID |
| userId | INT | FOREIGN KEY (users.id) | 作者ID |
| title | VARCHAR(200) | NOT NULL | 标题 |
| content | TEXT | NOT NULL | 内容 |
| views | INT | DEFAULT 0 | 浏览量 |
| createdAt | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updatedAt | DATETIME | DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

#### 3.1.11 post_images表

| 字段名 | 类型 | 约束 | 描述 |
|--------|------|------|------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | 图片ID |
| postId | INT | FOREIGN KEY (posts.id) | 帖子ID |
| imageUrl | VARCHAR(255) | NOT NULL | 图片URL |

#### 3.1.12 post_tags表

| 字段名 | 类型 | 约束 | 描述 |
|--------|------|------|------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | 标签ID |
| postId | INT | FOREIGN KEY (posts.id) | 帖子ID |
| tag | VARCHAR(50) | NOT NULL | 标签内容 |

#### 3.1.13 comments表

| 字段名 | 类型 | 约束 | 描述 |
|--------|------|------|------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | 评论ID |
| content | TEXT | NOT NULL | 评论内容 |
| userId | INT | FOREIGN KEY (users.id) | 用户ID |
| recipeId | INT | FOREIGN KEY (recipes.id), NULL | 食谱ID |
| postId | INT | FOREIGN KEY (posts.id), NULL | 帖子ID |
| parentId | INT | FOREIGN KEY (comments.id), NULL | 父评论ID |
| createdAt | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updatedAt | DATETIME | DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

#### 3.1.14 reports表

| 字段名 | 类型 | 约束 | 描述 |
|--------|------|------|------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | 举报ID |
| type | ENUM('recipe','post','comment') | NOT NULL | 举报类型 |
| itemId | INT | NOT NULL | 举报对象ID |
| userId | INT | FOREIGN KEY (users.id) | 举报人ID |
| reason | TEXT | NOT NULL | 举报原因 |
| status | ENUM('pending','resolved','dismissed') | DEFAULT 'pending' | 处理状态 |
| createdAt | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updatedAt | DATETIME | DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

## 4. 模型文件迁移

### 4.1 用户模型示例（users.js）

```javascript
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcrypt');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  username: {
    type: DataTypes.STRING(30),
    allowNull: false,
    unique: true,
    validate: {
      len: [3, 30]
    }
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      len: [6, 255]
    }
  },
  avatar: {
    type: DataTypes.STRING,
    defaultValue: ''
  },
  bio: {
    type: DataTypes.TEXT,
    validate: {
      len: [0, 500]
    }
  },
  role: {
    type: DataTypes.ENUM('user', 'admin'),
    defaultValue: 'user'
  }
}, {
  hooks: {
    beforeCreate: async (user) => {
      if (user.password) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
      }
    },
    beforeUpdate: async (user) => {
      if (user.changed('password')) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
      }
    }
  }
});

// 实例方法
User.prototype.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = User;
```

### 4.2 食谱模型示例（recipes.js）

```javascript
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./users');
const RecipeIngredient = require('./recipeIngredients');
const RecipeStep = require('./recipeSteps');
const RecipeNutrition = require('./recipeNutrition');
const RecipeTag = require('./recipeTags');
const RecipeLike = require('./recipeLikes');
const RecipeFavorite = require('./recipeFavorites');

const Recipe = sequelize.define('Recipe', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT
  },
  image: {
    type: DataTypes.STRING,
    allowNull: false
  },
  category: {
    type: DataTypes.ENUM('家常菜', '特色菜', '减脂餐', '甜品', '饮品', '烘焙', '小吃', '节日餐', '其他'),
    allowNull: false
  },
  cookingTime: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  prepTime: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  servings: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  difficulty: {
    type: DataTypes.ENUM('简单', '中等', '困难'),
    allowNull: false
  },
  views: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    defaultValue: 'pending'
  },
  rejectReason: {
    type: DataTypes.TEXT
  }
});

// 关联关系
Recipe.belongsTo(User, { foreignKey: 'userId' });
Recipe.hasMany(RecipeIngredient, { foreignKey: 'recipeId', onDelete: 'CASCADE' });
Recipe.hasMany(RecipeStep, { foreignKey: 'recipeId', onDelete: 'CASCADE' });
Recipe.hasOne(RecipeNutrition, { foreignKey: 'recipeId', onDelete: 'CASCADE' });
Recipe.hasMany(RecipeTag, { foreignKey: 'recipeId', onDelete: 'CASCADE' });
Recipe.hasMany(RecipeLike, { foreignKey: 'recipeId', onDelete: 'CASCADE' });
Recipe.hasMany(RecipeFavorite, { foreignKey: 'recipeId', onDelete: 'CASCADE' });

module.exports = Recipe;
```

## 5. 数据库连接配置

### 5.1 创建config/database.js

```javascript
const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.MYSQL_DATABASE || 'food_sharing_platform',
  process.env.MYSQL_USER || 'root',
  process.env.MYSQL_PASSWORD || '',
  {
    host: process.env.MYSQL_HOST || 'localhost',
    dialect: 'mysql',
    port: process.env.MYSQL_PORT || 3306,
    logging: false,
    define: {
      timestamps: true,
      underscored: false
    }
  }
);

module.exports = sequelize;
```

### 5.2 更新.env文件

```
# MySQL Configuration
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=your_mysql_password
MYSQL_DATABASE=food_sharing_platform

# 移除MongoDB配置
# MONGO_URI=...
```

## 6. 控制器代码修改

### 6.1 用户注册示例

```javascript
// MongoDB版本
const User = require('../models/User');

const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const user = new User({ username, email, password });
    await user.save();
    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// MySQL版本
const User = require('../models/users');

const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const user = await User.create({ username, email, password });
    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
```

## 7. 数据库迁移执行

### 7.1 创建数据库

```bash
npx sequelize-cli db:create
```

### 7.2 运行迁移

```bash
npx sequelize-cli db:migrate
```

### 7.3 数据迁移脚本

```javascript
// migration-script.js
const mongoose = require('mongoose');
const sequelize = require('./config/database');
// 导入所有MongoDB模型
const MongoUser = require('./models/mongo/User');
const MongoRecipe = require('./models/mongo/Recipe');
// 导入所有MySQL模型
const MySQLUser = require('./models/mysql/User');
const MySQLRecipe = require('./models/mysql/Recipe');

async function migrateData() {
  try {
    // 连接到MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');
    
    // 连接到MySQL
    await sequelize.authenticate();
    console.log('Connected to MySQL');
    
    // 迁移用户数据
    const mongoUsers = await MongoUser.find();
    for (const mongoUser of mongoUsers) {
      await MySQLUser.create({
        username: mongoUser.username,
        email: mongoUser.email,
        password: mongoUser.password, // 直接使用已加密的密码
        avatar: mongoUser.avatar,
        bio: mongoUser.bio,
        role: mongoUser.role,
        createdAt: mongoUser.createdAt,
        updatedAt: mongoUser.updatedAt
      });
    }
    console.log('User data migrated');
    
    // 迁移食谱数据
    // ... 类似用户迁移，需要处理嵌套关系
    
    console.log('All data migrated successfully');
  } catch (error) {
    console.error('Migration error:', error);
  } finally {
    await mongoose.disconnect();
    await sequelize.close();
  }
}

migrateData();
```

## 8. 测试和验证

### 8.1 测试数据库连接

```javascript
const sequelize = require('./config/database');

async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('MySQL connection established successfully');
  } catch (error) {
    console.error('MySQL connection failed:', error);
  }
}

testConnection();
```

### 8.2 API测试

1. 使用Postman测试所有API端点
2. 验证数据完整性和关联关系
3. 测试事务处理（如创建食谱时同时创建食材和步骤）

## 9. 注意事项和最佳实践

### 9.1 性能优化

1. 合理创建索引
2. 使用查询优化（避免N+1查询）
3. 考虑分页处理大数据集
4. 缓存热门数据

### 9.2 事务管理

```javascript
const { Op } = require('sequelize');

async function createRecipeWithRelations(recipeData) {
  const transaction = await sequelize.transaction();
  
  try {
    const recipe = await Recipe.create(recipeData.recipe, { transaction });
    
    // 创建食材
    for (const ingredient of recipeData.ingredients) {
      await RecipeIngredient.create({
        recipeId: recipe.id,
        ...ingredient
      }, { transaction });
    }
    
    // 创建步骤
    for (const step of recipeData.steps) {
      await RecipeStep.create({
        recipeId: recipe.id,
        ...step
      }, { transaction });
    }
    
    await transaction.commit();
    return recipe;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}
```

### 9.3 错误处理

```javascript
try {
  // 数据库操作
} catch (error) {
  if (error.name === 'SequelizeUniqueConstraintError') {
    // 处理唯一约束错误
  } else if (error.name === 'SequelizeValidationError') {
    // 处理验证错误
  } else {
    // 其他错误
  }
}
```

## 10. 迁移后维护

1. 定期备份MySQL数据库
2. 监控数据库性能
3. 优化查询和索引
4. 考虑使用连接池管理数据库连接
5. 定期清理无用数据

## 11. 迁移决策建议

### 11.1 适合迁移到MySQL的场景

1. 需要严格的数据完整性
2. 需要复杂的JOIN查询
3. 需要完整的事务支持
4. 数据结构相对固定
5. 团队熟悉SQL

### 11.2 继续使用MongoDB的场景

1. 数据结构经常变化
2. 需要灵活的嵌套文档
3. 需要水平扩展能力
4. 主要进行单文档查询
5. 团队熟悉NoSQL

## 12. 结论

从MongoDB迁移到MySQL是可行的，但需要较大的工作量，主要集中在：

1. 数据模型重新设计
2. 所有模型文件重写
3. 控制器代码修改
4. 数据迁移脚本编写

建议根据项目需求和团队技术栈选择合适的数据库方案。如果决定迁移，建议分阶段进行，先迁移核心功能，再逐步迁移其他功能，确保迁移过程中的系统稳定性。