import React from 'react'
import { Card, Table, Button, Tag, Space, Input, Progress } from 'antd'
import { FileTextOutlined, SearchOutlined, PlusOutlined } from '@ant-design/icons'
import UniversalAIChat from '@/components/UniversalAIChat'

const RequirementManagement: React.FC = () => {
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
      render: (priority: string) => {
        const colors = {
          high: 'red',
          medium: 'orange',
          low: 'green',
        }
        return <Tag color={colors[priority as keyof typeof colors]}>{priority}</Tag>
      },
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

  return (
    <div className="page-content">
      <div className="content-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2>需求管理</h2>
          <Space>
            <Input.Search placeholder="搜索需求" style={{ width: 200 }} />
            <Button type="primary" icon={<PlusOutlined />}>
              新建需求
            </Button>
          </Space>
        </div>
        
        <Table
          columns={columns}
          dataSource={data}
          pagination={{
            total: 30,
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
          }}
        />
      </div>
      
      {/* 通用AI对话组件 */}
      <UniversalAIChat currentPage="需求管理" />
    </div>
  )
}

export default RequirementManagement