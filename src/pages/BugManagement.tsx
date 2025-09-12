import React, { useState, useEffect } from 'react'
import { Card, Table, Button, Tag, Space, Input, Modal, Progress, Alert, Tabs, Typography, message, Row, Col, Statistic, Badge, Tooltip, Timeline, Divider, Select } from 'antd'
import { BugOutlined, SearchOutlined, PlusOutlined, BranchesOutlined, CodeOutlined, CheckOutlined, CloseOutlined, EyeOutlined, SyncOutlined, CheckCircleOutlined, ExclamationCircleOutlined, GitlabOutlined, RobotOutlined, ClockCircleOutlined, WarningOutlined, FireOutlined, ThunderboltOutlined } from '@ant-design/icons'
import UniversalAIChat from '@/components/UniversalAIChat'
import gitService, { GitOperationStatus } from '../services/gitService'

interface BugStats {
  total: number
  open: number
  inProgress: number
  resolved: number
  critical: number
  high: number
  medium: number
  low: number
}

const BugManagement: React.FC = () => {
  const [isFixing, setIsFixing] = useState(false)
  const [fixProgress, setFixProgress] = useState(0)
  const [fixStatus, setFixStatus] = useState<'idle' | 'pulling' | 'analyzing' | 'fixing' | 'reviewing' | 'submitting'>('idle')
  const [currentBug, setCurrentBug] = useState<any>(null)
  const [reviewModalVisible, setReviewModalVisible] = useState(false)
  const [fixResults, setFixResults] = useState<{
    gitStatus: string
    analysis: string
    fixedCode: string
    originalCode: string
    reviewComments: string[]
  } | null>(null)
  const [bugStats, setBugStats] = useState<BugStats>({
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0
  })
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterPriority, setFilterPriority] = useState<string>('all')
  /**
   * 计算Bug统计数据
   */
  const calculateBugStats = (bugList: any[]): BugStats => {
    const stats: BugStats = {
      total: bugList.length,
      open: 0,
      inProgress: 0,
      resolved: 0,
      critical: 0,
      high: 0,
      medium: 0,
      low: 0
    }
    
    bugList.forEach(bug => {
      // 按状态统计
      if (bug.status === 'open') stats.open++
      else if (bug.status === 'in_progress') stats.inProgress++
      else if (bug.status === 'resolved') stats.resolved++
      
      // 按优先级统计
      if (bug.priority === 'critical') stats.critical++
      else if (bug.priority === 'high') stats.high++
      else if (bug.priority === 'medium') stats.medium++
      else if (bug.priority === 'low') stats.low++
    })
    
    return stats
  }

  /**
   * 获取优先级标签颜色和图标
   */
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'red'
      case 'high': return 'orange'
      case 'medium': return 'blue'
      case 'low': return 'green'
      default: return 'default'
    }
  }
  
  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'critical': return <FireOutlined />
      case 'high': return <WarningOutlined />
      case 'medium': return <ExclamationCircleOutlined />
      case 'low': return <ClockCircleOutlined />
      default: return <BugOutlined />
    }
  }

  /**
   * 获取状态标签颜色
   */
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'red'
      case 'in_progress': return 'blue'
      case 'resolved': return 'green'
      default: return 'default'
    }
  }
  
  /**
   * 过滤Bug列表
   */
  const getFilteredBugs = () => {
    return data.filter(bug => {
      const statusMatch = filterStatus === 'all' || bug.status === filterStatus
      const priorityMatch = filterPriority === 'all' || bug.priority === filterPriority
      return statusMatch && priorityMatch
    })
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
      render: (priority: string) => {
        return (
          <Tag color={getPriorityColor(priority)} icon={getPriorityIcon(priority)}>
            {priority === 'critical' ? '严重' :
             priority === 'high' ? '高' :
             priority === 'medium' ? '中' : '低'}
          </Tag>
        )
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors = {
          open: 'red',
          'in_progress': 'blue',
          resolved: 'green',
          closed: 'gray',
        }
        return <Tag color={colors[status as keyof typeof colors]}>{status}</Tag>
      },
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
      render: (record: any) => (
        <Space size="middle">
          <a>查看</a>
          <a>编辑</a>
          <Button 
            type="link" 
            size="small"
            onClick={() => handleQuickFix(record)}
            disabled={record.status !== 'open'}
          >
            一键修复
          </Button>
          <a>删除</a>
        </Space>
      ),
    },
  ]

  // 一键修复处理函数
  const handleQuickFix = async (bug: any) => {
    setCurrentBug(bug)
    setIsFixing(true)
    setFixProgress(0)
    setFixStatus('pulling')

    try {
      // 第一步：拉取Git代码
      setFixStatus('pulling')
      setFixProgress(20)
      const pullSuccess = await performGitPull()
      if (!pullSuccess) {
        setIsFixing(false)
        setFixStatus('idle')
        return
      }

      // 步骤2: 分析Bug
      setFixStatus('analyzing')
      setFixProgress(40)
      const analysis = await analyzeBug(bug)

      // 步骤3: 自动修复代码
      setFixStatus('fixing')
      setFixProgress(60)
      const fixResults = await generateFix(analysis)

      // 步骤4: 准备代码审核
      setFixStatus('reviewing')
      setFixProgress(80)
      setFixResults(fixResults as any)
      setReviewModalVisible(true)

    } catch (error) {
      console.error('修复失败:', error)
    } finally {
      setIsFixing(false)
      setFixProgress(100)
    }
  }

  /**
   * 真实的Git代码拉取功能
   * 替换原来的模拟函数
   */
  const performGitPull = async () => {
    try {
      // 获取Git配置列表
      const configsResponse = await gitService.getConfigs();
      if (!configsResponse.success || !configsResponse?.configs?.length) {
        message.warning('请先配置Git仓库信息');
        return false;
      }

      // 使用第一个配置进行拉取（实际项目中可以让用户选择）
      const config = configsResponse.configs[0];
      
      // 开始拉取操作
      const pullResponse = await gitService.pullRepository(config.id!, undefined, false);
      if (!pullResponse.success) {
        message.error(`Git拉取失败: ${pullResponse.message}`);
        return false;
      }

      const pullId = pullResponse.pullId;
      
      // 轮询操作状态
      const finalStatus = await gitService.pollOperationStatus(
        pullId,
        (status: GitOperationStatus) => {
          // 更新进度显示
          const progressMap = {
            'pending': 10,
            'running': 50,
            'success': 100,
            'failed': 0
          };
          setFixProgress(progressMap[status.status] || 50);
          
          console.log(`Git操作进度: ${status.currentStep}`);
        }
      );

      if (finalStatus.status === 'success') {
        console.log('Git代码拉取完成', finalStatus.localPath);
        message.success('Git代码拉取成功');
        return true;
      } else {
        console.error('Git拉取失败:', finalStatus.error);
        message.error(`Git拉取失败: ${finalStatus.error}`);
        return false;
      }
    } catch (error) {
      console.error('Git拉取异常:', error);
      message.error('Git拉取过程中发生异常');
      return false;
    }
  }

  // 分析Bug
  const analyzeBug = async (bug: any) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const analysis = {
          type: 'frontend_issue',
          component: 'LoginButton',
          file: 'src/components/LoginButton.tsx',
          issue: '点击事件处理函数未正确绑定',
          severity: 'medium',
          estimatedFixTime: '30分钟'
        }
        resolve(analysis)
      }, 1500)
    })
  }

  // 生成修复方案
  const generateFix = async (analysis: any) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const results = {
          gitStatus: '代码已拉取到最新版本',
          analysis: `分析完成：${analysis.issue}\n位置：${analysis.file}\n预计修复时间：${analysis.estimatedFixTime}`,
          originalCode: `const LoginButton = () => {\n  return (\n    <button onClick={handleLogin}>\n      登录\n    </button>\n  )\n}`,
          fixedCode: `const LoginButton = () => {\n  const handleLogin = () => {\n    console.log('登录点击')\n    // 登录逻辑\n  }\n  \n  return (\n    <button onClick={handleLogin}>\n      登录\n    </button>\n  )\n}`,
          reviewComments: [
            '✅ 修复了点击事件处理函数缺失问题',
            '✅ 添加了基础的登录逻辑框架',
            '✅ 代码结构清晰，符合React最佳实践',
            '⚠️ 建议添加错误处理逻辑'
          ]
        }
        resolve(results)
      }, 2000)
    })
  }

  // 审核通过并提交代码
  const handleApproveAndSubmit = async () => {
    setFixStatus('submitting')
    setFixProgress(90)
    
    try {
      // 模拟代码提交
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // 更新Bug状态
      setCurrentBug((prev: any) => ({ ...prev, status: 'resolved' }))
      setReviewModalVisible(false)
      setFixStatus('idle')
      
      // 显示成功消息
      Modal.success({
        title: '修复完成',
        content: `Bug #${currentBug.id} 已成功修复并提交到代码仓库！`,
      })
    } catch (error) {
      console.error('提交失败:', error)
    }
  }

  // 拒绝修复
  const handleRejectFix = () => {
    setReviewModalVisible(false)
    setFixStatus('idle')
    Modal.info({
      title: '修复已取消',
      content: '请手动修复此Bug或联系开发团队。',
    })
  }

  const data = [
    {
      key: '1',
      id: 1,
      title: '登录按钮点击无响应',
      priority: 'high',
      status: 'open',
      assignee: '张三',
      createdAt: '2024-01-15',
    },
    {
      key: '2',
      id: 2,
      title: '页面样式错乱',
      priority: 'medium',
      status: 'in_progress',
      assignee: '李四',
      createdAt: '2024-01-14',
    },
    {
      key: '3',
      id: 3,
      title: '数据加载缓慢',
      priority: 'low',
      status: 'resolved',
      assignee: '王五',
      createdAt: '2024-01-13',
    },
  ]

  // 模拟统计数据更新
  useEffect(() => {
    const mockStats = calculateBugStats(data)
    setBugStats(mockStats)
  }, [data])

  // 批量修复处理函数
   const handleBatchFix = async () => {
     setIsFixing(true)
     try {
       // 模拟批量修复过程
       message.loading('正在批量修复高优先级Bug...', 2)
       
       // 模拟异步操作
       await new Promise(resolve => setTimeout(resolve, 2000))
       
       message.success('批量修复完成！')
       
       // 更新统计数据
       const updatedStats = { ...bugStats }
       updatedStats.resolved += updatedStats.critical + updatedStats.high
       updatedStats.critical = 0
       updatedStats.high = 0
       setBugStats(updatedStats)
       
     } catch (error) {
       message.error('批量修复失败，请重试')
     } finally {
       setIsFixing(false)
     }
   }

  return (
    <div className="page-content">
      {/* Bug统计卡片 */}
      <Row gutter={16} className="mb-6" style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总Bug数"
              value={bugStats.total}
              prefix={<BugOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="待处理"
              value={bugStats.open}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="处理中"
              value={bugStats.inProgress}
              prefix={<SyncOutlined spin />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="已解决"
              value={bugStats.resolved}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 优先级统计 */}
      <Card style={{ marginBottom: 16 }} title="优先级分布">
        <Row gutter={16}>
          <Col span={6}>
            <Badge count={bugStats.critical} style={{ backgroundColor: '#f5222d' }}>
              <Tag color="red" icon={<FireOutlined />}>严重</Tag>
            </Badge>
          </Col>
          <Col span={6}>
            <Badge count={bugStats.high} style={{ backgroundColor: '#fa8c16' }}>
              <Tag color="orange" icon={<WarningOutlined />}>高</Tag>
            </Badge>
          </Col>
          <Col span={6}>
            <Badge count={bugStats.medium} style={{ backgroundColor: '#1890ff' }}>
              <Tag color="blue" icon={<ExclamationCircleOutlined />}>中</Tag>
            </Badge>
          </Col>
          <Col span={6}>
            <Badge count={bugStats.low} style={{ backgroundColor: '#52c41a' }}>
              <Tag color="green" icon={<ClockCircleOutlined />}>低</Tag>
            </Badge>
          </Col>
        </Row>
      </Card>

      <div className="content-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <Typography.Title level={4}>Bug列表</Typography.Title>
            <Space>
              <Input
                placeholder="搜索Bug..."
                prefix={<SearchOutlined />}
                style={{ width: 300 }}
              />
              <Select
                placeholder="状态筛选"
                style={{ width: 120 }}
                value={filterStatus}
                onChange={setFilterStatus}
              >
                <Select.Option value="all">全部状态</Select.Option>
                <Select.Option value="open">待处理</Select.Option>
                <Select.Option value="in_progress">处理中</Select.Option>
                <Select.Option value="resolved">已解决</Select.Option>
              </Select>
              <Select
                placeholder="优先级筛选"
                style={{ width: 120 }}
                value={filterPriority}
                onChange={setFilterPriority}
              >
                <Select.Option value="all">全部优先级</Select.Option>
                <Select.Option value="critical">严重</Select.Option>
                <Select.Option value="high">高</Select.Option>
                <Select.Option value="medium">中</Select.Option>
                <Select.Option value="low">低</Select.Option>
              </Select>
              <Button type="primary" icon={<PlusOutlined />}>
                新建Bug
              </Button>
              <Tooltip title="一键修复所有高优先级Bug">
                <Button 
                  type="primary" 
                  danger 
                  icon={<ThunderboltOutlined />}
                  loading={isFixing}
                  onClick={() => handleBatchFix()}
                >
                  批量修复
                </Button>
              </Tooltip>
            </Space>
          </div>

        {/* 修复进度显示 */}
        {isFixing && (
          <Alert
            message="正在修复Bug..."
            description={
              <div style={{ marginTop: 16 }}>
                <Progress percent={fixProgress} status="active" />
                <div style={{ marginTop: 8, fontSize: 14, color: '#666' }}>
                  {fixStatus === 'pulling' && '🔄 正在拉取Git代码...'}
                  {fixStatus === 'analyzing' && '🔍 正在分析Bug...'}
                  {fixStatus === 'fixing' && '🔧 正在生成修复方案...'}
                  {fixStatus === 'reviewing' && '📋 准备代码审核...'}
                  {fixStatus === 'submitting' && '🚀 正在提交代码...'}
                </div>
              </div>
            }
            type="info"
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}
        
        <Table
          columns={columns}
          dataSource={getFilteredBugs()}
          pagination={{
            total: 50,
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
          }}
          loading={isFixing}
        />
      </div>
      
      {/* 通用AI对话组件 */}
      <UniversalAIChat currentPage="Bug管理" />

      {/* 代码审核Modal */}
      <Modal
        title={
          <Space>
            <CodeOutlined />
            代码审核 - Bug #{currentBug?.id}
          </Space>
        }
        visible={reviewModalVisible}
        onCancel={handleRejectFix}
        footer={[
          <Button key="reject" icon={<CloseOutlined />} onClick={handleRejectFix}>
            拒绝修复
          </Button>,
          <Button 
            key="approve" 
            type="primary" 
            icon={<CheckOutlined />} 
            onClick={handleApproveAndSubmit}
            loading={fixStatus === 'submitting'}
          >
            审核通过并提交
          </Button>,
        ]}
        width={1200}
        style={{ top: 20 }}
      >
        {fixResults && (
          <div>
            {/* 修复状态信息 */}
            <Alert
              message="AI修复方案已生成"
              description={fixResults.gitStatus}
              type="success"
              showIcon
              style={{ marginBottom: 16 }}
            />

            {/* 分析结果 */}
            <div style={{ marginBottom: 16 }}>
              <h4>🔍 Bug分析</h4>
              <Alert
                message={fixResults.analysis}
                type="info"
                style={{ marginTop: 8 }}
              />
            </div>

            {/* 代码对比 */}
            <Tabs defaultActiveKey="1" type="card">
              <Tabs.TabPane tab="修复后代码" key="1">
                <div style={{ backgroundColor: '#f6f6f6', padding: 16, borderRadius: 4 }}>
                  <Typography.Text 
                    style={{ 
                      fontSize: 12,
                      lineHeight: 1.4,
                      fontFamily: 'Monaco, Menlo, "Ubuntu Mono", monospace',
                      whiteSpace: 'pre-wrap',
                      display: 'block'
                    }}
                  >
                    {fixResults.fixedCode}
                  </Typography.Text>
                </div>
              </Tabs.TabPane>
              
              <Tabs.TabPane tab="原始代码" key="2">
                <div style={{ backgroundColor: '#fff1f0', padding: 16, borderRadius: 4 }}>
                  <Typography.Text 
                    style={{ 
                      fontSize: 12,
                      lineHeight: 1.4,
                      fontFamily: 'Monaco, Menlo, "Ubuntu Mono", monospace',
                      whiteSpace: 'pre-wrap',
                      display: 'block'
                    }}
                  >
                    {fixResults.originalCode}
                  </Typography.Text>
                </div>
              </Tabs.TabPane>
              
              <Tabs.TabPane tab="审核意见" key="3">
                <div>
                  <h4>📋 AI审核意见</h4>
                  <ul style={{ lineHeight: 1.8 }}>
                    {fixResults.reviewComments.map((comment, index) => (
                      <li key={index} style={{ marginBottom: 8 }}>
                        {comment}
                      </li>
                    ))}
                  </ul>
                  
                  <Alert
                    message="请仔细审核修复后的代码"
                    description="确认修复方案正确无误后，点击'审核通过并提交'按钮将代码提交到仓库。"
                    type="warning"
                    showIcon
                    style={{ marginTop: 16 }}
                  />
                </div>
              </Tabs.TabPane>
            </Tabs>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default BugManagement