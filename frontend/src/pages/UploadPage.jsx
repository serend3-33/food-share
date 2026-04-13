import React, { useState } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import { useAuth } from '../contexts/AuthContext';

// 样式组件
const UploadContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
`;

const Title = styled.h2`
  font-size: 2rem;
  color: #333;
  margin-bottom: 2rem;
  text-align: center;
`;

const Tabs = styled.div`
  display: flex;
  margin-bottom: 2rem;
  border-bottom: 2px solid #e0e0e0;
`;

const Tab = styled.button`
  padding: 1rem 2rem;
  background: none;
  border: none;
  font-size: 1.1rem;
  cursor: pointer;
  color: ${props => props.active ? '#ff6b6b' : '#666'};
  border-bottom: ${props => props.active ? '2px solid #ff6b6b' : 'none'};
  transition: all 0.3s ease;
  
  &:hover {
    color: #ff6b6b;
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-size: 1rem;
  font-weight: 600;
  color: #333;
`;

const Input = styled.input`
  padding: 0.8rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  
  &:focus {
    outline: none;
    border-color: #ff6b6b;
    box-shadow: 0 0 0 2px rgba(255, 107, 107, 0.1);
  }
`;

const Textarea = styled.textarea`
  padding: 0.8rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  resize: vertical;
  min-height: 100px;
  
  &:focus {
    outline: none;
    border-color: #ff6b6b;
    box-shadow: 0 0 0 2px rgba(255, 107, 107, 0.1);
  }
`;

const Select = styled.select`
  padding: 0.8rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  
  &:focus {
    outline: none;
    border-color: #ff6b6b;
    box-shadow: 0 0 0 2px rgba(255, 107, 107, 0.1);
  }
`;

const FileInput = styled.input`
  padding: 0.8rem;
  border: 1px dashed #ddd;
  border-radius: 4px;
  cursor: pointer;
  background-color: #f9f9f9;
  
  &:hover {
    background-color: #f0f0f0;
  }
`;

const IngredientsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const IngredientItem = styled.div`
  display: flex;
  gap: 0.5rem;
  align-items: center;
`;

const IngredientInput = styled.input`
  flex: 1;
  padding: 0.6rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;
`;

const Button = styled.button`
  padding: 0.8rem 1.5rem;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  ${props => {
    if (props.primary) {
      return `
        background-color: #ff6b6b;
        color: white;
        
        &:hover {
          background-color: #ff5252;
        }
      `;
    } else if (props.secondary) {
      return `
        background-color: #6c757d;
        color: white;
        
        &:hover {
          background-color: #5a6268;
        }
      `;
    } else {
      return `
        background-color: #f8f9fa;
        color: #333;
        border: 1px solid #ddd;
        
        &:hover {
          background-color: #e9ecef;
        }
      `;
    }
  }}
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-top: 1rem;
`;

const ErrorMessage = styled.p`
  color: #dc3545;
  font-size: 0.9rem;
  margin: 0;
`;

const SuccessMessage = styled.p`
  color: #28a745;
  font-size: 0.9rem;
  margin: 0;
`;

const StepItem = styled.div`
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 1rem;
  margin-bottom: 1rem;
`;

const StepHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
`;

const StepNumber = styled.span`
  background-color: #ff6b6b;
  color: white;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: bold;
`;

const TagsInput = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
`;

const Tag = styled.span`
  background-color: #e9ecef;
  padding: 0.4rem 0.8rem;
  border-radius: 20px;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  gap: 0.3rem;
  
  &:hover {
    background-color: #dee2e6;
  }
`;

const RemoveTagButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  color: #6c757d;
  
  &:hover {
    color: #dc3545;
  }
`;

const UploadPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth(); // 获取当前用户
  const [activeTab, setActiveTab] = useState('post'); // 'post' 或 'recipe'
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // 检查用户是否登录
  if (!user) {
    return (
      <UploadContainer>
        <Title>请先登录</Title>
        <p style={{ textAlign: 'center', color: '#666' }}>您需要先登录才能发布内容</p>
        <ButtonGroup>
          <Button primary onClick={() => navigate('/login')}>去登录</Button>
          <Button secondary onClick={() => navigate('/')}>返回首页</Button>
        </ButtonGroup>
      </UploadContainer>
    );
  }

  // 帖子表单数据
  const [postForm, setPostForm] = useState({
    title: '',
    description: '',
    category: '家常菜',
    tags: [],
    newTag: '',
    ingredients: [''],
    cookingSteps: [{ stepNumber: 1, description: '', image: null }],
  });

  // 食谱表单数据
  const [recipeForm, setRecipeForm] = useState({
    title: '',
    description: '',
    category: '家常菜',
    difficulty: '简单',
    prepTime: '',
    cookTime: '',
    servings: '',
    ingredients: [{ name: '', quantity: '' }],
    instructions: [''],
    tags: [],
    newTag: '',
  });

  // 文件状态
  const [files, setFiles] = useState({
    images: [],
    video: null,
  });

  const [recipeImage, setRecipeImage] = useState(null);

  // 处理帖子表单变化
  const handlePostChange = (e) => {
    const { name, value } = e.target;
    setPostForm(prev => ({ ...prev, [name]: value }));
  };

  // 处理食谱表单变化
  const handleRecipeChange = (e) => {
    const { name, value } = e.target;
    setRecipeForm(prev => ({ ...prev, [name]: value }));
  };

  // 处理帖子食材变化
  const handlePostIngredientChange = (index, value) => {
    const newIngredients = [...postForm.ingredients];
    newIngredients[index] = value;
    setPostForm(prev => ({ ...prev, ingredients: newIngredients }));
  };

  // 添加帖子食材
  const addPostIngredient = () => {
    setPostForm(prev => ({
      ...prev,
      ingredients: [...prev.ingredients, '']
    }));
  };

  // 删除帖子食材
  const removePostIngredient = (index) => {
    if (postForm.ingredients.length > 1) {
      const newIngredients = postForm.ingredients.filter((_, i) => i !== index);
      setPostForm(prev => ({ ...prev, ingredients: newIngredients }));
    }
  };

  // 处理帖子烹饪步骤变化
  const handlePostStepChange = (index, field, value) => {
    const newSteps = [...postForm.cookingSteps];
    newSteps[index] = { ...newSteps[index], [field]: value };
    setPostForm(prev => ({ ...prev, cookingSteps: newSteps }));
  };

  // 添加帖子烹饪步骤
  const addPostStep = () => {
    setPostForm(prev => ({
      ...prev,
      cookingSteps: [
        ...prev.cookingSteps,
        { stepNumber: prev.cookingSteps.length + 1, description: '', image: null }
      ]
    }));
  };

  // 删除帖子烹饪步骤
  const removePostStep = (index) => {
    if (postForm.cookingSteps.length > 1) {
      const newSteps = postForm.cookingSteps.filter((_, i) => i !== index);
      // 更新步骤编号
      newSteps.forEach((step, i) => step.stepNumber = i + 1);
      setPostForm(prev => ({ ...prev, cookingSteps: newSteps }));
    }
  };

  // 处理食谱食材变化
  const handleRecipeIngredientChange = (index, field, value) => {
    const newIngredients = [...recipeForm.ingredients];
    newIngredients[index] = { ...newIngredients[index], [field]: value };
    setRecipeForm(prev => ({ ...prev, ingredients: newIngredients }));
  };

  // 添加食谱食材
  const addRecipeIngredient = () => {
    setRecipeForm(prev => ({
      ...prev,
      ingredients: [...prev.ingredients, { name: '', quantity: '' }]
    }));
  };

  // 删除食谱食材
  const removeRecipeIngredient = (index) => {
    if (recipeForm.ingredients.length > 1) {
      const newIngredients = recipeForm.ingredients.filter((_, i) => i !== index);
      setRecipeForm(prev => ({ ...prev, ingredients: newIngredients }));
    }
  };

  // 处理食谱步骤变化
  const handleRecipeInstructionChange = (index, value) => {
    const newInstructions = [...recipeForm.instructions];
    newInstructions[index] = value;
    setRecipeForm(prev => ({ ...prev, instructions: newInstructions }));
  };

  // 添加食谱步骤
  const addRecipeInstruction = () => {
    setRecipeForm(prev => ({
      ...prev,
      instructions: [...prev.instructions, '']
    }));
  };

  // 删除食谱步骤
  const removeRecipeInstruction = (index) => {
    if (recipeForm.instructions.length > 1) {
      const newInstructions = recipeForm.instructions.filter((_, i) => i !== index);
      setRecipeForm(prev => ({ ...prev, instructions: newInstructions }));
    }
  };

  // 处理标签变化
  const handleTagChange = (e, formType) => {
    if (formType === 'post') {
      setPostForm(prev => ({ ...prev, newTag: e.target.value }));
    } else {
      setRecipeForm(prev => ({ ...prev, newTag: e.target.value }));
    }
  };

  // 添加标签
  const addTag = (formType) => {
    if (formType === 'post') {
      if (postForm.newTag.trim() && !postForm.tags.includes(postForm.newTag.trim())) {
        setPostForm(prev => ({
          ...prev,
          tags: [...prev.tags, prev.newTag.trim()],
          newTag: ''
        }));
      }
    } else {
      if (recipeForm.newTag.trim() && !recipeForm.tags.includes(recipeForm.newTag.trim())) {
        setRecipeForm(prev => ({
          ...prev,
          tags: [...prev.tags, prev.newTag.trim()],
          newTag: ''
        }));
      }
    }
  };

  // 移除标签
  const removeTag = (tag, formType) => {
    if (formType === 'post') {
      setPostForm(prev => ({
        ...prev,
        tags: prev.tags.filter(t => t !== tag)
      }));
    } else {
      setRecipeForm(prev => ({
        ...prev,
        tags: prev.tags.filter(t => t !== tag)
      }));
    }
  };

  // 处理文件上传
  const handleFileChange = (e) => {
    const { name, files: selectedFiles } = e.target;

    if (name === 'images') {
      setFiles(prev => ({
        ...prev,
        images: [...prev.images, ...Array.from(selectedFiles)]
      }));
    } else if (name === 'video') {
      setFiles(prev => ({
        ...prev,
        video: selectedFiles[0]
      }));
    }
  };

  // 移除图片
  const removeImage = (index) => {
    setFiles(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  // 处理食谱图片上传
  const handleRecipeImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setRecipeImage(e.target.files[0]);
    }
  };

  // 提交帖子
  const handlePostSubmit = async (e) => {
    e.preventDefault();
    console.log('开始提交帖子...');
    setError('');
    setSuccess('');

    try {
      // 验证表单
      if (!postForm.title.trim()) {
        throw new Error('请输入标题');
      }

      if (!postForm.description.trim()) {
        throw new Error('请输入描述');
      }

      if (files.images.length === 0 && !files.video) {
        throw new Error('请至少上传一张图片或视频');
      }

      console.log('表单验证通过，准备提交数据:', { postData: postForm, filesCount: files.images.length });

      // 准备帖子数据
      const postData = {
        title: postForm.title.trim(),
        description: postForm.description.trim(),
        category: postForm.category,
        tags: postForm.tags,
        ingredients: postForm.ingredients.filter(i => i.trim()),
        cookingSteps: postForm.cookingSteps
          .filter(step => step.description.trim())
          .map(step => ({
            stepNumber: step.stepNumber,
            description: step.description.trim(),
            image: step.image
          }))
      };

      // 上传帖子
      const response = await authService.uploadPost(postData, files);
      setSuccess('帖子上传成功！');

      // 重置表单
      setTimeout(() => {
        navigate(`/posts/${response.post.id}`);
      }, 1500);

    } catch (err) {
      console.error('上传失败:', err);
      console.error('错误响应:', err.response);
      setError(err.response?.data?.message || err.message || '上传失败，请重试');
    }
  };

  // 提交食谱
  const handleRecipeSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      // 验证表单
      if (!recipeForm.title.trim()) {
        throw new Error('请输入标题');
      }

      if (!recipeForm.description.trim()) {
        throw new Error('请输入描述');
      }

      if (!recipeImage) {
        throw new Error('请上传食谱图片');
      }

      if (recipeForm.ingredients.some(ing => !ing.name.trim() || !ing.quantity.trim())) {
        throw new Error('请完善所有食材信息');
      }

      if (recipeForm.instructions.some(inst => !inst.trim())) {
        throw new Error('请完善所有烹饪步骤');
      }

      // 准备食谱数据
      const recipeData = {
        title: recipeForm.title.trim(),
        description: recipeForm.description.trim(),
        category: recipeForm.category,
        difficulty: recipeForm.difficulty,
        prepTime: parseInt(recipeForm.prepTime),
        cookTime: parseInt(recipeForm.cookTime),
        servings: parseInt(recipeForm.servings),
        ingredients: recipeForm.ingredients
          .filter(ing => ing.name.trim() && ing.quantity.trim())
          .map(ing => ({
            name: ing.name.trim(),
            quantity: ing.quantity.trim()
          })),
        instructions: recipeForm.instructions
          .filter(inst => inst.trim())
          .map(inst => inst.trim()),
        tags: recipeForm.tags
      };

      // 上传食谱
      const response = await authService.uploadRecipe(recipeData, recipeImage);
      setSuccess('食谱上传成功！');

      // 重置表单
      setTimeout(() => {
        navigate(`/recipes/${response.recipe.id}`);
      }, 1500);

    } catch (err) {
      setError(err.response?.data?.message || err.message || '上传失败，请重试');
    }
  };

  return (
    <UploadContainer>
      <Title>上传内容</Title>

      <Tabs>
        <Tab active={activeTab === 'post'} onClick={() => setActiveTab('post')}>
          上传美食分享
        </Tab>
        <Tab active={activeTab === 'recipe'} onClick={() => setActiveTab('recipe')}>
          上传食谱
        </Tab>
      </Tabs>

      {error && <ErrorMessage>{error}</ErrorMessage>}
      {success && <SuccessMessage>{success}</SuccessMessage>}

      {activeTab === 'post' ? (
        <Form onSubmit={handlePostSubmit}>
          <InputGroup>
            <Label htmlFor="postTitle">标题</Label>
            <Input
              id="postTitle"
              name="title"
              value={postForm.title}
              onChange={handlePostChange}
              placeholder="请输入标题"
            />
          </InputGroup>

          <InputGroup>
            <Label htmlFor="postDescription">描述</Label>
            <Textarea
              id="postDescription"
              name="description"
              value={postForm.description}
              onChange={handlePostChange}
              placeholder="请输入描述"
            />
          </InputGroup>

          <InputGroup>
            <Label htmlFor="postCategory">分类</Label>
            <Select
              id="postCategory"
              name="category"
              value={postForm.category}
              onChange={handlePostChange}
            >
              <option value="家常菜">家常菜</option>
              <option value="特色菜">特色菜</option>
              <option value="减脂餐">减脂餐</option>
              <option value="甜品">甜品</option>
              <option value="饮品">饮品</option>
              <option value="烘焙">烘焙</option>
              <option value="小吃">小吃</option>
              <option value="其他">其他</option>
            </Select>
          </InputGroup>

          <InputGroup>
            <Label>标签</Label>
            <TagsInput>
              {postForm.tags.map((tag, index) => (
                <Tag key={index}>
                  {tag}
                  <RemoveTagButton onClick={() => removeTag(tag, 'post')}>×</RemoveTagButton>
                </Tag>
              ))}
              <Input
                type="text"
                value={postForm.newTag}
                onChange={(e) => handleTagChange(e, 'post')}
                placeholder="添加标签"
                onKeyPress={(e) => e.key === 'Enter' && addTag('post')}
              />
              <Button onClick={() => addTag('post')}>添加</Button>
            </TagsInput>
          </InputGroup>

          <InputGroup>
            <Label>食材</Label>
            <IngredientsList>
              {postForm.ingredients.map((ingredient, index) => (
                <IngredientItem key={index}>
                  <IngredientInput
                    value={ingredient}
                    onChange={(e) => handlePostIngredientChange(index, e.target.value)}
                    placeholder={`食材 ${index + 1}`}
                  />
                  <Button
                    onClick={() => removePostIngredient(index)}
                    disabled={postForm.ingredients.length <= 1}
                  >
                    删除
                  </Button>
                </IngredientItem>
              ))}
            </IngredientsList>
            <Button onClick={addPostIngredient}>添加食材</Button>
          </InputGroup>

          <InputGroup>
            <Label>烹饪步骤</Label>
            {postForm.cookingSteps.map((step, index) => (
              <StepItem key={index}>
                <StepHeader>
                  <StepNumber>{step.stepNumber}</StepNumber>
                  <Label>步骤 {step.stepNumber}</Label>
                </StepHeader>
                <Textarea
                  value={step.description}
                  onChange={(e) => handlePostStepChange(index, 'description', e.target.value)}
                  placeholder={`请输入步骤 ${step.stepNumber} 的描述`}
                />
                <Button
                  onClick={() => removePostStep(index)}
                  disabled={postForm.cookingSteps.length <= 1}
                >
                  删除步骤
                </Button>
              </StepItem>
            ))}
            <Button onClick={addPostStep}>添加步骤</Button>
          </InputGroup>

          <InputGroup>
            <Label>图片上传</Label>
            <FileInput
              type="file"
              name="images"
              multiple
              accept="image/*"
              onChange={handleFileChange}
            />
            {files.images.length > 0 && (
              <div style={{ marginTop: '1rem' }}>
                <p>已选择 {files.images.length} 张图片</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '0.5rem' }}>
                  {files.images.map((image, index) => (
                    <div key={index} style={{ position: 'relative' }}>
                      <img
                        src={URL.createObjectURL(image)}
                        alt={`预览 ${index + 1}`}
                        style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '4px' }}
                      />
                      <Button
                        onClick={() => removeImage(index)}
                        style={{ position: 'absolute', top: '0', right: '0', padding: '0.2rem 0.4rem', fontSize: '0.8rem' }}
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </InputGroup>

          <InputGroup>
            <Label>视频上传（可选）</Label>
            <FileInput
              type="file"
              name="video"
              accept="video/*"
              onChange={handleFileChange}
            />
            {files.video && (
              <p style={{ marginTop: '0.5rem' }}>已选择视频: {files.video.name}</p>
            )}
          </InputGroup>

          <ButtonGroup>
            <Button type="submit" primary>发布帖子</Button>
            <Button type="button" secondary onClick={() => navigate('/')}>取消</Button>
          </ButtonGroup>
        </Form>
      ) : (
        <Form onSubmit={handleRecipeSubmit}>
          <InputGroup>
            <Label htmlFor="recipeTitle">标题</Label>
            <Input
              id="recipeTitle"
              name="title"
              value={recipeForm.title}
              onChange={handleRecipeChange}
              placeholder="请输入食谱标题"
            />
          </InputGroup>

          <InputGroup>
            <Label htmlFor="recipeDescription">描述</Label>
            <Textarea
              id="recipeDescription"
              name="description"
              value={recipeForm.description}
              onChange={handleRecipeChange}
              placeholder="请输入食谱描述"
            />
          </InputGroup>

          <InputGroup>
            <Label htmlFor="recipeCategory">分类</Label>
            <Select
              id="recipeCategory"
              name="category"
              value={recipeForm.category}
              onChange={handleRecipeChange}
            >
              <option value="家常菜">家常菜</option>
              <option value="特色菜">特色菜</option>
              <option value="减脂餐">减脂餐</option>
              <option value="甜品">甜品</option>
              <option value="饮品">饮品</option>
              <option value="烘焙">烘焙</option>
              <option value="小吃">小吃</option>
              <option value="其他">其他</option>
            </Select>
          </InputGroup>

          <InputGroup>
            <Label htmlFor="recipeDifficulty">难度</Label>
            <Select
              id="recipeDifficulty"
              name="difficulty"
              value={recipeForm.difficulty}
              onChange={handleRecipeChange}
            >
              <option value="简单">简单</option>
              <option value="中等">中等</option>
              <option value="困难">困难</option>
            </Select>
          </InputGroup>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <InputGroup style={{ flex: 1 }}>
              <Label htmlFor="recipePrepTime">准备时间（分钟）</Label>
              <Input
                id="recipePrepTime"
                name="prepTime"
                type="number"
                min="1"
                value={recipeForm.prepTime}
                onChange={handleRecipeChange}
                placeholder="准备时间"
              />
            </InputGroup>

            <InputGroup style={{ flex: 1 }}>
              <Label htmlFor="recipeCookTime">烹饪时间（分钟）</Label>
              <Input
                id="recipeCookTime"
                name="cookTime"
                type="number"
                min="1"
                value={recipeForm.cookTime}
                onChange={handleRecipeChange}
                placeholder="烹饪时间"
              />
            </InputGroup>

            <InputGroup style={{ flex: 1 }}>
              <Label htmlFor="recipeServings">份量</Label>
              <Input
                id="recipeServings"
                name="servings"
                type="number"
                min="1"
                value={recipeForm.servings}
                onChange={handleRecipeChange}
                placeholder="份量"
              />
            </InputGroup>
          </div>

          <InputGroup>
            <Label>标签</Label>
            <TagsInput>
              {recipeForm.tags.map((tag, index) => (
                <Tag key={index}>
                  {tag}
                  <RemoveTagButton onClick={() => removeTag(tag, 'recipe')}>×</RemoveTagButton>
                </Tag>
              ))}
              <Input
                type="text"
                value={recipeForm.newTag}
                onChange={(e) => handleTagChange(e, 'recipe')}
                placeholder="添加标签"
                onKeyPress={(e) => e.key === 'Enter' && addTag('recipe')}
              />
              <Button onClick={() => addTag('recipe')}>添加</Button>
            </TagsInput>
          </InputGroup>

          <InputGroup>
            <Label>食材</Label>
            <IngredientsList>
              {recipeForm.ingredients.map((ingredient, index) => (
                <IngredientItem key={index}>
                  <IngredientInput
                    value={ingredient.name}
                    onChange={(e) => handleRecipeIngredientChange(index, 'name', e.target.value)}
                    placeholder="食材名称"
                  />
                  <IngredientInput
                    value={ingredient.quantity}
                    onChange={(e) => handleRecipeIngredientChange(index, 'quantity', e.target.value)}
                    placeholder="用量"
                  />
                  <Button
                    onClick={() => removeRecipeIngredient(index)}
                    disabled={recipeForm.ingredients.length <= 1}
                  >
                    删除
                  </Button>
                </IngredientItem>
              ))}
            </IngredientsList>
            <Button onClick={addRecipeIngredient}>添加食材</Button>
          </InputGroup>

          <InputGroup>
            <Label>烹饪步骤</Label>
            {recipeForm.instructions.map((instruction, index) => (
              <StepItem key={index}>
                <StepHeader>
                  <StepNumber>{index + 1}</StepNumber>
                  <Label>步骤 {index + 1}</Label>
                </StepHeader>
                <Textarea
                  value={instruction}
                  onChange={(e) => handleRecipeInstructionChange(index, e.target.value)}
                  placeholder={`请输入步骤 ${index + 1} 的详细说明`}
                />
                <Button
                  onClick={() => removeRecipeInstruction(index)}
                  disabled={recipeForm.instructions.length <= 1}
                >
                  删除步骤
                </Button>
              </StepItem>
            ))}
            <Button onClick={addRecipeInstruction}>添加步骤</Button>
          </InputGroup>

          <InputGroup>
            <Label>食谱图片</Label>
            <FileInput
              type="file"
              accept="image/*"
              onChange={handleRecipeImageChange}
            />
            {recipeImage && (
              <div style={{ marginTop: '1rem' }}>
                <p>已选择图片: {recipeImage.name}</p>
                <img
                  src={URL.createObjectURL(recipeImage)}
                  alt="食谱预览"
                  style={{ maxWidth: '200px', borderRadius: '4px' }}
                />
              </div>
            )}
          </InputGroup>

          <ButtonGroup>
            <Button type="submit" primary>发布食谱</Button>
            <Button type="button" secondary onClick={() => navigate('/')}>取消</Button>
          </ButtonGroup>
        </Form>
      )}
    </UploadContainer>
  );
};

export default UploadPage;