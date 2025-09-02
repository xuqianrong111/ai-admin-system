/**
 * Git操作服务类
 * 提供Git仓库配置管理、代码拉取、状态监控、代码提交等功能
 */
import simpleGit, { SimpleGit } from 'simple-git';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 数据类型定义
interface GitConfig {
  id: string;
  repoUrl: string;
  authType: 'ssh' | 'token' | 'password';
  authData: any;
  branch: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

interface GitOperation {
  id: string;
  configId: string;
  type: 'pull' | 'commit';
  status: 'pending' | 'running' | 'success' | 'failed';
  progress: number;
  currentStep: string;
  localPath?: string;
  commitHash?: string;
  error?: string;
  startTime: string;
  endTime?: string;
}

export class GitService {
  private configPath: string;
  private operationsPath: string;
  private workspacePath: string;
  private operations: Map<string, GitOperation> = new Map();

  constructor() {
    // 初始化路径
    const projectRoot = path.resolve(__dirname, '../..');
    this.configPath = path.join(projectRoot, 'config');
    this.operationsPath = path.join(this.configPath, 'git-operations.json');
    this.workspacePath = path.join(projectRoot, 'git-workspace');
    
    // 确保目录存在
    this.ensureDirectories();
  }

  /**
   * 确保必要的目录存在
   */
  private async ensureDirectories(): Promise<void> {
    await fs.ensureDir(this.configPath);
    await fs.ensureDir(this.workspacePath);
    await fs.ensureDir(path.join(this.workspacePath, 'temp_clones'));
  }

  /**
   * 保存Git配置
   */
  async saveConfig(config: GitConfig): Promise<GitConfig> {
    const configFile = path.join(this.configPath, 'git-configs.json');
    
    let configs: GitConfig[] = [];
    if (await fs.pathExists(configFile)) {
      const data = await fs.readJSON(configFile);
      configs = data.configs || [];
    }

    // 检查是否已存在相同的配置
    const existingIndex = configs.findIndex(c => c.repoUrl === config.repoUrl);
    if (existingIndex >= 0) {
      configs[existingIndex] = { ...config, updatedAt: new Date().toISOString() };
    } else {
      configs.push(config);
    }

    await fs.writeJSON(configFile, { configs }, { spaces: 2 });
    return config;
  }

  /**
   * 获取Git配置列表
   */
  async getConfigs(): Promise<GitConfig[]> {
    const configFile = path.join(this.configPath, 'git-configs.json');
    
    if (!(await fs.pathExists(configFile))) {
      return [];
    }

    const data = await fs.readJSON(configFile);
    return data.configs || [];
  }

  /**
   * 根据ID获取Git配置
   */
  async getConfigById(configId: string): Promise<GitConfig | null> {
    const configs = await this.getConfigs();
    return configs.find(c => c.id === configId) || null;
  }

  /**
   * 拉取Git仓库代码
   */
  async pullRepository(configId: string, pullId: string, targetPath?: string, force: boolean = false): Promise<void> {
    const config = await this.getConfigById(configId);
    if (!config) {
      throw new Error(`未找到配置ID: ${configId}`);
    }

    // 创建操作记录
    const operation: GitOperation = {
      id: pullId,
      configId,
      type: 'pull',
      status: 'pending',
      progress: 0,
      currentStep: '准备开始拉取',
      startTime: new Date().toISOString()
    };

    this.operations.set(pullId, operation);

    try {
      // 更新状态：开始拉取
      this.updateOperationStatus(pullId, {
        status: 'running',
        progress: 10,
        currentStep: '正在连接Git仓库'
      });

      // 确定本地路径
      const localPath = targetPath || path.join(this.workspacePath, 'temp_clones', `repo_${Date.now()}`);
      
      // 确保父目录和本地路径都存在
      await fs.ensureDir(path.dirname(localPath));
      await fs.ensureDir(localPath);

      // 配置Git认证
      const git = await this.configureGitAuth(config, localPath);

      // 更新状态：开始克隆
      this.updateOperationStatus(pullId, {
        progress: 30,
        currentStep: '正在克隆仓库代码'
      });

      // 执行Git克隆或拉取
      let commitHash: string;
      const gitDir = path.join(localPath, '.git');
      
      if (await fs.pathExists(gitDir)) {
        // 如果已存在Git仓库，执行拉取
        this.updateOperationStatus(pullId, {
          progress: 50,
          currentStep: '正在拉取最新代码'
        });
        
        await git.cwd(localPath);
        if (force) {
          await git.reset(['--hard', 'HEAD']);
        }
        await git.pull('origin', config.branch);
        const log = await git.log(['-1']);
        commitHash = log.latest?.hash || '';
      } else {
        // 执行克隆
        this.updateOperationStatus(pullId, {
          progress: 50,
          currentStep: '正在克隆仓库到本地'
        });
        
        // 确保目标目录为空（克隆需要空目录）
        await fs.emptyDir(localPath);
        await git.clone(config.repoUrl, localPath, ['--branch', config.branch]);
        await git.cwd(localPath);
        const log = await git.log(['-1']);
        commitHash = log.latest?.hash || '';
      }

      // 更新状态：完成
      this.updateOperationStatus(pullId, {
        status: 'success',
        progress: 100,
        currentStep: '代码拉取完成',
        localPath,
        commitHash,
        endTime: new Date().toISOString()
      });

    } catch (error) {
      console.error('Git拉取失败:', error);
      this.updateOperationStatus(pullId, {
        status: 'failed',
        progress: 0,
        currentStep: '拉取失败',
        error: error instanceof Error ? error.message : '未知错误',
        endTime: new Date().toISOString()
      });
    }
  }

  /**
   * 配置Git认证
   */
  private async configureGitAuth(config: GitConfig, workingDir: string): Promise<SimpleGit> {
    try {
      // 确保工作目录存在
      await fs.ensureDir(workingDir);
      
      // 验证目录是否真的存在
      if (!(await fs.pathExists(workingDir))) {
        throw new Error(`工作目录创建失败: ${workingDir}`);
      }
      
      // 初始化simple-git实例
      const git = simpleGit(workingDir);
      
      // 验证Git实例是否正确初始化
      if (!git) {
        throw new Error('Git实例初始化失败');
      }

      switch (config.authType) {
        case 'token':
          // 对于HTTPS + Token认证
          if (config.repoUrl.startsWith('https://github.com')) {
            const authUrl = config.repoUrl.replace(
              'https://github.com',
              `https://${config.authData.token}@github.com`
            );
            return simpleGit(workingDir, { config: ['http.sslVerify=false'] });
          }
          break;
        
        case 'ssh':
          // SSH认证需要配置SSH密钥
          // 这里简化处理，实际应用中需要更复杂的SSH密钥管理
          return git;
        
        case 'password':
          // 用户名密码认证
          if (config.authData.username && config.authData.password) {
            const authUrl = config.repoUrl.replace(
              /https:\/\//,
              `https://${config.authData.username}:${config.authData.password}@`
            );
            return git;
          }
          break;
      }

      return git;
    } catch (error) {
      console.error('Git认证配置失败:', error);
      throw new Error(`Git认证配置失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  /**
   * 更新操作状态
   */
  private updateOperationStatus(operationId: string, updates: Partial<GitOperation>): void {
    const operation = this.operations.get(operationId);
    if (operation) {
      Object.assign(operation, updates);
      this.operations.set(operationId, operation);
    }
  }

  /**
   * 获取操作状态
   */
  async getOperationStatus(operationId: string): Promise<GitOperation | null> {
    return this.operations.get(operationId) || null;
  }

  /**
   * 提交代码更改
   */
  async commitChanges(configId: string, files: string[], message: string, branch?: string): Promise<any> {
    const config = await this.getConfigById(configId);
    if (!config) {
      throw new Error(`未找到配置ID: ${configId}`);
    }

    // 这里简化实现，实际应用中需要更复杂的提交逻辑
    const targetBranch = branch || `fix-${Date.now()}`;
    
    return {
      commitHash: 'mock-commit-hash',
      branchName: targetBranch,
      pullRequestUrl: null
    };
  }
}