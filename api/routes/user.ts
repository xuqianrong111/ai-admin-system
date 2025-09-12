/**
 * 用户管理API路由
 * 提供用户认证、注册、信息管理等功能
 */
import express from 'express';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// 用户数据文件路径
const projectRoot = path.resolve(__dirname, '../..');
const usersPath = path.join(projectRoot, 'config', 'users.json');

// JWT密钥（生产环境应使用环境变量）
const JWT_SECRET = process.env.JWT_SECRET || 'ai-admin-system-secret-key';

// 用户接口定义
interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  role: 'admin' | 'user';
  avatar?: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
  isActive: boolean;
}

// 确保用户数据文件存在
async function ensureUsersFile(): Promise<void> {
  const configPath = path.dirname(usersPath);
  await fs.ensureDir(configPath);
  
  if (!(await fs.pathExists(usersPath))) {
    const initialData = {
      users: [
        {
          id: 'admin-001',
          username: 'admin',
          email: 'admin@ai-admin.com',
          password: await bcrypt.hash('admin123', 10),
          role: 'admin',
          avatar: '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isActive: true
        }
      ]
    };
    await fs.writeJSON(usersPath, initialData, { spaces: 2 });
  }
}

// 获取所有用户
async function getUsers(): Promise<User[]> {
  await ensureUsersFile();
  const data = await fs.readJSON(usersPath);
  return data.users || [];
}

// 保存用户数据
async function saveUsers(users: User[]): Promise<void> {
  const data = { users };
  await fs.writeJSON(usersPath, data, { spaces: 2 });
}

// 根据用户名查找用户
async function findUserByUsername(username: string): Promise<User | null> {
  const users = await getUsers();
  return users.find(user => user.username === username) || null;
}

// 根据邮箱查找用户
async function findUserByEmail(email: string): Promise<User | null> {
  const users = await getUsers();
  return users.find(user => user.email === email) || null;
}

// 根据ID查找用户
async function findUserById(id: string): Promise<User | null> {
  const users = await getUsers();
  return users.find(user => user.id === id) || null;
}

/**
 * POST /api/users/login
 * 用户登录
 */
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: '用户名和密码不能为空'
      });
    }
    
    // 查找用户
    const user = await findUserByUsername(username);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }
    
    // 验证密码
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }
    
    // 检查用户状态
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: '账户已被禁用'
      });
    }
    
    // 更新最后登录时间
    user.lastLoginAt = new Date().toISOString();
    const users = await getUsers();
    const userIndex = users.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
      users[userIndex] = user;
      await saveUsers(users);
    }
    
    // 生成JWT token
    const token = jwt.sign(
      { 
        userId: user.id, 
        username: user.username, 
        role: user.role 
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    // 返回用户信息（不包含密码）
    const { password: _, ...userInfo } = user;
    
    res.json({
      success: true,
      data: {
        user: userInfo,
        token
      }
    });
  } catch (error) {
    console.error('用户登录失败:', error);
    res.status(500).json({
      success: false,
      message: '登录失败',
      error: error instanceof Error ? error.message : '未知错误'
    });
  }
});

/**
 * POST /api/users/register
 * 用户注册
 */
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, role = 'user' } = req.body;
    
    // 验证必需字段
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: '用户名、邮箱和密码不能为空'
      });
    }
    
    // 检查用户名是否已存在
    const existingUserByUsername = await findUserByUsername(username);
    if (existingUserByUsername) {
      return res.status(400).json({
        success: false,
        message: '用户名已存在'
      });
    }
    
    // 检查邮箱是否已存在
    const existingUserByEmail = await findUserByEmail(email);
    if (existingUserByEmail) {
      return res.status(400).json({
        success: false,
        message: '邮箱已被注册'
      });
    }
    
    // 密码强度验证
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: '密码长度至少6位'
      });
    }
    
    // 创建新用户
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser: User = {
      id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      username,
      email,
      password: hashedPassword,
      role: role as 'admin' | 'user',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isActive: true
    };
    
    // 保存用户
    const users = await getUsers();
    users.push(newUser);
    await saveUsers(users);
    
    // 返回用户信息（不包含密码）
    const { password: _, ...userInfo } = newUser;
    
    res.status(201).json({
      success: true,
      data: userInfo,
      message: '注册成功'
    });
  } catch (error) {
    console.error('用户注册失败:', error);
    res.status(500).json({
      success: false,
      message: '注册失败',
      error: error instanceof Error ? error.message : '未知错误'
    });
  }
});

/**
 * GET /api/users/profile
 * 获取当前用户信息
 */
router.get('/profile', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: '未提供认证token'
      });
    }
    
    // 验证token
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const user = await findUserById(decoded.userId);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: '用户不存在'
      });
    }
    
    // 返回用户信息（不包含密码）
    const { password: _, ...userInfo } = user;
    
    res.json({
      success: true,
      data: userInfo
    });
  } catch (error) {
    console.error('获取用户信息失败:', error);
    res.status(401).json({
      success: false,
      message: '认证失败',
      error: error instanceof Error ? error.message : '未知错误'
    });
  }
});

/**
 * PUT /api/users/profile
 * 更新用户信息
 */
router.put('/profile', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: '未提供认证token'
      });
    }
    
    // 验证token
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const user = await findUserById(decoded.userId);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: '用户不存在'
      });
    }
    
    const { email, avatar } = req.body;
    
    // 更新用户信息
    if (email && email !== user.email) {
      // 检查新邮箱是否已被使用
      const existingUser = await findUserByEmail(email);
      if (existingUser && existingUser.id !== user.id) {
        return res.status(400).json({
          success: false,
          message: '邮箱已被其他用户使用'
        });
      }
      user.email = email;
    }
    
    if (avatar !== undefined) {
      user.avatar = avatar;
    }
    
    user.updatedAt = new Date().toISOString();
    
    // 保存更新
    const users = await getUsers();
    const userIndex = users.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
      users[userIndex] = user;
      await saveUsers(users);
    }
    
    // 返回更新后的用户信息（不包含密码）
    const { password: _, ...userInfo } = user;
    
    res.json({
      success: true,
      data: userInfo,
      message: '用户信息更新成功'
    });
  } catch (error) {
    console.error('更新用户信息失败:', error);
    res.status(500).json({
      success: false,
      message: '更新失败',
      error: error instanceof Error ? error.message : '未知错误'
    });
  }
});

/**
 * POST /api/users/change-password
 * 修改密码
 */
router.post('/change-password', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: '未提供认证token'
      });
    }
    
    // 验证token
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const user = await findUserById(decoded.userId);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: '用户不存在'
      });
    }
    
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: '当前密码和新密码不能为空'
      });
    }
    
    // 验证当前密码
    const isValidPassword = await bcrypt.compare(currentPassword, user.password);
    if (!isValidPassword) {
      return res.status(400).json({
        success: false,
        message: '当前密码错误'
      });
    }
    
    // 新密码强度验证
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: '新密码长度至少6位'
      });
    }
    
    // 更新密码
    user.password = await bcrypt.hash(newPassword, 10);
    user.updatedAt = new Date().toISOString();
    
    // 保存更新
    const users = await getUsers();
    const userIndex = users.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
      users[userIndex] = user;
      await saveUsers(users);
    }
    
    res.json({
      success: true,
      message: '密码修改成功'
    });
  } catch (error) {
    console.error('修改密码失败:', error);
    res.status(500).json({
      success: false,
      message: '修改密码失败',
      error: error instanceof Error ? error.message : '未知错误'
    });
  }
});

/**
 * GET /api/users
 * 获取用户列表（管理员功能）
 */
router.get('/', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: '未提供认证token'
      });
    }
    
    // 验证token
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const currentUser = await findUserById(decoded.userId);
    
    if (!currentUser || currentUser.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: '权限不足'
      });
    }
    
    const users = await getUsers();
    
    // 返回用户列表（不包含密码）
    const userList = users.map(user => {
      const { password: _, ...userInfo } = user;
      return userInfo;
    });
    
    res.json({
      success: true,
      data: userList
    });
  } catch (error) {
    console.error('获取用户列表失败:', error);
    res.status(500).json({
      success: false,
      message: '获取用户列表失败',
      error: error instanceof Error ? error.message : '未知错误'
    });
  }
});

export default router;