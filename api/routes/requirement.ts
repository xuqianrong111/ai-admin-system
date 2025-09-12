/**
 * 需求管理相关API路由
 * 处理需求创建、更新、状态管理等功能
 */
import { Router, type Request, type Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = Router();

// 需求数据类型定义
interface Requirement {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'draft' | 'review' | 'approved' | 'in_progress' | 'testing' | 'completed' | 'cancelled';
  assignee?: string;
  reporter: string;
  createdAt: string;
  updatedAt: string;
  dueDate?: string;
  progress: number;
  tags: string[];
  category: string;
  estimatedHours?: number;
  actualHours?: number;
}

// 数据存储路径
const projectRoot = path.resolve(__dirname, '../..');
const dataPath = path.join(projectRoot, 'config');
const requirementsFile = path.join(dataPath, 'requirements.json');

/**
 * 确保数据目录和文件存在
 */
async function ensureDataFiles(): Promise<void> {
  await fs.ensureDir(dataPath);
  
  if (!(await fs.pathExists(requirementsFile))) {
    await fs.writeJSON(requirementsFile, { requirements: [] }, { spaces: 2 });
  }
}

/**
 * 获取所有需求
 * GET /api/requirements
 */
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    await ensureDataFiles();
    const data = await fs.readJSON(requirementsFile);
    
    res.json({
      success: true,
      requirements: data.requirements
    });
  } catch (error) {
    console.error('获取需求列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取需求列表失败'
    });
  }
});

/**
 * 创建新需求
 * POST /api/requirements
 */
router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { 
      title, 
      description, 
      priority, 
      assignee, 
      reporter, 
      dueDate, 
      tags = [], 
      category,
      estimatedHours
    } = req.body;
    
    if (!title || !description || !priority || !reporter || !category) {
      res.status(400).json({
        success: false,
        message: '缺少必需参数：title, description, priority, reporter, category'
      });
      return;
    }
    
    await ensureDataFiles();
    
    const requirementId = uuidv4();
    const now = new Date().toISOString();
    
    const newRequirement: Requirement = {
      id: requirementId,
      title,
      description,
      priority,
      status: 'draft',
      assignee,
      reporter,
      createdAt: now,
      updatedAt: now,
      dueDate,
      progress: 0,
      tags,
      category,
      estimatedHours,
      actualHours: 0
    };
    
    const data = await fs.readJSON(requirementsFile);
    data.requirements.push(newRequirement);
    await fs.writeJSON(requirementsFile, data, { spaces: 2 });
    
    res.json({
      success: true,
      requirementId,
      message: '需求创建成功'
    });
  } catch (error) {
    console.error('创建需求错误:', error);
    res.status(500).json({
      success: false,
      message: '创建需求失败'
    });
  }
});

/**
 * 更新需求
 * PUT /api/requirements/:id
 */
router.put('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    await ensureDataFiles();
    const data = await fs.readJSON(requirementsFile);
    
    const requirementIndex = data.requirements.findIndex((req: Requirement) => req.id === id);
    if (requirementIndex === -1) {
      res.status(404).json({
        success: false,
        message: '未找到指定的需求'
      });
      return;
    }
    
    // 更新需求信息
    data.requirements[requirementIndex] = {
      ...data.requirements[requirementIndex],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    await fs.writeJSON(requirementsFile, data, { spaces: 2 });
    
    res.json({
      success: true,
      message: '需求更新成功'
    });
  } catch (error) {
    console.error('更新需求错误:', error);
    res.status(500).json({
      success: false,
      message: '更新需求失败'
    });
  }
});

/**
 * 更新需求状态
 * PUT /api/requirements/:id/status
 */
router.put('/:id/status', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, progress, actualHours } = req.body;
    
    if (!status) {
      res.status(400).json({
        success: false,
        message: '缺少必需参数：status'
      });
      return;
    }
    
    await ensureDataFiles();
    const data = await fs.readJSON(requirementsFile);
    
    const requirementIndex = data.requirements.findIndex((req: Requirement) => req.id === id);
    if (requirementIndex === -1) {
      res.status(404).json({
        success: false,
        message: '未找到指定的需求'
      });
      return;
    }
    
    // 更新需求状态
    data.requirements[requirementIndex].status = status;
    data.requirements[requirementIndex].updatedAt = new Date().toISOString();
    
    if (progress !== undefined) {
      data.requirements[requirementIndex].progress = Math.max(0, Math.min(100, progress));
    }
    
    if (actualHours !== undefined) {
      data.requirements[requirementIndex].actualHours = actualHours;
    }
    
    await fs.writeJSON(requirementsFile, data, { spaces: 2 });
    
    res.json({
      success: true,
      message: '需求状态更新成功'
    });
  } catch (error) {
    console.error('更新需求状态错误:', error);
    res.status(500).json({
      success: false,
      message: '更新需求状态失败'
    });
  }
});

/**
 * 删除需求
 * DELETE /api/requirements/:id
 */
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    await ensureDataFiles();
    const data = await fs.readJSON(requirementsFile);
    
    const requirementIndex = data.requirements.findIndex((req: Requirement) => req.id === id);
    if (requirementIndex === -1) {
      res.status(404).json({
        success: false,
        message: '未找到指定的需求'
      });
      return;
    }
    
    // 删除需求
    data.requirements.splice(requirementIndex, 1);
    await fs.writeJSON(requirementsFile, data, { spaces: 2 });
    
    res.json({
      success: true,
      message: '需求删除成功'
    });
  } catch (error) {
    console.error('删除需求错误:', error);
    res.status(500).json({
      success: false,
      message: '删除需求失败'
    });
  }
});

/**
 * 获取需求统计信息
 * GET /api/requirements/stats
 */
router.get('/stats', async (req: Request, res: Response): Promise<void> => {
  try {
    await ensureDataFiles();
    const data = await fs.readJSON(requirementsFile);
    const requirements: Requirement[] = data.requirements;
    
    const stats = {
      total: requirements.length,
      draft: requirements.filter(req => req.status === 'draft').length,
      review: requirements.filter(req => req.status === 'review').length,
      approved: requirements.filter(req => req.status === 'approved').length,
      inProgress: requirements.filter(req => req.status === 'in_progress').length,
      testing: requirements.filter(req => req.status === 'testing').length,
      completed: requirements.filter(req => req.status === 'completed').length,
      cancelled: requirements.filter(req => req.status === 'cancelled').length,
      byPriority: {
        urgent: requirements.filter(req => req.priority === 'urgent').length,
        high: requirements.filter(req => req.priority === 'high').length,
        medium: requirements.filter(req => req.priority === 'medium').length,
        low: requirements.filter(req => req.priority === 'low').length
      },
      avgProgress: requirements.length > 0 
        ? Math.round(requirements.reduce((sum, req) => sum + req.progress, 0) / requirements.length)
        : 0,
      totalEstimatedHours: requirements.reduce((sum, req) => sum + (req.estimatedHours || 0), 0),
      totalActualHours: requirements.reduce((sum, req) => sum + (req.actualHours || 0), 0)
    };
    
    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('获取需求统计错误:', error);
    res.status(500).json({
      success: false,
      message: '获取需求统计失败'
    });
  }
});

export default router;