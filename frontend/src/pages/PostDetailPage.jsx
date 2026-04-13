import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../contexts/AuthContext';
import authService from '../services/authService';
import Layout from '../components/Layout';
import IngredientsList from '../components/IngredientsList';
import CookingSteps from '../components/CookingSteps';

const PageContainer = styled.div`
  padding: 24px 0;
`;

const PostContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  background-color: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 20px rgba(0, 0, 0, 0.05);
`;

const PostHeader = styled.div`
  padding: 24px;
  border-bottom: 1px solid #f0f0f0;
`;

const Title = styled.h1`
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 16px;
  color: #333;
  line-height: 1.3;
`;

const MetaInfo = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 24px;
  font-size: 14px;
  color: #888;
`;

const AuthorInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const Avatar = styled.img`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
`;

const AuthorName = styled(Link)`
  color: #e07a5f;
  font-weight: 600;
  text-decoration: none;
  
  &:hover {
    text-decoration: underline;
  }
`;

const PostActions = styled.div`
  display: flex;
  gap: 16px;
  margin-top: 16px;
`;

const ActionButton = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border: 1px solid #ddd;
  border-radius: 20px;
  background-color: #fff;
  color: #555;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: #f8f8f8;
    border-color: #e07a5f;
    color: #e07a5f;
  }
  
  &.active {
    background-color: #fff5f2;
    border-color: #e07a5f;
    color: #e07a5f;
  }
`;

const PostContent = styled.div`
  padding: 24px;
`;

const Description = styled.div`
  font-size: 18px;
  color: #555;
  line-height: 1.8;
  margin-bottom: 32px;
`;

const ImagesContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
  margin-bottom: 32px;
`;

const PostImage = styled.img`
  width: 100%;
  height: 250px;
  object-fit: cover;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const VideoContainer = styled.div`
  margin-bottom: 32px;
  
  video {
    width: 100%;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
`;

const TagsContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
`;

const Tag = styled.span`
  padding: 4px 12px;
  background-color: #f0f0f0;
  color: #555;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
`;

  // NOTE: PostDetail mock data removed. Page will rely on backend API: authService.getPostById(id)

const PostDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isLiked, setIsLiked] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [favoriteCount, setFavoriteCount] = useState(0);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        const response = await authService.getPostById(id);
        setPost(response.data);
        setLikeCount(response.data.likes.length);
        setFavoriteCount(response.data.favorites.length);
        setIsLiked(user && response.data.likes.includes(user._id));
        setIsFavorited(user && response.data.favorites.includes(user._id));
      } catch (err) {
        console.error('获取帖子详情失败:', err.message || err);
        setError(err.message || '获取帖子失败');
        setPost(null);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id, user]);

  const handleLike = async () => {
    if (!user) {
      // 跳转到登录页
      window.location.href = '/login';
      return;
    }

    try {
      if (isLiked) {
        await authService.unlikePost(id);
        setLikeCount(prev => prev - 1);
      } else {
        await authService.likePost(id);
        setLikeCount(prev => prev + 1);
      }
      setIsLiked(!isLiked);
    } catch (err) {
      console.error('点赞失败:', err);
    }
  };

  const handleFavorite = async () => {
    if (!user) {
      // 跳转到登录页
      window.location.href = '/login';
      return;
    }

    try {
      if (isFavorited) {
        await authService.unfavoritePost(id);
        setFavoriteCount(prev => prev - 1);
      } else {
        await authService.favoritePost(id);
        setFavoriteCount(prev => prev + 1);
      }
      setIsFavorited(!isFavorited);
    } catch (err) {
      console.error('收藏失败:', err);
    }
  };

  if (loading) {
    return (
      <Layout>
        <PageContainer>
          <div style={{ textAlign: 'center', padding: '100px 0' }}>
            <p>加载中...</p>
          </div>
        </PageContainer>
      </Layout>
    );
  }

  if (error || !post) {
    return (
      <Layout>
        <PageContainer>
          <div style={{ textAlign: 'center', padding: '100px 0' }}>
            <p>{error || '帖子不存在'}</p>
            <Link to="/">返回首页</Link>
          </div>
        </PageContainer>
      </Layout>
    );
  }

  return (
    <Layout>
      <PageContainer>
        <PostContainer>
          <PostHeader>
            <Title>{post.title}</Title>
            <MetaInfo>
              <AuthorInfo>
                <Avatar src={post.user.avatar || 'https://via.placeholder.com/150'} alt={post.user.username} />
                <AuthorName to={`/user/${post.user._id}`}>{post.user.username}</AuthorName>
              </AuthorInfo>
              <span>•</span>
              <span>{new Date(post.createdAt).toLocaleDateString()}</span>
              <span>•</span>
              <span>{post.category}</span>
              <span>•</span>
              <span>{post.views} 浏览</span>
            </MetaInfo>
            <PostActions>
              <ActionButton onClick={handleLike} className={isLiked ? 'active' : ''}>
                <span>❤️</span>
                <span>{likeCount}</span>
              </ActionButton>
              <ActionButton onClick={handleFavorite} className={isFavorited ? 'active' : ''}>
                <span>⭐</span>
                <span>{favoriteCount}</span>
              </ActionButton>
              <ActionButton>
                <span>💬</span>
                <span>{post.comments ? post.comments.length : 0}</span>
              </ActionButton>
              <ActionButton>
                <span>🔗</span>
                <span>分享</span>
              </ActionButton>
            </PostActions>
            <TagsContainer>
              {post.tags.map((tag, index) => (
                <Tag key={index}>{tag}</Tag>
              ))}
            </TagsContainer>
          </PostHeader>

          <PostContent>
            <Description>{post.description}</Description>

            {post.images && post.images.length > 0 && (
              <ImagesContainer>
                {post.images.map((image, index) => (
                  <PostImage key={index} src={image.startsWith('http') || image.startsWith('/') ? image : `http://localhost:5000/${image}`} alt={`${post.title} - ${index + 1}`} />
                ))}
              </ImagesContainer>
            )}

            {post.video && (
              <VideoContainer>
                <video controls>
                  <source src={post.video} type="video/mp4" />
                  您的浏览器不支持视频播放。
                </video>
              </VideoContainer>
            )}

            <IngredientsList ingredients={post.ingredients} />
            <CookingSteps steps={post.cookingSteps} />
          </PostContent>
        </PostContainer>
      </PageContainer>
    </Layout>
  );
};

export default PostDetailPage;