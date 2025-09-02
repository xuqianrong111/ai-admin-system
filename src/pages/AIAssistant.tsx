import React, { useState, useEffect, useRef } from 'react'
import { Card, Button, Space, Input, Select, message, Tabs, Alert, Modal, Image } from 'antd'
import { ApiOutlined, BugOutlined, FileTextOutlined, CodeOutlined, CameraOutlined, RocketOutlined, DownloadOutlined } from '@ant-design/icons'
import html2canvas from 'html2canvas'
import ElementSelector from '@/components/ElementSelector'
import AIChatPanel from '@/components/AIChatPanel'
import BugReportForm from '@/components/BugReportForm'
import RequirementForm from '@/components/RequirementForm'
import CodeEditor from '@/components/CodeEditor'
import UniversalAIChat from '@/components/UniversalAIChat'

const { Option } = Select
const { TabPane } = Tabs

const AIAssistant: React.FC = () => {
  const [selectedElement, setSelectedElement] = useState<any>(null)
  const [activeMode, setActiveMode] = useState<'bug' | 'requirement' | 'code'>('bug')
  const [isSelecting, setIsSelecting] = useState(false)
  const [screenshot, setScreenshot] = useState<string>('')
  const [showAdvancedFeatures, setShowAdvancedFeatures] = useState(false)
  const [screenshotModalVisible, setScreenshotModalVisible] = useState(false)
  const [isCapturing, setIsCapturing] = useState(false)

  const handleElementSelect = (element: any) => {
    setSelectedElement(element)
    message.success('已选中页面元素')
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2>AI助手中心</h2>
            <p>智能化的开发辅助工具，支持多种角色和场景</p>
          </div>
          <Button 
            type="primary" 
            icon={<RocketOutlined />}
            onClick={() => setShowAdvancedFeatures(!showAdvancedFeatures)}
          >
            {showAdvancedFeatures ? '简化模式' : '高级功能'}
          </Button>
        </div>
        
        <Alert
          message="💡 提示"
          description="现在每个页面都有独立的AI助手！您可以随时点击右下角的AI按钮进行对话。"
          type="info"
          style={{ marginBottom: 16 }}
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

        <Tabs defaultActiveKey="1">
          <TabPane tab="AI对话" key="1">
            <AIChatPanel selectedElement={selectedElement} mode={activeMode} />
          </TabPane>
          <TabPane tab="Bug提报" key="2">
            <BugReportForm selectedElement={selectedElement} screenshot={screenshot} />
          </TabPane>
          <TabPane tab="需求生成" key="3">
            <RequirementForm selectedElement={selectedElement} />
          </TabPane>
          <TabPane tab="代码编辑" key="4">
            <CodeEditor selectedElement={selectedElement} />
          </TabPane>
        </Tabs>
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