import React, { useState, useEffect } from 'react';
import {
  Card,
  Form,
  Input,
  Button,
  Select,
  Radio,
  Space,
  message,
  Table,
  Modal,
  Popconfirm,
  Alert,
  Row,
  Col,
  Statistic,
  Badge,
  Tooltip,
  Progress,
  List,
  Typography,
  Steps,
  Divider,
  Tabs
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ApiOutlined,
  GithubOutlined,
  GitlabOutlined,
  CloudOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  DisconnectOutlined,
  DatabaseOutlined,
  BranchesOutlined,
  CodeOutlined,
  ClockCircleOutlined,
  SyncOutlined,
  EyeOutlined,
  SettingOutlined,
  TeamOutlined,
  LinkOutlined,
  SafetyOutlined,
  LockOutlined,
  HistoryOutlined,
  KeyOutlined,
  UserOutlined
} from '@ant-design/icons';
import gitService, { GitConfig } from '../services/gitService';

const { Option } = Select;
const { TextArea } = Input;
const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { Step } = Steps;

interface GitStats {
  totalRepos: number
  connectedRepos: number
  totalBranches: number
  totalCommits: number
  lastSyncTime: string
  connectionStatus: 'connected' | 'disconnected' | 'error'
}

// 模拟Git仓库数据
const mockGitRepos = [
  {
    id: 1,
    name: 'ai-admin-system',
    url: 'https://github.com/user/ai-admin-system.git',
    provider: 'github',
    status: 'connected',
    lastSync: '2024-01-15 14:30:00',
    branches: ['main', 'develop', 'feature/ui-update'],
    commits: 156,
    contributors: 3
  },
  {
    id: 2,
    name: 'backend-api',
    url: 'https://gitlab.com/user/backend-api.git',
    provider: 'gitlab',
    status: 'connected',
    lastSync: '2024-01-15 12:15:00',
    branches: ['main', 'staging'],
    commits: 89,
    contributors: 2
  },
  {
    id: 3,
    name: 'mobile-app',
    url: 'https://github.com/user/mobile-app.git',
    provider: 'github',
    status: 'error',
    lastSync: '2024-01-14 16:45:00',
    branches: ['main'],
    commits: 45,
    contributors: 1
  }
]

/**
 * Git配置管理页面
 * 允许用户配置Git仓库信息和认证方式
 */
const GitConfigPage: React.FC = () => {
  const [form] = Form.useForm();
  const [configs, setConfigs] = useState<GitConfig[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingConfig, setEditingConfig] = useState<GitConfig | null>(null);
  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'success' | 'error' | null>(null);
  const [gitStats, setGitStats] = useState<GitStats>({
    totalRepos: 0,
    connectedRepos: 0,
    totalBranches: 0,
    totalCommits: 0,
    lastSyncTime: '',
    connectionStatus: 'disconnected'
  });
  const [repos, setRepos] = useState(mockGitRepos);
  const [selectedRepo, setSelectedRepo] = useState<any>(null);
  const [repoModalVisible, setRepoModalVisible] = useState(false);
  const [syncingRepos, setSyncingRepos] = useState<number[]>([]);
  const [currentStep, setCurrentStep] = useState(0);

  /**
   * 加载Git配置列表
   */
  const loadConfigs = async () => {
    setLoading(true);
    try {
      const response = await gitService.getConfigs();
      if (response.success && response.data?.configs) {
        setConfigs(response.data.configs);
      } else {
        message.error('加载Git配置失败');
      }
    } catch (error) {
      console.error('加载Git配置异常:', error);
      message.error('加载Git配置时发生异常');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 保存Git配置
   */
  const handleSaveConfig = async (values: any) => {
    setLoading(true);
    try {
      const config: GitConfig = {
        ...values,
        authData: {
          token: values.token,
          username: values.username,
          password: values.password,
          sshKey: values.sshKey,
        },
      };

      if (editingConfig) {
        config.id = editingConfig.id;
      }

      const response = await gitService.saveConfig(config);
      if (response.success) {
        message.success(editingConfig ? '配置更新成功' : '配置保存成功');
        setModalVisible(false);
        setEditingConfig(null);
        form.resetFields();
        await loadConfigs();
      } else {
        message.error(response.message || '保存配置失败');
      }
    } catch (error) {
      console.error('保存Git配置异常:', error);
      message.error('保存配置时发生异常');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 编辑配置
   */
  const handleEditConfig = (config: GitConfig) => {
    setEditingConfig(config);
    form.setFieldsValue({
      repoUrl: config.repoUrl,
      authType: config.authType,
      branch: config.branch,
      token: config.authData.token,
      username: config.authData.username,
      password: config.authData.password,
      sshKey: config.authData.sshKey,
    });
    setModalVisible(true);
  };

  /**
   * 测试Git连接
   */
  const handleTestConnection = async () => {
    try {
      setTestingConnection(true);
      const values = await form.validateFields();
      
      // 模拟连接测试步骤
      setCurrentStep(0);
      await new Promise(resolve => setTimeout(resolve, 1000));
      setCurrentStep(1);
      await new Promise(resolve => setTimeout(resolve, 1000));
      setCurrentStep(2);
      await new Promise(resolve => setTimeout(resolve, 1000));
      setCurrentStep(3);
      
      // 随机成功或失败（实际应该调用真实的测试接口）
      const success = Math.random() > 0.2;
      
      if (success) {
        setConnectionStatus('success');
        message.success('Git连接测试成功！');
        // 更新仓库状态
        const updatedRepos = repos.map(repo => 
          repo.url === values.repositoryUrl 
            ? { ...repo, status: 'connected', lastSync: new Date().toLocaleString() }
            : repo
        );
        setRepos(updatedRepos);
        calculateGitStats();
      } else {
        setConnectionStatus('error');
        message.error('Git连接测试失败，请检查配置信息');
      }
    } catch (error) {
      message.error('请先完善配置信息');
    } finally {
      setTestingConnection(false);
      setCurrentStep(0);
    }
  };

  const handleSyncRepo = async (repoId: number) => {
    setSyncingRepos(prev => [...prev, repoId]);
    
    try {
      // 模拟同步过程
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const updatedRepos = repos.map(repo => 
        repo.id === repoId 
          ? { ...repo, lastSync: new Date().toLocaleString(), status: 'connected' }
          : repo
      );
      setRepos(updatedRepos);
      calculateGitStats();
      message.success('仓库同步成功！');
    } catch (error) {
      message.error('仓库同步失败');
    } finally {
      setSyncingRepos(prev => prev.filter(id => id !== repoId));
    }
  };

  const handleViewRepo = (repo: any) => {
    setSelectedRepo(repo);
    setRepoModalVisible(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return '#52c41a';
      case 'error': return '#ff4d4f';
      default: return '#faad14';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected': return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
      case 'error': return <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />;
      default: return <DisconnectOutlined style={{ color: '#faad14' }} />;
    }
  };

  const getProviderIcon = (provider: string) => {
    switch (provider) {
      case 'github': return <GithubOutlined style={{ fontSize: 16 }} />;
      case 'gitlab': return <GitlabOutlined style={{ fontSize: 16 }} />;
      default: return <CloudOutlined style={{ fontSize: 16 }} />;
    }
  };

  /**
   * 取消编辑
   */
  const handleCancel = () => {
    setModalVisible(false);
    setEditingConfig(null);
    form.resetFields();
  };

  // 表格列定义
  const columns = [
    {
      title: '仓库地址',
      dataIndex: 'repoUrl',
      key: 'repoUrl',
      ellipsis: true,
      render: (url: string) => (
        <Space>
          <LinkOutlined />
          <Text copyable={{ text: url }}>{url}</Text>
        </Space>
      ),
    },
    {
      title: '认证方式',
      dataIndex: 'authType',
      key: 'authType',
      render: (type: string) => {
        const typeMap = {
          ssh: { text: 'SSH Key', icon: <KeyOutlined /> },
          token: { text: 'Personal Token', icon: <KeyOutlined /> },
          password: { text: '用户名密码', icon: <KeyOutlined /> },
        };
        const config = typeMap[type as keyof typeof typeMap];
        return (
          <Space>
            {config?.icon}
            {config?.text || type}
          </Space>
        );
      },
    },
    {
      title: '分支',
      dataIndex: 'branch',
      key: 'branch',
      render: (branch: string) => (
        <Space>
          <BranchesOutlined />
          {branch || 'main'}
        </Space>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: GitConfig) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEditConfig(record)}
          >
            编辑
          </Button>
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => {
              Modal.confirm({
                title: '确认删除',
                content: '确定要删除这个Git配置吗？',
                onOk: () => {
                  // 这里应该调用删除API
                  message.success('配置删除成功');
                  loadConfigs();
                },
              });
            }}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ];

  // 组件挂载时加载配置
  useEffect(() => {
    loadConfigs();
    calculateGitStats();
  }, []);

  const calculateGitStats = () => {
    const connectedCount = repos.filter(r => r.status === 'connected').length;
    const totalBranches = repos.reduce((sum, r) => sum + r.branches.length, 0);
    const totalCommits = repos.reduce((sum, r) => sum + r.commits, 0);
    const lastSync = repos.reduce((latest, r) => {
      return new Date(r.lastSync) > new Date(latest) ? r.lastSync : latest;
    }, repos[0]?.lastSync || '');
    
    setGitStats({
      totalRepos: repos.length,
      connectedRepos: connectedCount,
      totalBranches,
      totalCommits,
      lastSyncTime: lastSync,
      connectionStatus: connectedCount > 0 ? 'connected' : 'disconnected'
    });
  };

  return (
    <div className="page-content">
      <div className="content-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <Title level={2}>Git配置管理</Title>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setModalVisible(true)}
          >
            添加Git配置
          </Button>
        </div>

        {/* Git统计卡片 */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="总仓库数"
                value={gitStats.totalRepos}
                prefix={<DatabaseOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="已连接"
                value={gitStats.connectedRepos}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="总分支数"
                value={gitStats.totalBranches}
                prefix={<BranchesOutlined />}
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="总提交数"
                value={gitStats.totalCommits}
                prefix={<CodeOutlined />}
                valueStyle={{ color: '#fa8c16' }}
              />
            </Card>
          </Col>
        </Row>

        {/* 连接状态和关键指标 */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} lg={12}>
            <Card title="连接状态" size="small">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Badge 
                  status={gitStats.connectionStatus === 'connected' ? 'success' : 'error'} 
                  text={gitStats.connectionStatus === 'connected' ? '已连接' : '未连接'}
                />
                {gitStats.lastSyncTime && (
                  <Tooltip title="最后同步时间">
                    <span style={{ color: '#666', fontSize: 12 }}>
                      <ClockCircleOutlined /> {gitStats.lastSyncTime}
                    </span>
                  </Tooltip>
                )}
              </div>
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card title="快速操作" size="small">
              <Button.Group>
                <Button icon={<SyncOutlined />} onClick={() => repos.forEach(repo => handleSyncRepo(repo.id))}>
                  同步所有
                </Button>
                <Button icon={<PlusOutlined />} type="primary" onClick={() => setModalVisible(true)}>
                  添加仓库
                </Button>
              </Button.Group>
            </Card>
          </Col>
        </Row>

        {/* 仓库列表 */}
        <Card 
          title="仓库列表" 
          className="config-card"
          extra={
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalVisible(true)}>
              添加新仓库
            </Button>
          }
          style={{ marginBottom: 24 }}
        >
          <List
            dataSource={repos}
            renderItem={(repo) => (
              <List.Item
                actions={[
                  <Tooltip title="查看详情">
                    <Button 
                      type="text" 
                      icon={<EyeOutlined />} 
                      onClick={() => handleViewRepo(repo)}
                    />
                  </Tooltip>,
                  <Tooltip title="同步仓库">
                    <Button 
                      type="text" 
                      icon={<SyncOutlined />} 
                      loading={syncingRepos.includes(repo.id)}
                      onClick={() => handleSyncRepo(repo.id)}
                    />
                  </Tooltip>,
                  <Tooltip title="设置">
                    <Button type="text" icon={<SettingOutlined />} />
                  </Tooltip>
                ]}
              >
                <List.Item.Meta
                  avatar={
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {getProviderIcon(repo.provider)}
                      {getStatusIcon(repo.status)}
                    </div>
                  }
                  title={
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span>{repo.name}</span>
                      <Badge 
                        count={repo.branches.length} 
                        style={{ backgroundColor: '#722ed1' }}
                        title="分支数量"
                      />
                    </div>
                  }
                  description={
                    <div>
                      <div style={{ marginBottom: 4 }}>
                        <Typography.Text code>{repo.url}</Typography.Text>
                      </div>
                      <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#666' }}>
                        <span><TeamOutlined /> {repo.contributors} 贡献者</span>
                        <span><CodeOutlined /> {repo.commits} 提交</span>
                        <span><ClockCircleOutlined /> {repo.lastSync}</span>
                      </div>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        </Card>

        <Alert
          message="Git配置说明"
          description="配置Git仓库信息后，系统可以自动拉取代码进行Bug分析和修复。建议使用Personal Access Token进行认证，更加安全可靠。"
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />

        <Table
          columns={columns}
          dataSource={configs}
          loading={loading}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
          }}
        />
      </div>

      {/* Git配置Modal */}
      <Modal
        title={
          <Space>
            <BranchesOutlined />
            {editingConfig ? '编辑Git配置' : '添加Git配置'}
          </Space>
        }
        visible={modalVisible}
        onCancel={handleCancel}
        footer={[
          <Button key="cancel" onClick={handleCancel}>
            取消
          </Button>,
          <Button
            key="test"
            icon={<CheckCircleOutlined />}
            onClick={handleTestConnection}
            loading={testingConnection}
            type={connectionStatus === 'success' ? 'default' : 'primary'}
          >
            {testingConnection ? '测试中...' : '测试连接'}
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={loading}
            onClick={() => form.submit()}
          >
            {editingConfig ? '更新配置' : '保存配置'}
          </Button>,
        ]}
        width={800}
      >
        {testingConnection && (
          <div style={{ marginBottom: 16 }}>
            <Steps 
              current={currentStep} 
              size="small"
              items={[
                { title: '验证URL', icon: <LinkOutlined /> },
                { title: '身份认证', icon: <LockOutlined /> },
                { title: '获取信息', icon: <CloudOutlined /> },
                { title: '连接成功', icon: <CheckCircleOutlined /> }
              ]}
            />
          </div>
        )}
        
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSaveConfig}
          initialValues={{
            authType: 'token',
            branch: 'main',
          }}
        >
          <Form.Item
            name="repoUrl"
            label="Git仓库地址"
            rules={[
              { required: true, message: '请输入Git仓库地址' },
              { type: 'url', message: '请输入有效的URL地址' },
            ]}
          >
            <Input
              placeholder="https://github.com/username/repository.git"
              prefix={<LinkOutlined />}
            />
          </Form.Item>

          <Form.Item
            name="branch"
            label="默认分支"
            rules={[{ required: true, message: '请输入分支名称' }]}
          >
            <Input
              placeholder="main"
              prefix={<BranchesOutlined />}
            />
          </Form.Item>

          <Form.Item
            name="authType"
            label="认证方式"
            rules={[{ required: true, message: '请选择认证方式' }]}
          >
            <Select placeholder="选择认证方式">
              <Option value="token">Personal Access Token</Option>
              <Option value="password">用户名密码</Option>
              <Option value="ssh">SSH Key</Option>
            </Select>
          </Form.Item>

          <Form.Item noStyle shouldUpdate={(prevValues, currentValues) => prevValues.authType !== currentValues.authType}>
            {({ getFieldValue }) => {
              const authType = getFieldValue('authType');
              
              if (authType === 'token') {
                return (
                  <Form.Item
                    name="token"
                    label="Personal Access Token"
                    rules={[{ required: true, message: '请输入Personal Access Token' }]}
                  >
                    <Input.Password
                      placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                      prefix={<KeyOutlined />}
                    />
                  </Form.Item>
                );
              }
              
              if (authType === 'password') {
                return (
                  <>
                    <Form.Item
                      name="username"
                      label="用户名"
                      rules={[{ required: true, message: '请输入用户名' }]}
                    >
                      <Input placeholder="Git用户名" />
                    </Form.Item>
                    <Form.Item
                      name="password"
                      label="密码"
                      rules={[{ required: true, message: '请输入密码' }]}
                    >
                      <Input.Password placeholder="Git密码" />
                    </Form.Item>
                  </>
                );
              }
              
              if (authType === 'ssh') {
                return (
                  <Form.Item
                    name="sshKey"
                    label="SSH私钥"
                    rules={[{ required: true, message: '请输入SSH私钥' }]}
                  >
                    <TextArea
                      rows={6}
                      placeholder="-----BEGIN OPENSSH PRIVATE KEY-----\n...\n-----END OPENSSH PRIVATE KEY-----"
                    />
                  </Form.Item>
                );
              }
              
              return null;
            }}
          </Form.Item>
        </Form>
        
        {connectionStatus && (
          <Alert
            message={connectionStatus === 'success' ? '连接成功' : '连接失败'}
            description={connectionStatus === 'success' 
              ? 'Git仓库连接测试成功，可以正常使用版本控制功能。'
              : '请检查仓库URL、认证信息是否正确，确保网络连接正常。'
            }
            type={connectionStatus === 'success' ? 'success' : 'error'}
            showIcon
            style={{ marginTop: 16 }}
          />
        )}
      </Modal>

      {/* 仓库详情Modal */}
      <Modal
        title={selectedRepo ? `仓库详情 - ${selectedRepo.name}` : '仓库详情'}
        visible={repoModalVisible}
        onCancel={() => setRepoModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setRepoModalVisible(false)}>
            关闭
          </Button>
        ]}
        width={600}
      >
        {selectedRepo && (
          <div>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Statistic title="提供商" value={selectedRepo.provider} prefix={getProviderIcon(selectedRepo.provider)} />
              </Col>
              <Col span={12}>
                <Statistic title="状态" value={selectedRepo.status} prefix={getStatusIcon(selectedRepo.status)} />
              </Col>
              <Col span={12}>
                <Statistic title="分支数" value={selectedRepo.branches.length} prefix={<BranchesOutlined />} />
              </Col>
              <Col span={12}>
                <Statistic title="提交数" value={selectedRepo.commits} prefix={<HistoryOutlined />} />
              </Col>
            </Row>
            <Divider />
            <div>
              <Text strong>仓库地址：</Text>
              <Text code copyable>{selectedRepo.url}</Text>
            </div>
            <div style={{ marginTop: 8 }}>
              <Text strong>最后同步：</Text>
              <Text>{selectedRepo.lastSync}</Text>
            </div>
            <div style={{ marginTop: 8 }}>
              <Text strong>分支列表：</Text>
              <div style={{ marginTop: 4 }}>
                {selectedRepo.branches.map((branch: string) => (
                  <Badge key={branch} count={branch} style={{ backgroundColor: '#722ed1', marginRight: 8 }} />
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default GitConfigPage;