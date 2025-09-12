import React, { useState, useEffect } from 'react'
import { Card, Row, Col, Statistic, Button, Space, Alert, Timeline, Progress, Divider } from 'antd'
import { BugOutlined, FileTextOutlined, CodeOutlined, ApiOutlined, TrophyOutlined, ClockCircleOutlined, CheckCircleOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import UniversalAIChat from '@/components/UniversalAIChat'
import { getBugReports } from '@/services/bugService'

interface DashboardStats {
  totalBugs: number
  openBugs: number
  inProgressRequirements: number
  pendingCodeReviews: number
  aiUsageCount: number
  todayActivity: number
  weeklyProgress: number
}

const Dashboard: React.FC = () => {
  const navigate = useNavigate()
  const [stats, setStats] = useState<DashboardStats>({
    totalBugs: 0,
    openBugs: 0,
    inProgressRequirements: 8,
    pendingCodeReviews: 5,
    aiUsageCount: 156,
    todayActivity: 12,
    weeklyProgress: 75
  })
  const [loading, setLoading] = useState(true)
  const [recentActivities, setRecentActivities] = useState<any[]>([])

  /**
   * 加载仪表盘数据
   */
  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      // 获取Bug统计数据
      const bugReports = await getBugReports()
      const openBugs = bugReports.filter(bug => bug.status === 'open').length
      
      // 模拟其他数据获取
      const mockStats: DashboardStats = {
        totalBugs: bugReports.length,
        openBugs: openBugs,
        inProgressRequirements: 8,
        pendingCodeReviews: 5,
        aiUsageCount: 156 + Math.floor(Math.random() * 10),
        todayActivity: 12 + Math.floor(Math.random() * 5),
        weeklyProgress: 75 + Math.floor(Math.random() * 20)
      }
      
      setStats(mockStats)
      
      // 模拟最近活动数据
      const activities = [
        { time: '10分钟前', action: 'AI助手生成了新的Bug报告', type: 'bug' },
        { time: '30分钟前', action: '完成了代码审核任务', type: 'code' },
        { time: '1小时前', action: '创建了新的产品需求', type: 'requirement' },
        { time: '2小时前', action: 'Git代码拉取成功', type: 'git' }
      ]
      setRecentActivities(activities)
      
    } catch (error) {
      console.error('加载仪表盘数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboardData()
    
    // 设置定时刷新
    const interval = setInterval(loadDashboardData, 30000) // 30秒刷新一次
    return () => clearInterval(interval)
  }, [])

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
        
        {/* 系统状态提醒 */}
        {stats.openBugs > 10 && (
          <Alert
            message="系统提醒"
            description={`当前有 ${stats.openBugs} 个待处理Bug，建议及时处理以保证系统稳定性。`}
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}
        
        {/* 核心统计数据 */}
        <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
          <Col span={6}>
            <Card loading={loading}>
              <Statistic
                title="待处理Bug"
                value={stats.openBugs}
                suffix={`/ ${stats.totalBugs}`}
                prefix={<BugOutlined />}
                valueStyle={{ color: stats.openBugs > 10 ? '#ff4d4f' : '#52c41a' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card loading={loading}>
              <Statistic
                title="进行中需求"
                value={stats.inProgressRequirements}
                prefix={<FileTextOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card loading={loading}>
              <Statistic
                title="待审核代码"
                value={stats.pendingCodeReviews}
                prefix={<CodeOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card loading={loading}>
              <Statistic
                title="AI助手使用次数"
                value={stats.aiUsageCount}
                prefix={<ApiOutlined />}
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
        </Row>
        
        {/* 今日活动和周进度 */}
        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col span={12}>
            <Card title="今日活动" loading={loading}>
              <Statistic
                title="今日处理任务"
                value={stats.todayActivity}
                prefix={<TrophyOutlined />}
                suffix="个"
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col span={12}>
            <Card title="本周进度" loading={loading}>
              <div style={{ marginBottom: 16 }}>
                <Progress 
                  percent={stats.weeklyProgress} 
                  status={stats.weeklyProgress >= 80 ? 'success' : 'active'}
                  strokeColor={{
                    '0%': '#108ee9',
                    '100%': '#87d068',
                  }}
                />
              </div>
              <p style={{ margin: 0, color: '#666' }}>本周目标完成度</p>
            </Card>
          </Col>
        </Row>

        {/* 最近活动和快速操作 */}
        <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
          <Col span={12}>
            <Card title="最近活动" loading={loading}>
              <Timeline
                items={recentActivities.map((activity, index) => ({
                  key: index,
                  dot: activity.type === 'bug' ? <BugOutlined style={{ color: '#ff4d4f' }} /> :
                       activity.type === 'code' ? <CodeOutlined style={{ color: '#52c41a' }} /> :
                       activity.type === 'requirement' ? <FileTextOutlined style={{ color: '#1890ff' }} /> :
                       <ApiOutlined style={{ color: '#722ed1' }} />,
                  children: (
                    <div>
                      <p style={{ margin: 0, fontWeight: 500 }}>{activity.action}</p>
                      <p style={{ margin: 0, color: '#999', fontSize: '12px' }}>{activity.time}</p>
                    </div>
                  )
                }))}
              />
            </Card>
          </Col>
          <Col span={12}>
            <Card title="快速操作">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <Button 
                  type="primary" 
                  icon={<BugOutlined />}
                  size="large"
                  block
                  onClick={() => handleQuickStart('/bug-management')}
                >
                  Bug管理 - 查看和处理系统Bug
                </Button>
                <Button 
                  icon={<FileTextOutlined />}
                  size="large"
                  block
                  onClick={() => handleQuickStart('/requirement-management')}
                >
                  需求管理 - 跟踪产品需求进度
                </Button>
                <Button 
                  icon={<CodeOutlined />}
                  size="large"
                  block
                  onClick={() => handleQuickStart('/code-management')}
                >
                  代码管理 - 审核和管理代码
                </Button>
                <Button 
                  icon={<ApiOutlined />}
                  size="large"
                  block
                  onClick={() => handleQuickStart('/ai-assistant')}
                >
                  AI助手 - 智能辅助开发
                </Button>
              </div>
            </Card>
          </Col>
        </Row>
        
        <Divider style={{ margin: '32px 0' }} />
      </div>
      
      {/* 通用AI对话组件 */}
      <UniversalAIChat currentPage="仪表盘" />
    </div>
  )
}

export default Dashboard