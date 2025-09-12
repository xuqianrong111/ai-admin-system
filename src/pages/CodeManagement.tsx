import React, { useState, useEffect } from 'react'
import { Table, Button, Tag, Space, Card, Typography, message, Row, Col, Statistic, Select, Badge, Tooltip, Progress, Modal, Input, Rate } from 'antd'
import { FileTextOutlined, BranchesOutlined, UserOutlined, CodeOutlined, CheckCircleOutlined, ClockCircleOutlined, ExclamationCircleOutlined, EyeOutlined, EditOutlined, DeleteOutlined, MergeOutlined, SearchOutlined, PlusOutlined, CheckOutlined, CloseOutlined, HistoryOutlined } from '@ant-design/icons'
import UniversalAIChat from '@/components/UniversalAIChat'

const { Title } = Typography
const { Option } = Select
const { TextArea } = Input

interface CodeStats {
  totalFiles: number
  pendingReview: number
  approved: number
  rejected: number
  totalCommits: number
  activeBranches: number
  codeQuality: number
}

// 模拟代码文件数据
const mockCodeFiles = [
  {
    id: 1,
    filePath: 'src/components/Dashboard.tsx',
    modifyType: 'modified',
    reviewStatus: 'pending',
    author: '张三',
    lastModified: '2024-01-15 14:30',
    linesAdded: 45,
    linesDeleted: 12,
    branch: 'feature/dashboard-update',
    commitHash: 'a1b2c3d',
    reviewComments: 2,
    codeQuality: 85
  },
  {
    id: 2,
    filePath: 'src/services/apiService.ts',
    modifyType: 'added',
    reviewStatus: 'approved',
    author: '李四',
    lastModified: '2024-01-14 16:45',
    linesAdded: 120,
    linesDeleted: 0,
    branch: 'feature/api-integration',
    commitHash: 'e4f5g6h',
    reviewComments: 1,
    codeQuality: 92
  },
  {
    id: 3,
    filePath: 'src/utils/helpers.js',
    modifyType: 'deleted',
    reviewStatus: 'rejected',
    author: '王五',
    lastModified: '2024-01-13 10:20',
    linesAdded: 0,
    linesDeleted: 80,
    branch: 'refactor/cleanup',
    commitHash: 'i7j8k9l',
    reviewComments: 3,
    codeQuality: 65
  },
  {
    id: 4,
    filePath: 'src/pages/UserManagement.tsx',
    modifyType: 'modified',
    reviewStatus: 'approved',
    author: '赵六',
    lastModified: '2024-01-12 09:15',
    linesAdded: 28,
    linesDeleted: 15,
    branch: 'feature/user-management',
    commitHash: 'm0n1o2p',
    reviewComments: 0,
    codeQuality: 88
  },
  {
    id: 5,
    filePath: 'src/styles/global.css',
    modifyType: 'modified',
    reviewStatus: 'pending',
    author: '钱七',
    lastModified: '2024-01-11 15:30',
    linesAdded: 15,
    linesDeleted: 8,
    branch: 'feature/ui-improvements',
    commitHash: 'q3r4s5t',
    reviewComments: 1,
    codeQuality: 78
  }
]

const CodeManagement: React.FC = () => {
  const [codeFiles, setCodeFiles] = useState(mockCodeFiles)
  const [codeStats, setCodeStats] = useState<CodeStats>({
    totalFiles: 0,
    pendingReview: 0,
    approved: 0,
    rejected: 0,
    totalCommits: 0,
    activeBranches: 0,
    codeQuality: 0
  })
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterType, setFilterType] = useState<string>('all')
  const [reviewModalVisible, setReviewModalVisible] = useState(false)
  const [selectedFile, setSelectedFile] = useState<any>(null)
  const [reviewComment, setReviewComment] = useState('')
  const [reviewRating, setReviewRating] = useState(5)

  useEffect(() => {
    loadCodeFiles()
  }, [])

  const loadCodeFiles = () => {
    // 模拟加载代码文件数据
    setCodeFiles(mockCodeFiles)
    calculateCodeStats(mockCodeFiles)
  }

  const calculateCodeStats = (files: any[]) => {
    const stats = {
      totalFiles: files.length,
      pendingReview: files.filter(f => f.reviewStatus === 'pending').length,
      approved: files.filter(f => f.reviewStatus === 'approved').length,
      rejected: files.filter(f => f.reviewStatus === 'rejected').length,
      totalCommits: files.length * 3, // 模拟提交数
      activeBranches: new Set(files.map(f => f.branch)).size,
      codeQuality: Math.round(files.reduce((sum, f) => sum + f.codeQuality, 0) / files.length)
    }
    setCodeStats(stats)
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <ClockCircleOutlined style={{ color: '#faad14' }} />
      case 'approved': return <CheckCircleOutlined style={{ color: '#52c41a' }} />
      case 'rejected': return <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />
      default: return null
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'added': return <PlusOutlined style={{ color: '#52c41a' }} />
      case 'modified': return <EditOutlined style={{ color: '#1890ff' }} />
      case 'deleted': return <DeleteOutlined style={{ color: '#ff4d4f' }} />
      default: return <FileTextOutlined />
    }
  }

  const getFilteredFiles = () => {
    return codeFiles.filter(file => {
      const statusMatch = filterStatus === 'all' || file.reviewStatus === filterStatus
      const typeMatch = filterType === 'all' || file.modifyType === filterType
      return statusMatch && typeMatch
    })
  }

  const handleReview = (file: any) => {
    setSelectedFile(file)
    setReviewModalVisible(true)
    setReviewComment('')
    setReviewRating(5)
  }

  const handleReviewSubmit = (approved: boolean) => {
    if (!selectedFile) return

    const newStatus = approved ? 'approved' : 'rejected'
    const updatedFiles = codeFiles.map(file => 
      file.id === selectedFile.id 
        ? { ...file, reviewStatus: newStatus, reviewComments: file.reviewComments + 1 }
        : file
    )
    
    setCodeFiles(updatedFiles)
    calculateCodeStats(updatedFiles)
    setReviewModalVisible(false)
    message.success(`代码审核${approved ? '通过' : '拒绝'}成功！`)
  }

  const handleBatchApprove = () => {
    const pendingFiles = codeFiles.filter(f => f.reviewStatus === 'pending')
    if (pendingFiles.length === 0) {
      message.info('没有待审核的文件')
      return
    }

    const updatedFiles = codeFiles.map(file => 
      file.reviewStatus === 'pending' 
        ? { ...file, reviewStatus: 'approved' }
        : file
    )
    
    setCodeFiles(updatedFiles)
    calculateCodeStats(updatedFiles)
    message.success(`批量审核通过 ${pendingFiles.length} 个文件！`)
  }

  const columns = [
    {
      title: '文件路径',
      dataIndex: 'filePath',
      key: 'filePath',
      render: (text: string, record: any) => (
        <Space>
          {getTypeIcon(record.modifyType)}
          <span>{text}</span>
          <Tag>{record.branch}</Tag>
        </Space>
      ),
    },
    {
      title: '修改类型',
      dataIndex: 'modifyType',
      key: 'modifyType',
      render: (type: string, record: any) => (
        <Space>
          <Tag color={type === 'added' ? 'green' : type === 'modified' ? 'blue' : 'red'}>
            {type}
          </Tag>
          <span style={{ fontSize: '12px', color: '#666' }}>
            +{record.linesAdded} -{record.linesDeleted}
          </span>
        </Space>
      ),
    },
    {
      title: '审核状态',
      dataIndex: 'reviewStatus',
      key: 'reviewStatus',
      render: (status: string, record: any) => (
        <Space>
          {getStatusIcon(status)}
          <Tag color={status === 'pending' ? 'orange' : status === 'approved' ? 'green' : 'red'}>
            {status === 'pending' ? '待审核' : status === 'approved' ? '已通过' : '已拒绝'}
          </Tag>
          {record.reviewComments > 0 && (
            <Badge count={record.reviewComments} size="small" />
          )}
        </Space>
      ),
    },
    {
      title: '代码质量',
      dataIndex: 'codeQuality',
      key: 'codeQuality',
      render: (quality: number) => (
        <Tooltip title={`代码质量评分: ${quality}/100`}>
          <Progress 
            percent={quality} 
            size="small" 
            status={quality >= 80 ? 'success' : quality >= 60 ? 'normal' : 'exception'}
            showInfo={false}
            style={{ width: 80 }}
          />
          <span style={{ marginLeft: 8, fontSize: '12px' }}>{quality}</span>
        </Tooltip>
      ),
    },
    {
      title: '作者',
      dataIndex: 'author',
      key: 'author',
      render: (author: string, record: any) => (
        <Space>
          <UserOutlined />
          <div>
            <div>{author}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>{record.lastModified}</div>
          </div>
        </Space>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space size="middle">
          <Tooltip title="查看详情">
            <Button size="small" icon={<EyeOutlined />} onClick={() => handleReview(record)} />
          </Tooltip>
          {record.reviewStatus === 'pending' && (
            <>
              <Button 
                type="primary" 
                size="small" 
                icon={<CheckOutlined />}
                onClick={() => {
                  setSelectedFile(record)
                  handleReviewSubmit(true)
                }}
              >
                通过
              </Button>
              <Button 
                danger 
                size="small" 
                icon={<CloseOutlined />}
                onClick={() => {
                  setSelectedFile(record)
                  handleReviewSubmit(false)
                }}
              >
                拒绝
              </Button>
            </>
          )}
          <Tooltip title="合并到主分支">
            <Button size="small" icon={<MergeOutlined />} disabled={record.reviewStatus !== 'approved'} />
          </Tooltip>
        </Space>
      ),
    },
  ]



  return (
    <div style={{ padding: '24px' }}>
      <Title level={2} style={{ marginBottom: 24 }}>
        <CodeOutlined /> 代码管理
      </Title>

      {/* 统计卡片 */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总文件数"
              value={codeStats.totalFiles}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="待审核"
              value={codeStats.pendingReview}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="已通过"
              value={codeStats.approved}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="已拒绝"
              value={codeStats.rejected}
              prefix={<ExclamationCircleOutlined />}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 关键指标 */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <Card>
            <Statistic
              title="总提交数"
              value={codeStats.totalCommits}
              prefix={<HistoryOutlined />}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="活跃分支"
              value={codeStats.activeBranches}
              prefix={<BranchesOutlined />}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '14px', color: '#666', marginBottom: 4 }}>代码质量</div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: codeStats.codeQuality >= 80 ? '#52c41a' : codeStats.codeQuality >= 60 ? '#faad14' : '#ff4d4f' }}>
                  {codeStats.codeQuality}
                </div>
              </div>
              <Progress
                type="circle"
                percent={codeStats.codeQuality}
                width={60}
                status={codeStats.codeQuality >= 80 ? 'success' : codeStats.codeQuality >= 60 ? 'normal' : 'exception'}
              />
            </div>
          </Card>
        </Col>
      </Row>

      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Space>
            <span>筛选条件：</span>
            <Select
              value={filterStatus}
              onChange={setFilterStatus}
              style={{ width: 120 }}
              placeholder="审核状态"
            >
              <Option value="all">全部状态</Option>
              <Option value="pending">待审核</Option>
              <Option value="approved">已通过</Option>
              <Option value="rejected">已拒绝</Option>
            </Select>
            <Select
              value={filterType}
              onChange={setFilterType}
              style={{ width: 120 }}
              placeholder="修改类型"
            >
              <Option value="all">全部类型</Option>
              <Option value="added">新增</Option>
              <Option value="modified">修改</Option>
              <Option value="deleted">删除</Option>
            </Select>
          </Space>
          <Space>
            <Input.Search
              placeholder="搜索文件路径"
              style={{ width: 200 }}
              prefix={<SearchOutlined />}
            />
            <Button 
              type="primary" 
              icon={<CheckOutlined />}
              onClick={handleBatchApprove}
              disabled={codeStats.pendingReview === 0}
            >
              批量通过
            </Button>
            <Button type="primary" icon={<PlusOutlined />}>
              新建文件
            </Button>
          </Space>
        </div>
        
        <Table
          columns={columns}
          dataSource={getFilteredFiles()}
          rowKey="id"
          pagination={{
            total: getFilteredFiles().length,
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `第 ${range[0]}-${range[1]} 条/共 ${total} 条`,
          }}
        />
      </Card>

      {/* 审核详情弹窗 */}
      <Modal
        title={`代码审核 - ${selectedFile?.filePath}`}
        open={reviewModalVisible}
        onCancel={() => setReviewModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setReviewModalVisible(false)}>
            取消
          </Button>,
          <Button key="reject" danger onClick={() => handleReviewSubmit(false)}>
            拒绝
          </Button>,
          <Button key="approve" type="primary" onClick={() => handleReviewSubmit(true)}>
            通过
          </Button>,
        ]}
        width={800}
      >
        {selectedFile && (
          <div>
            <Row gutter={16} style={{ marginBottom: 16 }}>
              <Col span={12}>
                <div><strong>文件路径：</strong>{selectedFile.filePath}</div>
                <div><strong>修改类型：</strong>
                  <Tag color={selectedFile.modifyType === 'added' ? 'green' : selectedFile.modifyType === 'modified' ? 'blue' : 'red'}>
                    {selectedFile.modifyType}
                  </Tag>
                </div>
                <div><strong>分支：</strong>{selectedFile.branch}</div>
              </Col>
              <Col span={12}>
                <div><strong>作者：</strong>{selectedFile.author}</div>
                <div><strong>提交哈希：</strong><code>{selectedFile.commitHash}</code></div>
                <div><strong>修改时间：</strong>{selectedFile.lastModified}</div>
              </Col>
            </Row>
            <Row gutter={16} style={{ marginBottom: 16 }}>
              <Col span={8}>
                <div><strong>新增行数：</strong><span style={{ color: '#52c41a' }}>+{selectedFile.linesAdded}</span></div>
              </Col>
              <Col span={8}>
                <div><strong>删除行数：</strong><span style={{ color: '#ff4d4f' }}>-{selectedFile.linesDeleted}</span></div>
              </Col>
              <Col span={8}>
                <div><strong>代码质量：</strong>
                  <Progress 
                    percent={selectedFile.codeQuality} 
                    size="small" 
                    status={selectedFile.codeQuality >= 80 ? 'success' : selectedFile.codeQuality >= 60 ? 'normal' : 'exception'}
                    style={{ width: 80, marginLeft: 8 }}
                  />
                </div>
              </Col>
            </Row>
            <div style={{ marginBottom: 16 }}>
              <strong>审核评分：</strong>
              <Rate value={reviewRating} onChange={setReviewRating} style={{ marginLeft: 8 }} />
            </div>
            <div>
              <strong>审核意见：</strong>
              <TextArea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="请输入审核意见..."
                rows={4}
                style={{ marginTop: 8 }}
              />
            </div>
          </div>
        )}
      </Modal>
      
      <UniversalAIChat />
    </div>
  )
}

export default CodeManagement