/**
 * AI助手API路由
 * 提供多模式AI功能接口
 */
import express from 'express';
import { aiService, AIMode } from '../services/AIService.js';

const router = express.Router();

/**
 * POST /api/ai/chat
 * 处理AI对话请求
 */
router.post('/chat', async (req, res) => {
  try {
    const { mode, prompt, context, elements, userId } = req.body;
    
    // 验证必需参数
    if (!mode || !prompt) {
      return res.status(400).json({
        success: false,
        message: '缺少必需参数: mode 和 prompt'
      });
    }
    
    // 验证AI模式
    if (!Object.values(AIMode).includes(mode)) {
      return res.status(400).json({
        success: false,
        message: `不支持的AI模式: ${mode}`
      });
    }
    
    // 处理AI请求
    const response = await aiService.processRequest(
      mode as AIMode,
      prompt,
      context,
      elements,
      userId || 'default'
    );
    
    res.json({
      success: true,
      data: response
    });
  } catch (error) {
    console.error('AI对话处理失败:', error);
    res.status(500).json({
      success: false,
      message: 'AI对话处理失败',
      error: error instanceof Error ? error.message : '未知错误'
    });
  }
});

/**
 * GET /api/ai/history
 * 获取用户的AI对话历史
 */
router.get('/history', async (req, res) => {
  try {
    const { userId = 'default', limit = 50 } = req.query;
    
    const history = await aiService.getHistory(
      userId as string,
      parseInt(limit as string) || 50
    );
    
    res.json({
      success: true,
      data: history
    });
  } catch (error) {
    console.error('获取AI历史失败:', error);
    res.status(500).json({
      success: false,
      message: '获取AI历史失败',
      error: error instanceof Error ? error.message : '未知错误'
    });
  }
});

/**
 * GET /api/ai/stats
 * 获取AI使用统计
 */
router.get('/stats', async (req, res) => {
  try {
    const stats = await aiService.getStats();
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('获取AI统计失败:', error);
    res.status(500).json({
      success: false,
      message: '获取AI统计失败',
      error: error instanceof Error ? error.message : '未知错误'
    });
  }
});

/**
 * GET /api/ai/modes
 * 获取支持的AI模式列表
 */
router.get('/modes', (req, res) => {
  try {
    const modes = Object.values(AIMode).map(mode => {
      let description = '';
      let icon = '';
      
      switch (mode) {
        case AIMode.CODE_GENERATION:
          description = '代码生成 - 根据需求自动生成代码';
          icon = 'code';
          break;
        case AIMode.BUG_FIX:
          description = 'Bug修复 - 分析和修复代码问题';
          icon = 'bug';
          break;
        case AIMode.REQUIREMENT_ANALYSIS:
          description = '需求分析 - 分析和拆解功能需求';
          icon = 'analysis';
          break;
        case AIMode.CODE_REVIEW:
          description = '代码审查 - 检查代码质量和规范';
          icon = 'review';
          break;
        case AIMode.UNIVERSAL_CHAT:
          description = '通用对话 - 自由对话和问答';
          icon = 'chat';
          break;
      }
      
      return {
        mode,
        description,
        icon
      };
    });
    
    res.json({
      success: true,
      data: modes
    });
  } catch (error) {
    console.error('获取AI模式失败:', error);
    res.status(500).json({
      success: false,
      message: '获取AI模式失败',
      error: error instanceof Error ? error.message : '未知错误'
    });
  }
});

/**
 * POST /api/ai/element-analysis
 * 分析页面元素（用于Bug修复模式）
 */
router.post('/element-analysis', async (req, res) => {
  try {
    const { elements, description } = req.body;
    
    if (!elements || !Array.isArray(elements)) {
      return res.status(400).json({
        success: false,
        message: '缺少有效的元素信息'
      });
    }
    
    // 分析元素信息
    const analysis = {
      elementCount: elements.length,
      elementTypes: [...new Set(elements.map((el: any) => el.elementType))],
      suggestions: [
        '检查元素的事件绑定',
        '验证CSS样式是否正确',
        '确认元素的可见性和可交互性',
        '检查JavaScript错误'
      ],
      potentialIssues: []
    };
    
    // 根据元素类型添加特定建议
    elements.forEach((element: any) => {
      if (element.elementType === 'button' && element.attributes?.disabled) {
        analysis.potentialIssues.push('发现禁用的按钮元素');
      }
      if (element.elementType === 'input' && !element.attributes?.name) {
        analysis.potentialIssues.push('输入框缺少name属性');
      }
      if (element.elementType === 'form' && !element.attributes?.action) {
        analysis.potentialIssues.push('表单缺少action属性');
      }
    });
    
    res.json({
      success: true,
      data: analysis
    });
  } catch (error) {
    console.error('元素分析失败:', error);
    res.status(500).json({
      success: false,
      message: '元素分析失败',
      error: error instanceof Error ? error.message : '未知错误'
    });
  }
});

export default router;