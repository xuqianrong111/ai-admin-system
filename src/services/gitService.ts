/**
 * Git操作相关API服务
 * 提供前端调用后端Git API的接口
 */

// Git配置接口
export interface GitConfig {
  id?: string;
  repoUrl: string;
  authType: 'ssh' | 'token' | 'password';
  authData: {
    token?: string;
    username?: string;
    password?: string;
    sshKey?: string;
  };
  branch?: string;
}

// Git操作状态接口
export interface GitOperationStatus {
  status: 'pending' | 'running' | 'success' | 'failed';
  progress: number;
  currentStep: string;
  localPath?: string;
  commitHash?: string;
  error?: string;
}

// API响应接口
interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  [key: string]: any;
}

class GitService {
  private baseUrl = '/api/git';

  /**
   * 发送HTTP请求的通用方法
   */
  private async request<T = any>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const defaultOptions: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const response = await fetch(url, {
      ...defaultOptions,
      ...options,
      headers: {
        ...defaultOptions.headers,
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  }

  /**
   * 保存Git配置
   */
  async saveConfig(config: GitConfig): Promise<ApiResponse<{ configId: string }>> {
    return this.request('/config', {
      method: 'POST',
      body: JSON.stringify(config),
    });
  }

  /**
   * 获取Git配置列表
   */
  async getConfigs(): Promise<ApiResponse<{ configs: GitConfig[] }>> {
    return this.request('/configs');
  }

  /**
   * 执行Git代码拉取
   */
  async pullRepository(
    configId: string,
    targetPath?: string,
    force: boolean = false
  ): Promise<ApiResponse<{ pullId: string }>> {
    return this.request('/pull', {
      method: 'POST',
      body: JSON.stringify({
        configId,
        targetPath,
        force,
      }),
    });
  }

  /**
   * 查询Git操作状态
   */
  async getOperationStatus(pullId: string): Promise<ApiResponse<GitOperationStatus>> {
    return this.request(`/status/${pullId}`);
  }

  /**
   * 提交代码更改
   */
  async commitChanges(
    configId: string,
    files: string[],
    message: string,
    branch?: string
  ): Promise<ApiResponse<{ commitHash: string; branchName: string; pullRequestUrl?: string }>> {
    return this.request('/commit', {
      method: 'POST',
      body: JSON.stringify({
        configId,
        files,
        message,
        branch,
      }),
    });
  }

  /**
   * 轮询操作状态直到完成
   */
  async pollOperationStatus(
    pullId: string,
    onProgress?: (status: GitOperationStatus) => void,
    maxAttempts: number = 30,
    interval: number = 2000
  ): Promise<GitOperationStatus> {
    let attempts = 0;
    
    return new Promise((resolve, reject) => {
      const poll = async () => {
        try {
          attempts++;
          const response = await this.getOperationStatus(pullId);
          
          if (!response.success) {
            reject(new Error(response.message || '获取操作状态失败'));
            return;
          }

          const status = response as unknown as GitOperationStatus;
          
          // 调用进度回调
          if (onProgress) {
            onProgress(status);
          }

          // 检查是否完成
          if (status.status === 'success' || status.status === 'failed') {
            resolve(status);
            return;
          }

          // 检查是否超过最大尝试次数
          if (attempts >= maxAttempts) {
            reject(new Error('操作超时'));
            return;
          }

          // 继续轮询
          setTimeout(poll, interval);
        } catch (error) {
          reject(error);
        }
      };

      poll();
    });
  }
}

// 导出单例实例
export const gitService = new GitService();
export default gitService;