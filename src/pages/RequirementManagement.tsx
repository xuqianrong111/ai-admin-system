import React, { useState, useEffect } from 'react'
import { Card, Table, Button, Tag, Space, Input, Modal, Form, Select, Progress, Typography, message, Row, Col, Statistic, Badge, Tooltip, Timeline, Divider, DatePicker } from 'antd'
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, EyeOutlined, CheckCircleOutlined, ClockCircleOutlined, RocketOutlined, BulbOutlined, FlagOutlined, UserOutlined, CalendarOutlined, BarChartOutlined } from '@ant-design/icons'
import UniversalAIChat from '@/components/UniversalAIChat'

interface RequirementStats {
  total: number
  pending: number
  inProgress: number
  completed: number
  high: number
  medium: number
  low: number
  thisWeekCompleted: number
  overdue: number
}

// 模拟需求数据
const mockRequirements = [
  {
    id: 1,
    title: '用户登录功能优化',
    description: '优化用户登录流程，支持多种登录方式',
    priority: 'high',
    status: 'in_progress',
    assignee: '张三',
    createdAt: '2024-01-15',
    dueDate: '2024-02-15',
    progress: 60
  },
  {
    id: 2,
    title: '数据导出功能',
    description: '支持Excel和PDF格式的数据导出',
    priority: 'medium',
    status: 'pending',
    assignee: '李四',
    createdAt: '2024-01-20',
    dueDate: '2024-03-01',
    progress: 0
  },
  {
    id: 3,
    title: '移动端适配',
    description: '优化移动端用户体验',
    priority: 'high',
    status: 'completed',
    assignee: '王五',
    createdAt: '2024-01-10',
    dueDate: '2024-01-30',
    progress: 100
  },
  {
    id: 4,
    title: '性能监控系统',
    description: '建立系统性能监控和告警机制',
    priority: 'medium',
    status: 'in_progress',
    assignee: '赵六',
    createdAt: '2024-01-25',
    dueDate: '2024-03-15',
    progress: 30
  },
  {
    id: 5,
    title: '用户权限管理',
    description: '完善用户角色和权限管理系统',
    priority: 'low',
    status: 'pending',
    assignee: '钱七',
    createdAt: '2024-02-01',
    dueDate: '2024-04-01',
    progress: 0
  }
]

const RequirementManagement: React.FC = () => {
  const [requirements, setRequirements] = useState(mockRequirements)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingRequirement, setEditingRequirement] = useState<any>(null)
  const [requirementStats, setRequirementStats] = useState<RequirementStats>({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    high: 0,
    medium: 0,
    low: 0,
    thisWeekCompleted: 0,
    overdue: 0
  })
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterPriority, setFilterPriority] = useState<string>('all')
  const [form] = Form.useForm()

  /**
   * 计算需求统计数据
   */
  const calculateRequirementStats = (reqList: any[]): RequirementStats => {
    const stats: RequirementStats = {
      total: reqList.length,
      pending: 0,
      inProgress: 0,
      completed: 0,
      high: 0,
      medium: 0,
      low: 0,
      thisWeekCompleted: 0,
      overdue: 0
    }
    
    const now = new Date()
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    
    reqList.forEach(req => {
      // 按状态统计
      if (req.status === 'pending') stats.pending++
      else if (req.status === 'in_progress') stats.inProgress++
      else if (req.status === 'completed') stats.completed++
      
      // 按优先级统计
      if (req.priority === 'high') stats.high++
      else if (req.priority === 'medium') stats.medium++
      else if (req.priority === 'low') stats.low++
      
      // 本周完成统计
      if (req.status === 'completed' && new Date(req.updatedAt || req.createdAt) > weekAgo) {
        stats.thisWeekCompleted++
      }
      
      // 逾期统计
      if (req.dueDate && new Date(req.dueDate) < now && req.status !== 'completed') {
        stats.overdue++
      }
    })
    
    return stats
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'red'
      case 'medium': return 'orange'
      case 'low': return 'green'
      default: return 'default'
    }
  }
  
  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return <FlagOutlined />
      case 'medium': return <BulbOutlined />
      case 'low': return <ClockCircleOutlined />
      default: return <BulbOutlined />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'orange'
      case 'in_progress': return 'blue'
      case 'completed': return 'green'
      default: return 'default'
    }
  }
  
  /**
   * 过滤需求列表
   */
  const getFilteredRequirements = () => {
    return requirements.filter(req => {
      const statusMatch = filterStatus === 'all' || req.status === filterStatus
      const priorityMatch = filterPriority === 'all' || req.priority === filterPriority
      return statusMatch && priorityMatch
    })
  }
  
  /**
   * 计算需求进度
   */
  const getProgressPercent = () => {
    if (requirementStats.total === 0) return 0
    return Math.round((requirementStats.completed / requirementStats.total) * 100)
  }
  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: string) => (
        <Tag color={getPriorityColor(priority)} icon={getPriorityIcon(priority)}>
          {priority === 'high' ? '高' :
           priority === 'medium' ? '中' : '低'}
        </Tag>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors = {
          draft: 'gray',
          approved: 'blue',
          'in_progress': 'orange',
          completed: 'green',
        }
        return <Tag color={colors[status as keyof typeof colors]}>{status}</Tag>
      },
    },
    {
      title: '进度',
      dataIndex: 'progress',
      key: 'progress',
      render: (progress: number) => (
        <Progress percent={progress} size="small" />
      ),
    },
    {
      title: '负责人',
      dataIndex: 'assignee',
      key: 'assignee',
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
    },
    {
      title: '操作',
      key: 'action',
      render: () => (
        <Space size="middle">
          <a>查看</a>
          <a>编辑</a>
          <a>删除</a>
        </Space>
      ),
    },
  ]

  const data = [
    {
      key: '1',
      id: 1,
      title: '优化用户界面交互体验',
      priority: 'high',
      status: 'in_progress',
      progress: 60,
      assignee: '产品经理A',
      createdAt: '2024-01-15',
    },
    {
      key: '2',
      id: 2,
      title: '添加数据导出功能',
      priority: 'medium',
      status: 'approved',
      progress: 30,
      assignee: '产品经理B',
      createdAt: '2024-01-14',
    },
    {
      key: '3',
      id: 3,
      title: '移动端适配',
      priority: 'low',
      status: 'draft',
      progress: 0,
      assignee: '产品经理C',
      createdAt: '2024-01-13',
    },
  ]

  // 模拟统计数据更新
  useEffect(() => {
    const stats = calculateRequirementStats(requirements)
    setRequirementStats(stats)
  }, [requirements])

  return (
    <div className="p-6">
      {/* 需求统计卡片 */}
      <Row gutter={16} className="mb-6">
        <Col span={6}>
          <Card>
            <Statistic
              title="总需求数"
              value={requirementStats.total}
              prefix={<RocketOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="待处理"
              value={requirementStats.pending}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="进行中"
              value={requirementStats.inProgress}
              prefix={<RocketOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="已完成"
              value={requirementStats.completed}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 进度和关键指标 */}
      <Row gutter={16} className="mb-6">
        <Col span={12}>
          <Card title="整体进度" extra={<BarChartOutlined />}>
            <Progress 
              percent={getProgressPercent()} 
              status={getProgressPercent() === 100 ? 'success' : 'active'}
              strokeColor={{
                '0%': '#108ee9',
                '100%': '#87d068',
              }}
            />
            <div className="mt-2 text-gray-600">
              已完成 {requirementStats.completed} / {requirementStats.total} 个需求
            </div>
          </Card>
        </Col>
        <Col span={12}>
          <Card title="关键指标">
            <Row gutter={16}>
              <Col span={8}>
                <Statistic
                  title="本周完成"
                  value={requirementStats.thisWeekCompleted}
                  prefix={<CheckCircleOutlined />}
                  valueStyle={{ color: '#52c41a', fontSize: '16px' }}
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="逾期需求"
                  value={requirementStats.overdue}
                  prefix={<CalendarOutlined />}
                  valueStyle={{ color: '#f5222d', fontSize: '16px' }}
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="高优先级"
                  value={requirementStats.high}
                  prefix={<FlagOutlined />}
                  valueStyle={{ color: '#fa541c', fontSize: '16px' }}
                />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      <div className="content-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2>需求管理</h2>
          <Space>
            <Input.Search placeholder="搜索需求" style={{ width: 200 }} />
            <Select
              placeholder="状态筛选"
              style={{ width: 120 }}
              value={filterStatus}
              onChange={setFilterStatus}
            >
              <Select.Option value="all">全部状态</Select.Option>
              <Select.Option value="pending">待处理</Select.Option>
              <Select.Option value="in_progress">进行中</Select.Option>
              <Select.Option value="completed">已完成</Select.Option>
            </Select>
            <Select
              placeholder="优先级筛选"
              style={{ width: 120 }}
              value={filterPriority}
              onChange={setFilterPriority}
            >
              <Select.Option value="all">全部优先级</Select.Option>
              <Select.Option value="high">高</Select.Option>
              <Select.Option value="medium">中</Select.Option>
              <Select.Option value="low">低</Select.Option>
            </Select>
            <Button type="primary" icon={<PlusOutlined />}>
              新建需求
            </Button>
            <Tooltip title="批量操作">
              <Button icon={<EditOutlined />}>
                批量编辑
              </Button>
            </Tooltip>
          </Space>
        </div>
        
        <Table
          columns={columns}
          dataSource={getFilteredRequirements()}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`
          }}
          rowSelection={{
            type: 'checkbox',
            onChange: (selectedRowKeys, selectedRows) => {
              console.log('选中的需求:', selectedRowKeys, selectedRows)
            }
          }}
        />
      </div>
      
      {/* 通用AI对话组件 */}
      <UniversalAIChat currentPage="需求管理" />
    </div>
  )
}

export default RequirementManagement