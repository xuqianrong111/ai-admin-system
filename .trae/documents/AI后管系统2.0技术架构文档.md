# AI后管系统2.0技术架构文档

## 1. 架构设计

```mermaid
graph TD
    A[用户浏览器] --> B[React前端应用]
    B --> C[Express后端服务]
    C --> D[Git服务集成]
    C --> E[文件系统存储]
    C --> F[本地存储]

    subgraph "前端层"
        B
    end

    subgraph "后端层"
        C
        D
    end

    subgraph "数据层"
        E
        F
    end
```

## 2. 技术描述

* **前端**：React\@18 + TypeScript + Ant Design\@5 + Vite

* **后端**：Express\@4 + TypeScript + Node.js\@22

* **状态管理**：Zustand\@4

* **路由**：React Router DOM\@6

* **HTTP客户端**：Axios\@1

* **代码编辑器**：Monaco Editor\@0.45

* **Git集成**：Simple Git\@3

* **开发工具**：Vite + ESLint + Prettier + Nodemon

## 3. 路由定义

| 路由            | 用途                   |
| ------------- | -------------------- |
| /             | 仪表盘页面，显示系统概览和统计数据    |
| /bugs         | Bug管理页面，管理和跟踪Bug处理流程 |
| /requirements | 需求管理页面，创建和管理产品需求     |
| /code         | 代码管理页面，代码审核和版本控制     |
| /ai-assistant | AI助手中心，多模式AI对话和工具集   |
| /git-config   | Git配置页面，管理Git仓库配置信息  |
| /demo         | 演示页面，展示系统功能特性        |

## 4. API定义

### 4.1 核心API

**Git配置管理**

```
POST /api/git/config
```

请求参数：

| 参数名称     | 参数类型   | 是否必需  | 描述                      |
| -------- | ------ | ----- | ----------------------- |
| repoUrl  | string | true  | Git仓库地址                 |
| authType | string | true  | 认证方式：ssh/token/password |
| authData | object | true  | 认证数据对象                  |
| branch   | string | false | 分支名称，默认为main            |

响应参数：

| 参数名称     | 参数类型    | 描述     |
| -------- | ------- | ------ |
| success  | boolean | 操作是否成功 |
| configId | string  | 配置ID   |
| message  | string  | 响应消息   |

**Git代码拉取**

```
POST /api/git/pull
```

请求参数：

| 参数名称       | 参数类型    | 是否必需  | 描述      |
| ---------- | ------- | ----- | ------- |
| configId   | string  | true  | Git配置ID |
| targetPath | string  | false | 目标路径    |
| force      | boolean | false | 是否强制拉取  |

响应参数：

| 参数名称    | 参数类型    | 描述     |
| ------- | ------- | ------ |
| success | boolean | 操作是否成功 |
| pullId  | string  | 拉取操作ID |
| message | string  | 响应消息   |

**操作状态查询**

```
GET /api/git/status/:pullId
```

响应参数：

| 参数名称        | 参数类型   | 描述                                  |
| ----------- | ------ | ----------------------------------- |
| status      | string | 操作状态：pending/running/success/failed |
| progress    | number | 进度百分比                               |
| currentStep | string | 当前执行步骤                              |
| localPath   | string | 本地路径（成功时返回）                         |
| error       | string | 错误信息（失败时返回）                         |

**健康检查**

```
GET /api/health
```

响应示例：

```json
{
  "success": true,
  "message": "ok"
}
```

## 5. 服务器架构图

```mermaid
graph TD
    A[客户端/前端] --> B[控制器层]
    B --> C[服务层]
    C --> D[数据访问层]
    D --> E[(文件系统)]
    D --> F[(本地存储)]
    C --> G[Git服务]
    G --> H[外部Git仓库]

    subgraph 服务器
        B
        C
        D
        G
    end
```

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    GIT_CONFIG ||--o{ GIT_OPERATION : triggers
    BUG_REPORT ||--o{ BUG_ELEMENT : contains
    USER ||--o{ BUG_REPORT : creates
    USER ||--o{ REQUIREMENT : manages

    GIT_CONFIG {
        string id PK
        string repoUrl
        string authType
        object authData
        string branch
        datetime createdAt
        datetime updatedAt
    }
    
    GIT_OPERATION {
        string id PK
        string configId FK
        string status
        number progress
        string currentStep
        string localPath
        string error
        datetime createdAt
    }
    
    BUG_REPORT {
        string id PK
        string title
        string description
        string severity
        string priority
        string status
        string reporter
        string assignee
        datetime createdAt
        datetime updatedAt
    }
    
    BUG_ELEMENT {
        string id PK
        string bugId FK
        string tagName
        string className
        string elementId
        string path
    }
    
    USER {
        string id PK
        string email
        string name
        string role
        datetime createdAt
    }
    
    REQUIREMENT {
        string id PK
        string title
        string description
        string priority
        string status
        number progress
        string assignee
        datetime createdAt
        datetime updatedAt
    }
```

### 6.2 数据定义语言

**Git配置表 (git\_configs)**

```sql
-- 创建Git配置表
CREATE TABLE git_configs (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    repo_url VARCHAR(500) NOT NULL,
    auth_type ENUM('ssh', 'token', 'password') NOT NULL,
    auth_data JSON NOT NULL,
    branch VARCHAR(100) DEFAULT 'main',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX idx_git_configs_repo_url ON git_configs(repo_url);
CREATE INDEX idx_git_configs_created_at ON git_configs(created_at DESC);
```

**Bug报告表 (bug\_reports)**

```sql
-- 创建Bug报告表
CREATE TABLE bug_reports (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    severity ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
    priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
    status ENUM('open', 'in_progress', 'resolved', 'closed') DEFAULT 'open',
    reporter VARCHAR(100) NOT NULL,
    assignee VARCHAR(100),
    element_info JSON,
    reproduction_steps JSON,
    expected_behavior TEXT,
    actual_behavior TEXT,
    environment JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX idx_bug_reports_status ON bug_reports(status);
CREATE INDEX idx_bug_reports_priority ON bug_reports(priority DESC);
CREATE INDEX idx_bug_reports_created_at ON bug_reports(created_at DESC);

-- 初始化数据
INSERT INTO bug_reports (title, description, severity, priority, reporter, assignee)
VALUES 
('登录按钮无响应', '点击登录按钮后没有任何反应', 'high', 'high', 'AI助手', '开发工程师A'),
('页面加载缓慢', '首页加载时间超过5秒', 'medium', 'medium', 'AI助手', '开发工程师B');
```

**需求管理表 (requirements)**

```sql
-- 创建需求表
CREATE TABLE requirements (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
    status ENUM('draft', 'approved', 'in_progress', 'completed') DEFAULT 'draft',
    progress INT DEFAULT 0,
    assignee VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX idx_requirements_status ON requirements(status);
CREATE INDEX idx_requirements_priority ON requirements(priority DESC);
CREATE INDEX idx_requirements_progress ON requirements(progress DESC);
```

