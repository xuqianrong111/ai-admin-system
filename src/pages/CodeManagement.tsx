import React from 'react'
import { Card, Table, Button, Tag, Space, Input } from 'antd'
import { CodeOutlined, SearchOutlined, PlusOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons'
import UniversalAIChat from '@/components/UniversalAIChat'

const CodeManagement: React.FC = () => {
  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '文件路径',
      dataIndex: 'filePath',
      key: 'filePath',
      ellipsis: true,
    },
    {
      title: '修改类型',
      dataIndex: 'changeType',
      key: 'changeType',
      render: (type: string) => {
        const colors = {
          add: 'green',
          modify: 'blue',
          delete: 'red',
        }
        return <Tag color={colors[type as keyof typeof colors]}>{type}</Tag>
      },
    },
    {
      title: '审核状态',
      dataIndex: 'reviewStatus',
      key: 'reviewStatus',
      render: (status: string) => {
        const colors = {
          pending: 'orange',
          approved: 'green',
          rejected: 'red',
        }
        const icons = {
          pending: '',
          approved: <CheckOutlined />,
          rejected: <CloseOutlined />,
        }
        return (
          <Tag color={colors[status as keyof typeof colors]} icon={icons[status as keyof typeof icons]}>
            {status}
          </Tag>
        )
      },
    },
    {
      title: '作者',
      dataIndex: 'author',
      key: 'author',
    },
    {
      title: '提交时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
    },
    {
      title: '操作',
      key: 'action',
      render: () => (
        <Space size="middle">
          <a>查看代码</a>
          <a>审核</a>
          <a>提交</a>
        </Space>
      ),
    },
  ]

  const data = [
    {
      key: '1',
      id: 1,
      filePath: 'src/components/Button/index.tsx',
      changeType: 'modify',
      reviewStatus: 'pending',
      author: '张三',
      createdAt: '2024-01-15',
    },
    {
      key: '2',
      id: 2,
      filePath: 'src/pages/Dashboard/index.tsx',
      changeType: 'add',
      reviewStatus: 'approved',
      author: '李四',
      createdAt: '2024-01-14',
    },
    {
      key: '3',
      id: 3,
      filePath: 'src/utils/api.ts',
      changeType: 'delete',
      reviewStatus: 'rejected',
      author: '王五',
      createdAt: '2024-01-13',
    },
  ]

  return (
    <div className="page-content">
      <div className="content-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2>代码管理</h2>
          <Space>
            <Input.Search placeholder="搜索文件" style={{ width: 200 }} />
            <Button type="primary" icon={<PlusOutlined />}>
              新建修改
            </Button>
          </Space>
        </div>
        
        <Table
          columns={columns}
          dataSource={data}
          pagination={{
            total: 25,
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
          }}
        />
      </div>
      
      {/* 通用AI对话组件 */}
      <UniversalAIChat currentPage="代码管理" />
    </div>
  )
}

export default CodeManagement