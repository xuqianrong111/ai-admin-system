/**
 * AI助手服务类
 * 提供多模式AI功能：代码生成、Bug修复、需求分析等
 */
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// AI模式枚举
export enum AIMode {
  CODE_GENERATION = 'code_generation',
  BUG_FIX = 'bug_fix',
  REQUIREMENT_ANALYSIS = 'requirement_analysis',
  CODE_REVIEW = 'code_review',
  UNIVERSAL_CHAT = 'universal_chat'
}

// AI请求接口
interface AIRequest {
  id: string;
  mode: AIMode;
  prompt: string;
  context?: any;
  elements?: ElementInfo[];
  userId: string;
  createdAt: string;
}

// AI响应接口
interface AIResponse {
  id: string;
  requestId: string;
  content: string;
  suggestions?: string[];
  codeBlocks?: CodeBlock[];
  confidence: number;
  processingTime: number;
  createdAt: string;
}

// 代码块接口
interface CodeBlock {
  language: string;
  code: string;
  filename?: string;
  description?: string;
}

// 元素信息接口
interface ElementInfo {
  selector: string;
  elementType: string;
  attributes: Record<string, string>;
  text?: string;
  screenshot?: string;
}

export class AIService {
  private requestsPath: string;
  private responsesPath: string;

  constructor() {
    const projectRoot = path.resolve(__dirname, '../..');
    const dataPath = path.join(projectRoot, 'config');
    this.requestsPath = path.join(dataPath, 'ai-requests.json');
    this.responsesPath = path.join(dataPath, 'ai-responses.json');
    
    this.ensureDataFiles();
  }

  /**
   * 确保数据文件存在
   */
  private async ensureDataFiles(): Promise<void> {
    const dataPath = path.dirname(this.requestsPath);
    await fs.ensureDir(dataPath);
    
    if (!(await fs.pathExists(this.requestsPath))) {
      await fs.writeJSON(this.requestsPath, { requests: [] }, { spaces: 2 });
    }
    
    if (!(await fs.pathExists(this.responsesPath))) {
      await fs.writeJSON(this.responsesPath, { responses: [] }, { spaces: 2 });
    }
  }

  /**
   * 处理AI请求
   */
  async processRequest(mode: AIMode, prompt: string, context?: any, elements?: ElementInfo[], userId: string = 'default'): Promise<AIResponse> {
    const requestId = uuidv4();
    const startTime = Date.now();
    
    // 创建请求记录
    const request: AIRequest = {
      id: requestId,
      mode,
      prompt,
      context,
      elements,
      userId,
      createdAt: new Date().toISOString()
    };
    
    // 保存请求
    await this.saveRequest(request);
    
    try {
      // 根据模式处理请求
      let response: Omit<AIResponse, 'id' | 'requestId' | 'processingTime' | 'createdAt'>;
      
      switch (mode) {
        case AIMode.CODE_GENERATION:
          response = await this.handleCodeGeneration(prompt, context);
          break;
        case AIMode.BUG_FIX:
          response = await this.handleBugFix(prompt, context, elements);
          break;
        case AIMode.REQUIREMENT_ANALYSIS:
          response = await this.handleRequirementAnalysis(prompt, context);
          break;
        case AIMode.CODE_REVIEW:
          response = await this.handleCodeReview(prompt, context);
          break;
        case AIMode.UNIVERSAL_CHAT:
          response = await this.handleUniversalChat(prompt, context);
          break;
        default:
          throw new Error(`不支持的AI模式: ${mode}`);
      }
      
      const processingTime = Date.now() - startTime;
      
      // 创建完整响应
      const fullResponse: AIResponse = {
        id: uuidv4(),
        requestId,
        processingTime,
        createdAt: new Date().toISOString(),
        ...response
      };
      
      // 保存响应
      await this.saveResponse(fullResponse);
      
      return fullResponse;
    } catch (error) {
      console.error('AI请求处理失败:', error);
      throw error;
    }
  }

  /**
   * 处理代码生成请求
   */
  private async handleCodeGeneration(prompt: string, context?: any): Promise<Omit<AIResponse, 'id' | 'requestId' | 'processingTime' | 'createdAt'>> {
    // 模拟AI代码生成逻辑
    const codeBlocks: CodeBlock[] = [];
    
    if (prompt.toLowerCase().includes('react')) {
      codeBlocks.push({
        language: 'tsx',
        code: `import React, { useState } from 'react';

interface Props {
  title: string;
}

const Component: React.FC<Props> = ({ title }) => {
  const [count, setCount] = useState(0);
  
  return (
    <div>
      <h1>{title}</h1>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
    </div>
  );
};

export default Component;`,
        filename: 'Component.tsx',
        description: '基于React的组件实现'
      });
    }
    
    return {
      content: `根据您的需求，我为您生成了以下代码。这个实现包含了基本的功能结构，您可以根据具体需求进行调整。`,
      codeBlocks,
      suggestions: [
        '添加错误处理逻辑',
        '考虑添加单元测试',
        '优化性能和用户体验',
        '添加TypeScript类型定义'
      ],
      confidence: 0.85
    };
  }

  /**
   * 处理Bug修复请求
   */
  private async handleBugFix(prompt: string, context?: any, elements?: ElementInfo[]): Promise<Omit<AIResponse, 'id' | 'requestId' | 'processingTime' | 'createdAt'>> {
    const suggestions: string[] = [];
    const codeBlocks: CodeBlock[] = [];
    
    // 分析元素信息
    if (elements && elements.length > 0) {
      elements.forEach(element => {
        if (element.elementType === 'button' && prompt.includes('无响应')) {
          suggestions.push('检查按钮的事件监听器是否正确绑定');
          suggestions.push('验证按钮的disabled状态');
          suggestions.push('检查CSS样式是否影响点击事件');
          
          codeBlocks.push({
            language: 'javascript',
            code: `// 修复按钮点击事件
const button = document.querySelector('${element.selector}');
if (button) {
  button.addEventListener('click', function(e) {
    e.preventDefault();
    // 添加您的点击处理逻辑
    console.log('按钮被点击');
  });
}`,
            description: '修复按钮点击事件的代码'
          });
        }
      });
    }
    
    return {
      content: `我已经分析了您报告的Bug，并提供了可能的修复方案。建议按照以下步骤进行排查和修复。`,
      suggestions: suggestions.length > 0 ? suggestions : [
        '检查控制台是否有JavaScript错误',
        '验证网络请求是否正常',
        '检查数据格式和类型',
        '确认权限和认证状态'
      ],
      codeBlocks,
      confidence: 0.78
    };
  }

  /**
   * 处理需求分析请求
   */
  private async handleRequirementAnalysis(prompt: string, context?: any): Promise<Omit<AIResponse, 'id' | 'requestId' | 'processingTime' | 'createdAt'>> {
    return {
      content: `基于您的需求描述，我为您分析了功能要点和实现建议。这个需求涉及多个技术层面，建议分阶段实施。`,
      suggestions: [
        '明确功能边界和用户场景',
        '设计数据模型和API接口',
        '制定开发时间计划',
        '考虑性能和扩展性要求',
        '准备测试用例和验收标准'
      ],
      confidence: 0.82
    };
  }

  /**
   * 处理代码审查请求
   */
  private async handleCodeReview(prompt: string, context?: any): Promise<Omit<AIResponse, 'id' | 'requestId' | 'processingTime' | 'createdAt'>> {
    return {
      content: `我已经审查了您的代码，整体结构良好。以下是一些改进建议，可以提升代码质量和可维护性。`,
      suggestions: [
        '添加更详细的注释说明',
        '优化变量和函数命名',
        '考虑提取重复代码为公共函数',
        '添加错误处理和边界情况检查',
        '改进代码的可测试性'
      ],
      confidence: 0.88
    };
  }

  /**
   * 处理通用聊天请求
   */
  private async handleUniversalChat(prompt: string, context?: any): Promise<Omit<AIResponse, 'id' | 'requestId' | 'processingTime' | 'createdAt'>> {
    return {
      content: `我理解您的问题。作为AI助手，我可以帮助您解决开发过程中的各种问题，包括代码编写、Bug修复、需求分析等。请告诉我您需要什么帮助。`,
      suggestions: [
        '尝试使用更具体的问题描述',
        '提供相关的代码或错误信息',
        '说明您的技术栈和环境',
        '描述期望的结果或行为'
      ],
      confidence: 0.75
    };
  }

  /**
   * 保存请求记录
   */
  private async saveRequest(request: AIRequest): Promise<void> {
    const data = await fs.readJSON(this.requestsPath);
    data.requests.push(request);
    await fs.writeJSON(this.requestsPath, data, { spaces: 2 });
  }

  /**
   * 保存响应记录
   */
  private async saveResponse(response: AIResponse): Promise<void> {
    const data = await fs.readJSON(this.responsesPath);
    data.responses.push(response);
    await fs.writeJSON(this.responsesPath, data, { spaces: 2 });
  }

  /**
   * 获取历史对话
   */
  async getHistory(userId: string, limit: number = 50): Promise<{ request: AIRequest; response: AIResponse }[]> {
    const requestsData = await fs.readJSON(this.requestsPath);
    const responsesData = await fs.readJSON(this.responsesPath);
    
    const userRequests = requestsData.requests
      .filter((req: AIRequest) => req.userId === userId)
      .slice(-limit);
    
    const history = userRequests.map((request: AIRequest) => {
      const response = responsesData.responses.find((res: AIResponse) => res.requestId === request.id);
      return { request, response };
    }).filter(item => item.response);
    
    return history;
  }

  /**
   * 获取AI使用统计
   */
  async getStats(): Promise<any> {
    try {
      const requestsData = await fs.readJSON(this.requestsPath);
      const requests: AIRequest[] = requestsData.requests;
      
      const stats = {
        totalRequests: requests.length,
        byMode: {
          [AIMode.CODE_GENERATION]: requests.filter(r => r.mode === AIMode.CODE_GENERATION).length,
          [AIMode.BUG_FIX]: requests.filter(r => r.mode === AIMode.BUG_FIX).length,
          [AIMode.REQUIREMENT_ANALYSIS]: requests.filter(r => r.mode === AIMode.REQUIREMENT_ANALYSIS).length,
          [AIMode.CODE_REVIEW]: requests.filter(r => r.mode === AIMode.CODE_REVIEW).length,
          [AIMode.UNIVERSAL_CHAT]: requests.filter(r => r.mode === AIMode.UNIVERSAL_CHAT).length
        },
        recentActivity: requests.slice(-10).map(r => ({
          mode: r.mode,
          createdAt: r.createdAt
        }))
      };
      
      return stats;
    } catch (error) {
      console.error('获取AI统计失败:', error);
      return null;
    }
  }
}

// 导出单例实例
export const aiService = new AIService();