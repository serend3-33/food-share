const { sequelize, Recipe, RecipeIngredient, RecipeStep } = require('./models/index');

async function deleteEnglishRecipes() {
    console.log('--- 开始删除英文食谱 ---');

    try {
        // 删除所有英文名称的食谱
        const englishTitles = [
            'Flan', 'Cacik', 'kabse', 'Asado', 'Migas', 'Corba',
            'Fainá', 'Knafeh', 'Paella', 'Tamiya', 'Falafel',
            'Big Mac', 'Challah', 'Koshari', 'Kafteji'
        ];

        let deletedCount = 0;
        for (const title of englishTitles) {
            const recipe = await Recipe.findOne({ where: { title } });
            if (recipe) {
                // RecipeIngredient 和 RecipeStep 会通过外键约束自动删除
                await recipe.destroy();
                console.log(`  ✓ 删除食谱：${title}`);
                deletedCount++;
            }
        }

        console.log(`\n✅ 删除完成！共删除 ${deletedCount} 个英文食谱`);

    } catch (error) {
        console.error('删除失败:', error);
    } finally {
        await sequelize.close();
    }
}

deleteEnglishRecipes();
