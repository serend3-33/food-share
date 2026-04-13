# VSCode使用指南 - 美食分享平台项目

## 1. 推荐扩展

### 1.1 核心开发扩展

| 扩展名称 | 用途 | 推荐理由 |
|----------|------|----------|
| **ESLint** | 代码质量检查 | 确保JavaScript/TypeScript代码符合最佳实践 |
| **Prettier - Code formatter** | 代码格式化 | 保持一致的代码风格，减少格式化冲突 |
| **MongoDB for VS Code** | MongoDB管理 | 直接在VSCode中查看和编辑MongoDB数据（迁移前使用） |
| **MySQL Syntax** | MySQL语法高亮 | 提供MySQL语法高亮和智能提示 |
| **SQLTools** | SQL工具集 | 连接和管理MySQL数据库，执行查询 |
| **Node.js Extension Pack** | Node.js开发套件 | 包含多个Node.js相关扩展，提高开发效率 |
| **React Extension Pack** | React开发套件 | 包含React相关扩展，提供组件智能提示和调试支持 |

### 1.2 辅助开发扩展

| 扩展名称 | 用途 | 推荐理由 |
|----------|------|----------|
| **GitLens** | Git增强 | 显示代码作者、提交历史，增强Git功能 |
| **REST Client** | API测试 | 直接在VSCode中发送HTTP请求，测试API |
| **DotENV** | 环境变量支持 | 高亮.env文件语法，提供智能提示 |
| **Live Server** | 本地服务器 | 快速启动本地HTTP服务器（可选，前端已有Vite） |
| **Path Intellisense** | 路径自动补全 | 智能补全文件路径，减少路径错误 |
| **Bracket Pair Colorizer** | 括号高亮 | 不同颜色显示匹配的括号，提高代码可读性 |
| **TODO Highlight** | TODO标记高亮 | 高亮代码中的TODO、FIXME等标记 |

## 2. 工作区配置

### 2.1 创建工作区文件

在项目根目录创建 `.vscode/workspace.code-workspace` 文件：

```json
{
  "folders": [
    {
      "name": "food-sharing-platform",
      "path": "."
    },
    {
      "name": "backend",
      "path": "./backend"
    },
    {
      "name": "frontend",
      "path": "./frontend"
    }
  ],
  "settings": {
    "editor.formatOnSave": true,
    "editor.codeActionsOnSave": {
      "source.fixAll.eslint": "explicit"
    },
    "eslint.workingDirectories": [
      {
        "mode": "auto"
      }
    ],
    "javascript.format.enable": true,
    "typescript.format.enable": true,
    "prettier.singleQuote": true,
    "prettier.trailingComma": "es5",
    "prettier.tabWidth": 2
  }
}
```

### 2.2 项目特定配置

在 `.vscode/settings.json` 中添加：

```json
{
  "files.associations": {
    "*.js": "javascript",
    "*.jsx": "javascriptreact",
    "*.ts": "typescript",
    "*.tsx": "typescriptreact",
    ".env": "dotenv"
  },
  "emmet.includeLanguages": {
    "javascript": "javascriptreact",
    "typescript": "typescriptreact"
  },
  "search.exclude": {
    "**/node_modules": true,
    "**/.git": true,
    "**/.next": true,
    "**/dist": true,
    "**/build": true
  }
}
```

## 3. 调试配置

### 3.1 后端调试配置

在 `.vscode/launch.json` 中添加：

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Backend: Debug",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/backend/index.js",
      "cwd": "${workspaceFolder}/backend",
      "envFile": "${workspaceFolder}/backend/.env",
      "restart": true,
      "runtimeArgs": ["--nolazy"],
      "sourceMaps": true,
      "outFiles": ["${workspaceFolder}/backend/**/*.js"],
      "console": "integratedTerminal"
    },
    {
      "name": "Backend: Attach",
      "type": "node",
      "request": "attach",
      "restart": true,
      "port": 9229,
      "cwd": "${workspaceFolder}/backend",
      "sourceMaps": true,
      "outFiles": ["${workspaceFolder}/backend/**/*.js"]
    }
  ]
}
```

### 3.2 前端调试配置

在 `launch.json` 中添加：

```json
{
  "name": "Frontend: Chrome",
  "type": "chrome",
  "request": "launch",
  "url": "http://localhost:5173",
  "webRoot": "${workspaceFolder}/frontend/src",
  "sourceMaps": true,
  "resolveSourceMapLocations": [
    "${workspaceFolder}/frontend/src/**",
    "!**/node_modules/**"
  ]
}
```

## 4. 代码编辑技巧

### 4.1 ESLint和Prettier配置

#### 4.1.1 后端ESLint配置

在 `backend/.eslintrc.json` 中添加：

```json
{
  "env": {
    "node": true,
    "es2021": true
  },
  "extends": ["eslint:recommended"],
  "parserOptions": {
    "ecmaVersion": "latest",
    "sourceType": "module"
  },
  "rules": {
    "indent": ["error", 2],
    "linebreak-style": ["error", "windows"],
    "quotes": ["error", "single"],
    "semi": ["error", "always"]
  }
}
```

#### 4.1.2 前端ESLint配置

前端已有的 `eslint.config.js` 可以保留，或根据需要调整：

```javascript
// eslint.config.js
import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

export default [
  { ignores: ['dist'] },
  { languageOptions: { globals: globals.browser } },
  js.configs.recommended,
  reactHooks.configs.recommended,
  {
    plugins: { 'react-refresh': reactRefresh },
    rules: {
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  },
];
```

### 4.2 代码片段

#### 4.2.1 后端代码片段

在 `.vscode/backend.code-snippets` 中添加：

```json
{
  "Express Route": {
    "prefix": "expr-route",
    "body": [
      "const express = require('express');",
      "const router = express.Router();",
      "const ${controllerName}Controller = require('../controllers/${controllerName}Controller');",
      "",
      "// Public routes",
      "router.get('/', ${controllerName}Controller.get${ControllerName}s);",
      "router.get('/:id', ${controllerName}Controller.get${ControllerName}ById);",
      "",
      "// Protected routes",
      "router.post('/', authMiddleware, ${controllerName}Controller.create${ControllerName});",
      "router.put('/:id', authMiddleware, ${controllerName}Controller.update${ControllerName});",
      "router.delete('/:id', authMiddleware, ${controllerName}Controller.delete${ControllerName});",
      "",
      "module.exports = router;"
    ],
    "description": "Create a basic Express router"
  },
  "Sequelize Model": {
    "prefix": "seq-model",
    "body": [
      "const { DataTypes } = require('sequelize');",
      "const sequelize = require('../config/database');",
      "",
      "const ${ModelName} = sequelize.define('${ModelName}', {",
      "  id: {",
      "    type: DataTypes.INTEGER,",
      "    primaryKey: true,",
      "    autoIncrement: true",
      "  },",
      "  name: {",
      "    type: DataTypes.STRING,",
      "    allowNull: false",
      "  }",
      "}, {",
      "  timestamps: true",
      "});",
      "",
      "module.exports = ${ModelName};"
    ],
    "description": "Create a basic Sequelize model"
  }
}
```

#### 4.2.2 前端代码片段

在 `.vscode/frontend.code-snippets` 中添加：

```json
{
  "React Component": {
    "prefix": "react-comp",
    "body": [
      "import React from 'react';",
      "",
      "const ${ComponentName} = () => {",
      "  return (",
      "    <div className='${componentName}'>",
      "      <h1>${ComponentName}</h1>",
      "    </div>",
      "  );",
      "};",
      "",
      "export default ${ComponentName};"
    ],
    "description": "Create a basic React component"
  },
  "Styled Component": {
    "prefix": "styled-comp",
    "body": [
      "import styled from 'styled-components';",
      "",
      "export const ${StyledComponentName} = styled.${element}`;",
      "  ${property}: ${value};`,
      "`;"
    ],
    "description": "Create a styled component"
  }
}
```

## 5. 高效开发技巧

### 5.1 终端管理

1. **创建多终端配置**：
   - 按 `Ctrl + Shift + `` 打开终端
   - 点击终端面板的 "+" 按钮创建新终端
   - 分别运行：
     ```bash
     # 终端1：后端开发服务器
     cd backend && npm run dev
     
     # 终端2：前端开发服务器
     cd frontend && npm run dev
     
     # 终端3：代码格式化和lint检查
     npm run lint (或分别在前后端目录运行)
     ```

2. **终端快捷键**：
   - `Ctrl + Shift + ``：打开/关闭终端
   - `Ctrl + Shift + C`：复制终端内容
   - `Ctrl + Shift + V`：粘贴到终端
   - `Ctrl + Up/Down`：滚动终端

### 5.2 代码导航

1. **快速跳转**：
   - `F12`：跳转到定义
   - `Alt + F12`：查看定义预览
   - `Ctrl + F12`：跳转到实现
   - `Ctrl + -`：返回上一位置
   - `Ctrl + Shift + -`：前进到下一位置

2. **符号导航**：
   - `Ctrl + Shift + O`：查看当前文件的符号
   - `Ctrl + T`：全局搜索符号

3. **文件导航**：
   - `Ctrl + P`：快速打开文件
   - `Ctrl + Shift + N`：新窗口打开文件
   - `Ctrl + Tab`：切换最近打开的文件

### 5.3 代码编辑

1. **多行编辑**：
   - `Alt + 左键点击`：添加多个光标
   - `Ctrl + Alt + Up/Down`：在上下行添加光标
   - `Ctrl + Shift + L`：选择所有匹配项
   - `Ctrl + D`：选择下一个匹配项

2. **代码重构**：
   - `F2`：重命名变量/函数
   - `Ctrl + .`：快速修复建议
   - `Shift + Alt + F`：格式化代码
   - `Ctrl + K + F`：格式化选中代码

3. **代码折叠**：
   - `Ctrl + Shift + [`：折叠代码块
   - `Ctrl + Shift + ]`：展开代码块
   - `Ctrl + K + 0`：折叠所有
   - `Ctrl + K + J`：展开所有

## 6. 调试技巧

### 6.1 后端调试

1. **启动调试**：
   - 点击左侧调试图标 (Ctrl + Shift + D)
   - 选择 "Backend: Debug" 配置
   - 点击绿色播放按钮或按 `F5`

2. **断点调试**：
   - 在代码行左侧点击添加断点
   - 使用调试工具栏控制执行：
     - `F10`：单步跳过
     - `F11`：单步进入
     - `Shift + F11`：单步退出
     - `F5`：继续执行
     - `Ctrl + Shift + F5`：重启调试

3. **查看变量**：
   - 使用调试面板查看局部变量和全局变量
   - 将鼠标悬停在变量上查看值
   - 使用 "Watch" 窗口监控特定变量

### 6.2 前端调试

1. **Chrome DevTools集成**：
   - 确保前端服务器正在运行 (`npm run dev`)
   - 选择 "Frontend: Chrome" 配置
   - 点击播放按钮启动调试
   - 调试面板将与Chrome DevTools同步

2. **React DevTools**：
   - 安装Chrome扩展 "React DevTools"
   - 在调试时，可以直接在浏览器中使用React DevTools查看组件树和状态

## 7. 版本控制

### 7.1 Git集成

1. **Git状态栏**：
   - VSCode底部状态栏显示当前分支和修改状态
   - 点击分支名称可切换分支
   - 点击修改计数可查看更改列表

2. **Git操作**：
   - `Ctrl + Shift + G`：打开Git面板
   - 暂存修改：点击文件旁的 "+" 图标
   - 提交修改：输入提交信息后按 `Ctrl + Enter`
   - 推送更改：点击 "..." 菜单选择 "Push"

3. **GitLens使用**：
   - 悬停在代码行上查看作者和提交信息
   - `Alt + H`：查看当前行的Git历史
   - `Ctrl + Shift + P` > "GitLens: Show File History"：查看文件完整历史

### 7.2 分支管理

1. **创建分支**：
   ```bash
   git checkout -b feature/新功能
   ```

2. **合并分支**：
   ```bash
   git checkout main
   git merge feature/新功能
   ```

3. **删除分支**：
   ```bash
   git branch -d feature/新功能  # 本地删除
   git push origin --delete feature/新功能  # 远程删除
   ```

## 8. 性能优化

### 8.1 VSCode性能优化

1. **禁用不必要的扩展**：
   - 按 `Ctrl + Shift + X` 打开扩展面板
   - 点击扩展旁的齿轮图标，选择 "Disable (Workspace)" 或 "Disable Globally"

2. **调整设置**：
   ```json
   {
     "files.watcherExclude": {
       "**/.git/objects/**": true,
       "**/.git/subtree-cache/**": true,
       "**/node_modules/*/**": true,
       "**/dist/**": true,
       "**/build/**": true
     },
     "search.exclude": {
       "**/node_modules": true,
       "**/.git": true,
       "**/.next": true,
       "**/dist": true
       "**/build": true
     }
   }
   ```

3. **定期清理缓存**：
   - 按 `Ctrl + Shift + P` > "Developer: Reload Window"
   - 或重启VSCode

## 9. 常见问题解决

### 9.1 ESLint/Prettier冲突

**问题**：ESLint和Prettier规则冲突导致代码格式化问题

**解决方案**：
1. 安装 `eslint-config-prettier` 和 `eslint-plugin-prettier`
2. 更新ESLint配置：
   ```json
   {
     "extends": [
       "eslint:recommended",
       "plugin:prettier/recommended"
     ]
   }
   ```
3. 确保VSCode设置中启用了保存时格式化：
   ```json
   {
     "editor.formatOnSave": true,
     "editor.codeActionsOnSave": {
       "source.fixAll.eslint": true
     }
   }
   ```

### 9.2 调试无法启动

**问题**：点击调试按钮后无响应或报错

**解决方案**：
1. 确保 `launch.json` 配置正确
2. 检查端口是否被占用
3. 尝试重新安装VSCode或相关扩展
4. 查看VSCode的 "Output" 面板获取详细错误信息

### 9.3 代码提示不工作

**问题**：VSCode不提供智能代码提示

**解决方案**：
1. 确保安装了相关语言扩展
2. 检查文件关联是否正确
3. 尝试运行 `npm install` 安装所有依赖
4. 按 `Ctrl + Shift + P` > "Developer: Reload Window"

## 10. 快捷键速查表

### 10.1 常用快捷键

| 快捷键 | 功能 |
|--------|------|
| `Ctrl + P` | 快速打开文件 |
| `Ctrl + Shift + P` | 打开命令面板 |
| `Ctrl + Shift + N` | 新窗口 |
| `Ctrl + W` | 关闭当前文件 |
| `Ctrl + Shift + W` | 关闭当前窗口 |
| `Ctrl + S` | 保存文件 |
| `Ctrl + Shift + S` | 另存为 |
| `Ctrl + Z` | 撤销 |
| `Ctrl + Y` | 重做 |
| `Ctrl + F` | 查找 |
| `Ctrl + H` | 替换 |
| `Ctrl + Shift + F` | 全局查找 |
| `Ctrl + Shift + H` | 全局替换 |
| `F12` | 跳转到定义 |
| `Alt + F12` | 查看定义预览 |
| `Ctrl + F12` | 跳转到实现 |
| `Ctrl + -` | 返回上一位置 |
| `Ctrl + Shift + -` | 前进到下一位置 |
| `Ctrl + Shift + O` | 查看当前文件的符号 |
| `Ctrl + T` | 全局搜索符号 |
| `F2` | 重命名变量/函数 |
| `Ctrl + .` | 快速修复建议 |
| `Shift + Alt + F` | 格式化代码 |
| `Ctrl + K + F` | 格式化选中代码 |
| `Ctrl + Shift + G` | 打开Git面板 |
| `Ctrl + Shift + `` | 打开/关闭终端 |
| `Ctrl + Shift + D` | 打开调试面板 |
| `F5` | 启动/继续调试 |
| `F10` | 单步跳过 |
| `F11` | 单步进入 |
| `Shift + F11` | 单步退出 |
| `Ctrl + Shift + F5` | 重启调试 |

## 11. 结语

本指南提供了针对美食分享平台项目的VSCode完整配置和使用技巧。通过合理配置VSCode，可以大幅提高开发效率，减少错误，保持代码质量。

建议定期检查和更新VSCode扩展，保持开发环境的最佳状态。同时，根据个人习惯调整快捷键和配置，打造最适合自己的开发环境。

祝您开发愉快！

---

**更新日期**：2026-01-19
**适用项目**：美食分享平台
**VSCode版本**：1.90.0+
