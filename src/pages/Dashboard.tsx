import React from 'react'
import { Card, Row, Col, Statistic, Button, Space } from 'antd'
import { BugOutlined, FileTextOutlined, CodeOutlined, ApiOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import UniversalAIChat from '@/components/UniversalAIChat'

const Dashboard: React.FC = () => {
  const navigate = useNavigate()

  /**
   * 处理快速开始按钮点击事件
   * @param path 要跳转的路径
   */
  const handleQuickStart = (path: string) => {
    navigate(path)
  }

  return (
    <div className="page-content">
      <div className="content-card">
        <h2>后管系统 - 仪表盘</h2>
        <p>欢迎使用后管系统，通过智能化手段提升开发效率</p>
        
        <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
          <Col span={6}>
            <Card>
              <Statistic
                title="待处理Bug"
                value={12}
                prefix={<BugOutlined />}
                valueStyle={{ color: '#ff4d4f' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="进行中需求"
                value={8}
                prefix={<FileTextOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="待审核代码"
                value={5}
                prefix={<CodeOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="AI助手使用次数"
                value={156}
                prefix={<ApiOutlined />}
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
        </Row>

        <div style={{ marginTop: 32 }}>
          <h3>快速开始</h3>
          <Space size="large">
            <Button 
              type="primary" 
              icon={<BugOutlined />}
              onClick={() => handleQuickStart('/bugs')}
            >
              提交Bug
            </Button>
            <Button 
              icon={<FileTextOutlined />}
              onClick={() => handleQuickStart('/requirements')}
            >
              创建需求
            </Button>
            <Button 
              icon={<CodeOutlined />}
              onClick={() => handleQuickStart('/code')}
            >
              代码修改
            </Button>
            <Button 
              icon={<ApiOutlined />}
              onClick={() => handleQuickStart('/ai-assistant')}
            >
              AI助手
            </Button>
          </Space>
        </div>
      </div>
      
      {/* 通用AI对话组件 */}
      <UniversalAIChat currentPage="仪表盘" />
    </div>
  )
}

export default Dashboard