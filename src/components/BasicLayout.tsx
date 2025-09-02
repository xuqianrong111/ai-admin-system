import React, { useState } from 'react'
import { Layout, Menu, Button, theme } from 'antd'
import {
  DashboardOutlined,
  BugOutlined,
  FileTextOutlined,
  CodeOutlined,
  ApiOutlined,
  BranchesOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons'
import { useNavigate, useLocation } from 'react-router-dom'

const { Header, Sider, Content } = Layout

const BasicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  
  const {
    token: { colorBgContainer },
  } = theme.useToken()

  const menuItems = [
    {
      key: '/',
      icon: <DashboardOutlined />,
      label: '仪表盘',
    },
    {
      key: '/demo',
      icon: <DashboardOutlined />,
      label: '演示页面',
    },
    {
      key: '/bugs',
      icon: <BugOutlined />,
      label: 'Bug管理',
    },
    {
      key: '/requirements',
      icon: <FileTextOutlined />,
      label: '需求管理',
    },
    {
      key: '/code',
      icon: <CodeOutlined />,
      label: '代码管理',
    },
    {
      key: '/git-config',
      icon: <BranchesOutlined />,
      label: 'Git配置',
    },
    {
      key: '/ai-assistant',
      icon: <ApiOutlined />,
      label: 'AI助手',
    },
  ]

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed}>
        <div style={{ 
          height: 32, 
          margin: 16, 
          background: 'rgba(255, 255, 255, 0.3)',
          borderRadius: 6,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontWeight: 'bold'
        }}>
          {collapsed ? 'AI' : '后管系统'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Header style={{ padding: 0, background: colorBgContainer }}>
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{
              fontSize: 16,
              width: 64,
              height: 64,
            }}
          />
          <span style={{ marginLeft: 16, fontSize: 18, fontWeight: 'bold' }}>
            后管系统
          </span>
        </Header>
        <Content style={{ minHeight: 280 }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  )
}

export default BasicLayout