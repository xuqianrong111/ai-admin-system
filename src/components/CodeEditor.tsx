import React, { useState, useRef, useEffect } from 'react'
import { Card, Button, Space, Select, Input, message, Tabs, Tag, Alert } from 'antd'
import { CodeOutlined, SearchOutlined, DiffOutlined, CheckOutlined } from '@ant-design/icons'
import MonacoEditor from '@monaco-editor/react'

const { Option } = Select
const { TabPane } = Tabs

interface CodeEditorProps {
  selectedElement: any
}

interface CodeFile {
  path: string
  content: string
  language: string
  modified: boolean
}

const CodeEditor: React.FC<CodeEditorProps> = ({ selectedElement }) => {
  const [files, setFiles] = useState<CodeFile[]>([])
  const [activeFile, setActiveFile] = useState<string>('')
  const [searchTerm, setSearchTerm] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [modification, setModification] = useState('')

  // 模拟文件内容
  const mockFiles = [
    {
      path: 'src/components/Button/index.tsx',
      content: `import React from 'react';
import { Button as AntButton } from 'antd';
import type { ButtonProps } from 'antd';

interface CustomButtonProps extends ButtonProps {
  // 自定义属性
  variant?: 'primary' | 'secondary' | 'text';
}

const CustomButton: React.FC<CustomButtonProps> = ({ 
  variant = 'primary',
  children,
  ...props 
}) => {
  return (
    <AntButton
      type={variant === 'secondary' ? 'default' : variant === 'text' ? 'link' : 'primary'}
      {...props}
    >
      {children}
    </AntButton>
  );
};

export default CustomButton;`,
      language: 'typescript'
    },
    {
      path: 'src/components/Button/index.less',
      content: `.custom-button {
  &.primary {
    background-color: #1890ff;
    border-color: #1890ff;
    
    &:hover {
      background-color: #40a9ff;
      border-color: #40a9ff;
    }
  }
  
  &.secondary {
    background-color: transparent;
    border-color: #d9d9d9;
    color: rgba(0, 0, 0, 0.85);
    
    &:hover {
      color: #1890ff;
      border-color: #1890ff;
    }
  }
  
  &.text {
    border: none;
    color: #1890ff;
    
    &:hover {
      color: #40a9ff;
    }
  }
}`,
      language: 'css'
    }
  ]

  // 初始化文件
  useEffect(() => {
    const initializedFiles = mockFiles.map(file => ({
      ...file,
      modified: false
    }))
    setFiles(initializedFiles)
    setActiveFile(initializedFiles[0].path)
  }, [])

  // 获取当前文件
  const getCurrentFile = () => {
    return files.find(file => file.path === activeFile)
  }

  // 更新文件内容
  const updateFileContent = (content: string) => {
    setFiles(prev => prev.map(file => 
      file.path === activeFile 
        ? { ...file, content, modified: true }
        : file
    ))
  }

  // 搜索代码
  const searchCode = async () => {
    if (!searchTerm.trim()) {
      message.warning('请输入搜索关键词')
      return
    }

    setIsSearching(true)
    try {
      // 模拟搜索过程
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const results = files.filter(file => 
        file.content.toLowerCase().includes(searchTerm.toLowerCase())
      )
      
      if (results.length > 0) {
        message.success(`找到 ${results.length} 个相关文件`)
      } else {
        message.info('未找到相关文件')
      }
    } catch (error) {
      message.error('搜索失败')
    } finally {
      setIsSearching(false)
    }
  }

  // 生成代码修改建议
  const generateModification = () => {
    if (!selectedElement) {
      message.warning('请先选择页面元素')
      return
    }

    const suggestions = [
      `// 优化元素的事件处理
const handleElementClick = (event: React.MouseEvent) => {
  event.preventDefault();
  // 添加点击处理逻辑
  console.log('Element clicked:', event.target);
  
  // TODO: 实现具体功能
};`,
      `// 添加元素状态管理
const [elementState, setElementState] = useState({
  isLoading: false,
  hasError: false,
  data: null
});

// 优化元素渲染
const renderElement = () => {
  if (elementState.isLoading) {
    return <Spin />;
  }
  
  if (elementState.hasError) {
    return <Alert message="加载失败" type="error" />;
  }
  
  return (
    <div onClick={handleElementClick}>
      {/* 元素内容 */}
    </div>
  );
};`,
      `// 添加元素样式优化
const elementStyles = {
  container: {
    padding: '12px',
    borderRadius: '8px',
    backgroundColor: '#ffffff',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    transition: 'all 0.3s ease',
    
    '&:hover': {
      boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)',
      transform: 'translateY(-2px)'
    }
  }
};`
    ]

    const randomSuggestion = suggestions[Math.floor(Math.random() * suggestions.length)]
    setModification(randomSuggestion)
    message.success('已生成代码修改建议')
  }

  // 应用修改
  const applyModification = () => {
    if (!modification) {
      message.warning('没有可应用的修改')
      return
    }

    const currentFile = getCurrentFile()
    if (currentFile) {
      const newContent = currentFile.content + '\n\n' + modification
      updateFileContent(newContent)
      setModification('')
      message.success('修改已应用')
    }
  }

  // 提交代码
  const submitCode = async () => {
    const modifiedFiles = files.filter(file => file.modified)
    if (modifiedFiles.length === 0) {
      message.warning('没有修改需要提交')
      return
    }

    try {
      // 模拟提交过程
      console.log('提交代码:', {
        files: modifiedFiles,
        timestamp: new Date(),
        message: 'AI辅助代码修改'
      })
      
      message.success('代码提交成功！')
      setFiles(prev => prev.map(file => ({ ...file, modified: false })))
    } catch (error) {
      message.error('代码提交失败')
    }
  }

  // 获取语言
  const getLanguage = (path: string) => {
    const ext = path.split('.').pop()?.toLowerCase()
    const languageMap: { [key: string]: string } = {
      'tsx': 'typescript',
      'ts': 'typescript',
      'jsx': 'javascript',
      'js': 'javascript',
      'css': 'css',
      'less': 'css',
      'scss': 'css',
      'json': 'json',
      'md': 'markdown'
    }
    return languageMap[ext || ''] || 'plaintext'
  }

  return (
    <div>
      <Card 
        title="代码编辑器" 
        extra={
          <Space>
            <Input
              placeholder="搜索代码..."
              style={{ width: 200 }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onPressEnter={searchCode}
            />
            <Button 
              icon={<SearchOutlined />}
              onClick={searchCode}
              loading={isSearching}
            >
              搜索
            </Button>
            <Button 
              type="primary" 
              icon={<CodeOutlined />}
              onClick={generateModification}
              disabled={!selectedElement}
            >
              AI生成
            </Button>
            <Button 
              icon={<CheckOutlined />}
              onClick={submitCode}
              disabled={!files.some(f => f.modified)}
            >
              提交代码
            </Button>
          </Space>
        }
      >

        {selectedElement && (
          <Alert
            message={`选中元素: ${selectedElement.tagName}`}
            description={`路径: ${selectedElement.path}`}
            type="info"
            style={{ marginBottom: 16 }}
          />
        )}

        <div style={{ display: 'flex', height: '600px' }}>
          {/* 文件列表 */}
          <div style={{ width: 250, borderRight: '1px solid #f0f0f0', padding: '8px' }}>
            <h4>文件列表</h4>
            <div style={{ marginTop: 8 }}>
              {files.map(file => (
                <div
                  key={file.path}
                  onClick={() => setActiveFile(file.path)}
                  style={{
                    padding: '8px',
                    cursor: 'pointer',
                    backgroundColor: activeFile === file.path ? '#f0f0f0' : 'transparent',
                    borderRadius: '4px',
                    marginBottom: '4px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <span style={{ fontSize: '12px' }}>{file.path}</span>
                  {file.modified && (
                    <Tag color="orange">已修改</Tag>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 代码编辑器 */}
          <div style={{ flex: 1, padding: '8px' }}>
            <div style={{ marginBottom: 8, display: 'flex', justifyContent: 'space-between' }}>
              <span>{activeFile}</span>
              <Space>
                <Tag color="blue">{getLanguage(activeFile)}</Tag>
                {getCurrentFile()?.modified && (
                  <Tag color="orange">未保存</Tag>
                )}
              </Space>
            </div>
            
            <div className="code-editor-container">
              <MonacoEditor
                height="500px"
                language={getLanguage(activeFile)}
                value={getCurrentFile()?.content || ''}
                onChange={(value) => value && updateFileContent(value)}
                theme="vs-dark"
                options={{
                  fontSize: 14,
                  wordWrap: 'on',
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                }}
              />
            </div>
          </div>
        </div>

        {modification && (
          <Card 
            title="AI修改建议" 
            size="small" 
            style={{ marginTop: 16 }}
            extra={
              <Space>
                <Button size="small" onClick={() => setModification('')}>
                  取消
                </Button>
                <Button 
                  type="primary" 
                  size="small" 
                  icon={<CheckOutlined />}
                  onClick={applyModification}
                >
                  应用修改
                </Button>
              </Space>
            }
          >
            <pre style={{ 
              background: '#f5f5f5', 
              padding: '12px', 
              borderRadius: '4px',
              overflow: 'auto',
              maxHeight: '200px'
            }}>
              {modification}
            </pre>
          </Card>
        )}
      </Card>
    </div>
  )
}

export default CodeEditor