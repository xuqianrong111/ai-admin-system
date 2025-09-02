import React from 'react'
import { Layout } from 'antd'
import { Routes, Route } from 'react-router-dom'
import BasicLayout from '@/components/BasicLayout'
import Dashboard from '@/pages/Dashboard'
import BugManagement from '@/pages/BugManagement'
import RequirementManagement from '@/pages/RequirementManagement'
import CodeManagement from '@/pages/CodeManagement'
import AIAssistant from '@/pages/AIAssistant'
import GitConfig from '@/pages/GitConfig'
import DemoPage from '@/pages/DemoPage'

const App: React.FC = () => {
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <BasicLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/bugs" element={<BugManagement />} />
          <Route path="/requirements" element={<RequirementManagement />} />
          <Route path="/code" element={<CodeManagement />} />
          <Route path="/ai-assistant" element={<AIAssistant />} />
          <Route path="/git-config" element={<GitConfig />} />
          <Route path="/demo" element={<DemoPage />} />
        </Routes>
      </BasicLayout>
    </Layout>
  )
}

export default App