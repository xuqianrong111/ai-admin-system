/**
 * 系统统计API路由
 * 提供系统整体数据统计功能
 */
import express from 'express';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import { aiService } from '../services/AIService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// 数据文件路径
const projectRoot = path.resolve(__dirname, '../..');
const configPath = path.join(projectRoot, 'config');

/**
 * GET /api/stats/dashboard
 * 获取仪表盘统计数据
 */
router.get('/dashboard', async (req, res) => {
  try {
    // 获取各模块统计数据
    const [gitStats, bugStats, requirementStats, aiStats, userStats] = await Promise.all([
      getGitStats(),
      getBugStats(),
      getRequirementStats(),
      getAIStats(),
      getUserStats()
    ]);
    
    const dashboardStats = {
      git: gitStats,
      bugs: bugStats,
      requirements: requirementStats,
      ai: aiStats,
      users: userStats,
      system: {
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        version: '2.0.0',
        lastUpdated: new Date().toISOString()
      }
    };
    
    res.json({
      success: true,
      data: dashboardStats
    });
  } catch (error) {
    console.error('获取仪表盘统计失败:', error);
    res.status(500).json({
      success: false,
      message: '获取统计数据失败',
      error: error instanceof Error ? error.message : '未知错误'
    });
  }
});

/**
 * GET /api/stats/overview
 * 获取系统概览统计
 */
router.get('/overview', async (req, res) => {
  try {
    const overview = {
      totalProjects: await getTotalProjects(),
      totalBugs: await getTotalBugs(),
      totalRequirements: await getTotalRequirements(),
      totalAIRequests: await getTotalAIRequests(),
      activeUsers: await getActiveUsers(),
      systemHealth: getSystemHealth()
    };
    
    res.json({
      success: true,
      data: overview
    });
  } catch (error) {
    console.error('获取系统概览失败:', error);
    res.status(500).json({
      success: false,
      message: '获取系统概览失败',
      error: error instanceof Error ? error.message : '未知错误'
    });
  }
});

/**
 * 获取Git统计数据
 */
async function getGitStats() {
  try {
    const gitConfigPath = path.join(configPath, 'git-configs.json');
    const gitOperationsPath = path.join(configPath, 'git-operations.json');
    
    let totalConfigs = 0;
    let activeConfigs = 0;
    let totalOperations = 0;
    let successfulOperations = 0;
    
    if (await fs.pathExists(gitConfigPath)) {
      const configData = await fs.readJSON(gitConfigPath);
      totalConfigs = configData.configs?.length || 0;
      activeConfigs = configData.configs?.filter((c: any) => c.isActive)?.length || 0;
    }
    
    if (await fs.pathExists(gitOperationsPath)) {
      const operationData = await fs.readJSON(gitOperationsPath);
      totalOperations = operationData.operations?.length || 0;
      successfulOperations = operationData.operations?.filter((o: any) => o.status === 'completed')?.length || 0;
    }
    
    return {
      totalConfigs,
      activeConfigs,
      totalOperations,
      successfulOperations,
      successRate: totalOperations > 0 ? (successfulOperations / totalOperations * 100).toFixed(1) : '0'
    };
  } catch (error) {
    console.error('获取Git统计失败:', error);
    return {
      totalConfigs: 0,
      activeConfigs: 0,
      totalOperations: 0,
      successfulOperations: 0,
      successRate: '0'
    };
  }
}

/**
 * 获取Bug统计数据
 */
async function getBugStats() {
  try {
    const bugsPath = path.join(configPath, 'bugs.json');
    
    if (!(await fs.pathExists(bugsPath))) {
      return {
        total: 0,
        open: 0,
        inProgress: 0,
        resolved: 0,
        closed: 0
      };
    }
    
    const bugData = await fs.readJSON(bugsPath);
    const bugs = bugData.bugs || [];
    
    return {
      total: bugs.length,
      open: bugs.filter((b: any) => b.status === 'open').length,
      inProgress: bugs.filter((b: any) => b.status === 'in_progress').length,
      resolved: bugs.filter((b: any) => b.status === 'resolved').length,
      closed: bugs.filter((b: any) => b.status === 'closed').length
    };
  } catch (error) {
    console.error('获取Bug统计失败:', error);
    return {
      total: 0,
      open: 0,
      inProgress: 0,
      resolved: 0,
      closed: 0
    };
  }
}

/**
 * 获取需求统计数据
 */
async function getRequirementStats() {
  try {
    const requirementsPath = path.join(configPath, 'requirements.json');
    
    if (!(await fs.pathExists(requirementsPath))) {
      return {
        total: 0,
        pending: 0,
        inProgress: 0,
        completed: 0,
        cancelled: 0
      };
    }
    
    const requirementData = await fs.readJSON(requirementsPath);
    const requirements = requirementData.requirements || [];
    
    return {
      total: requirements.length,
      pending: requirements.filter((r: any) => r.status === 'pending').length,
      inProgress: requirements.filter((r: any) => r.status === 'in_progress').length,
      completed: requirements.filter((r: any) => r.status === 'completed').length,
      cancelled: requirements.filter((r: any) => r.status === 'cancelled').length
    };
  } catch (error) {
    console.error('获取需求统计失败:', error);
    return {
      total: 0,
      pending: 0,
      inProgress: 0,
      completed: 0,
      cancelled: 0
    };
  }
}

/**
 * 获取AI统计数据
 */
async function getAIStats() {
  try {
    return await aiService.getStats();
  } catch (error) {
    console.error('获取AI统计失败:', error);
    return {
      totalRequests: 0,
      byMode: {},
      recentActivity: []
    };
  }
}

/**
 * 获取用户统计数据
 */
async function getUserStats() {
  try {
    const usersPath = path.join(configPath, 'users.json');
    
    if (!(await fs.pathExists(usersPath))) {
      return {
        total: 0,
        active: 0,
        admins: 0,
        users: 0
      };
    }
    
    const userData = await fs.readJSON(usersPath);
    const users = userData.users || [];
    
    return {
      total: users.length,
      active: users.filter((u: any) => u.isActive).length,
      admins: users.filter((u: any) => u.role === 'admin').length,
      users: users.filter((u: any) => u.role === 'user').length
    };
  } catch (error) {
    console.error('获取用户统计失败:', error);
    return {
      total: 0,
      active: 0,
      admins: 0,
      users: 0
    };
  }
}

/**
 * 获取项目总数
 */
async function getTotalProjects(): Promise<number> {
  try {
    const gitConfigPath = path.join(configPath, 'git-configs.json');
    if (await fs.pathExists(gitConfigPath)) {
      const data = await fs.readJSON(gitConfigPath);
      return data.configs?.length || 0;
    }
    return 0;
  } catch (error) {
    return 0;
  }
}

/**
 * 获取Bug总数
 */
async function getTotalBugs(): Promise<number> {
  try {
    const bugsPath = path.join(configPath, 'bugs.json');
    if (await fs.pathExists(bugsPath)) {
      const data = await fs.readJSON(bugsPath);
      return data.bugs?.length || 0;
    }
    return 0;
  } catch (error) {
    return 0;
  }
}

/**
 * 获取需求总数
 */
async function getTotalRequirements(): Promise<number> {
  try {
    const requirementsPath = path.join(configPath, 'requirements.json');
    if (await fs.pathExists(requirementsPath)) {
      const data = await fs.readJSON(requirementsPath);
      return data.requirements?.length || 0;
    }
    return 0;
  } catch (error) {
    return 0;
  }
}

/**
 * 获取AI请求总数
 */
async function getTotalAIRequests(): Promise<number> {
  try {
    const aiRequestsPath = path.join(configPath, 'ai-requests.json');
    if (await fs.pathExists(aiRequestsPath)) {
      const data = await fs.readJSON(aiRequestsPath);
      return data.requests?.length || 0;
    }
    return 0;
  } catch (error) {
    return 0;
  }
}

/**
 * 获取活跃用户数
 */
async function getActiveUsers(): Promise<number> {
  try {
    const usersPath = path.join(configPath, 'users.json');
    if (await fs.pathExists(usersPath)) {
      const data = await fs.readJSON(usersPath);
      return data.users?.filter((u: any) => u.isActive)?.length || 0;
    }
    return 0;
  } catch (error) {
    return 0;
  }
}

/**
 * 获取系统健康状态
 */
function getSystemHealth() {
  const memoryUsage = process.memoryUsage();
  const uptime = process.uptime();
  
  // 简单的健康检查逻辑
  const memoryUsagePercent = (memoryUsage.heapUsed / memoryUsage.heapTotal) * 100;
  
  let status = 'healthy';
  if (memoryUsagePercent > 90) {
    status = 'critical';
  } else if (memoryUsagePercent > 70) {
    status = 'warning';
  }
  
  return {
    status,
    uptime: Math.floor(uptime),
    memoryUsage: {
      used: Math.round(memoryUsage.heapUsed / 1024 / 1024),
      total: Math.round(memoryUsage.heapTotal / 1024 / 1024),
      percentage: Math.round(memoryUsagePercent)
    }
  };
}

export default router;