import React, { useState } from 'react'
import { Card, Button, Input, Form, Table, Tag, Space, Progress, Alert } from 'antd'
import { UserOutlined, MailOutlined, PhoneOutlined, SearchOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import UniversalAIChat from '@/components/UniversalAIChat'

const DemoPage: React.FC = () => {
  const [form] = Form.useForm()
  const [data, setData] = useState([
    {
      key: '1',
      name: '张三',
      email: 'zhangsan@example.com',
      phone: '13800138001',
      status: 'active',
      role: 'admin',
      joinDate: '2023-01-15',
    },
    {
      key: '2',
      name: '李四',
      email: 'lisi@example.com',
      phone: '13800138002',
      status: 'inactive',
      role: 'user',
      joinDate: '2023-02-20',
    },
    {
      key: '3',
      name: '王五',
      email: 'wangwu@example.com',
      phone: '13800138003',
      status: 'active',
      role: 'user',
      joinDate: '2023-03-10',
    },
  ])

  const columns = [
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: '电话',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status === 'active' ? '激活' : '未激活'}
        </Tag>
      ),
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      render: (role: string) => (
        <Tag color={role === 'admin' ? 'blue' : 'default'}>
          {role === 'admin' ? '管理员' : '用户'}
        </Tag>
      ),
    },
    {
      title: '入职日期',
      dataIndex: 'joinDate',
      key: 'joinDate',
    },
    {
      title: '操作',
      key: 'action',
      render: () => (
        <Space size="middle">
          <a><EditOutlined /> 编辑</a>
          <a><DeleteOutlined /> 删除</a>
        </Space>
      ),
    },
  ]

  const handleSubmit = (values: any) => {
    const newData = {
      key: Date.now().toString(),
      ...values,
      status: 'active',
      role: 'user',
      joinDate: new Date().toISOString().split('T')[0],
    }
    setData([...data, newData])
    form.resetFields()
  }

  return (
    <div className="page-content">
      <div className="content-card">
        <h2>用户管理演示页面</h2>
        <p>这是一个演示页面，包含了各种页面元素，可以用来测试AI辅助功能。</p>
        
        <Alert
          message="提示"
          description="请切换到AI助手页面，点击&quot;选择元素&quot;按钮，然后选择本页面的任意元素进行测试。"
          type="info"
          style={{ marginBottom: 24 }}
        />

        {/* 统计卡片 */}
        <div style={{ marginBottom: 24 }}>
          <Space size="large">
            <Card style={{ width: 200 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: '#1890ff' }}>
                  {data.length}
                </div>
                <div style={{ color: '#666' }}>总用户数</div>
              </div>
            </Card>
            <Card style={{ width: 200 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: '#52c41a' }}>
                  {data.filter(u => u.status === 'active').length}
                </div>
                <div style={{ color: '#666' }}>激活用户</div>
              </div>
            </Card>
            <Card style={{ width: 200 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: '#faad14' }}>
                  {data.filter(u => u.role === 'admin').length}
                </div>
                <div style={{ color: '#666' }}>管理员</div>
              </div>
            </Card>
          </Space>
        </div>

        {/* 添加用户表单 */}
        <Card title="添加新用户" style={{ marginBottom: 24 }}>
          <Form
            form={form}
            layout="inline"
            onFinish={handleSubmit}
          >
            <Form.Item
              name="name"
              rules={[{ required: true, message: '请输入姓名' }]}
            >
              <Input placeholder="姓名" prefix={<UserOutlined />} />
            </Form.Item>
            <Form.Item
              name="email"
              rules={[{ required: true, message: '请输入邮箱' }]}
            >
              <Input placeholder="邮箱" prefix={<MailOutlined />} />
            </Form.Item>
            <Form.Item
              name="phone"
              rules={[{ required: true, message: '请输入电话' }]}
            >
              <Input placeholder="电话" prefix={<PhoneOutlined />} />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit">
                添加用户
              </Button>
            </Form.Item>
          </Form>
        </Card>

        {/* 搜索栏 */}
        <div style={{ marginBottom: 16 }}>
          <Input.Search
            placeholder="搜索用户..."
            style={{ width: 300 }}
            prefix={<SearchOutlined />}
          />
        </div>

        {/* 用户表格 */}
        <Card title="用户列表">
          <Table
            columns={columns}
            dataSource={data}
            pagination={{
              total: data.length,
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) => `第 ${range[0]}-${range[1]} 条，共 ${total} 条`,
            }}
          />
        </Card>

        {/* 进度展示 */}
        <Card title="系统状态" style={{ marginTop: 24 }}>
          <Space direction="vertical" style={{ width: '100%' }}>
            <div>
              <div style={{ marginBottom: 8 }}>存储空间使用情况</div>
              <Progress percent={65} status="active" />
            </div>
            <div>
              <div style={{ marginBottom: 8 }}>内存使用情况</div>
              <Progress percent={45} status="active" />
            </div>
            <div>
              <div style={{ marginBottom: 8 }}>CPU使用情况</div>
              <Progress percent={30} status="active" />
            </div>
          </Space>
        </Card>

        {/* 操作按钮组 */}
        <Card title="批量操作" style={{ marginTop: 24 }}>
          <Space>
            <Button type="primary">导出数据</Button>
            <Button>批量删除</Button>
            <Button>发送邮件</Button>
            <Button>导入数据</Button>
          </Space>
        </Card>
      </div>
      
      {/* 通用AI对话组件 */}
      <UniversalAIChat currentPage="演示页面" />
    </div>
  )
}

export default DemoPage