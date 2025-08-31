import React, { useState, useRef, useEffect } from 'react'
import { Card, Input, Button, Space, message, Avatar, List, Tag } from 'antd'
import { SendOutlined, RobotOutlined, UserOutlined, LoadingOutlined } from '@ant-design/icons'

interface Message {
  id: string
  type: 'user' | 'ai'
  content: string
  timestamp: Date
  status?: 'sending' | 'sent' | 'error'
}

interface AIChatPanelProps {
  selectedElement: any
  mode: 'bug' | 'requirement' | 'code'
}

const AIChatPanel: React.FC<AIChatPanelProps> = ({ selectedElement, mode }) => {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // 滚动到底部
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // 根据模式和选中元素生成初始提示
  const generateInitialPrompt = () => {
    if (!selectedElement) {
      return '你好！我是AI助手，请选择页面元素后开始对话。'
    }

    const modePrompts = {
      bug: `我发现了一个页面元素问题：
元素信息：
- 标签：${selectedElement.tagName}
- 类名：${selectedElement.className}
- ID：${selectedElement.id}
- 路径：${selectedElement.path}

请帮我分析这个元素可能存在的问题，并生成bug报告。`,
      requirement: `我想基于这个页面元素提出产品需求：
元素信息：
- 标签：${selectedElement.tagName}
- 类名：${selectedElement.className}
- ID：${selectedElement.id}
- 路径：${selectedElement.path}

请帮我分析这个元素的功能，并提出改进建议或新需求。`,
      code: `我需要修改这个页面元素的代码：
元素信息：
- 标签：${selectedElement.tagName}
- 类名：${selectedElement.className}
- ID：${selectedElement.id}
- 路径：${selectedElement.path}

请帮我找到相关的代码文件，并提供修改建议。`
    }

    return modePrompts[mode]
  }

  // 发送消息到AI服务
  const sendToAI = async (content: string): Promise<string> => {
    // 模拟AI响应，实际项目中需要调用真实的AI服务
    const mockResponses = {
      bug: `根据您提供的元素信息，我分析了可能的问题：

**可能的问题：**
1. 元素缺少点击事件处理
2. 样式定义不完整
3. 状态管理存在问题

**建议的修复方案：**
1. 检查事件绑定是否正确
2. 验证CSS样式是否完整
3. 确认状态更新逻辑

**优先级：** 中等
**预计修复时间：** 2-3小时

您希望我生成详细的bug报告吗？`,
      requirement: `基于您选中的元素，我分析了产品需求：

**当前功能分析：**
- 该元素是一个交互组件
- 主要用于用户操作和数据展示
- 存在用户体验优化空间

**建议的需求改进：**
1. 添加加载状态显示
2. 优化交互反馈
3. 增加错误处理机制
4. 支持键盘导航

**需求优先级：** 中等
**预计开发时间：** 3-5天
**技术可行性：** 高

您希望我生成完整的需求文档吗？`,
      code: `根据您提供的元素信息，我分析了相关的代码结构：

**可能的文件位置：**
1. 组件文件：src/components/[ComponentName].tsx
2. 样式文件：src/components/[ComponentName].less
3. 类型定义：src/types/[ComponentName].ts

**建议的修改方案：**
1. 检查组件的props定义
2. 验证事件处理函数
3. 优化状态管理逻辑
4. 添加错误边界处理

**代码修改建议：**
\`\`\`typescript
// 优化组件定义
interface ComponentProps {
  data: any;
  loading?: boolean;
  onChange?: (value: any) => void;
}

// 添加错误处理
const handleError = (error: Error) => {
  console.error('Component error:', error);
  // 错误处理逻辑
};
\`\`\`

您希望我生成完整的代码修改方案吗？`
    }

    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(mockResponses[mode])
      }, 2000)
    })
  }

  // 发送消息
  const sendMessage = async () => {
    if (!inputValue.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date(),
      status: 'sending',
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsLoading(true)

    try {
      const aiResponse = await sendToAI(inputValue)
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: aiResponse,
        timestamp: new Date(),
        status: 'sent',
      }

      setMessages(prev => [...prev, aiMessage])
    } catch (error) {
      message.error('AI服务暂时不可用')
      setMessages(prev => prev.map(msg => 
        msg.id === userMessage.id 
          ? { ...msg, status: 'error' as const }
          : msg
      ))
    } finally {
      setIsLoading(false)
    }
  }

  // 初始化消息
  useEffect(() => {
    if (selectedElement && messages.length === 0) {
      const initialMessage: Message = {
        id: '1',
        type: 'ai',
        content: generateInitialPrompt(),
        timestamp: new Date(),
        status: 'sent',
      }
      setMessages([initialMessage])
    }
  }, [selectedElement, mode])

  return (
    <div className="ai-chat-panel">
      <div className="ai-chat-header">
        <Space>
          <RobotOutlined />
          <span>AI助手</span>
          <Tag color="blue">{mode === 'bug' ? 'Bug模式' : mode === 'requirement' ? '需求模式' : '代码模式'}</Tag>
        </Space>
      </div>
      
      <div className="ai-chat-messages">
        <List
          itemLayout="horizontal"
          dataSource={messages}
          renderItem={(message) => (
            <List.Item style={{ alignItems: 'flex-start' }}>
              <List.Item.Meta
                avatar={
                  <Avatar 
                    icon={message.type === 'user' ? <UserOutlined /> : <RobotOutlined />}
                    style={{ 
                      backgroundColor: message.type === 'user' ? '#87d068' : '#1890ff' 
                    }}
                  />
                }
                description={
                  <div>
                    <div style={{ 
                      background: message.type === 'user' ? '#f6ffed' : '#f0f9ff',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: message.type === 'user' ? '1px solid #b7eb8f' : '1px solid #91d5ff',
                      maxWidth: '100%',
                      wordBreak: 'break-word',
                    }}>
                      {message.content}
                    </div>
                    <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                      {message.timestamp.toLocaleTimeString()}
                      {message.status === 'error' && (
                        <Tag color="red" style={{ marginLeft: 8 }}>发送失败</Tag>
                      )}
                    </div>
                  </div>
                }
              />
            </List.Item>
          )}
        />
        {isLoading && (
          <div style={{ textAlign: 'center', padding: '16px' }}>
            <LoadingOutlined /> AI正在思考中...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      
      <div className="ai-chat-input">
        <Space.Compact style={{ width: '100%' }}>
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="输入您的问题..."
            onPressEnter={sendMessage}
            disabled={isLoading}
          />
          <Button 
            type="primary" 
            icon={<SendOutlined />}
            onClick={sendMessage}
            disabled={isLoading || !inputValue.trim()}
          >
            发送
          </Button>
        </Space.Compact>
      </div>
    </div>
  )
}

export default AIChatPanel