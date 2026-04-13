const { sequelize, User } = require('./models/index');
const bcrypt = require('bcryptjs');

async function createTestUser() {
    console.log('--- 创建测试用户 ---');

    try {
        // 检查是否已存在
        const existing = await User.findOne({ where: { username: 'testuser' } });
        if (existing) {
            console.log('测试用户已存在，跳过创建');
            return;
        }

        // 创建测试用户
        const hashedPassword = await bcrypt.hash('test123', 10);
        const user = await User.create({
            username: 'testuser',
            email: 'test@example.com',
            password: hashedPassword,
            role: 'user'
        });

        console.log(`✓ 创建测试用户成功：`);
        console.log(`  用户名：testuser`);
        console.log(`  密码：test123`);
        console.log(`  用户 ID: ${user.id}`);

    } catch (error) {
        console.error('创建失败:', error);
    } finally {
        await sequelize.close();
    }
}

createTestUser();
