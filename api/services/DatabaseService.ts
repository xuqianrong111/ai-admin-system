/**
 * 数据库服务类
 * 提供数据库连接管理和基础操作功能
 */
import mysql from 'mysql2/promise';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 数据库配置接口
interface DatabaseConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  charset?: string;
  timezone?: string;
}

export class DatabaseService {
  private pool: mysql.Pool | null = null;
  private config: DatabaseConfig;

  constructor(config?: DatabaseConfig) {
    // 默认配置，可通过环境变量覆盖
    this.config = {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'ai_admin_system',
      charset: 'utf8mb4',
      timezone: '+00:00',
      ...config
    };
  }

  /**
   * 初始化数据库连接池
   */
  async initialize(): Promise<void> {
    try {
      this.pool = mysql.createPool({
        ...this.config,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        acquireTimeout: 60000,
        timeout: 60000
      });

      // 测试连接
      const connection = await this.pool.getConnection();
      await connection.ping();
      connection.release();
      
      console.log('数据库连接池初始化成功');
    } catch (error) {
      console.error('数据库连接失败:', error);
      throw error;
    }
  }

  /**
   * 执行SQL查询
   */
  async query<T = any>(sql: string, params?: any[]): Promise<T[]> {
    if (!this.pool) {
      throw new Error('数据库连接池未初始化');
    }

    try {
      const [rows] = await this.pool.execute(sql, params);
      return rows as T[];
    } catch (error) {
      console.error('SQL查询错误:', { sql, params, error });
      throw error;
    }
  }

  /**
   * 执行单条SQL语句（用于INSERT、UPDATE、DELETE）
   */
  async execute(sql: string, params?: any[]): Promise<mysql.ResultSetHeader> {
    if (!this.pool) {
      throw new Error('数据库连接池未初始化');
    }

    try {
      const [result] = await this.pool.execute(sql, params);
      return result as mysql.ResultSetHeader;
    } catch (error) {
      console.error('SQL执行错误:', { sql, params, error });
      throw error;
    }
  }

  /**
   * 开始事务
   */
  async beginTransaction(): Promise<mysql.PoolConnection> {
    if (!this.pool) {
      throw new Error('数据库连接池未初始化');
    }

    const connection = await this.pool.getConnection();
    await connection.beginTransaction();
    return connection;
  }

  /**
   * 提交事务
   */
  async commitTransaction(connection: mysql.PoolConnection): Promise<void> {
    await connection.commit();
    connection.release();
  }

  /**
   * 回滚事务
   */
  async rollbackTransaction(connection: mysql.PoolConnection): Promise<void> {
    await connection.rollback();
    connection.release();
  }

  /**
   * 执行数据库迁移
   */
  async runMigrations(): Promise<void> {
    try {
      // 创建迁移记录表
      await this.execute(`
        CREATE TABLE IF NOT EXISTS migrations (
          id INT AUTO_INCREMENT PRIMARY KEY,
          filename VARCHAR(255) NOT NULL UNIQUE,
          executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // 获取迁移文件目录
      const migrationsDir = path.resolve(__dirname, '../../migrations');
      
      if (!(await fs.pathExists(migrationsDir))) {
        console.log('迁移目录不存在，跳过数据库迁移');
        return;
      }

      // 读取所有迁移文件
      const files = await fs.readdir(migrationsDir);
      const sqlFiles = files.filter(file => file.endsWith('.sql')).sort();

      // 获取已执行的迁移
      const executedMigrations = await this.query<{filename: string}>(
        'SELECT filename FROM migrations'
      );
      const executedSet = new Set(executedMigrations.map(m => m.filename));

      // 执行未执行的迁移
      for (const file of sqlFiles) {
        if (!executedSet.has(file)) {
          console.log(`执行迁移: ${file}`);
          
          const filePath = path.join(migrationsDir, file);
          const sql = await fs.readFile(filePath, 'utf-8');
          
          // 分割SQL语句（简单处理，按分号分割）
          const statements = sql
            .split(';')
            .map(stmt => stmt.trim())
            .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

          // 在事务中执行迁移
          const connection = await this.beginTransaction();
          
          try {
            for (const statement of statements) {
              if (statement.trim()) {
                await connection.execute(statement);
              }
            }
            
            // 记录迁移执行
            await connection.execute(
              'INSERT INTO migrations (filename) VALUES (?)',
              [file]
            );
            
            await this.commitTransaction(connection);
            console.log(`迁移 ${file} 执行成功`);
          } catch (error) {
            await this.rollbackTransaction(connection);
            console.error(`迁移 ${file} 执行失败:`, error);
            throw error;
          }
        }
      }

      console.log('数据库迁移完成');
    } catch (error) {
      console.error('数据库迁移失败:', error);
      throw error;
    }
  }

  /**
   * 检查数据库连接状态
   */
  async checkConnection(): Promise<boolean> {
    try {
      if (!this.pool) {
        return false;
      }
      
      const connection = await this.pool.getConnection();
      await connection.ping();
      connection.release();
      return true;
    } catch (error) {
      console.error('数据库连接检查失败:', error);
      return false;
    }
  }

  /**
   * 关闭数据库连接池
   */
  async close(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
      console.log('数据库连接池已关闭');
    }
  }

  /**
   * 获取数据库统计信息
   */
  async getStats(): Promise<any> {
    try {
      const stats = {
        bugs: await this.query('SELECT COUNT(*) as count FROM bug_report')[0],
        requirements: await this.query('SELECT COUNT(*) as count FROM requirement')[0],
        gitConfigs: await this.query('SELECT COUNT(*) as count FROM git_config')[0],
        gitOperations: await this.query('SELECT COUNT(*) as count FROM git_operation')[0],
        users: await this.query('SELECT COUNT(*) as count FROM user')[0]
      };
      
      return stats;
    } catch (error) {
      console.error('获取数据库统计失败:', error);
      return null;
    }
  }
}

// 导出单例实例
export const dbService = new DatabaseService();