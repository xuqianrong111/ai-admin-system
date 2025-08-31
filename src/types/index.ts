// 基础类型定义
export interface BaseEntity {
  id: string
  createdAt: Date
  updatedAt: Date
}

// 用户相关类型
export interface User extends BaseEntity {
  username: string
  email: string
  role: UserRole
  avatar?: string
  department?: string
}

export type UserRole = 'admin' | 'product_manager' | 'developer' | 'tester' | 'user'

// Bug相关类型
export interface Bug extends BaseEntity {
  title: string
  description: string
  elementPath: string
  screenshot?: string
  priority: BugPriority
  severity: number
  status: BugStatus
  category: BugCategory
  steps: string
  expected: string
  actual: string
  assignee?: string
  reporter: string
  attachments?: string[]
  reproducible: boolean
  environment: string
}

export type BugPriority = 'low' | 'medium' | 'high' | 'critical'
export type BugStatus = 'open' | 'in_progress' | 'resolved' | 'closed' | 'reopened'
export type BugCategory = 
  | '功能异常' 
  | '界面问题' 
  | '性能问题' 
  | '兼容性问题' 
  | '安全问题' 
  | '数据问题' 
  | '其他'

// 需求相关类型
export interface Requirement extends BaseEntity {
  title: string
  description: string
  background: string
  objectives: string[]
  userStories: string[]
  acceptanceCriteria: string[]
  priority: RequirementPriority
  feasibility: number
  estimatedCost: number
  estimatedTime: number
  category: RequirementCategory
  status: RequirementStatus
  assignee?: string
  author: string
  stakeholders: string[]
  dependencies?: string[]
  tags: string[]
}

export type RequirementPriority = 'low' | 'medium' | 'high'
export type RequirementStatus = 'draft' | 'approved' | 'in_progress' | 'completed' | 'cancelled'
export type RequirementCategory = 
  | '新功能' 
  | '功能优化' 
  | '界面优化' 
  | '性能优化' 
  | 'bug修复' 
  | '技术升级' 
  | '其他'

// 代码相关类型
export interface CodeChange extends BaseEntity {
  filePath: string
  originalCode: string
  modifiedCode: string
  changeType: CodeChangeType
  reviewStatus: ReviewStatus
  commitHash?: string
  author: string
  reviewers: string[]
  reviewComments: ReviewComment[]
  relatedBug?: string
  relatedRequirement?: string
  testCases: string[]
}

export type CodeChangeType = 'add' | 'modify' | 'delete'
export type ReviewStatus = 'pending' | 'approved' | 'rejected' | 'needs_changes'

export interface ReviewComment {
  id: string
  content: string
  author: string
  createdAt: Date
  line?: number
  type: 'suggestion' | 'issue' | 'question' | 'praise'
}

// 元素选择器相关类型
export interface ElementInfo {
  tagName: string
  className: string
  id: string
  path: string
  rect: DOMRect
  attributes: { [key: string]: string }
  styles: { [key: string]: string }
  children: ElementInfo[]
  parent?: ElementInfo
}

// AI相关类型
export interface AIRequest {
  prompt: string
  mode: 'bug' | 'requirement' | 'code'
  context?: {
    elementInfo?: ElementInfo
    screenshot?: string
    codeContext?: string
  }
}

export interface AIResponse {
  content: string
  type: 'text' | 'code' | 'json'
  confidence: number
  suggestions?: string[]
  relatedItems?: string[]
}

// API响应类型
export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  error?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

// 项目配置类型
export interface ProjectConfig {
  name: string
  description: string
  version: string
  framework: 'react' | 'vue' | 'angular'
  buildTool: 'vite' | 'webpack' | 'rollup'
  language: 'typescript' | 'javascript'
  styling: 'css' | 'less' | 'scss' | 'styled-components'
  testing: 'jest' | 'vitest' | 'cypress'
}

// 通知相关类型
export interface Notification extends BaseEntity {
  type: 'info' | 'success' | 'warning' | 'error'
  title: string
  message: string
  recipient: string
  read: boolean
  action?: {
    label: string
    callback: string
  }
}

// 统计相关类型
export interface Statistics {
  bugCount: {
    total: number
    open: number
    inProgress: number
    resolved: number
    closed: number
  }
  requirementCount: {
    total: number
    draft: number
    approved: number
    inProgress: number
    completed: number
  }
  codeChangeCount: {
    total: number
    pending: number
    approved: number
    rejected: number
  }
  aiUsage: {
    totalRequests: number
    successRate: number
    averageResponseTime: number
  }
}

// 工具函数类型
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P]
}

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>