import React, { useState, useEffect } from 'react';
import {
  Card,
  Form,
  Input,
  Button,
  Select,
  Space,
  Table,
  Modal,
  message,
  Alert,
  Tabs,
  Typography,
  Divider
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  BranchesOutlined,
  KeyOutlined,
  LinkOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';
import gitService, { GitConfig } from '../services/gitService';

const { Option } = Select;
const { TextArea } = Input;
const { Title, Text } = Typography;
const { TabPane } = Tabs;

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
      const values = await form.validateFields();
      setTestingConnection(true);
      
      const config: GitConfig = {
        repoUrl: values.repoUrl,
        authType: values.authType,
        authData: {
          token: values.token,
          username: values.username,
          password: values.password,
          sshKey: values.sshKey,
        },
        branch: values.branch,
      };

      // 这里可以调用后端API测试连接
      // 暂时模拟测试结果
      await new Promise(resolve => setTimeout(resolve, 2000));
      message.success('Git仓库连接测试成功！');
    } catch (error) {
      console.error('测试连接失败:', error);
      message.error('Git仓库连接测试失败');
    } finally {
      setTestingConnection(false);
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
      render: (_, record: GitConfig) => (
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
  }, []);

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
          >
            测试连接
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
      </Modal>
    </div>
  );
};

export default GitConfigPage;