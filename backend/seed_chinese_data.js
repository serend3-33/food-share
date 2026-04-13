const { sequelize, User, Recipe, RecipeIngredient, RecipeStep, Post } = require('./models/index');

async function seedChineseData() {
    console.log('--- 开始添加中文初始数据 ---');

    try {
        // 首先创建一个测试用户
        let testUser = await User.findOne({ where: { username: '美食达人' } });
        if (!testUser) {
            testUser = await User.create({
                username: '美食达人',
                email: 'chef@example.com',
                password: '$2a$10$M7Kt8XqQJ5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z',
                role: 'user'
            });
            console.log('✓ 创建测试用户：美食达人');
        }

        // 检查是否已有中文食谱
        const existingCount = await Recipe.count();
        if (existingCount > 20) {
            console.log(`数据库已有 ${existingCount} 个食谱，跳过添加`);
            return;
        }

        // 中文食谱数据
        const chineseRecipes = [
            {
                title: '糖醋排骨',
                description: '酸甜适口的经典家常菜，排骨鲜嫩，汁水丰富。',
                category: '家常菜',
                difficulty: '中等',
                prepTime: 20,
                cookingTime: 40,
                servings: 3,
                image: 'https://picsum.photos/seed/rib/800/600',
                ingredients: [
                    { name: '猪排骨', amount: '500g' },
                    { name: '料酒', amount: '2 汤匙' },
                    { name: '醋', amount: '3 汤匙' },
                    { name: '糖', amount: '2 汤匙' },
                ],
                steps: [
                    { stepNumber: 1, title: '焯水', description: '排骨冷水下锅，加葱姜和料酒，煮开后捞出洗净。' },
                    { stepNumber: 2, title: '油炸', description: '排骨用厨房纸擦干，油锅 170°C 炸至金黄捞出。' },
                    { stepNumber: 3, title: '调糖醋汁', description: '醋、糖、生抽、番茄酱按比例混合调成糖醋汁。' },
                    { stepNumber: 4, title: '翻炒收汁', description: '锅中倒入糖醋汁煮开，放入排骨翻炒至汤汁浓稠裹匀。' },
                ]
            },
            {
                title: '麻婆豆腐',
                description: '川菜经典代表，麻辣鲜香，豆腐嫩滑，肉末酥香。',
                category: '家常菜',
                difficulty: '简单',
                prepTime: 10,
                cookingTime: 15,
                servings: 2,
                image: 'https://picsum.photos/seed/tofu/800/600',
                ingredients: [
                    { name: '嫩豆腐', amount: '1 盒' },
                    { name: '猪肉末', amount: '100g' },
                    { name: '豆瓣酱', amount: '2 汤匙' },
                    { name: '花椒粉', amount: '1 茶匙' },
                ],
                steps: [
                    { stepNumber: 1, title: '处理豆腐', description: '豆腐切小块，开水焯烫去豆腥味，捞出备用。' },
                    { stepNumber: 2, title: '炒肉末', description: '热锅凉油，下肉末炒散至变色出油。' },
                    { stepNumber: 3, title: '炒酱料', description: '加入豆瓣酱、蒜末炒出红油，加适量水。' },
                    { stepNumber: 4, title: '烧制', description: '放入豆腐，小火烧 5 分钟，加花椒粉、辣椒粉，勾芡收汁。' },
                ]
            },
            {
                title: '宫保鸡丁',
                description: '经典川菜，鸡肉滑嫩，花生酥脆，糊辣荔枝味型。',
                category: '家常菜',
                difficulty: '中等',
                prepTime: 15,
                cookingTime: 10,
                servings: 2,
                image: 'https://picsum.photos/seed/chicken/800/600',
                ingredients: [
                    { name: '鸡胸肉', amount: '300g' },
                    { name: '花生米', amount: '80g' },
                    { name: '干辣椒', amount: '8 个' },
                    { name: '花椒', amount: '1 茶匙' },
                ],
                steps: [
                    { stepNumber: 1, title: '腌制鸡肉', description: '鸡肉切丁，加料酒、生抽、淀粉腌制 15 分钟。' },
                    { stepNumber: 2, title: '炸花生', description: '冷锅冷油下花生米，小火炸至酥脆捞出。' },
                    { stepNumber: 3, title: '炒鸡丁', description: '热锅凉油，下鸡丁滑炒至变色盛出。' },
                    { stepNumber: 4, title: '爆香调味', description: '炒香干辣椒、花椒，下鸡丁、花生，调味翻炒均匀。' },
                ]
            },
            {
                title: '红烧肉',
                description: '经典本帮菜，肥而不腻，瘦而不柴，入口即化。',
                category: '家常菜',
                difficulty: '困难',
                prepTime: 20,
                cookingTime: 90,
                servings: 4,
                image: 'https://picsum.photos/seed/pork/800/600',
                ingredients: [
                    { name: '五花肉', amount: '500g' },
                    { name: '冰糖', amount: '30g' },
                    { name: '生抽', amount: '3 汤匙' },
                    { name: '老抽', amount: '1 汤匙' },
                ],
                steps: [
                    { stepNumber: 1, title: '处理猪肉', description: '五花肉切块，冷水下锅焯烫去血沫，捞出洗净。' },
                    { stepNumber: 2, title: '炒糖色', description: '锅中放少许油，下冰糖小火炒至枣红色。' },
                    { stepNumber: 3, title: '煸炒', description: '下肉块翻炒上色，加入葱姜、八角炒香。' },
                    { stepNumber: 4, title: '炖煮', description: '加热水没过肉，加调料，小火炖 1 小时，大火收汁。' },
                ]
            },
            {
                title: '清蒸鲈鱼',
                description: '粤菜经典，鱼肉鲜嫩，原汁原味。',
                category: '家常菜',
                difficulty: '简单',
                prepTime: 10,
                cookingTime: 12,
                servings: 2,
                image: 'https://picsum.photos/seed/fish/800/600',
                ingredients: [
                    { name: '鲈鱼', amount: '1 条' },
                    { name: '葱丝', amount: '适量' },
                    { name: '姜丝', amount: '适量' },
                    { name: '蒸鱼豉油', amount: '3 汤匙' },
                ],
                steps: [
                    { stepNumber: 1, title: '处理鱼', description: '鲈鱼去鳞去内脏，两面划几刀，抹上盐和料酒。' },
                    { stepNumber: 2, title: '准备蒸制', description: '鱼肚塞姜片，鱼身放葱段，水开上汽后蒸 8-10 分钟。' },
                    { stepNumber: 3, title: '倒掉腥水', description: '蒸好后倒掉盘中腥水，去掉葱姜。' },
                    { stepNumber: 4, title: '淋油', description: '放新葱丝，淋蒸鱼豉油，热油浇在葱丝上即可。' },
                ]
            },
            {
                title: '酸奶蓝莓奶昔',
                description: '清爽健康的水果奶昔，蓝莓香甜，营养丰富。',
                category: '饮品',
                difficulty: '简单',
                prepTime: 5,
                cookingTime: 0,
                servings: 2,
                image: 'https://picsum.photos/seed/smoothie/800/600',
                ingredients: [
                    { name: '冷冻蓝莓', amount: '100g' },
                    { name: '希腊酸奶', amount: '150g' },
                    { name: '牛奶', amount: '100ml' },
                    { name: '蜂蜜', amount: '1 汤匙' },
                ],
                steps: [
                    { stepNumber: 1, title: '准备食材', description: '所有食材称量好，蓝莓提前从冷冻层取出备用。' },
                    { stepNumber: 2, title: '放入搅拌机', description: '将所有食材依次放入搅拌机中。' },
                    { stepNumber: 3, title: '搅拌', description: '高速搅拌 1 分钟至顺滑，尝味道调整蜂蜜用量。' },
                    { stepNumber: 4, title: '装杯', description: '倒入玻璃杯，放几颗新鲜蓝莓装饰即可。' },
                ]
            },
            {
                title: '提拉米苏',
                description: '意大利经典甜品，咖啡酒香浓郁，马斯卡彭奶酪顺滑。',
                category: '甜品',
                difficulty: '中等',
                prepTime: 40,
                cookingTime: 0,
                servings: 6,
                image: 'https://picsum.photos/seed/tiramisu/800/600',
                ingredients: [
                    { name: '马斯卡彭奶酪', amount: '500g' },
                    { name: '手指饼干', amount: '200g' },
                    { name: '浓缩咖啡', amount: '200ml' },
                    { name: '咖啡酒', amount: '3 汤匙' },
                ],
                steps: [
                    { stepNumber: 1, title: '准备咖啡液', description: '浓缩咖啡冷却后加入咖啡酒混合。' },
                    { stepNumber: 2, title: '打发奶酪', description: '马斯卡彭室温软化，搅拌至顺滑。' },
                    { stepNumber: 3, title: '打发蛋黄', description: '蛋黄加糖隔热水打发至浓稠发白。' },
                    { stepNumber: 4, title: '组装', description: '手指饼干蘸咖啡液铺底，放奶酪糊，重复两层，冷藏 4 小时。' },
                ]
            },
            {
                title: '全麦吐司面包',
                description: '自制健康全麦面包，外脆内软，天然无添加。',
                category: '烘焙',
                difficulty: '困难',
                prepTime: 60,
                cookingTime: 35,
                servings: 1,
                image: 'https://picsum.photos/seed/bread/800/600',
                ingredients: [
                    { name: '高筋面粉', amount: '200g' },
                    { name: '全麦面粉', amount: '100g' },
                    { name: '酵母', amount: '4g' },
                    { name: '盐', amount: '4g' },
                ],
                steps: [
                    { stepNumber: 1, title: '和面', description: '所有原料混合，揉至光滑有弹性，加软化黄油继续揉至出膜。' },
                    { stepNumber: 2, title: '一次发酵', description: '面团放温暖处，覆盖保鲜膜，发酵至两倍大。' },
                    { stepNumber: 3, title: '整形', description: '排气后分割成 3 份，擀平卷起，放入吐司模。' },
                    { stepNumber: 4, title: '二次发酵', description: '再次发酵至模具八分满。' },
                    { stepNumber: 5, title: '烘烤', description: '烤箱预热 180°C，烘烤 35 分钟至表面金黄。' },
                ]
            }
        ];

        // 添加食谱
        let addedCount = 0;
        for (const recipeData of chineseRecipes) {
            const existing = await Recipe.findOne({ where: { title: recipeData.title } });
            if (existing) {
                console.log(`  ~ 跳过已有食谱：${recipeData.title}`);
                continue;
            }

            const { ingredients, steps, ...recipeInfo } = recipeData;

            const recipe = await Recipe.create({
                ...recipeInfo,
                userId: testUser.id,
                status: 'approved',
                views: Math.floor(Math.random() * 1000),
                likes: Math.floor(Math.random() * 100)
            });

            // 添加食材
            for (const ing of ingredients) {
                await RecipeIngredient.create({
                    recipeId: recipe.id,
                    name: ing.name,
                    quantity: ing.amount
                });
            }

            // 添加步骤
            for (const step of steps) {
                await RecipeStep.create({
                    recipeId: recipe.id,
                    stepNumber: step.stepNumber,
                    title: step.title,
                    description: step.description
                });
            }

            console.log(`  ✓ 添加食谱：${recipe.title}`);
            addedCount++;
        }

        console.log(`\n✅ 中文数据添加完成！新增 ${addedCount} 个食谱`);

    } catch (error) {
        console.error('添加数据失败:', error);
    } finally {
        await sequelize.close();
    }
}

seedChineseData();
