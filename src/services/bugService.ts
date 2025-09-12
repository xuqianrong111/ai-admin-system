/**
 * Bug报告服务
 * 提供bug报告的保存、查询等功能
 */

export interface BugReport {
  id?: string
  title: string
  description: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  priority: 'low' | 'medium' | 'high'
  status: 'open' | 'in_progress' | 'resolved' | 'closed'
  elementInfo?: {
    tagName: string
    className: string
    id: string
    path: string
  }
  reporter: string
  assignee?: string
  createdAt: Date
  updatedAt: Date
  screenshots?: string[]
  reproductionSteps?: string[]
  expectedBehavior?: string
  actualBehavior?: string
  environment?: {
    browser: string
    os: string
    version: string
  }
}

/**
 * 保存bug报告到数据库
 * @param bugData bug报告数据
 * @returns 保存结果
 */
export const saveBugReport = async (bugData: Partial<BugReport>): Promise<{ success: boolean; id?: string; message: string }> => {
  try {
    // 模拟API调用，实际项目中需要调用真实的后端API
    const bugReport: BugReport = {
      id: Date.now().toString(),
      title: bugData.title || '未命名bug',
      description: bugData.description || '',
      severity: bugData.severity || 'medium',
      priority: bugData.priority || 'medium',
      status: 'open',
      elementInfo: bugData.elementInfo,
      reporter: 'AI助手',
      createdAt: new Date(),
      updatedAt: new Date(),
      reproductionSteps: bugData.reproductionSteps || [],
      expectedBehavior: bugData.expectedBehavior,
      actualBehavior: bugData.actualBehavior,
      environment: {
        browser: navigator.userAgent.includes('Chrome') ? 'Chrome' : 'Other',
        os: navigator.platform,
        version: '1.0.0'
      }
    }

    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 1000))

    // 模拟保存到本地存储（实际项目中应该调用后端API）
    const existingBugs = JSON.parse(localStorage.getItem('bugReports') || '[]')
    existingBugs.push(bugReport)
    localStorage.setItem('bugReports', JSON.stringify(existingBugs))

    console.log('Bug报告已保存:', bugReport)

    return {
      success: true,
      id: bugReport.id,
      message: 'Bug报告保存成功'
    }
  } catch (error) {
    console.error('保存bug报告失败:', error)
    return {
      success: false,
      message: '保存bug报告失败，请稍后重试'
    }
  }
}

/**
 * 获取所有bug报告
 * @returns bug报告列表
 */
export const getBugReports = async (): Promise<BugReport[]> => {
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const bugs = JSON.parse(localStorage.getItem('bugReports') || '[]')
    return bugs
  } catch (error) {
    console.error('获取bug报告失败:', error)
    return []
  }
}

/**
 * 更新bug报告状态
 * @param id bug报告ID
 * @param status 新状态
 * @returns 更新结果
 */
export const updateBugStatus = async (id: string, status: BugReport['status']): Promise<{ success: boolean; message: string }> => {
  try {
    const bugs = JSON.parse(localStorage.getItem('bugReports') || '[]')
    const bugIndex = bugs.findIndex((bug: BugReport) => bug.id === id)
    
    if (bugIndex === -1) {
      return {
        success: false,
        message: 'Bug报告不存在'
      }
    }

    bugs[bugIndex].status = status
    bugs[bugIndex].updatedAt = new Date()
    
    localStorage.setItem('bugReports', JSON.stringify(bugs))
    
    return {
      success: true,
      message: 'Bug状态更新成功'
    }
  } catch (error) {
    console.error('更新bug状态失败:', error)
    return {
      success: false,
      message: '更新bug状态失败'
    }
  }
}

/**
 * 删除bug报告
 * @param id bug报告ID
 * @returns 删除结果
 */
export const deleteBugReport = async (id: string): Promise<{ success: boolean; message: string }> => {
  try {
    const bugs = JSON.parse(localStorage.getItem('bugReports') || '[]')
    const filteredBugs = bugs.filter((bug: BugReport) => bug.id !== id)
    
    localStorage.setItem('bugReports', JSON.stringify(filteredBugs))
    
    return {
      success: true,
      message: 'Bug报告删除成功'
    }
  } catch (error) {
    console.error('删除bug报告失败:', error)
    return {
      success: false,
      message: '删除bug报告失败'
    }
  }
}