/**
 * Git操作相关API路由
 * 处理Git仓库配置、代码拉取、状态查询、代码提交等功能
 */
import { Router, type Request, type Response } from 'express';
import { GitService } from '../services/GitService.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();
const gitService = new GitService();

/**
 * Git仓库配置
 * POST /api/git/config
 */
router.post('/config', async (req: Request, res: Response): Promise<void> => {
  try {
    const { repoUrl, authType, authData, branch = 'main' } = req.body;
    
    // 验证必需参数
    if (!repoUrl || !authType || !authData) {
      res.status(400).json({
        success: false,
        message: '缺少必需参数：repoUrl, authType, authData'
      });
      return;
    }

    // 验证认证类型
    if (!['ssh', 'token', 'password'].includes(authType)) {
      res.status(400).json({
        success: false,
        message: '不支持的认证类型，支持：ssh, token, password'
      });
      return;
    }

    const configId = uuidv4();
    const config = await gitService.saveConfig({
      id: configId,
      repoUrl,
      authType,
      authData,
      branch,
      userId: 'default', // TODO: 从认证中获取用户ID
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    res.json({
      success: true,
      configId,
      message: 'Git配置保存成功'
    });
  } catch (error) {
    console.error('Git配置错误:', error);
    res.status(500).json({
      success: false,
      message: '配置保存失败'
    });
  }
});

/**
 * Git代码拉取
 * POST /api/git/pull
 */
router.post('/pull', async (req: Request, res: Response): Promise<void> => {
  try {
    const { configId, targetPath, force = false } = req.body;
    
    if (!configId) {
      res.status(400).json({
        success: false,
        message: '缺少必需参数：configId'
      });
      return;
    }

    const pullId = uuidv4();
    
    // 异步执行Git拉取操作
    gitService.pullRepository(configId, pullId, targetPath, force)
      .catch(error => {
        console.error('Git拉取异步错误:', error);
      });

    res.json({
      success: true,
      pullId,
      message: 'Git拉取操作已启动'
    });
  } catch (error) {
    console.error('Git拉取错误:', error);
    res.status(500).json({
      success: false,
      message: 'Git拉取操作启动失败'
    });
  }
});

/**
 * Git操作状态查询
 * GET /api/git/status/:pullId
 */
router.get('/status/:pullId', async (req: Request, res: Response): Promise<void> => {
  try {
    const { pullId } = req.params;
    
    if (!pullId) {
      res.status(400).json({
        success: false,
        message: '缺少必需参数：pullId'
      });
      return;
    }

    const status = await gitService.getOperationStatus(pullId);
    
    if (!status) {
      res.status(404).json({
        success: false,
        message: '未找到指定的操作记录'
      });
      return;
    }

    res.json({
      success: true,
      ...status
    });
  } catch (error) {
    console.error('状态查询错误:', error);
    res.status(500).json({
      success: false,
      message: '状态查询失败'
    });
  }
});

/**
 * 代码提交
 * POST /api/git/commit
 */
router.post('/commit', async (req: Request, res: Response): Promise<void> => {
  try {
    const { configId, files, message, branch } = req.body;
    
    if (!configId || !files || !message) {
      res.status(400).json({
        success: false,
        message: '缺少必需参数：configId, files, message'
      });
      return;
    }

    const result = await gitService.commitChanges(configId, files, message, branch);
    
    res.json({
      success: true,
      ...result,
      message: '代码提交成功'
    });
  } catch (error) {
    console.error('代码提交错误:', error);
    res.status(500).json({
      success: false,
      message: '代码提交失败'
    });
  }
});

/**
 * 获取Git配置列表
 * GET /api/git/configs
 */
router.get('/configs', async (req: Request, res: Response): Promise<void> => {
  try {
    const configs = await gitService.getConfigs();
    
    res.json({
      success: true,
      configs: configs.map(config => ({
        id: config.id,
        repoUrl: config.repoUrl,
        authType: config.authType,
        branch: config.branch,
        createdAt: config.createdAt,
        updatedAt: config.updatedAt
      }))
    });
  } catch (error) {
    console.error('获取配置列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取配置列表失败'
    });
  }
});

export default router;