const { sequelize, User, Recipe, RecipeIngredient, RecipeStep } = require('./models/index');

async function seedMoreChineseRecipes() {
    console.log('--- 开始添加更多中文食谱 ---');

    try {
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

        // 更多中文食谱数据 - 使用真实的美食图片
        const moreRecipes = [
            {
                title: '鱼香肉丝',
                description: '川菜经典名菜，肉丝滑嫩，配菜爽脆，鱼香汁浓郁。酸甜微辣，非常下饭。',
                category: '家常菜',
                difficulty: '中等',
                prepTime: 20,
                cookingTime: 10,
                servings: 2,
                image: 'https://images.unsplash.com/photo-1563245372-f21abb2f604c?w=800',
                ingredients: [
                    { name: '猪里脊肉', amount: '300g' },
                    { name: '黑木耳', amount: '50g' },
                    { name: '胡萝卜', amount: '1 根' },
                    { name: '青椒', amount: '1 个' },
                    { name: '泡椒', amount: '2 汤匙' },
                ],
                steps: [
                    { stepNumber: 1, title: '准备食材', description: '里脊肉切丝，木耳、胡萝卜、青椒切丝。' },
                    { stepNumber: 2, title: '腌制肉丝', description: '肉丝加料酒、生抽、淀粉腌制 15 分钟。' },
                    { stepNumber: 3, title: '炒肉丝', description: '热锅凉油，下肉丝滑炒至变色盛出。' },
                    { stepNumber: 4, title: '炒配菜', description: '炒香泡椒，下配菜翻炒，加肉丝，调味翻炒均匀。' },
                ]
            },
            {
                title: '水煮鱼',
                description: '川菜代表作，鱼片鲜嫩，麻辣鲜香。红油亮泽，香气扑鼻。',
                category: '家常菜',
                difficulty: '困难',
                prepTime: 30,
                cookingTime: 20,
                servings: 4,
                image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800',
                ingredients: [
                    { name: '草鱼', amount: '1 条' },
                    { name: '豆芽', amount: '200g' },
                    { name: '干辣椒', amount: '50g' },
                    { name: '花椒', amount: '2 汤匙' },
                    { name: '豆瓣酱', amount: '3 汤匙' },
                ],
                steps: [
                    { stepNumber: 1, title: '处理鱼', description: '鱼片成薄片，加盐、料酒、淀粉腌制。' },
                    { stepNumber: 2, title: '准备配菜', description: '豆芽焯水断生，铺在碗底。' },
                    { stepNumber: 3, title: '炒底料', description: '炒香豆瓣酱，加水煮开，下鱼片煮熟。' },
                    { stepNumber: 4, title: '淋油', description: '连汤倒入碗中，放干辣椒、花椒，淋热油。' },
                ]
            },
            {
                title: '北京烤鸭',
                description: '北京名菜，鸭皮酥脆，鸭肉鲜嫩。配薄饼、甜面酱，口感丰富。',
                category: '特色菜',
                difficulty: '困难',
                prepTime: 120,
                cookingTime: 60,
                servings: 6,
                image: 'https://images.unsplash.com/photo-1563245372-f21abb2f604c?w=800',
                ingredients: [
                    { name: '北京填鸭', amount: '1 只' },
                    { name: '麦芽糖', amount: '50g' },
                    { name: '白醋', amount: '30ml' },
                    { name: '薄饼', amount: '适量' },
                    { name: '甜面酱', amount: '适量' },
                ],
                steps: [
                    { stepNumber: 1, title: '处理鸭子', description: '鸭子充气，烫皮，刷糖水，晾干。' },
                    { stepNumber: 2, title: '风干', description: '挂通风处风干 24 小时。' },
                    { stepNumber: 3, title: '烤制', description: '烤箱 200 度，烤 45-60 分钟至皮脆。' },
                    { stepNumber: 4, title: '片鸭', description: '趁热片成薄片，配薄饼、甜面酱、葱丝食用。' },
                ]
            },
            {
                title: '小笼包',
                description: '上海特色小吃，皮薄馅大，汤汁丰富。一口咬下，鲜美多汁。',
                category: '小吃',
                difficulty: '困难',
                prepTime: 90,
                cookingTime: 15,
                servings: 4,
                image: 'https://images.unsplash.com/photo-1563245372-f21abb2f604c?w=800',
                ingredients: [
                    { name: '猪肉馅', amount: '300g' },
                    { name: '中筋面粉', amount: '200g' },
                    { name: '肉皮冻', amount: '150g' },
                    { name: '姜末', amount: '适量' },
                    { name: '葱花', amount: '适量' },
                ],
                steps: [
                    { stepNumber: 1, title: '和面', description: '面粉加温水揉成光滑面团，醒 30 分钟。' },
                    { stepNumber: 2, title: '调馅', description: '肉馅加调料搅拌，加入切碎的肉皮冻。' },
                    { stepNumber: 3, title: '包包子', description: '面团搓条切剂，擀皮包馅，捏出褶皱。' },
                    { stepNumber: 4, title: '蒸制', description: '水开上汽蒸 8-10 分钟即可。' },
                ]
            },
            {
                title: '回锅肉',
                description: '川菜家常菜，肉片肥而不腻，配菜香脆。豆瓣酱香浓郁，非常下饭。',
                category: '家常菜',
                difficulty: '中等',
                prepTime: 15,
                cookingTime: 15,
                servings: 3,
                image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800',
                ingredients: [
                    { name: '五花肉', amount: '400g' },
                    { name: '青蒜', amount: '2 根' },
                    { name: '青椒', amount: '1 个' },
                    { name: '豆瓣酱', amount: '2 汤匙' },
                    { name: '豆豉', amount: '1 汤匙' },
                ],
                steps: [
                    { stepNumber: 1, title: '煮肉', description: '五花肉冷水下锅，煮至八成熟，捞出切片。' },
                    { stepNumber: 2, title: '煸炒', description: '锅中不放油，下肉片煸炒出油。' },
                    { stepNumber: 3, title: '炒酱', description: '加入豆瓣酱、豆豉炒出红油。' },
                    { stepNumber: 4, title: '炒配菜', description: '下青蒜、青椒翻炒，调味即可。' },
                ]
            },
            {
                title: '酸辣土豆丝',
                description: '家常菜经典，土豆丝脆爽，酸辣开胃。制作简单，成本低廉。',
                category: '家常菜',
                difficulty: '简单',
                prepTime: 10,
                cookingTime: 5,
                servings: 2,
                image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800',
                ingredients: [
                    { name: '土豆', amount: '2 个' },
                    { name: '干辣椒', amount: '5 个' },
                    { name: '白醋', amount: '2 汤匙' },
                    { name: '花椒', amount: '1 茶匙' },
                    { name: '蒜末', amount: '适量' },
                ],
                steps: [
                    { stepNumber: 1, title: '切土豆', description: '土豆切细丝，清水浸泡去淀粉。' },
                    { stepNumber: 2, title: '准备配料', description: '干辣椒切段，蒜切末。' },
                    { stepNumber: 3, title: '炒制', description: '热油爆香花椒、干辣椒，下土豆丝大火快炒。' },
                    { stepNumber: 4, title: '调味', description: '加白醋、盐，翻炒均匀即可。' },
                ]
            },
            {
                title: '珍珠奶茶',
                description: '台湾经典饮品，茶香浓郁，珍珠 Q 弹。自制更健康，甜度可控。',
                category: '饮品',
                difficulty: '简单',
                prepTime: 10,
                cookingTime: 30,
                servings: 2,
                image: 'https://images.unsplash.com/photo-1563245372-f21abb2f604c?w=800',
                ingredients: [
                    { name: '红茶包', amount: '2 个' },
                    { name: '木薯粉圆', amount: '50g' },
                    { name: '牛奶', amount: '300ml' },
                    { name: '红糖', amount: '2 汤匙' },
                    { name: '冰块', amount: '适量' },
                ],
                steps: [
                    { stepNumber: 1, title: '煮珍珠', description: '水开下粉圆，煮 20 分钟，焖 10 分钟。' },
                    { stepNumber: 2, title: '泡奶茶', description: '红茶包加热水泡 5 分钟，取出茶包。' },
                    { stepNumber: 3, title: '调糖浆', description: '红糖加少许水煮成糖浆。' },
                    { stepNumber: 4, title: '组装', description: '杯中放珍珠、冰块，倒入奶茶和糖浆。' },
                ]
            },
            {
                title: '芒果班戟',
                description: '港式甜品，外皮柔软，芒果香甜，奶油顺滑。口感层次丰富。',
                category: '甜品',
                difficulty: '中等',
                prepTime: 30,
                cookingTime: 20,
                servings: 6,
                image: 'https://images.unsplash.com/photo-1563245372-f21abb2f604c?w=800',
                ingredients: [
                    { name: '芒果', amount: '2 个' },
                    { name: '低筋面粉', amount: '80g' },
                    { name: '鸡蛋', amount: '2 个' },
                    { name: '牛奶', amount: '200ml' },
                    { name: '淡奶油', amount: '200ml' },
                ],
                steps: [
                    { stepNumber: 1, title: '做面糊', description: '鸡蛋加糖打散，加面粉、牛奶搅拌过筛。' },
                    { stepNumber: 2, title: '煎皮', description: '平底锅不放油，倒入面糊煎成薄饼。' },
                    { stepNumber: 3, title: '打发奶油', description: '淡奶油加糖打发至硬性发泡。' },
                    { stepNumber: 4, title: '组装', description: '饼皮放奶油、芒果肉，包成方形。' },
                ]
            },
            {
                title: '葱油饼',
                description: '传统中式面点，外酥内软，葱香浓郁。早餐佳品，制作简单。',
                category: '小吃',
                difficulty: '中等',
                prepTime: 40,
                cookingTime: 15,
                servings: 4,
                image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800',
                ingredients: [
                    { name: '中筋面粉', amount: '300g' },
                    { name: '葱花', amount: '100g' },
                    { name: '盐', amount: '适量' },
                    { name: '食用油', amount: '适量' },
                    { name: '热水', amount: '180ml' },
                ],
                steps: [
                    { stepNumber: 1, title: '和面', description: '面粉加热水揉成光滑面团，醒 30 分钟。' },
                    { stepNumber: 2, title: '整形', description: '面团擀成大薄片，刷油撒葱花和盐，卷起盘成圆形。' },
                    { stepNumber: 3, title: '擀饼', description: '再次擀成薄饼。' },
                    { stepNumber: 4, title: '烙饼', description: '平底锅放油，中小火烙至两面金黄。' },
                ]
            },
            {
                title: '豆浆',
                description: '传统早餐饮品，营养丰富，香浓顺滑。自制更新鲜，无添加。',
                category: '饮品',
                difficulty: '简单',
                prepTime: 8,
                cookingTime: 30,
                servings: 4,
                image: 'https://images.unsplash.com/photo-1563245372-f21abb2f604c?w=800',
                ingredients: [
                    { name: '黄豆', amount: '150g' },
                    { name: '清水', amount: '1200ml' },
                    { name: '白糖', amount: '适量' },
                ],
                steps: [
                    { stepNumber: 1, title: '泡豆', description: '黄豆提前浸泡 8 小时或过夜。' },
                    { stepNumber: 2, title: '打磨', description: '泡好的豆子加清水，用豆浆机或破壁机打磨。' },
                    { stepNumber: 3, title: '过滤', description: '用纱布过滤掉豆渣。' },
                    { stepNumber: 4, title: '煮沸', description: '豆浆煮沸 5 分钟，加糖调味。' },
                ]
            }
        ];

        let addedCount = 0;
        for (const recipeData of moreRecipes) {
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
                views: Math.floor(Math.random() * 2000),
                likes: Math.floor(Math.random() * 200)
            });

            for (const ing of ingredients) {
                await RecipeIngredient.create({
                    recipeId: recipe.id,
                    name: ing.name,
                    quantity: ing.amount
                });
            }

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

        console.log(`\n✅ 添加完成！新增 ${addedCount} 个中文食谱`);

    } catch (error) {
        console.error('添加失败:', error);
    } finally {
        await sequelize.close();
    }
}

seedMoreChineseRecipes();
