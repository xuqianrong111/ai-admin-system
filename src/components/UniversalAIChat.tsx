import React, { useState, useRef, useEffect } from 'react'
import { FloatButton, Card, Input, Button, Space, message, Avatar, List, Tag, Tabs, Select, Badge } from 'antd'
import { 
  MessageOutlined, 
  BugOutlined, 
  FileTextOutlined, 
  CodeOutlined, 
  QuestionCircleOutlined,
  SendOutlined,
  RobotOutlined,
  UserOutlined,
  LoadingOutlined,
  CloseOutlined
} from '@ant-design/icons'

const { Option } = Select
const { TextArea } = Input
const { TabPane } = Tabs

interface Message {
  id: string
  type: 'user' | 'ai'
  content: string
  timestamp: Date
  status?: 'sending' | 'sent' | 'error'
  mode?: AIMode
}

type AIMode = 'product' | 'development' | 'testing' | 'usage'

interface UniversalAIChatProps {
  currentPage?: string
  pageContext?: any
}

const UniversalAIChat: React.FC<UniversalAIChatProps> = ({ 
  currentPage = 'unknown', 
  pageContext = {} 
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [activeMode, setActiveMode] = useState<AIMode>('usage')
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [selectedElement, setSelectedElement] = useState<any>(null)
  const [isSelecting, setIsSelecting] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // 滚动到底部
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // 根据模式生成初始提示
  const generateModePrompt = (): string => {
    const modePrompts = {
      product: `🎯 **产品模式已激活**

作为产品经理，我可以帮您：
- ✨ 基于当前页面生成产品需求
- 📊 分析用户行为和体验优化
- 🔍 制定产品改进策略
- 📋 创建产品规格文档

**新功能！** 您可以点击下方的"选择元素提需求"按钮，然后选择页面上的任意元素，我会基于该元素为您生成详细的产品需求分析！

当前页面：${currentPage}
您可以：
1. 直接描述您的产品需求
2. 选择页面元素进行需求分析
3. 询问产品相关问题

请开始吧！`,
      development: `⚡ **开发模式已激活**

作为开发助手，我可以帮您：
- 🔧 分析页面代码结构
- 💻 提供代码修改建议
- 🐛 调试和修复问题
- 📚 解释技术实现方案

当前页面：${currentPage}
请告诉我您的开发需求！`,
      testing: `🧪 **测试模式已激活**

作为测试助手，我可以帮您：
- 🐛 识别页面潜在问题
- 📝 生成测试用例
- 🔍 分析用户体验问题
- 📊 提供质量评估报告

**功能特色！** 您可以点击下方的"选择元素提Bug"按钮，然后选择页面上的任意元素，我会自动生成详细的bug报告！

当前页面：${currentPage}
您可以：
1. 点击"选择元素提Bug"标记问题元素
2. 直接描述发现的bug
3. 询问测试相关问题

请开始您的测试工作！`,
      usage: `❓ **使用模式已激活**

作为使用助手，我可以帮您：
- 📖 解释页面功能和使用方法
- 💡 提供操作指导和建议
- 🔍 解答使用中的疑问
- ⚡ 提高工作效率

当前页面：${currentPage}
请问有什么可以帮助您的吗？`
    }

    return modePrompts[activeMode]
  }

  // 生成AI响应
  const generateAIResponse = async (userInput: string): Promise<string> => {
    const modeResponses = {
      product: `作为产品经理，我分析了您的需求：

**需求分析：**
基于"${userInput}"，我建议从以下几个方面考虑：

**用户价值：**
- 提升用户操作效率
- 改善用户体验
- 增强功能完整性

**实现建议：**
1. 用户故事编写
2. 功能优先级排序
3. 技术可行性评估
4. 开发成本估算

**下一步行动：**
您希望我帮您：
- 生成详细的产品需求文档？
- 创建用户故事？
- 评估开发优先级？

请告诉我您希望深入哪个方面！`,
      development: `作为开发助手，我分析了您的技术需求：

**技术分析：**
针对"${userInput}"，我的建议：

**实现方案：**
\`\`\`typescript
// 示例代码实现
const solution = {
  approach: '组件化开发',
  technology: 'React + TypeScript',
  complexity: '中等',
  estimatedTime: '2-3天'
}
\`\`\`

**关键考虑：**
- 代码复用性
- 性能优化
- 可维护性
- 测试覆盖

**建议步骤：**
1. 需求细化
2. 技术设计
3. 代码实现
4. 测试验证

需要我提供更具体的技术实现方案吗？`,
      testing: `作为测试助手，我记录了您反馈的问题：

**问题分析：**
"${userInput}"

**测试建议：**
🔍 **测试范围：**
- 功能测试
- 界面测试
- 性能测试
- 兼容性测试

**测试用例：**
1. 预期结果验证
2. 边界条件测试
3. 异常情况处理
4. 用户体验评估

**质量评估：**
- 严重程度：中等
- 影响范围：局部
- 修复优先级：中

**建议：**
如果您能点击"选择元素"标记具体的问题元素，我可以生成更精确的bug报告！

需要我帮您创建完整的测试计划吗？`,
      usage: `作为使用助手，我来为您解答：

**操作指导：**
关于"${userInput}"，这里是详细说明：

**使用步骤：**
1. 定位到相关功能区域
2. 按照界面提示操作
3. 注意查看反馈信息
4. 确认操作结果

**小贴士：**
- 💡 使用快捷键可以提高效率
- 🔍 注意查看状态提示
- ⚡ 常用功能有快捷方式
- 📚 详细文档可查看帮助中心

**常见问题：**
- 如果遇到问题，请检查操作步骤
- 确认权限设置是否正确
- 刷新页面通常可以解决临时问题

还有其他问题吗？我很乐意继续为您解答！`
    }

    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(modeResponses[activeMode])
      }, 1500)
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
      mode: activeMode,
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsLoading(true)

    try {
      const aiResponse = await generateAIResponse(inputValue)
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: aiResponse,
        timestamp: new Date(),
        status: 'sent',
        mode: activeMode,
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
    if (isOpen && messages.length === 0) {
      const initialMessage: Message = {
        id: '1',
        type: 'ai',
        content: generateModePrompt(),
        timestamp: new Date(),
        status: 'sent',
        mode: activeMode,
      }
      setMessages([initialMessage])
    }
  }, [isOpen, activeMode])

  // 模式切换时更新提示
  useEffect(() => {
    if (isOpen && messages.length > 0) {
      const newPrompt = generateModePrompt()
      const modeMessage: Message = {
        id: Date.now().toString(),
        type: 'ai',
        content: newPrompt,
        timestamp: new Date(),
        status: 'sent',
        mode: activeMode,
      }
      setMessages(prev => [...prev, modeMessage])
    }
  }, [activeMode])

  // 获取模式配置
  const getModeConfig = (mode: AIMode) => {
    const configs = {
      product: {
        icon: <FileTextOutlined />,
        color: 'blue',
        label: '产品模式',
        description: '产品经理专用'
      },
      development: {
        icon: <CodeOutlined />,
        color: 'green',
        label: '开发模式',
        description: '开发工程师专用'
      },
      testing: {
        icon: <BugOutlined />,
        color: 'red',
        label: '测试模式',
        description: '测试工程师专用'
      },
      usage: {
        icon: <QuestionCircleOutlined />,
        color: 'orange',
        label: '使用模式',
        description: '日常使用帮助'
      }
    }
    return configs[mode]
  }

  // 处理元素选择
  const handleElementSelect = (element: any) => {
    setSelectedElement(element)
    setIsSelecting(false)
    
    // 在测试模式下自动生成bug报告
    if (activeMode === 'testing') {
      const bugMessage: Message = {
        id: Date.now().toString(),
        type: 'user',
        content: `我发现了页面元素问题：
元素信息：
- 标签：${element.tagName}
- 类名：${element.className}
- ID：${element.id}
- 路径：${element.path}

请帮我生成bug报告。`,
        timestamp: new Date(),
        mode: activeMode,
      }
      setMessages(prev => [...prev, bugMessage])
      
      // 模拟AI响应
      setTimeout(() => {
        const aiResponse: Message = {
          id: (Date.now() + 1).toString(),
          type: 'ai',
          content: `🐛 **Bug报告已生成**

**元素信息：**
- 标签：${element.tagName}
- 类名：${element.className}
- ID：${element.id}
- 路径：${element.path}

**问题分析：**
基于选中的元素，我识别出以下潜在问题：

**可能的问题：**
1. 元素交互响应异常
2. 样式显示不正确
3. 功能逻辑错误
4. 兼容性问题

**建议的修复方案：**
- 检查事件绑定
- 验证样式定义
- 确认功能逻辑
- 测试兼容性

**Bug报告预览：**
标题：${element.tagName}元素功能异常
优先级：中等
严重程度：中等

您希望我提交这个bug报告吗？`,
          timestamp: new Date(),
          status: 'sent',
          mode: activeMode,
        }
        setMessages(prev => [...prev, aiResponse])
      }, 2000)
    }
    
    // 在产品模式下自动生成需求分析
    if (activeMode === 'product') {
      const requirementMessage: Message = {
        id: Date.now().toString(),
        type: 'user',
        content: `我想基于这个页面元素提出产品需求：
元素信息：
- 标签：${element.tagName}
- 类名：${element.className}
- ID：${element.id}
- 路径：${element.path}

请帮我分析这个元素并生成产品需求。`,
        timestamp: new Date(),
        mode: activeMode,
      }
      setMessages(prev => [...prev, requirementMessage])
      
      // 模拟AI响应
      setTimeout(() => {
        const aiResponse: Message = {
          id: (Date.now() + 1).toString(),
          type: 'ai',
          content: `🎯 **产品需求分析报告**

**元素分析：**
基于您选择的页面元素，我进行了详细的产品需求分析：

**当前元素状态：**
- 元素类型：${element.tagName}
- 功能定位：${element.id ? '主要功能元素' : '普通界面元素'}
- 用户交互：${element.className.includes('btn') ? '交互按钮' : '展示元素'}
- 重要性：${element.id ? '高' : '中等'}

**用户体验分析：**
✅ **优点：**
- 元素功能明确
- 交互逻辑清晰
- 符合用户预期

🔧 **改进机会：**
1. **交互体验优化** - 可以添加更多用户反馈
2. **功能增强** - 可以扩展更多实用功能
3. **界面美化** - 可以优化视觉效果
4. **无障碍性** - 可以提升可访问性

**建议的产品需求：**

**需求1：用户体验优化**
- **目标**：提升用户交互体验
- **优先级**：高
- **预估工时**：3-5天
- **用户价值**：显著提升用户满意度

**需求2：功能扩展**
- **目标**：增强元素功能完整性
- **优先级**：中
- **预估工时**：5-7天
- **用户价值**：提高使用效率

**需求3：界面优化**
- **目标**：改善视觉效果和品牌一致性
- **优先级**：中
- **预估工时**：2-3天
- **用户价值**：提升产品专业度

**需求4：无障碍性改进**
- **目标**：提升可访问性
- **优先级**：低
- **预估工时**：3-4天
- **用户价值**：扩大用户覆盖范围

**实施建议：**
1. 优先实施用户体验优化（高ROI）
2. 根据用户反馈决定功能扩展
3. 在界面改版时统一优化
4. 长期规划无障碍性改进

您希望我为哪个需求生成详细的需求文档？`,
          timestamp: new Date(),
          status: 'sent',
          mode: activeMode,
        }
        setMessages(prev => [...prev, aiResponse])
      }, 2500)
    }
  }

  return (
    <>
      {/* AI对话按钮 */}
      <FloatButton
        icon={<MessageOutlined />}
        type="primary"
        style={{ right: 24, bottom: 24 }}
        onClick={() => setIsOpen(true)}
        badge={{ dot: true }}
      />

      {/* AI选择器（仅在测试模式下激活） */}
      {isSelecting && (
        <ElementSelector 
          onSelect={handleElementSelect}
          onStop={() => setIsSelecting(false)}
        />
      )}

      {/* AI对话面板 */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            right: 20,
            bottom: 80,
            width: 500,
            height: 700,
            background: 'white',
            borderRadius: 12,
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {/* 头部 */}
          <div
            style={{
              padding: 16,
              borderBottom: '1px solid #f0f0f0',
              background: '#fafafa',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Space>
              <RobotOutlined style={{ color: '#1890ff', fontSize: 20 }} />
              <div>
                <div style={{ fontWeight: 'bold', fontSize: 16 }}>AI助手</div>
                <div style={{ fontSize: 12, color: '#666' }}>
                  {getModeConfig(activeMode).description}
                </div>
              </div>
            </Space>
            <Space>
              <Badge count={messages.filter(m => m.type === 'ai').length}>
                <Button
                  type="text"
                  icon={<CloseOutlined />}
                  onClick={() => setIsOpen(false)}
                />
              </Badge>
            </Space>
          </div>

          {/* 模式选择 */}
          <div
            style={{
              padding: 12,
              borderBottom: '1px solid #f0f0f0',
              background: 'white',
            }}
          >
            <Select
              value={activeMode}
              onChange={setActiveMode}
              style={{ width: '100%' }}
              optionLabelProp="label"
            >
              {Object.entries({
                product: '产品模式',
                development: '开发模式',
                testing: '测试模式',
                usage: '使用模式'
              }).map(([key, label]) => {
                const config = getModeConfig(key as AIMode)
                return (
                  <Option key={key} value={key} label={label}>
                    <Space>
                      {config.icon}
                      <span>{label}</span>
                      <Tag color={config.color}>
                        {config.description}
                      </Tag>
                    </Space>
                  </Option>
                )
              })}
            </Select>

            {/* 测试模式和产品模式的元素选择功能 */}
            {(activeMode === 'testing' || activeMode === 'product') && (
              <Button
                type="primary"
                size="small"
                icon={activeMode === 'testing' ? <BugOutlined /> : <FileTextOutlined />}
                onClick={() => setIsSelecting(true)}
                style={{ marginTop: 8, width: '100%' }}
              >
                {activeMode === 'testing' ? '选择元素提Bug' : '选择元素提需求'}
              </Button>
            )}
          </div>

          {/* 消息区域 */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: 16,
              background: '#fafafa',
            }}
          >
            <List
              itemLayout="horizontal"
              dataSource={messages}
              renderItem={(message) => (
                <List.Item style={{ alignItems: 'flex-start', marginBottom: 16 }}>
                  <List.Item.Meta
                    avatar={
                      <Avatar
                        icon={message.type === 'user' ? <UserOutlined /> : <RobotOutlined />}
                        style={{
                          backgroundColor: message.type === 'user' ? '#87d068' : '#1890ff',
                        }}
                      />
                    }
                    description={
                      <div>
                        <div
                          style={{
                            background: message.type === 'user' ? '#f6ffed' : '#f0f9ff',
                            padding: '12px',
                            borderRadius: '8px',
                            border: message.type === 'user' ? '1px solid #b7eb8f' : '1px solid #91d5ff',
                            maxWidth: '100%',
                            wordBreak: 'break-word',
                            whiteSpace: 'pre-wrap',
                          }}
                        >
                          {message.content}
                        </div>
                        <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                          {message.timestamp.toLocaleTimeString()}
                          {message.mode && (
                            <Tag color={getModeConfig(message.mode).color} style={{ marginLeft: 8 }}>
                              {getModeConfig(message.mode).label}
                            </Tag>
                          )}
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

          {/* 输入区域 */}
          <div
            style={{
              padding: 16,
              borderTop: '1px solid #f0f0f0',
              background: 'white',
            }}
          >
            <Space.Compact style={{ width: '100%' }}>
              <TextArea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={`输入您的问题... (${getModeConfig(activeMode).label})`}
                onPressEnter={sendMessage}
                disabled={isLoading}
                autoSize={{ minRows: 2, maxRows: 4 }}
              />
              <Button
                type="primary"
                icon={<SendOutlined />}
                onClick={sendMessage}
                disabled={isLoading || !inputValue.trim()}
                style={{ height: 'auto' }}
              >
                发送
              </Button>
            </Space.Compact>
          </div>
        </div>
      )}
    </>
  )
}

// 导入ElementSelector组件
const ElementSelector: React.FC<any> = ({ onSelect, onStop }) => {
  const [hoveredElement, setHoveredElement] = useState<HTMLElement | null>(null)

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      const element = event.target as HTMLElement
      if (!element || element.closest('.universal-ai-selector')) return
      setHoveredElement(element)
    }

    const handleClick = (event: MouseEvent) => {
      const element = event.target as HTMLElement
      if (!element || element.closest('.universal-ai-selector')) return
      
      const elementInfo = {
        tagName: element.tagName.toLowerCase(),
        className: element.className || '',
        id: element.id || '',
        path: getElementPath(element),
        rect: element.getBoundingClientRect(),
      }
      
      onSelect(elementInfo)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onStop()
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('click', handleClick, true)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('click', handleClick, true)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [onSelect, onStop])

  const getElementPath = (element: Element): string => {
    const path: string[] = []
    let current = element
    
    while (current && current.nodeType === Node.ELEMENT_NODE) {
      let selector = current.tagName.toLowerCase()
      if (current.id) selector += `#${current.id}`
      else if (current.className) selector += `.${current.className.trim().replace(/\s+/g, '.')}`
      path.unshift(selector)
      current = current.parentElement!
    }
    
    return path.join(' > ')
  }

  return (
    <div className="universal-ai-selector" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      zIndex: 9999,
      background: 'rgba(0, 0, 0, 0.1)',
    }}>
      {hoveredElement && (
        <div style={{
          position: 'absolute',
          left: hoveredElement.getBoundingClientRect().left,
          top: hoveredElement.getBoundingClientRect().top,
          width: hoveredElement.getBoundingClientRect().width,
          height: hoveredElement.getBoundingClientRect().height,
          border: '2px solid #ff4d4f',
          background: 'rgba(255, 77, 79, 0.1)',
          pointerEvents: 'none',
        }} />
      )}
      <div style={{
        position: 'fixed',
        top: 20,
        left: '50%',
        transform: 'translateX(-50%)',
        background: '#ff4d4f',
        color: 'white',
        padding: '8px 16px',
        borderRadius: '4px',
        zIndex: 10001,
        fontSize: '14px',
      }}>
        点击选择有问题的元素，按 ESC 取消
      </div>
    </div>
  )
}

export default UniversalAIChat