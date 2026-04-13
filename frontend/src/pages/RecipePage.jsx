import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import styled from 'styled-components';
import IngredientsList from '../components/IngredientsList';
import CookingSteps from '../components/CookingSteps';
import authService from '../services/authService';

const RecipePageContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
`;

const RecipeHeader = styled.div`
  margin-bottom: 30px;
  text-align: center;
`;

const RecipeTitle = styled.h1`
  font-size: 2.5rem;
  color: #333;
  margin-bottom: 10px;
`;

const RecipeMeta = styled.div`
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 15px;
  flex-wrap: wrap;
`;

const RecipeMetaItem = styled.span`
  color: #666;
  font-size: 0.9rem;
`;

const RecipeImage = styled.img`
  width: 100%;
  max-height: 400px;
  object-fit: cover;
  border-radius: 8px;
  margin: 20px 0;
`;

const RecipeActions = styled.div`
  display: flex;
  gap: 15px;
  margin: 20px 0;
  justify-content: center;
`;

const ActionButton = styled.button`
  padding: 10px 20px;
  border: none;
  border-radius: 20px;
  background-color: ${(props) => (props.primary ? '#ff6b6b' : '#f0f0f0')};
  color: ${(props) => (props.primary ? 'white' : '#333')};
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.3s;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  }
`;

const RecipeDescription = styled.div`
  background-color: #f9f9f9;
  padding: 20px;
  border-radius: 8px;
  margin: 20px 0;
`;

const DescriptionTitle = styled.h3`
  margin-bottom: 10px;
  color: #333;
`;

const DescriptionText = styled.p`
  color: #666;
  line-height: 1.6;
`;

const RecipeContent = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
  margin-top: 30px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const RecipePage = () => {
  const { id } = useParams();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        const data = await authService.getRecipeById(id);
        setRecipe(data);
        setLoading(false);
      } catch (err) {
        console.error('获取食谱详情失败:', err.message || err);
        setError(err.message || '获取食谱失败');
        setRecipe(null);
        setLoading(false);
      }
    };

    fetchRecipe();

    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);
  }, [id]);

  const handleFavorite = async () => {
    if (!isAuthenticated) {
      alert('请先登录');
      return;
    }

    try {
      if (isFavorited) {
        await authService.unfavoriteRecipe(id);
      } else {
        await authService.favoriteRecipe(id);
      }

      setIsFavorited(!isFavorited);
    } catch (err) {
      console.error('Favorite action failed:', err);
      alert('收藏失败');
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error || !recipe) {
    return <div>Error: {error || 'Recipe not found'}</div>;
  }

  return (
    <RecipePageContainer>
      <RecipeHeader>
        <RecipeTitle>{recipe.title}</RecipeTitle>
        <RecipeMeta>
          <RecipeMetaItem>
            <span>分类：{recipe.category}</span>
          </RecipeMetaItem>
          <RecipeMetaItem>
            <span>难度：{recipe.difficulty}</span>
          </RecipeMetaItem>
          <RecipeMetaItem>
            <span>准备时间：{recipe.prepTime}</span>
          </RecipeMetaItem>
          <RecipeMetaItem>
            <span>烹饪时间：{recipe.cookTime}</span>
          </RecipeMetaItem>
          <RecipeMetaItem>
            <span>份量：{recipe.servings}</span>
          </RecipeMetaItem>
        </RecipeMeta>
      </RecipeHeader>

      {recipe.image && (
        <RecipeImage
          src={
            recipe.image.startsWith('http') || recipe.image.startsWith('/')
              ? recipe.image
              : `http://localhost:5000/${recipe.image}`
          }
          alt={recipe.title}
        />
      )}

      <RecipeActions>
        <ActionButton primary onClick={() => alert('点赞功能开发中')}>
          点赞 ({recipe.likes})
        </ActionButton>
        <ActionButton primary={isFavorited} onClick={handleFavorite}>
          {isFavorited ? '已收藏' : '收藏'}
        </ActionButton>
        <ActionButton onClick={() => alert('分享功能开发中')}>
          分享
        </ActionButton>
      </RecipeActions>

      <RecipeDescription>
        <DescriptionTitle>菜品描述</DescriptionTitle>
        <DescriptionText>{recipe.description}</DescriptionText>
      </RecipeDescription>

      <RecipeContent>
        <div>
          <h2>食材清单</h2>
          <IngredientsList ingredients={recipe.ingredients} />
        </div>
        <div>
          <h2>烹饪步骤</h2>
          <CookingSteps steps={recipe.steps} />
        </div>
      </RecipeContent>
    </RecipePageContainer>
  );
};

export default RecipePage;
