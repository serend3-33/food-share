import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import styled from 'styled-components';
import Layout from '../components/Layout';

const ProfileContainer = styled.div`
  display: flex;
  justify-content: center;
  min-height: 70vh;
  padding: 20px;
`;

const ProfileCard = styled.div`
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 15px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 100%;
  max-width: 600px;
`;

const ProfileTitle = styled.h2`
  text-align: center;
  color: #333;
  margin-bottom: 30px;
  font-size: 28px;
`;

const ProfileInfo = styled.div`
  margin-bottom: 20px;
`;

const ProfileLabel = styled.div`
  font-weight: bold;
  color: #555;
  margin-bottom: 5px;
`;

const ProfileValue = styled.div`
  color: #333;
  padding: 10px;
  background-color: #f5f5f5;
  border-radius: 4px;
  margin-bottom: 15px;
`;

const RoleBadge = styled.span`
  display: inline-block;
  padding: 5px 10px;
  border-radius: 15px;
  font-size: 14px;
  font-weight: bold;
  background-color: ${props => props.isAdmin ? '#4CAF50' : '#2196F3'};
  color: white;
  margin-left: 10px;
`;

const ProfilePage = () => {
  const { user } = useAuth();

  if (!user) {
    return (
      <Layout>
        <ProfileContainer>
          <ProfileCard>
            <ProfileTitle>请先登录</ProfileTitle>
          </ProfileCard>
        </ProfileContainer>
      </Layout>
    );
  }

  return (
    <Layout>
      <ProfileContainer>
        <ProfileCard>
          <ProfileTitle>
            个人主页
            <RoleBadge isAdmin={user.role === 'admin'}>
              {user.role === 'admin' ? '管理员' : '普通用户'}
            </RoleBadge>
          </ProfileTitle>

          <ProfileInfo>
            <ProfileLabel>用户名</ProfileLabel>
            <ProfileValue>{user.username}</ProfileValue>
          </ProfileInfo>

          <ProfileInfo>
            <ProfileLabel>邮箱</ProfileLabel>
            <ProfileValue>{user.email}</ProfileValue>
          </ProfileInfo>

          <ProfileInfo>
            <ProfileLabel>角色</ProfileLabel>
            <ProfileValue>{user.role === 'admin' ? '管理员' : '普通用户'}</ProfileValue>
          </ProfileInfo>

          <ProfileInfo>
            <ProfileLabel>ID</ProfileLabel>
            <ProfileValue>{user.id}</ProfileValue>
          </ProfileInfo>
        </ProfileCard>
      </ProfileContainer>
    </Layout>
  );
};

export default ProfilePage;