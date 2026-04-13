import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';

const DashboardContainer = styled.div`
  display: flex;
  min-height: 100vh;
  background-color: #f5f5f5;
`;

const Sidebar = styled.div`
  width: 250px;
  background-color: #333;
  color: white;
  padding: 20px;
  display: flex;
  flex-direction: column;
  height: 100vh;
  position: fixed;
`;

const Logo = styled.h1`
  margin-bottom: 30px;
  color: #ff6b6b;
  font-size: 24px;
`;

const MenuItem = styled.div`
  padding: 12px 15px;
  margin-bottom: 8px;
  border-radius: 5px;
  cursor: pointer;
  transition: background-color 0.2s;
  
  &:hover {
    background-color: #555;
  }
  
  &.active {
    background-color: #ff6b6b;
  }
`;

const MainContent = styled.div`
  flex: 1;
  margin-left: 250px;
  padding: 20px;
`;

const Header = styled.div`
  background-color: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Title = styled.h2`
  margin: 0;
  color: #333;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
`;

const StatCard = styled.div`
  background-color: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  text-align: center;
`;

const StatNumber = styled.div`
  font-size: 36px;
  font-weight: bold;
  margin-bottom: 10px;
`;

const StatLabel = styled.div`
  color: #666;
`;

const ContentSection = styled.div`
  background-color: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  
  th, td {
    padding: 12px 15px;
    text-align: left;
    border-bottom: 1px solid #eee;
  }
  
  th {
    background-color: #f9f9f9;
    font-weight: bold;
  }
`;

const Button = styled.button`
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  margin-right: 5px;
  
  ${props => props.primary && `
    background-color: #4CAF50;
    color: white;
  `}
  
  ${props => props.danger && `
    background-color: #f44336;
    color: white;
  `}
  
  ${props => props.warning && `
    background-color: #ff9800;
    color: white;
  `}
`;

const Pagination = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 20px;
  
  button {
    padding: 8px 12px;
    margin: 0 5px;
    border: 1px solid #ddd;
    background-color: white;
    cursor: pointer;
    
    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    
    &.active {
      background-color: #ff6b6b;
      color: white;
      border-color: #ff6b6b;
    }
  }
`;

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [pendingPosts, setPendingPosts] = useState([]);
  const [pendingRecipes, setPendingRecipes] = useState([]);
  const [reports, setReports] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    // 检查用户是否是管理员
    const checkAdmin = async () => {
      try {
        const user = await authService.getCurrentUser();
        if (!user || user.role !== 'admin') {
          navigate('/');
        } else {
          loadDashboardData();
        }
      } catch (error) {
        navigate('/login');
      }
    };

    checkAdmin();
  }, []);

  const loadDashboardData = async () => {
    try {
      // 获取仪表盘统计数据
      const dashboardStats = await authService.getDashboardStats();
      setStats(dashboardStats);

      // 根据当前标签加载对应数据
      await loadTabData();
    } catch (error) {
      console.error('加载仪表盘数据失败:', error);
    }
  };

  const loadTabData = async (page = 1) => {
    try {
      switch (activeTab) {
        case 'users':
          const usersData = await authService.getAllUsers({ page, limit: 10 });
          setUsers(usersData.users);
          setTotalPages(usersData.pages);
          setCurrentPage(usersData.page);
          break;

        case 'pendingPosts':
          const postsData = await authService.getPendingPosts({ page, limit: 10 });
          setPendingPosts(postsData.posts);
          setTotalPages(postsData.pages);
          setCurrentPage(postsData.page);
          break;

        case 'pendingRecipes':
          const recipesData = await authService.getPendingRecipes({ page, limit: 10 });
          setPendingRecipes(recipesData.recipes);
          setTotalPages(recipesData.pages);
          setCurrentPage(recipesData.page);
          break;

        case 'reports':
          const reportsData = await authService.getAllReports({ page, limit: 10 });
          setReports(reportsData.reports);
          setTotalPages(reportsData.pages);
          setCurrentPage(reportsData.page);
          break;

        default:
          break;
      }
    } catch (error) {
      console.error('加载标签数据失败:', error);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setCurrentPage(1);
    loadTabData(1);
  };

  const handlePageChange = (page) => {
    loadTabData(page);
  };

  const handleUpdateUserRole = async (id, role) => {
    try {
      await authService.updateUserRole(id, role === 'admin' ? 'user' : 'admin');
      loadTabData(currentPage);
    } catch (error) {
      console.error('更新用户角色失败:', error);
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('确定要删除这个用户吗？此操作不可恢复。')) {
      try {
        await authService.deleteUser(id);
        loadTabData(currentPage);
      } catch (error) {
        console.error('删除用户失败:', error);
      }
    }
  };

  const handleApprovePost = async (id) => {
    try {
      await authService.approvePost(id);
      loadTabData(currentPage);
    } catch (error) {
      console.error('审核通过帖子失败:', error);
    }
  };

  const handleRejectPost = async (id) => {
    const reason = prompt('请输入拒绝原因:');
    if (reason) {
      try {
        await authService.rejectPost(id, reason);
        loadTabData(currentPage);
      } catch (error) {
        console.error('拒绝帖子失败:', error);
      }
    }
  };

  const handleApproveRecipe = async (id) => {
    try {
      await authService.approveRecipe(id);
      loadTabData(currentPage);
    } catch (error) {
      console.error('审核通过食谱失败:', error);
    }
  };

  const handleRejectRecipe = async (id) => {
    const reason = prompt('请输入拒绝原因:');
    if (reason) {
      try {
        await authService.rejectRecipe(id, reason);
        loadTabData(currentPage);
      } catch (error) {
        console.error('拒绝食谱失败:', error);
      }
    }
  };

  const handleResolveReport = async (id, status) => {
    const resolution = prompt('请输入处理结果:');
    if (resolution) {
      try {
        await authService.resolveReport(id, status, resolution);
        loadTabData(currentPage);
      } catch (error) {
        console.error('处理举报失败:', error);
      }
    }
  };

  const renderStats = () => {
    if (!stats) return null;

    return (
      <StatsGrid>
        <StatCard>
          <StatNumber>{stats.posts.total}</StatNumber>
          <StatLabel>总帖子数</StatLabel>
        </StatCard>
        <StatCard>
          <StatNumber>{stats.posts.pending}</StatNumber>
          <StatLabel>待审核帖子</StatLabel>
        </StatCard>
        <StatCard>
          <StatNumber>{stats.recipes.total}</StatNumber>
          <StatLabel>总食谱数</StatLabel>
        </StatCard>
        <StatCard>
          <StatNumber>{stats.recipes.pending}</StatNumber>
          <StatLabel>待审核食谱</StatLabel>
        </StatCard>
        <StatCard>
          <StatNumber>{stats.users.total}</StatNumber>
          <StatLabel>总用户数</StatLabel>
        </StatCard>
        <StatCard>
          <StatNumber>{stats.reports.total}</StatNumber>
          <StatLabel>总举报数</StatLabel>
        </StatCard>
      </StatsGrid>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderStats();

      case 'users':
        return (
          <ContentSection>
            <h3>用户管理</h3>
            <Table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>用户名</th>
                  <th>邮箱</th>
                  <th>角色</th>
                  <th>注册时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td>{user.id}</td>
                    <td>{user.username}</td>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                    <td>{user.createdAt ? new Date(user.createdAt).toLocaleString() : '未知'}</td>
                    <td>
                      <Button
                        primary
                        onClick={() => handleUpdateUserRole(user.id, user.role)}
                      >
                        切换角色
                      </Button>
                      <Button
                        danger
                        onClick={() => handleDeleteUser(user.id)}
                      >
                        删除
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
            <Pagination>
              <button
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
              >
                上一页
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  className={currentPage === page ? 'active' : ''}
                  onClick={() => handlePageChange(page)}
                >
                  {page}
                </button>
              ))}
              <button
                disabled={currentPage === totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
              >
                下一页
              </button>
            </Pagination>
          </ContentSection>
        );

      case 'pendingPosts':
        return (
          <ContentSection>
            <h3>待审核帖子</h3>
            <Table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>标题</th>
                  <th>作者</th>
                  <th>创建时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {pendingPosts.map(post => (
                  <tr key={post.id}>
                    <td>{post.id}</td>
                    <td>{post.title}</td>
                    <td>{post.user?.username || '未知'}</td>
                    <td>{post.createdAt ? new Date(post.createdAt).toLocaleString() : '未知'}</td>
                    <td>
                      <Button primary onClick={() => handleApprovePost(post.id)}>
                        通过
                      </Button>
                      <Button danger onClick={() => handleRejectPost(post.id)}>
                        拒绝
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
            <Pagination>
              <button
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
              >
                上一页
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  className={currentPage === page ? 'active' : ''}
                  onClick={() => handlePageChange(page)}
                >
                  {page}
                </button>
              ))}
              <button
                disabled={currentPage === totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
              >
                下一页
              </button>
            </Pagination>
          </ContentSection>
        );

      case 'pendingRecipes':
        return (
          <ContentSection>
            <h3>待审核食谱</h3>
            <Table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>标题</th>
                  <th>作者</th>
                  <th>创建时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {pendingRecipes.map(recipe => (
                  <tr key={recipe.id}>
                    <td>{recipe.id}</td>
                    <td>{recipe.title}</td>
                    <td>{recipe.user?.username || '未知'}</td>
                    <td>{recipe.createdAt ? new Date(recipe.createdAt).toLocaleString() : '未知'}</td>
                    <td>
                      <Button primary onClick={() => handleApproveRecipe(recipe.id)}>
                        通过
                      </Button>
                      <Button danger onClick={() => handleRejectRecipe(recipe.id)}>
                        拒绝
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
            <Pagination>
              <button
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
              >
                上一页
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  className={currentPage === page ? 'active' : ''}
                  onClick={() => handlePageChange(page)}
                >
                  {page}
                </button>
              ))}
              <button
                disabled={currentPage === totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
              >
                下一页
              </button>
            </Pagination>
          </ContentSection>
        );

      case 'reports':
        return (
          <ContentSection>
            <h3>举报管理</h3>
            <Table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>举报类型</th>
                  <th>举报者</th>
                  <th>被举报内容</th>
                  <th>状态</th>
                  <th>创建时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {reports.map(report => (
                  <tr key={report.id}>
                    <td>{report.id}</td>
                    <td>{report.type}</td>
                    <td>{report.reporter?.username || '未知'}</td>
                    <td>
                      {report.reportedPost ? '帖子' :
                        report.reportedRecipe ? '食谱' :
                          report.reportedComment ? '评论' : '用户'}
                    </td>
                    <td>{report.status}</td>
                    <td>{report.createdAt ? new Date(report.createdAt).toLocaleString() : '未知'}</td>
                    <td>
                      {report.status === 'pending' && (
                        <>
                          <Button primary onClick={() => handleResolveReport(report.id, 'resolved')}>
                            解决
                          </Button>
                          <Button warning onClick={() => handleResolveReport(report.id, 'dismissed')}>
                            驳回
                          </Button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
            <Pagination>
              <button
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
              >
                上一页
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  className={currentPage === page ? 'active' : ''}
                  onClick={() => handlePageChange(page)}
                >
                  {page}
                </button>
              ))}
              <button
                disabled={currentPage === totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
              >
                下一页
              </button>
            </Pagination>
          </ContentSection>
        );

      default:
        return null;
    }
  };

  return (
    <DashboardContainer>
      <Sidebar>
        <Logo>Admin Dashboard</Logo>
        <MenuItem
          className={activeTab === 'dashboard' ? 'active' : ''}
          onClick={() => handleTabChange('dashboard')}
        >
          仪表盘
        </MenuItem>
        <MenuItem
          className={activeTab === 'users' ? 'active' : ''}
          onClick={() => handleTabChange('users')}
        >
          用户管理
        </MenuItem>
        <MenuItem
          className={activeTab === 'pendingPosts' ? 'active' : ''}
          onClick={() => handleTabChange('pendingPosts')}
        >
          待审核帖子
        </MenuItem>
        <MenuItem
          className={activeTab === 'pendingRecipes' ? 'active' : ''}
          onClick={() => handleTabChange('pendingRecipes')}
        >
          待审核食谱
        </MenuItem>
        <MenuItem
          className={activeTab === 'reports' ? 'active' : ''}
          onClick={() => handleTabChange('reports')}
        >
          举报管理
        </MenuItem>
      </Sidebar>
      <MainContent>
        <Header>
          <Title>
            {activeTab === 'dashboard' && '仪表盘'}
            {activeTab === 'users' && '用户管理'}
            {activeTab === 'pendingPosts' && '待审核帖子'}
            {activeTab === 'pendingRecipes' && '待审核食谱'}
            {activeTab === 'reports' && '举报管理'}
          </Title>
        </Header>
        {renderContent()}
      </MainContent>
    </DashboardContainer>
  );
};

export default AdminDashboard;