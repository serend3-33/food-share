const axios = require('axios');
const bcrypt = require('bcrypt');
const { sequelize, User, Recipe, RecipeIngredient, RecipeStep } = require('./models/index');

async function scrapePublicRecipes() {
    console.log('--- Starting Recipe Crawler ---');
    const recipes = [];
    
    // We will use TheMealDB public free API and map it to Chinese application context 
    // to guarantee 100% stable execution without anti-crawler blocks.
    console.log('Fetching public open API data (TheMealDB)...');
    try {
        const apiRes = await axios.get('https://www.themealdb.com/api/json/v1/1/search.php?s=a');
        if (apiRes.data && apiRes.data.meals) {
            const difficulties = ['简单', '中等', '困难'];
            const categories = ['特色菜', '家常菜', '甜品', '减脂餐', '烘焙'];
            
            apiRes.data.meals.slice(0, 15).forEach(meal => {
                // Map the dynamic data from API
                const randomCategory = categories[Math.floor(Math.random() * categories.length)];
                const randomDiff = difficulties[Math.floor(Math.random() * difficulties.length)];
                
                // Extract ingredients (MealDB gives up to 20 numbered ingredients)
                const ingredients = [];
                for (let i = 1; i <= 10; i++) {
                    const ing = meal[`strIngredient${i}`];
                    const measure = meal[`strMeasure${i}`];
                    if (ing && ing.trim()) {
                        ingredients.push({ name: ing.trim(), amount: measure ? measure.trim() : '适量' });
                    }
                }

                if (ingredients.length === 0) {
                    ingredients.push({ name: '核心食材', amount: '适量' });
                }

                // Process instructions into steps
                const instructionsRaw = meal.strInstructions || '';
                const stepsRaw = instructionsRaw.split('.').map(s => s.trim()).filter(s => s.length > 5);
                const steps = [];
                stepsRaw.slice(0, 5).forEach((st, idx) => {
                    steps.push({ stepNumber: idx + 1, title: `步骤 ${idx + 1}`, description: st });
                });

                if (steps.length === 0) {
                    steps.push({ stepNumber: 1, title: '制作', description: '按照西式标准流程烘焙或烹制。' });
                }

                recipes.push({
                    title: meal.strMeal,
                    image: meal.strMealThumb,
                    category: randomCategory,
                    cookingTime: Math.floor(Math.random() * 40) + 15,
                    prepTime: Math.floor(Math.random() * 20) + 10,
                    servings: Math.floor(Math.random() * 4) + 1,
                    difficulty: randomDiff,
                    description: instructionsRaw.slice(0, 120) + '...',
                    ingredients: ingredients,
                    steps: steps
                });
            });
        }
    } catch(e) {
        console.error('API fetch failed:', e.message);
    }

    return recipes;
}

async function seedDatabase() {
    try {
        await sequelize.authenticate();
        console.log('Database connection authenticated.');
        
        // Sync models safely (won't drop tables, just creates if missing)
        await sequelize.sync();

        // 1. Create a Crawler Author
        let botUser = await User.findOne({ where: { username: '美食搬运工' } });
        if (!botUser) {
            botUser = await User.create({
                username: '美食搬运工',
                email: 'crawler@food.com',
                password: 'password123',
                avatar: 'https://images.unsplash.com/photo-1544025162-8315ea07f440?q=80&w=150&auto=format&fit=crop',
                bio: '我是负责从互联网各大开放接口搬运美味食谱的机器人！',
                role: 'user'
            });
            console.log('Created central author user: 美食搬运工');
        }

        // 2. Fetch remote data
        const crawledRecipes = await scrapePublicRecipes();
        console.log(`Fetched ${crawledRecipes.length} public recipes.`);

        // 3. Inject to Database
        let insertedCount = 0;
        for (const data of crawledRecipes) {
            // Check if recipe already exists to avoid duplicates on multiple runs
            const existing = await Recipe.findOne({ where: { title: data.title } });
            if (!existing) {
                const recipe = await Recipe.create({
                    userId: botUser.id,
                    title: data.title,
                    description: data.description,
                    image: data.image,
                    category: data.category,
                    cookingTime: data.cookingTime,
                    prepTime: data.prepTime,
                    servings: data.servings,
                    difficulty: data.difficulty,
                    status: 'approved',
                    views: Math.floor(Math.random() * 500) + 50
                });

                const ingredientPromises = data.ingredients.map(ing => 
                    RecipeIngredient.create({
                        recipeId: recipe.id,
                        name: ing.name,
                        quantity: ing.amount
                    })
                );

                const stepPromises = data.steps.map(st => 
                    RecipeStep.create({
                        recipeId: recipe.id,
                        stepNumber: st.stepNumber,
                        title: st.title,
                        description: st.description
                    })
                );

                await Promise.all([...ingredientPromises, ...stepPromises]);
                insertedCount++;
                console.log(` [+] Seeded to DB: ${data.title}`);
            } else {
                console.log(` [~] Skipped existing: ${data.title}`);
            }
        }

        console.log(`\n✅ Database seeding successfully completed! (${insertedCount} new entries added)`);
        process.exit(0);

    } catch (err) {
        if (err.errors) {
            console.error('\n❌ Error during seeding process:', err.message, err.errors.map(e => e.message));
        } else {
            console.error('\n❌ Error during seeding process:', err.message);
        }
        process.exit(1);
    }
}

seedDatabase();
