-- AI后管系统2.0 数据库初始化脚本
-- 创建时间: 2024-01-15

-- 1. Git配置表
CREATE TABLE IF NOT EXISTS git_config (
    id VARCHAR(36) PRIMARY KEY,
    repo_url VARCHAR(500) NOT NULL,
    auth_type ENUM('ssh', 'token', 'password') NOT NULL,
    auth_data JSON NOT NULL,
    branch VARCHAR(100) DEFAULT 'main',
    user_id VARCHAR(36) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_repo_url (repo_url)
);

-- 2. Git操作记录表
CREATE TABLE IF NOT EXISTS git_operation (
    id VARCHAR(36) PRIMARY KEY,
    config_id VARCHAR(36) NOT NULL,
    operation_type ENUM('pull', 'commit', 'push') NOT NULL,
    status ENUM('pending', 'running', 'success', 'failed') DEFAULT 'pending',
    progress INT DEFAULT 0,
    current_step VARCHAR(200),
    local_path VARCHAR(500),
    commit_hash VARCHAR(40),
    error_message TEXT,
    start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_config_id (config_id),
    INDEX idx_status (status),
    INDEX idx_operation_type (operation_type),
    FOREIGN KEY (config_id) REFERENCES git_config(id) ON DELETE CASCADE
);

-- 3. Bug报告表
CREATE TABLE IF NOT EXISTS bug_report (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    severity ENUM('low', 'medium', 'high', 'critical') NOT NULL,
    status ENUM('open', 'in_progress', 'resolved', 'closed') DEFAULT 'open',
    assignee VARCHAR(100),
    reporter VARCHAR(100) NOT NULL,
    tags JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_severity (severity),
    INDEX idx_assignee (assignee),
    INDEX idx_reporter (reporter)
);

-- 4. Bug元素表
CREATE TABLE IF NOT EXISTS bug_element (
    id VARCHAR(36) PRIMARY KEY,
    bug_id VARCHAR(36) NOT NULL,
    element_type VARCHAR(50) NOT NULL,
    selector VARCHAR(500) NOT NULL,
    description TEXT,
    screenshot VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_bug_id (bug_id),
    INDEX idx_element_type (element_type),
    FOREIGN KEY (bug_id) REFERENCES bug_report(id) ON DELETE CASCADE
);

-- 5. 用户表
CREATE TABLE IF NOT EXISTS user (
    id VARCHAR(36) PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'developer', 'tester', 'user') DEFAULT 'user',
    avatar VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_role (role)
);

-- 6. 需求管理表
CREATE TABLE IF NOT EXISTS requirement (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    priority ENUM('low', 'medium', 'high', 'urgent') NOT NULL,
    status ENUM('draft', 'review', 'approved', 'in_progress', 'testing', 'completed', 'cancelled') DEFAULT 'draft',
    assignee VARCHAR(100),
    reporter VARCHAR(100) NOT NULL,
    due_date DATE,
    progress INT DEFAULT 0,
    tags JSON,
    category VARCHAR(100) NOT NULL,
    estimated_hours DECIMAL(8,2),
    actual_hours DECIMAL(8,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_priority (priority),
    INDEX idx_assignee (assignee),
    INDEX idx_reporter (reporter),
    INDEX idx_category (category),
    INDEX idx_due_date (due_date)
);

-- 插入初始数据

-- 插入默认用户
INSERT INTO user (id, username, email, password_hash, role) VALUES 
('admin-001', 'admin', 'admin@example.com', '$2b$10$example_hash', 'admin'),
('dev-001', 'developer', 'dev@example.com', '$2b$10$example_hash', 'developer'),
('test-001', 'tester', 'test@example.com', '$2b$10$example_hash', 'tester');

-- 插入示例Git配置
INSERT INTO git_config (id, repo_url, auth_type, auth_data, branch, user_id) VALUES 
('git-001', 'https://github.com/example/project1.git', 'token', '{"token": "ghp_example_token"}', 'main', 'dev-001'),
('git-002', 'https://github.com/example/project2.git', 'ssh', '{"key_path": "/path/to/ssh/key"}', 'develop', 'dev-001');

-- 插入示例Bug报告
INSERT INTO bug_report (id, title, description, severity, status, assignee, reporter, tags) VALUES 
('bug-001', '登录页面按钮无响应', '用户点击登录按钮后没有任何反应，无法正常登录系统', 'high', 'open', 'dev-001', 'test-001', '["登录", "UI", "前端"]'),
('bug-002', '数据加载缓慢', '仪表盘数据加载时间超过10秒，用户体验较差', 'medium', 'in_progress', 'dev-001', 'admin', '["性能", "后端", "数据库"]'),
('bug-003', '文件上传失败', '上传大于5MB的文件时系统报错', 'critical', 'resolved', 'dev-001', 'test-001', '["文件上传", "后端"]');

-- 插入示例Bug元素
INSERT INTO bug_element (id, bug_id, element_type, selector, description) VALUES 
('elem-001', 'bug-001', 'button', '#login-btn', '登录按钮元素'),
('elem-002', 'bug-001', 'form', '#login-form', '登录表单容器'),
('elem-003', 'bug-002', 'div', '.dashboard-stats', '仪表盘统计卡片区域');

-- 插入示例需求
INSERT INTO requirement (id, title, description, priority, status, assignee, reporter, due_date, progress, tags, category, estimated_hours) VALUES 
('req-001', '实现多模式AI助手', '开发支持代码生成、Bug修复、需求分析等多种模式的AI助手功能', 'high', 'in_progress', 'dev-001', 'admin', '2024-02-15', 60, '["AI", "核心功能"]', '核心功能', 40.0),
('req-002', '优化系统性能', '提升系统整体响应速度，优化数据库查询和前端渲染性能', 'medium', 'approved', 'dev-001', 'admin', '2024-02-28', 20, '["性能优化", "后端"]', '性能优化', 24.0),
('req-003', '增加用户权限管理', '实现基于角色的用户权限管理系统，支持细粒度权限控制', 'high', 'draft', NULL, 'admin', '2024-03-10', 0, '["权限", "安全"]', '系统管理', 32.0);

-- 插入示例Git操作记录
INSERT INTO git_operation (id, config_id, operation_type, status, progress, current_step, local_path, commit_hash) VALUES 
('op-001', 'git-001', 'pull', 'success', 100, '代码拉取完成', '/workspace/project1', 'abc123def456'),
('op-002', 'git-002', 'pull', 'running', 75, '正在拉取最新代码', '/workspace/project2', NULL),
('op-003', 'git-001', 'commit', 'success', 100, '代码提交完成', '/workspace/project1', 'def456ghi789');