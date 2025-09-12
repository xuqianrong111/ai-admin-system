import React, { useState, useEffect, useRef } from 'react'
import { Card, Button, Space, Input, Select, message, Tabs, Alert, Modal, Image, Row, Col, Typography, Badge, Tooltip, Progress } from 'antd'
import { ApiOutlined, BugOutlined, FileTextOutlined, CodeOutlined, CameraOutlined, RocketOutlined, DownloadOutlined, RobotOutlined, EyeOutlined, BulbOutlined, ToolOutlined, SettingOutlined, SelectOutlined } from '@ant-design/icons'
import html2canvas from 'html2canvas'
import ElementSelector from '@/components/ElementSelector'
import AIChatPanel from '@/components/AIChatPanel'
import BugReportForm from '@/components/BugReportForm'
import RequirementForm from '@/components/RequirementForm'
import CodeEditor from '@/components/CodeEditor'
import UniversalAIChat from '@/components/UniversalAIChat'

const { Title, Text } = Typography

const { Option } = Select
const { TabPane } = Tabs

interface AIMode {
  key: string
  label: string
  description: string
  icon: React.ReactNode
  color: string
}

const AI_MODES: AIMode[] = [
  {
    key: 'chat',
    label: '智能对话',
    description: '与AI进行自然语言对话，获取开发建议和解决方案',
    icon: <RobotOutlined />,
    color: '#1890ff'
  },
  {
    key: 'element',
    label: '元素分析',
    description: '选择页面元素进行智能分析和优化建议',
    icon: <SelectOutlined />,
    color: '#52c41a'
  },
  {
    key: 'screenshot',
    label: '截图分析',
    description: '对页面截图进行AI分析，识别问题和改进点',
    icon: <CameraOutlined />,
    color: '#722ed1'
  },
  {
    key: 'code',
    label: '代码助手',
    description: '智能代码生成、审查和优化建议',
    icon: <ToolOutlined />,
    color: '#fa8c16'
  }
]

const AIAssistant: React.FC = () => {
  const [selectedElement, setSelectedElement] = useState<any>(null)
  const [activeMode, setActiveMode] = useState<string>('bug')
  const [isSelecting, setIsSelecting] = useState(false)
  const [screenshot, setScreenshot] = useState<string>('')
  const [showAdvancedFeatures, setShowAdvancedFeatures] = useState(false)
  const [screenshotModalVisible, setScreenshotModalVisible] = useState(false)
  const [isCapturing, setIsCapturing] = useState(false)
  const [aiUsageStats, setAiUsageStats] = useState({ today: 15, total: 156 })

  const handleElementSelect = (element: any) => {
    setSelectedElement(element)
    message.success('已选中页面元素')
  }

  /**
   * 处理模式切换
   */
  const handleModeChange = (newMode: string) => {
    setActiveMode(newMode)
    // 重置状态
    setIsSelecting(false)
    setSelectedElement(null)
    setScreenshot('')
    
    // 更新使用统计
    setAiUsageStats(prev => ({ ...prev, today: prev.today + 1, total: prev.total + 1 }))
    
    message.success(`已切换到${AI_MODES.find(m => m.key === newMode)?.label}模式`)
  }
  
  /**
   * 获取当前模式信息
   */
  const getCurrentMode = () => {
    return AI_MODES.find(m => m.key === activeMode) || AI_MODES[0]
  }

  const startSelection = () => {
    setIsSelecting(true)
  }

  const stopSelection = () => {
    setIsSelecting(false)
  }

  /**
   * 截图功能 - 使用html2canvas捕获整个页面
   */
  const takeScreenshot = async () => {
    // 检查浏览器兼容性
    if (!window.HTMLCanvasElement) {
      message.error('您的浏览器不支持截图功能，请使用现代浏览器')
      return
    }

    setIsCapturing(true)
    const loadingMessage = message.loading('正在生成截图，请稍候...', 0)
    
    try {
      // 添加延迟确保页面完全渲染
      await new Promise(resolve => setTimeout(resolve, 500))
      
      const canvas = await html2canvas(document.body, {
        useCORS: true,
        allowTaint: true,
        scale: 1,
        logging: false,
        backgroundColor: '#ffffff',
        removeContainer: true,
        onclone: (clonedDoc) => {
          // 确保克隆的文档样式正确
          const clonedBody = clonedDoc.body
          if (clonedBody) {
            clonedBody.style.transform = 'none'
          }
        }
      })
      
      if (!canvas) {
        throw new Error('无法生成截图画布')
      }
      
      const screenshotUrl = canvas.toDataURL('image/png', 0.9)
      
      if (!screenshotUrl || screenshotUrl === 'data:,') {
        throw new Error('截图数据为空')
      }
      
      setScreenshot(screenshotUrl)
      setScreenshotModalVisible(true)
      loadingMessage()
      message.success('截图成功！点击下载按钮保存图片')
    } catch (error) {
      console.error('截图失败:', error)
      loadingMessage()
      
      let errorMessage = '截图失败，请重试'
      if (error instanceof Error) {
        if (error.message.includes('网络')) {
          errorMessage = '网络错误，请检查网络连接后重试'
        } else if (error.message.includes('权限')) {
          errorMessage = '权限不足，请允许浏览器访问页面内容'
        } else if (error.message.includes('内存')) {
          errorMessage = '页面内容过大，请尝试滚动到较小的区域后截图'
        }
      }
      
      message.error(errorMessage)
    } finally {
      setIsCapturing(false)
    }
  }

  /**
   * 下载截图
   */
  const downloadScreenshot = () => {
    if (!screenshot) {
      message.error('没有可下载的截图')
      return
    }
    
    try {
      const link = document.createElement('a')
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
      link.download = `ai-assistant-screenshot-${timestamp}.png`
      link.href = screenshot
      
      // 检查是否支持下载
      if (!link.download) {
        throw new Error('浏览器不支持自动下载')
      }
      
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      message.success('截图已保存到下载文件夹')
    } catch (error) {
      console.error('下载失败:', error)
      
      // 降级方案：在新窗口打开图片
      try {
        const newWindow = window.open()
        if (newWindow) {
          newWindow.document.write(`<img src="${screenshot}" alt="截图" style="max-width: 100%; height: auto;" />`)
          newWindow.document.title = '截图预览 - 右键保存图片'
          message.info('已在新窗口打开截图，请右键保存图片')
        } else {
          throw new Error('无法打开新窗口')
        }
      } catch (fallbackError) {
        message.error('下载失败，请尝试刷新页面后重试')
      }
    }
  }

  /**
   * 关闭截图预览弹窗
   */
  const closeScreenshotModal = () => {
    setScreenshotModalVisible(false)
  }

  return (
    <div className="page-content">
      <div className="content-card">
        <Row gutter={[16, 16]}>
          {/* AI使用统计 */}
          <Col span={24}>
            <Card size="small">
              <Row align="middle" justify="space-between">
                <Col>
                  <Space>
                    <RobotOutlined style={{ fontSize: '20px', color: '#1890ff' }} />
                    <div>
                      <Title level={4} style={{ margin: 0 }}>AI助手中心</Title>
                      <Text type="secondary">智能化开发辅助工具</Text>
                    </div>
                  </Space>
                </Col>
                <Col>
                  <Space size="large">
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#52c41a' }}>{aiUsageStats.today}</div>
                      <div style={{ fontSize: '12px', color: '#999' }}>今日使用</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#1890ff' }}>{aiUsageStats.total}</div>
                      <div style={{ fontSize: '12px', color: '#999' }}>总计使用</div>
                    </div>
                    <Button 
                      type="primary" 
                      icon={<RocketOutlined />}
                      onClick={() => setShowAdvancedFeatures(!showAdvancedFeatures)}
                    >
                      {showAdvancedFeatures ? '简化模式' : '高级功能'}
                    </Button>
                  </Space>
                </Col>
              </Row>
            </Card>
          </Col>
          
          {/* 模式选择卡片 */}
          <Col span={24}>
            <Card title="选择AI助手模式" size="small">
              <Row gutter={[12, 12]}>
                {AI_MODES.map((modeItem) => (
                  <Col span={6} key={modeItem.key}>
                    <Card
                      hoverable
                      size="small"
                      style={{
                        border: activeMode === modeItem.key ? `2px solid ${modeItem.color}` : '1px solid #d9d9d9',
                        backgroundColor: activeMode === modeItem.key ? `${modeItem.color}10` : 'white'
                      }}
                      onClick={() => handleModeChange(modeItem.key)}
                    >
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '24px', color: modeItem.color, marginBottom: '8px' }}>
                          {modeItem.icon}
                        </div>
                        <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                          {activeMode === modeItem.key && <Badge status="processing" />}
                          {modeItem.label}
                        </div>
                        <div style={{ fontSize: '12px', color: '#666', lineHeight: '1.4' }}>
                          {modeItem.description}
                        </div>
                      </div>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Card>
          </Col>
          
          {/* 当前模式状态 */}
          <Col span={24}>
            <Alert
              message={`当前模式: ${getCurrentMode().label}`}
              description={getCurrentMode().description}
              type="info"
              showIcon
              icon={getCurrentMode().icon}
            />
          </Col>
        </Row>
        
        <Alert
          message="💡 提示"
          description="现在每个页面都有独立的AI助手！您可以随时点击右下角的AI按钮进行对话。"
          type="info"
          style={{ marginTop: 16, marginBottom: 16 }}
        />
        
        <div className="toolbar">
          <Space>
            <Button 
              type={isSelecting ? 'primary' : 'default'}
              onClick={isSelecting ? stopSelection : startSelection}
              icon={<ApiOutlined />}
            >
              {isSelecting ? '停止选择' : '选择元素'}
            </Button>
            <Button 
              icon={<CameraOutlined />} 
              onClick={takeScreenshot}
              loading={isCapturing}
              disabled={isCapturing}
            >
              {isCapturing ? '截图中...' : '截图'}
            </Button>
            <Select 
              value={activeMode} 
              onChange={setActiveMode}
              style={{ width: 120 }}
            >
              <Option value="bug">Bug模式</Option>
              <Option value="requirement">需求模式</Option>
              <Option value="code">代码模式</Option>
            </Select>
          </Space>
        </div>

        {selectedElement && (
          <Card title="选中的元素" size="small" style={{ marginBottom: 16 }}>
            <p><strong>标签:</strong> {selectedElement.tagName}</p>
            <p><strong>类名:</strong> {selectedElement.className}</p>
            <p><strong>ID:</strong> {selectedElement.id}</p>
            <p><strong>路径:</strong> {selectedElement.path}</p>
          </Card>
        )}

        <Card title="AI助手工作区" style={{ marginTop: 16 }}>
          <Tabs activeKey={activeMode} onChange={(key) => handleModeChange(key)}>
            <TabPane tab={<span><BugOutlined />Bug分析助手</span>} key="bug">
              <Card title="Bug检测与分析" size="small" extra={
                <Space>
                  <Tooltip title="AI会自动分析页面元素和截图，识别潜在的Bug">
                    <BulbOutlined style={{ color: '#faad14' }} />
                  </Tooltip>
                  <Badge count={selectedElement ? 1 : 0} size="small">
                    <EyeOutlined style={{ color: selectedElement ? '#52c41a' : '#d9d9d9' }} />
                  </Badge>
                </Space>
              }>
                <Row gutter={[16, 16]}>
                  <Col span={12}>
                    <Card size="small" title="元素选择器" type="inner">
                      <Space direction="vertical" style={{ width: '100%' }}>
                        <Button 
                          type={isSelecting ? "primary" : "default"}
                          icon={<SelectOutlined />}
                          onClick={startSelection}
                          loading={isSelecting}
                          block
                          size="large"
                        >
                          {isSelecting ? '正在选择元素...' : '选择页面元素进行分析'}
                        </Button>
                        {selectedElement && (
                          <Alert
                            message="元素已选择"
                            description={
                              <div>
                                <p><strong>标签:</strong> {selectedElement.tagName}</p>
                                <p><strong>类名:</strong> {selectedElement.className || '无'}</p>
                                <p><strong>ID:</strong> {selectedElement.id || '无'}</p>
                              </div>
                            }
                            type="success"
                            showIcon
                          />
                        )}
                      </Space>
                    </Card>
                  </Col>
                  <Col span={12}>
                    <Card size="small" title="页面截图" type="inner">
                      <Space direction="vertical" style={{ width: '100%' }}>
                        <Button 
                          type="default"
                          icon={<CameraOutlined />}
                          onClick={takeScreenshot}
                          loading={isCapturing}
                          block
                          size="large"
                        >
                          {isCapturing ? '正在截图...' : '截取当前页面'}
                        </Button>
                        {screenshot && (
                          <div style={{ marginTop: 12, textAlign: 'center' }}>
                            <Image
                              width={"100%"}
                              height={120}
                              src={screenshot}
                              style={{ objectFit: 'cover', borderRadius: 4 }}
                              preview={{
                                mask: '点击查看完整截图'
                              }}
                            />
                            <Text type="secondary" style={{ fontSize: '12px', display: 'block', marginTop: 4 }}>
                              截图已生成，AI将基于此进行分析
                            </Text>
                          </div>
                        )}
                      </Space>
                    </Card>
                  </Col>
                </Row>
              </Card>
              <AIChatPanel selectedElement={selectedElement} mode={activeMode as 'bug' | 'requirement' | 'code'} />
            </TabPane>
            <TabPane tab={<span><FileTextOutlined />需求分析</span>} key="requirement">
              <RequirementForm selectedElement={selectedElement} />
            </TabPane>
            <TabPane tab={<span><CodeOutlined />代码助手</span>} key="code">
              <CodeEditor selectedElement={selectedElement} />
            </TabPane>
          </Tabs>
        </Card>
      </div>

      {isSelecting && (
        <ElementSelector 
          onSelect={handleElementSelect}
          onStop={stopSelection}
        />
      )}
      
      {/* 通用AI对话组件 */}
      <UniversalAIChat currentPage="AI助手中心" />
      
      {/* 截图预览弹窗 */}
      <Modal
        title="截图预览"
        open={screenshotModalVisible}
        onCancel={closeScreenshotModal}
        width={800}
        footer={[
          <Button key="download" type="primary" icon={<DownloadOutlined />} onClick={downloadScreenshot}>
            下载截图
          </Button>,
          <Button key="close" onClick={closeScreenshotModal}>
            关闭
          </Button>
        ]}
      >
        {screenshot && (
          <div style={{ textAlign: 'center' }}>
            <Image
              src={screenshot}
              alt="页面截图"
              style={{ maxWidth: '100%', maxHeight: '500px' }}
              preview={false}
            />
            <p style={{ marginTop: 16, color: '#666' }}>
              截图时间: {new Date().toLocaleString()}
            </p>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default AIAssistant