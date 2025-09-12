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
  CloseOutlined,
  SettingOutlined,
  ClearOutlined
} from '@ant-design/icons'
import { saveBugReport, BugReport } from '../services/bugService'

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
  const [pendingElementData, setPendingElementData] = useState<any>(null) // 存储待处理的DOM元素数据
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

  /**
   * 调用后端AI服务
   */
  const callAIService = async (content: string, mode: AIMode): Promise<string> => {
    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: content,
          mode: mode,
          context: {
            currentPage,
            pageContext
          }
        })
      })

      if (!response.ok) {
        throw new Error(`AI服务响应错误: ${response.status}`)
      }

      const data = await response.json()
      return data.response || '抱歉，AI服务暂时无法处理您的请求。'
    } catch (error) {
      console.error('AI服务调用失败:', error)
      throw error
    }
  }

  /**
   * 生成AI响应
   * 在测试模式下，如果消息包含DOM数据，会调用保存接口将bug数据保存到数据库
   */
  const generateAIResponse = async (userInput: string): Promise<string> => {
    // 检查是否是测试模式下包含DOM数据的bug报告
    if (activeMode === 'testing' && userInput.includes('**元素信息：**') && userInput.includes('请帮我生成完整的bug报告并保存到数据库')) {
      try {
        // 解析用户输入中的元素信息和问题描述
        const elementInfoMatch = userInput.match(/- 标签：(.+?)\n- 类名：(.+?)\n- ID：(.+?)\n- 路径：(.+?)\n/)
        const descriptionMatch = userInput.match(/\*\*问题描述：\*\*\n([\s\S]+?)\n\n请帮我生成完整的bug报告/)
        
        if (elementInfoMatch && descriptionMatch) {
          const [, tagName, className, id, path] = elementInfoMatch
          const description = descriptionMatch[1].trim()
          
          // 构建bug报告数据
          const bugData: Partial<BugReport> = {
            title: `${tagName}元素功能异常`,
            description: description,
            severity: 'medium',
            priority: 'medium',
            elementInfo: {
              tagName,
              className,
              id,
              path
            },
            actualBehavior: description,
            expectedBehavior: '元素应该正常工作',
            reproductionSteps: [
              '1. 导航到相关页面',
              `2. 定位到${tagName}元素`,
              '3. 执行相关操作',
              '4. 观察异常行为'
            ]
          }
          
          // 调用保存接口
          const saveResult = await saveBugReport(bugData)
          
          if (saveResult.success) {
            return `🐛 **Bug报告已生成并保存**

**报告ID：** ${saveResult.id}

**元素信息：**
- 标签：${tagName}
- 类名：${className}
- ID：${id}
- 路径：${path}

**问题描述：**
${description}

**问题分析：**
基于您提供的信息，我已经生成了完整的bug报告：

**严重程度：** 中等
**优先级：** 中等
**状态：** 待处理

**复现步骤：**
1. 导航到相关页面
2. 定位到${tagName}元素
3. 执行相关操作
4. 观察异常行为

**预期行为：** 元素应该正常工作
**实际行为：** ${description}

**环境信息：**
- 浏览器：${navigator.userAgent.includes('Chrome') ? 'Chrome' : 'Other'}
- 操作系统：${navigator.platform}
- 版本：1.0.0

✅ **Bug报告已成功保存到数据库！**

您可以在Bug管理页面查看和跟踪此问题的处理进度。`
          } else {
            return `❌ **保存失败**

生成bug报告时遇到问题：${saveResult.message}

**临时报告：**
- 元素：${tagName}
- 问题：${description}

请稍后重试或联系管理员。`
          }
        }
      } catch (error) {
        console.error('处理bug报告时出错:', error)
        return `❌ **处理失败**

生成bug报告时发生错误，请稍后重试。

**错误信息：** ${error instanceof Error ? error.message : '未知错误'}`
      }
    }
    
    // 对于非bug报告的普通对话，调用后端AI服务
    try {
      return await callAIService(userInput, activeMode)
    } catch (error) {
      // 如果后端服务不可用，使用备用响应
      console.warn('后端AI服务不可用，使用备用响应:', error)
      
      const fallbackResponses = {
        product: `🎯 **产品分析** (离线模式)

基于您的输入"${userInput}"，我提供以下产品建议：

**核心价值：**
- 提升用户体验
- 优化功能流程
- 增强产品竞争力

**实施建议：**
1. 用户需求调研
2. 功能优先级评估
3. 技术可行性分析
4. 迭代计划制定

💡 *提示：连接到后端服务后可获得更智能的AI分析*`,
        development: `⚡ **开发建议** (离线模式)

针对"${userInput}"的技术分析：

**技术方案：**
\`\`\`typescript
// 推荐实现方式
const implementation = {
  framework: 'React + TypeScript',
  architecture: '组件化设计',
  testing: 'Jest + Testing Library'
}
\`\`\`

**关键要点：**
- 代码可维护性
- 性能优化
- 错误处理
- 单元测试覆盖

💡 *提示：连接到后端服务后可获得更详细的代码建议*`,
        testing: `🧪 **测试分析** (离线模式)

问题记录："${userInput}"

**测试策略：**
- 功能验证测试
- 用户体验测试
- 兼容性测试
- 性能基准测试

**建议操作：**
1. 使用"选择元素"功能标记问题
2. 详细描述复现步骤
3. 记录预期与实际结果差异

💡 *提示：连接到后端服务后可自动生成详细bug报告*`,
        usage: `❓ **使用指导** (离线模式)

关于"${userInput}"的操作说明：

**基本步骤：**
1. 确认当前页面功能
2. 按照界面引导操作
3. 查看操作反馈
4. 完成目标任务

**实用技巧：**
- 🔍 善用搜索功能
- ⌨️ 记住常用快捷键
- 📱 注意响应式布局
- 💾 及时保存工作进度

💡 *提示：连接到后端服务后可获得更个性化的使用建议*`
      }

      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(fallbackResponses[activeMode])
        }, 1000)
      })
    }
  }

  /**
   * 发送消息函数
   * 在测试模式下，如果有待处理的DOM数据，会将DOM数据和用户输入一起发送
   */
  const sendMessage = async () => {
    if (!inputValue.trim()) return

    // 检查是否有待处理的DOM数据（测试模式下）
    let messageContent = inputValue
    if (activeMode === 'testing' && pendingElementData) {
      messageContent = `我发现了页面元素问题：

**元素信息：**
- 标签：${pendingElementData.tagName}
- 类名：${pendingElementData.className}
- ID：${pendingElementData.id}
- 路径：${pendingElementData.path}

**问题描述：**
${inputValue}

请帮我生成完整的bug报告并保存到数据库。`
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: messageContent,
      timestamp: new Date(),
      status: 'sending',
      mode: activeMode,
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsLoading(true)

    try {
      const aiResponse = await generateAIResponse(messageContent)
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: aiResponse,
        timestamp: new Date(),
        status: 'sent',
        mode: activeMode,
      }

      setMessages(prev => [...prev, aiMessage])
      
      // 清除待处理的DOM数据
      if (activeMode === 'testing' && pendingElementData) {
        setPendingElementData(null)
      }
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

  /**
   * 处理元素选择
   * 在测试模式下，只存储DOM数据，等待用户输入bug描述
   */
  const handleElementSelect = (element: any) => {
    setSelectedElement(element)
    setIsSelecting(false)
    
    // 在测试模式下存储DOM数据，不自动发送消息
    if (activeMode === 'testing') {
      setPendingElementData(element)
      
      // 显示提示消息，引导用户输入bug描述
      const promptMessage: Message = {
        id: Date.now().toString(),
        type: 'ai',
        content: `✅ **已选择页面元素**

**元素信息：**
- 标签：${element.tagName}
- 类名：${element.className}
- ID：${element.id}
- 路径：${element.path}

💡 **请描述您发现的问题：**
请在下方输入框中详细描述这个元素存在的问题，我会结合元素信息为您生成完整的bug报告并保存到数据库。`,
        timestamp: new Date(),
        status: 'sent',
        mode: activeMode,
      }
      setMessages(prev => [...prev, promptMessage])
      return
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
              <>
                <Button
                  type="primary"
                  size="small"
                  icon={activeMode === 'testing' ? <BugOutlined /> : <FileTextOutlined />}
                  onClick={() => setIsSelecting(true)}
                  style={{ marginTop: 8, width: '100%' }}
                >
                  {activeMode === 'testing' ? '选择元素提Bug' : '选择元素提需求'}
                </Button>
                
                {/* 显示已选择元素的状态提示 */}
                {activeMode === 'testing' && pendingElementData && (
                  <div style={{
                    marginTop: 8,
                    padding: '8px 12px',
                    backgroundColor: '#f6ffed',
                    border: '1px solid #b7eb8f',
                    borderRadius: '6px',
                    fontSize: '12px'
                  }}>
                    <div style={{ color: '#52c41a', fontWeight: 'bold', marginBottom: 4 }}>
                      ✅ 已选择元素
                    </div>
                    <div style={{ color: '#666' }}>
                      {pendingElementData.tagName} {pendingElementData.id && `#${pendingElementData.id}`}
                    </div>
                    <div style={{ color: '#1890ff', marginTop: 4 }}>
                      💡 请在下方描述发现的问题
                    </div>
                  </div>
                )}
              </>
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
                        {/* 消息头部 */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{
                              width: '8px',
                              height: '8px',
                              borderRadius: '50%',
                              backgroundColor: message.type === 'user' ? '#87d068' : '#52c41a'
                            }}></div>
                            <span style={{
                              fontSize: '12px',
                              fontWeight: 'bold',
                              color: message.type === 'user' ? '#52c41a' : '#1890ff'
                            }}>
                              {message.type === 'user' ? '您' : 'AI助手'}
                            </span>
                          </div>
                          <div style={{ fontSize: '12px', color: '#999' }}>
                            {message.timestamp.toLocaleTimeString()}
                          </div>
                        </div>
                        
                        {/* 消息内容 */}
                        <div
                          style={{
                            background: message.type === 'user' ? '#f6ffed' : '#f0f9ff',
                            padding: '12px',
                            borderRadius: '8px',
                            border: message.type === 'user' ? '1px solid #b7eb8f' : '1px solid #91d5ff',
                            maxWidth: '100%',
                            wordBreak: 'break-word',
                            whiteSpace: 'pre-wrap',
                            lineHeight: '1.6',
                            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                          }}
                        >
                          {message.content}
                        </div>
                        
                        {/* 消息操作 */}
                        {message.type === 'ai' && (
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'flex-end',
                            marginTop: '8px',
                            paddingTop: '8px',
                            borderTop: '1px solid #f0f0f0',
                            gap: '12px'
                          }}>
                            <Button
                              type="text"
                              size="small"
                              style={{ fontSize: '12px', color: '#666' }}
                              onClick={() => navigator.clipboard.writeText(message.content)}
                            >
                              📋 复制
                            </Button>
                            <Button
                              type="text"
                              size="small"
                              style={{ fontSize: '12px', color: '#666' }}
                              onClick={() => {
                                console.log('重新生成响应')
                              }}
                            >
                              🔄 重新生成
                            </Button>
                          </div>
                        )}
                        
                        {/* 标签和状态 */}
                        <div style={{ marginTop: '8px' }}>
                          {message.mode && (
                            <Tag color={getModeConfig(message.mode).color}>
                              {getModeConfig(message.mode).label}
                            </Tag>
                          )}
                          {message.status === 'error' && (
                            <Tag color="red">发送失败</Tag>
                          )}
                        </div>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
            
            {/* 加载状态 */}
            {isLoading && (
              <div style={{ textAlign: 'center', padding: '16px' }}>
                <div style={{
                  background: 'white',
                  border: '1px solid #d9d9d9',
                  padding: '16px',
                  borderRadius: '8px',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                  maxWidth: '80%',
                  margin: '0 auto'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <div style={{
                        width: '8px',
                        height: '8px',
                        backgroundColor: '#1890ff',
                        borderRadius: '50%',
                        animation: 'bounce 1.4s infinite ease-in-out both'
                      }}></div>
                      <div style={{
                        width: '8px',
                        height: '8px',
                        backgroundColor: '#1890ff',
                        borderRadius: '50%',
                        animation: 'bounce 1.4s infinite ease-in-out both',
                        animationDelay: '0.16s'
                      }}></div>
                      <div style={{
                        width: '8px',
                        height: '8px',
                        backgroundColor: '#1890ff',
                        borderRadius: '50%',
                        animation: 'bounce 1.4s infinite ease-in-out both',
                        animationDelay: '0.32s'
                      }}></div>
                    </div>
                    <span style={{ color: '#666', fontSize: '14px' }}>AI正在分析并生成回复...</span>
                  </div>
                  <div style={{ marginTop: '8px', fontSize: '12px', color: '#999' }}>
                    根据您选择的{getModeConfig(activeMode).label}模式进行处理
                  </div>
                </div>
              </div>
            )}
            
            {/* 空状态提示 */}
            {messages.length === 0 && !isLoading && (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>
                  {getModeConfig(activeMode).icon}
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#333', marginBottom: '8px' }}>
                  {getModeConfig(activeMode).label}模式
                </h3>
                <p style={{ color: '#666', fontSize: '14px', maxWidth: '300px', marginBottom: '16px' }}>
                  {getModeConfig(activeMode).description}
                </p>
                <div style={{ fontSize: '12px', color: '#999' }}>
                  开始对话，体验智能AI助手的强大功能
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* 输入区域 */}
          <div
            style={{
              padding: 16,
              borderTop: '1px solid #f0f0f0',
              background: '#fafafa',
            }}
          >
            {/* 快捷操作栏 */}
            <div style={{ marginBottom: 12, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {activeMode === 'testing' && (
                <>
                  <Button 
                    size="small" 
                    icon={<BugOutlined />}
                    onClick={() => setIsSelecting(true)}
                    disabled={isLoading}
                    style={{ display: 'flex', alignItems: 'center' }}
                  >
                    选择元素
                  </Button>
                  <Button 
                    size="small" 
                    type="text"
                    onClick={() => setInputValue('页面加载速度很慢，请帮我分析可能的原因')}
                    disabled={isLoading}
                  >
                    💡 性能问题
                  </Button>
                  <Button 
                    size="small" 
                    type="text"
                    onClick={() => setInputValue('按钮点击没有反应，请帮我检查')}
                    disabled={isLoading}
                  >
                    💡 交互问题
                  </Button>
                </>
              )}
              {activeMode === 'product' && (
                <>
                  <Button 
                    size="small" 
                    icon={<FileTextOutlined />}
                    onClick={() => setInputValue('请帮我分析当前页面的用户体验问题')}
                    disabled={isLoading}
                  >
                    分析用户体验
                  </Button>
                  <Button 
                    size="small" 
                    type="text"
                    onClick={() => setInputValue('请帮我优化页面布局和交互流程')}
                    disabled={isLoading}
                  >
                    💡 优化建议
                  </Button>
                  <Button 
                    size="small" 
                    type="text"
                    onClick={() => setInputValue('请分析竞品功能并提供改进方案')}
                    disabled={isLoading}
                  >
                    💡 竞品分析
                  </Button>
                </>
              )}
              {activeMode === 'development' && (
                <>
                  <Button 
                    size="small" 
                    icon={<CodeOutlined />}
                    onClick={() => setInputValue('请帮我审查这段代码的质量和安全性')}
                    disabled={isLoading}
                  >
                    代码审查
                  </Button>
                  <Button 
                    size="small" 
                    type="text"
                    onClick={() => setInputValue('请帮我优化代码性能')}
                    disabled={isLoading}
                  >
                    💡 性能优化
                  </Button>
                  <Button 
                    size="small" 
                    type="text"
                    onClick={() => setInputValue('请帮我重构这段代码')}
                    disabled={isLoading}
                  >
                    💡 代码重构
                  </Button>
                </>
              )}
              {activeMode === 'usage' && (
                <>
                  <Button 
                    size="small" 
                    type="text"
                    onClick={() => setInputValue('这个功能怎么使用？')}
                    disabled={isLoading}
                  >
                    💡 使用指南
                  </Button>
                  <Button 
                    size="small" 
                    type="text"
                    onClick={() => setInputValue('遇到问题了，请帮我解决')}
                    disabled={isLoading}
                  >
                    💡 问题解决
                  </Button>
                </>
              )}
            </div>
            
            {/* 输入框区域 */}
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1, position: 'relative' }}>
                <TextArea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={
                    activeMode === 'testing' && pendingElementData 
                      ? '请描述您发现的问题...'
                      : `在${getModeConfig(activeMode).label}模式下输入您的问题...`
                  }
                  onPressEnter={(e) => {
                    if (!e.shiftKey) {
                      e.preventDefault()
                      sendMessage()
                    }
                  }}
                  disabled={isLoading}
                  autoSize={{ minRows: 1, maxRows: 4 }}
                  style={{
                    borderRadius: '8px',
                    border: '1px solid #d9d9d9',
                    boxShadow: 'none',
                    resize: 'none'
                  }}
                />
                
                {/* 字数统计 */}
                <div style={{
                  position: 'absolute',
                  bottom: 8,
                  right: 8,
                  fontSize: '12px',
                  color: '#999'
                }}>
                  {inputValue.length}/1000
                </div>
              </div>
              
              {/* 发送按钮 */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <Button
                  type="primary"
                  icon={<SendOutlined />}
                  onClick={sendMessage}
                  disabled={isLoading || !inputValue.trim()}
                  style={{
                    height: 'auto',
                    minHeight: '40px',
                    borderRadius: '8px',
                    background: isLoading || !inputValue.trim() ? '#d9d9d9' : 'linear-gradient(135deg, #1890ff, #722ed1)',
                    border: 'none'
                  }}
                >
                  {isLoading ? '发送中...' : '发送'}
                </Button>
                
                {/* 清空按钮 */}
                {inputValue && (
                  <Button 
                    size="small"
                    type="text"
                    icon={<CloseOutlined />}
                    onClick={() => setInputValue('')}
                    style={{ color: '#999' }}
                  >
                    清空
                  </Button>
                )}
              </div>
            </div>
            
            {/* 提示信息 */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 8,
              fontSize: '12px',
              color: '#999'
            }}>
              <span>按 Shift + Enter 换行，Enter 发送</span>
              <span>当前模式：{getModeConfig(activeMode).label}</span>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// 增强的元素选择器组件
const ElementSelector: React.FC<any> = ({ onSelect, onStop }) => {
  const [hoveredElement, setHoveredElement] = useState<HTMLElement | null>(null)
  const [elementInfo, setElementInfo] = useState<string>('')

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      const element = event.target as HTMLElement
      if (!element || element.closest('.universal-ai-selector')) return
      
      setHoveredElement(element)
      
      // 生成元素信息提示
      const tagName = element.tagName.toLowerCase()
      const id = element.id ? `#${element.id}` : ''
      const className = element.className ? `.${element.className.split(' ')[0]}` : ''
      const text = element.textContent?.slice(0, 20) || ''
      
      setElementInfo(`${tagName}${id}${className}${text ? ` "${text}..."` : ''}`)
    }

    const handleClick = (event: MouseEvent) => {
      event.preventDefault()
      event.stopPropagation()
      
      const element = event.target as HTMLElement
      if (!element || element.closest('.universal-ai-selector')) return
      
      const elementInfo = {
        tagName: element.tagName.toLowerCase(),
        className: element.className || '',
        id: element.id || '',
        path: getElementPath(element),
        rect: element.getBoundingClientRect(),
        text: element.textContent?.slice(0, 100) || '',
        attributes: getElementAttributes(element)
      }
      
      onSelect(elementInfo)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onStop()
      }
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('click', handleClick, true)
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.cursor = 'crosshair'

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('click', handleClick, true)
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.cursor = 'default'
    }
  }, [onSelect, onStop])

  const getElementPath = (element: Element): string => {
    const path: string[] = []
    let current = element
    
    while (current && current.nodeType === Node.ELEMENT_NODE && current !== document.body) {
      let selector = current.tagName.toLowerCase()
      if (current.id) {
        selector += `#${current.id}`
        path.unshift(selector)
        break // ID是唯一的，可以停止
      } else if (current.className) {
        const classes = current.className.trim().split(/\s+/)
        if (classes.length > 0) {
          selector += `.${classes[0]}`
        }
      }
      
      // 添加nth-child选择器以提高精确性
      const siblings = Array.from(current.parentElement?.children || [])
      const index = siblings.indexOf(current)
      if (index > 0) {
        selector += `:nth-child(${index + 1})`
      }
      
      path.unshift(selector)
      current = current.parentElement!
    }
    
    return path.join(' > ')
  }

  const getElementAttributes = (element: HTMLElement): Record<string, string> => {
    const attrs: Record<string, string> = {}
    for (let i = 0; i < element.attributes.length; i++) {
      const attr = element.attributes[i]
      attrs[attr.name] = attr.value
    }
    return attrs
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
      background: 'rgba(0, 0, 0, 0.2)',
      backdropFilter: 'blur(1px)'
    }}>
      {hoveredElement && (
        <>
          {/* 高亮框 */}
          <div style={{
            position: 'absolute',
            left: hoveredElement.getBoundingClientRect().left - 2,
            top: hoveredElement.getBoundingClientRect().top - 2,
            width: hoveredElement.getBoundingClientRect().width + 4,
            height: hoveredElement.getBoundingClientRect().height + 4,
            border: '2px solid #1890ff',
            background: 'rgba(24, 144, 255, 0.1)',
            pointerEvents: 'none',
            borderRadius: '4px',
            boxShadow: '0 0 10px rgba(24, 144, 255, 0.5)',
            animation: 'pulse 1.5s infinite'
          }} />
          
          {/* 元素信息提示 */}
          <div style={{
            position: 'absolute',
            left: hoveredElement.getBoundingClientRect().left,
            top: hoveredElement.getBoundingClientRect().top - 35,
            background: '#1890ff',
            color: 'white',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '12px',
            fontFamily: 'monospace',
            whiteSpace: 'nowrap',
            maxWidth: '300px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)'
          }}>
            {elementInfo}
          </div>
        </>
      )}
      
      {/* 顶部指导栏 */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        background: 'linear-gradient(135deg, #1890ff, #722ed1)',
        color: 'white',
        padding: '12px 20px',
        zIndex: 10001,
        fontSize: '14px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '16px' }}>🎯</span>
          <span>将鼠标悬停在元素上查看详情，点击选择目标元素</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '12px', opacity: 0.9 }}>按 ESC 取消</span>
          <button
            onClick={onStop}
            style={{
              background: 'rgba(255, 255, 255, 0.2)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              color: 'white',
              padding: '4px 12px',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            取消选择
          </button>
        </div>
      </div>
      
      {/* CSS动画 */}
      <style>{`
        @keyframes pulse {
          0% { box-shadow: 0 0 10px rgba(24, 144, 255, 0.5); }
          50% { box-shadow: 0 0 20px rgba(24, 144, 255, 0.8); }
          100% { box-shadow: 0 0 10px rgba(24, 144, 255, 0.5); }
        }
      `}</style>
    </div>
  )
}

export default UniversalAIChat