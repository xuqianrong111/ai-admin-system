/**
 * Bug管理相关API路由
 * 处理Bug报告、修复、状态管理等功能
 */
import { Router, type Request, type Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = Router();

// Bug数据类型定义
interface BugReport {
  id: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  assignee?: string;
  reporter: string;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  elements?: BugElement[];
}

interface BugElement {
  id: string;
  bugId: string;
  elementType: string;
  selector: string;
  description: string;
  screenshot?: string;
  createdAt: string;
}

// 数据存储路径
const projectRoot = path.resolve(__dirname, '../..');
const dataPath = path.join(projectRoot, 'config');
const bugsFile = path.join(dataPath, 'bugs.json');
const elementsFile = path.join(dataPath, 'bug-elements.json');

/**
 * 确保数据目录和文件存在
 */
async function ensureDataFiles(): Promise<void> {
  await fs.ensureDir(dataPath);
  
  if (!(await fs.pathExists(bugsFile))) {
    await fs.writeJSON(bugsFile, { bugs: [] }, { spaces: 2 });
  }
  
  if (!(await fs.pathExists(elementsFile))) {
    await fs.writeJSON(elementsFile, { elements: [] }, { spaces: 2 });
  }
}

/**
 * 获取所有Bug报告
 * GET /api/bugs
 */
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    await ensureDataFiles();
    const data = await fs.readJSON(bugsFile);
    const elementsData = await fs.readJSON(elementsFile);
    
    // 为每个Bug添加关联的元素
    const bugsWithElements = data.bugs.map((bug: BugReport) => ({
      ...bug,
      elements: elementsData.elements.filter((el: BugElement) => el.bugId === bug.id)
    }));
    
    res.json({
      success: true,
      bugs: bugsWithElements
    });
  } catch (error) {
    console.error('获取Bug列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取Bug列表失败'
    });
  }
});

/**
 * 创建新的Bug报告
 * POST /api/bugs
 */
router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, description, severity, assignee, reporter, tags = [], elements = [] } = req.body;
    
    if (!title || !description || !severity || !reporter) {
      res.status(400).json({
        success: false,
        message: '缺少必需参数：title, description, severity, reporter'
      });
      return;
    }
    
    await ensureDataFiles();
    
    const bugId = uuidv4();
    const now = new Date().toISOString();
    
    const newBug: BugReport = {
      id: bugId,
      title,
      description,
      severity,
      status: 'open',
      assignee,
      reporter,
      createdAt: now,
      updatedAt: now,
      tags
    };
    
    // 保存Bug报告
    const bugsData = await fs.readJSON(bugsFile);
    bugsData.bugs.push(newBug);
    await fs.writeJSON(bugsFile, bugsData, { spaces: 2 });
    
    // 保存关联的元素
    if (elements.length > 0) {
      const elementsData = await fs.readJSON(elementsFile);
      const newElements = elements.map((el: any) => ({
        id: uuidv4(),
        bugId,
        elementType: el.elementType,
        selector: el.selector,
        description: el.description,
        screenshot: el.screenshot,
        createdAt: now
      }));
      
      elementsData.elements.push(...newElements);
      await fs.writeJSON(elementsFile, elementsData, { spaces: 2 });
    }
    
    res.json({
      success: true,
      bugId,
      message: 'Bug报告创建成功'
    });
  } catch (error) {
    console.error('创建Bug报告错误:', error);
    res.status(500).json({
      success: false,
      message: '创建Bug报告失败'
    });
  }
});

/**
 * 更新Bug状态
 * PUT /api/bugs/:id/status
 */
router.put('/:id/status', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, assignee } = req.body;
    
    if (!status) {
      res.status(400).json({
        success: false,
        message: '缺少必需参数：status'
      });
      return;
    }
    
    await ensureDataFiles();
    const data = await fs.readJSON(bugsFile);
    
    const bugIndex = data.bugs.findIndex((bug: BugReport) => bug.id === id);
    if (bugIndex === -1) {
      res.status(404).json({
        success: false,
        message: '未找到指定的Bug报告'
      });
      return;
    }
    
    // 更新Bug状态
    data.bugs[bugIndex].status = status;
    data.bugs[bugIndex].updatedAt = new Date().toISOString();
    if (assignee !== undefined) {
      data.bugs[bugIndex].assignee = assignee;
    }
    
    await fs.writeJSON(bugsFile, data, { spaces: 2 });
    
    res.json({
      success: true,
      message: 'Bug状态更新成功'
    });
  } catch (error) {
    console.error('更新Bug状态错误:', error);
    res.status(500).json({
      success: false,
      message: '更新Bug状态失败'
    });
  }
});

/**
 * 获取Bug统计信息
 * GET /api/bugs/stats
 */
router.get('/stats', async (req: Request, res: Response): Promise<void> => {
  try {
    await ensureDataFiles();
    const data = await fs.readJSON(bugsFile);
    const bugs: BugReport[] = data.bugs;
    
    const stats = {
      total: bugs.length,
      open: bugs.filter(bug => bug.status === 'open').length,
      inProgress: bugs.filter(bug => bug.status === 'in_progress').length,
      resolved: bugs.filter(bug => bug.status === 'resolved').length,
      closed: bugs.filter(bug => bug.status === 'closed').length,
      bySeverity: {
        critical: bugs.filter(bug => bug.severity === 'critical').length,
        high: bugs.filter(bug => bug.severity === 'high').length,
        medium: bugs.filter(bug => bug.severity === 'medium').length,
        low: bugs.filter(bug => bug.severity === 'low').length
      }
    };
    
    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('获取Bug统计错误:', error);
    res.status(500).json({
      success: false,
      message: '获取Bug统计失败'
    });
  }
});

export default router;