## 1.Architecture design

```mermaid
graph TD
    A[React Frontend] --> B[Git Service API]
    B --> C[Node.js Backend]
    C --> D[Git Operations Service]
    C --> E[Authentication Service]
    C --> F[File System]
    D --> G[Local Git Repository]
    E --> H[SSH Key Storage]
    E --> I[Token Management]
    
    subgraph "Frontend Layer"
        A
    end
    
    subgraph "Backend Layer"
        C
        D
        E
    end
    
    subgraph "Storage Layer"
        F
        G
        H
        I
    end
```

## 2.Technology Description

* Frontend: React\@18 + TypeScript + Ant Design + Monaco Editor

* Backend: Node.js + Express\@4 + TypeScript

* Git Operations: <simple-git@3.x> (Node.js Git wrapper)

* Authentication: <SSH2@1.x> (SSH key handling)

* File System: <fs-extra@11.x> (enhanced file operations)

* Process Management: child\_process (Git command execution)

## 3.Route definitions

| Route           | Purpose                  |
| --------------- | ------------------------ |
| /git-config     | Git 仓库配置页面，管理仓库地址和认证信息   |
| /bug-management | 增强的 Bug 管理页面，集成真实 Git 操作 |
| /git-logs       | Git 操作日志页面，查看历史记录和状态     |
| /git-test       | Git 连接测试页面，验证配置是否正确      |

## 4.API definitions

### 4.1 Core API

#### Git 仓库配置相关

```
POST /api/git/config
```

Request:

| Param Name | Param Type | isRequired | Description                           |
| ---------- | ---------- | ---------- | ------------------------------------- |
| repoUrl    | string     | true       | Git 仓库地址 (支持 HTTPS/SSH)               |
| authType   | string     | true       | 认证类型 ('ssh' \| 'token' \| 'password') |
| authData   | object     | true       | 认证数据 (SSH key, token, 或用户名密码)         |
| branch     | string     | false      | 默认分支，默认为 'main'                       |

Response:

| Param Name | Param Type | Description |
| ---------- | ---------- | ----------- |
| success    | boolean    | 配置是否成功      |
| configId   | string     | 配置 ID       |
| message    | string     | 操作结果消息      |

Example:

```json
{
  "repoUrl": "https://github.com/user/repo.git",
  "authType": "token",
  "authData": {
    "token": "ghp_xxxxxxxxxxxx"
  },
  "branch": "main"
}
```

#### Git 代码拉取相关

```
POST /api/git/pull
```

Request:

| Param Name | Param Type | isRequired | Description     |
| ---------- | ---------- | ---------- | --------------- |
| configId   | string     | true       | Git 配置 ID       |
| targetPath | string     | false      | 目标路径，默认为临时目录    |
| force      | boolean    | false      | 是否强制拉取，默认 false |

Response:

| Param Name | Param Type | Description |
| ---------- | ---------- | ----------- |
| success    | boolean    | 拉取是否成功      |
| pullId     | string     | 拉取操作 ID     |
| localPath  | string     | 本地代码路径      |
| commitHash | string     | 最新提交哈希      |
| message    | string     | 操作结果消息      |

#### Git 操作状态查询

```
GET /api/git/status/:pullId
```

Response:

| Param Name  | Param Type | Description                                            |
| ----------- | ---------- | ------------------------------------------------------ |
| status      | string     | 操作状态 ('pending' \| 'running' \| 'success' \| 'failed') |
| progress    | number     | 进度百分比 (0-100)                                          |
| currentStep | string     | 当前步骤描述                                                 |
| error       | string     | 错误信息 (如果失败)                                            |

#### 代码提交相关

```
POST /api/git/commit
```

Request:

| Param Name | Param Type | isRequired | Description  |
| ---------- | ---------- | ---------- | ------------ |
| configId   | string     | true       | Git 配置 ID    |
| files      | array      | true       | 修改的文件列表      |
| message    | string     | true       | 提交消息         |
| branch     | string     | false      | 目标分支，默认创建新分支 |

Response:

| Param Name     | Param Type | Description  |
| -------------- | ---------- | ------------ |
| success        | boolean    | 提交是否成功       |
| commitHash     | string     | 提交哈希         |
| branchName     | string     | 分支名称         |
| pullRequestUrl | string     | PR 链接 (如果支持) |

## 5.Server architecture diagram

```mermaid
graph TD
    A[Express Router] --> B[Git Controller]
    B --> C[Git Service Layer]
    C --> D[Authentication Manager]
    C --> E[Repository Manager]
    C --> F[File Operation Manager]
    E --> G[simple-git Library]
    D --> H[SSH Key Handler]
    D --> I[Token Validator]
    F --> J[File System]
    
    subgraph "Controller Layer"
        B
    end
    
    subgraph "Service Layer"
        C
        D
        E
        F
    end
    
    subgraph "External Libraries"
        G
        H
        I
        J
    end
```

## 6.Data model

### 6.1 Data model definition

```mermaid
erDiagram
    GIT_CONFIG ||--o{ GIT_OPERATION : has
    GIT_CONFIG ||--o{ AUTH_CREDENTIAL : uses
    GIT_OPERATION ||--o{ OPERATION_LOG : generates
    
    GIT_CONFIG {
        string id PK
        string repoUrl
        string authType
        string branch
        string userId
        timestamp createdAt
        timestamp updatedAt
    }
    
    AUTH_CREDENTIAL {
        string id PK
        string configId FK
        string type
        text encryptedData
        timestamp createdAt
    }
    
    GIT_OPERATION {
        string id PK
        string configId FK
        string type
        string status
        string localPath
        string commitHash
        timestamp startTime
        timestamp endTime
    }
    
    OPERATION_LOG {
        string id PK
        string operationId FK
        string level
        text message
        timestamp createdAt
    }
```

### 6.2 Data Definition Language

由于该功能主要涉及文件系统操作和临时数据存储，我们使用 JSON 文件和内存存储来管理配置和状态信息：

#### Git 配置存储 (git-configs.json)

```json
{
  "configs": [
    {
      "id": "config_uuid_1",
      "repoUrl": "https://github.com/user/repo.git",
      "authType": "token",
      "branch": "main",
      "userId": "user_123",
      "createdAt": "2024-01-15T10:00:00Z",
      "updatedAt": "2024-01-15T10:00:00Z"
    }
  ]
}
```

#### 认证信息存储 (auth-credentials.json)

```json
{
  "credentials": [
    {
      "id": "cred_uuid_1",
      "configId": "config_uuid_1",
      "type": "token",
      "encryptedData": "encrypted_token_data",
      "createdAt": "2024-01-15T10:00:00Z"
    }
  ]
}
```

#### 操作记录存储 (git-operations.json)

```json
{
  "operations": [
    {
      "id": "op_uuid_1",
      "configId": "config_uuid_1",
      "type": "pull",
      "status": "success",
      "localPath": "/tmp/git-repos/repo_123",
      "commitHash": "abc123def456",
      "startTime": "2024-01-15T10:05:00Z",
      "endTime": "2024-01-15T10:06:30Z"
    }
  ]
}
```

#### 目录结构

```
project-root/
├── git-workspace/          # Git 仓库工作目录
│   ├── repo_123/           # 具体仓库目录
│   └── temp_clones/        # 临时克隆目录
├── config/                 # 配置文件目录
│   ├── git-configs.json    # Git 配置
│   ├── auth-credentials.json # 认证信息
│   └── git-operations.json # 操作记录
└── logs/                   # 日志文件目录
    └── git-operations.log  # Git 操作日志
```

