import React from 'react';
import styled from 'styled-components';

const StepsContainer = styled.div`
  background-color: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  margin-bottom: 24px;
`;

const Title = styled.h3`
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 24px;
  color: #333;
  border-bottom: 2px solid #e07a5f;
  padding-bottom: 8px;
`;

const StepsList = styled.ol`
  list-style: none;
  padding: 0;
  margin: 0;
  counter-reset: step-counter;
`;

const StepItem = styled.li`
  counter-increment: step-counter;
  display: flex;
  margin-bottom: 24px;
  padding-left: 16px;
  
  &:last-child {
    margin-bottom: 0;
  }
  
  &::before {
    content: counter(step-counter);
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    background-color: #e07a5f;
    color: white;
    border-radius: 50%;
    font-weight: 600;
    font-size: 18px;
    margin-right: 16px;
    flex-shrink: 0;
  }
`;

const StepContent = styled.div`
  flex: 1;
`;

const StepTitle = styled.h4`
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 8px;
  color: #333;
`;

const StepDescription = styled.p`
  font-size: 16px;
  color: #555;
  line-height: 1.6;
  margin-bottom: 12px;
`;

const StepImage = styled.img`
  width: 100%;
  max-width: 400px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const CookingStepsComponent = ({ steps }) => {
  if (!steps || steps.length === 0) {
    return (
      <StepsContainer>
        <Title>制作步骤</Title>
        <p>暂无制作步骤信息</p>
      </StepsContainer>
    );
  }

  return (
    <StepsContainer>
      <Title>制作步骤</Title>
      <StepsList>
        {steps.map((step, index) => (
          <StepItem key={index}>
            <StepContent>
              <StepTitle>步骤 {index + 1}</StepTitle>
              <StepDescription>{step.description}</StepDescription>
              {step.image && <StepImage src={step.image} alt={`步骤 ${index + 1}`} />}
            </StepContent>
          </StepItem>
        ))}
      </StepsList>
    </StepsContainer>
  );
};

export default CookingStepsComponent;