import React, { createContext, useState, useContext, useEffect } from 'react';
import { login, register, getUserProfile, updateUserProfile } from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // 从localStorage加载用户信息
    const loadUser = async () => {
      try {
        const token = localStorage.getItem('token');
        if (token) {
          const userData = await getUserProfile();
          setUser(userData);
        }
      } catch (err) {
        console.error('Failed to load user:', err);
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  const handleLogin = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await login(email, password);
      localStorage.setItem('token', response.token);
      // 修复：后端直接返回用户信息，不是嵌套在user字段中
      setUser({
        id: response.id,
        username: response.username,
        email: response.email,
        avatar: response.avatar,
        role: response.role
      });
      return response;
    } catch (err) {
      // 修复：后端返回的错误信息在msg字段，不是message字段
      setError(err.response?.data?.msg || '登录失败');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (username, email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await register(username, email, password);
      localStorage.setItem('token', response.token);
      // 修复：后端直接返回用户信息，不是嵌套在user字段中
      setUser({
        id: response.id,
        username: response.username,
        email: response.email,
        avatar: response.avatar,
        role: response.role
      });
      return response;
    } catch (err) {
      // 修复：后端返回的错误信息在msg字段，不是message字段
      setError(err.response?.data?.msg || '注册失败');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const updateProfile = async (profileData) => {
    try {
      const updatedUser = await updateUserProfile(profileData);
      setUser(updatedUser);
      return updatedUser;
    } catch (err) {
      setError(err.response?.data?.message || '更新失败');
      throw err;
    }
  };

  const value = {
    user,
    loading,
    error,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
    updateProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};