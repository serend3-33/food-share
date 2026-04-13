import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import styled from 'styled-components';
import Layout from '../components/Layout';

const SettingsContainer = styled.div`
  display: flex;
  justify-content: center;
  min-height: 70vh;
  padding: 20px;
`;

const SettingsCard = styled.div`
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 15px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 100%;
  max-width: 600px;
`;

const SettingsTitle = styled.h2`
  text-align: center;
  color: #333;
  margin-bottom: 30px;
  font-size: 28px;
`;

const SettingSection = styled.div`
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #eee;
`;

const SectionTitle = styled.h3`
  color: #555;
  margin-bottom: 15px;
  font-size: 20px;
`;

const SettingItem = styled.div`
  margin-bottom: 15px;
`;

const SettingLabel = styled.div`
  font-weight: bold;
  color: #666;
  margin-bottom: 5px;
`;

const SettingValue = styled.div`
  color: #333;
  padding: 10px;
  background-color: #f5f5f5;
  border-radius: 4px;
`;

const SettingButton = styled.button`
  background-color: #ff6b6b;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.3s;

  &:hover {
    background-color: #ff5252;
  }
`;

const SettingsPage = () => {
  const { user } = useAuth();

  if (!user) {
    return (
      <Layout>
        <SettingsContainer>
          <SettingsCard>
            <SettingsTitle>请先登录</SettingsTitle>
          </SettingsCard>
        </SettingsContainer>
      </Layout>
    );
  }

  return (
    <Layout>
      <SettingsContainer>
        <SettingsCard>
          <SettingsTitle>⚙️ 设置</SettingsTitle>

          <SettingSection>
            <SectionTitle>📱 账户设置</SectionTitle>
            <SettingItem>
              <SettingLabel>用户名</SettingLabel>
              <SettingValue>{user.username}</SettingValue>
            </SettingItem>
            <SettingItem>
              <SettingLabel>邮箱</SettingLabel>
              <SettingValue>{user.email}</SettingValue>
            </SettingItem>
            <SettingItem>
              <SettingLabel>角色</SettingLabel>
              <SettingValue>{user.role === 'admin' ? '管理员' : '普通用户'}</SettingValue>
            </SettingItem>
          </SettingSection>

          <SettingSection>
            <SectionTitle>🔒 安全设置</SectionTitle>
            <SettingItem>
              <SettingLabel>密码</SettingLabel>
              <SettingValue>••••••••</SettingValue>
              <SettingButton style={{ marginTop: '10px' }}>修改密码</SettingButton>
            </SettingItem>
          </SettingSection>

          <SettingSection>
            <SectionTitle>🎨 个性化设置</SectionTitle>
            <SettingItem>
              <SettingLabel>头像</SettingLabel>
              <SettingValue>暂未设置</SettingValue>
              <SettingButton style={{ marginTop: '10px' }}>上传头像</SettingButton>
            </SettingItem>
            <SettingItem>
              <SettingLabel>个人简介</SettingLabel>
              <SettingValue>暂未设置</SettingValue>
              <SettingButton style={{ marginTop: '10px' }}>编辑简介</SettingButton>
            </SettingItem>
          </SettingSection>
        </SettingsCard>
      </SettingsContainer>
    </Layout>
  );
};

export default SettingsPage;