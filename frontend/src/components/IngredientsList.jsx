import React from 'react';
import styled from 'styled-components';

const IngredientsContainer = styled.div`
  background-color: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  margin-bottom: 24px;
`;

const Title = styled.h3`
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #333;
  border-bottom: 2px solid #e07a5f;
  padding-bottom: 8px;
`;

const IngredientsList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const IngredientItem = styled.li`
  display: flex;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
  
  &:last-child {
    border-bottom: none;
  }
`;

const Checkbox = styled.input`
  margin-right: 12px;
  width: 18px;
  height: 18px;
  cursor: pointer;
`;

const IngredientName = styled.span`
  flex: 1;
  font-size: 16px;
  color: #555;
`;

const Quantity = styled.span`
  font-size: 14px;
  color: #888;
  font-weight: 500;
`;

const IngredientListComponent = ({ ingredients }) => {
  if (!ingredients || ingredients.length === 0) {
    return (
      <IngredientsContainer>
        <Title>食材清单</Title>
        <p>暂无食材信息</p>
      </IngredientsContainer>
    );
  }

  return (
    <IngredientsContainer>
      <Title>食材清单</Title>
      <IngredientsList>
        {ingredients.map((ingredient, index) => (
          <IngredientItem key={index}>
            <Checkbox type="checkbox" />
            <IngredientName>{ingredient.name}</IngredientName>
            <Quantity>{ingredient.quantity}</Quantity>
          </IngredientItem>
        ))}
      </IngredientsList>
    </IngredientsContainer>
  );
};

export default IngredientListComponent;