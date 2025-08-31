import React, { useState, useEffect, useRef } from 'react'
import { Card, Button, Space, Input, Select, message, Tabs, Alert } from 'antd'
import { ApiOutlined, BugOutlined, FileTextOutlined, CodeOutlined, CameraOutlined, RocketOutlined } from '@ant-design/icons'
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

  const takeScreenshot = async () => {
    try {
      // 这里需要实现截图功能
      message.info('截图功能开发中...')
    } catch (error) {
      message.error('截图失败')
    }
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
            <Button icon={<CameraOutlined />} onClick={takeScreenshot}>
              截图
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
    </div>
  )
}

export default AIAssistant