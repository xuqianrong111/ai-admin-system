# 后管系统

基于AI驱动的后管系统辅助工具，提供智能元素选择、bug提报、需求管理和代码修改功能。

## 🚀 功能特性

### 核心功能
- **AI元素选择器** - 智能识别和选择页面元素，提供元素路径和属性信息
- **智能bug提报** - 选中元素后自动生成bug报告，支持智能分类和优先级设置
- **产品需求生成** - 基于页面上下文生成完整的产品需求文档
- **代码智能修改** - 自动定位代码文件，提供AI辅助的代码修改建议
- **AI对话助手** - 集成AI对话功能，提供智能化的操作指导

### 技术特点
- 🎯 **精准元素识别** - 基于DOM分析的智能元素选择器
- 🤖 **AI驱动** - 集成OpenAI GPT模型，提供智能化建议
- 📝 **自动化文档生成** - 自动生成bug报告和需求文档
- 💻 **代码集成** - 支持Monaco Editor，提供专业的代码编辑体验
- 🎨 **现代化UI** - 基于Ant Design的现代化界面设计

## 🛠️ 技术栈

### 前端技术
- **框架**: React 18 + TypeScript
- **构建工具**: Vite
- **UI组件**: Ant Design 5.x
- **状态管理**: Zustand
- **代码编辑器**: Monaco Editor
- **样式**: Less + CSS Modules

### 核心依赖
- `react` - 用户界面框架
- `antd` - UI组件库
- `@monaco-editor/react` - 代码编辑器
- `html2canvas` - 页面截图
- `zustand` - 状态管理
- `axios` - HTTP客户端

## 📦 安装和运行

### 环境要求
- Node.js >= 16.0.0
- npm >= 7.0.0

### 安装依赖
```bash
npm install
```

### 开发环境运行
```bash
npm run dev
```

### 构建生产版本
```bash
npm run build
```

### 预览生产版本
```bash
npm run preview
```

## 📁 项目结构

```
ai-admin-system/
├── src/
│   ├── components/          # 通用组件
│   │   ├── BasicLayout/    # 基础布局组件
│   │   ├── ElementSelector.tsx  # AI元素选择器
│   │   ├── AIChatPanel.tsx     # AI对话面板
│   │   ├── BugReportForm.tsx   # Bug提报表单
│   │   ├── RequirementForm.tsx  # 需求生成表单
│   │   └── CodeEditor.tsx      # 代码编辑器
│   ├── pages/              # 页面组件
│   │   ├── Dashboard.tsx   # 仪表盘
│   │   ├── BugManagement.tsx    # Bug管理
│   │   ├── RequirementManagement.tsx  # 需求管理
│   │   ├── CodeManagement.tsx   # 代码管理
│   │   └── AIAssistant.tsx      # AI助手
│   ├── types/              # TypeScript类型定义
│   ├── utils/              # 工具函数
│   ├── services/           # API服务
│   ├── store/              # 状态管理
│   ├── hooks/              # 自定义Hooks
│   └── assets/             # 静态资源
├── public/                 # 公共资源
├── package.json            # 项目配置
├── tsconfig.json          # TypeScript配置
├── vite.config.ts         # Vite配置
└── README.md             # 项目说明
```

## 🎯 使用指南

### 1. AI元素选择器
1. 点击"选择元素"按钮激活选择器
2. 鼠标悬停在页面上，元素会被高亮显示
3. 点击目标元素进行选择
4. 按ESC键或点击"停止选择"退出选择模式

### 2. Bug提报
1. 选择页面元素后切换到Bug模式
2. 点击"智能填充"自动生成bug信息
3. 完善bug详情并提交
4. 支持截图附件和多文件上传

### 3. 需求生成
1. 选择页面元素后切换到需求模式
2. 点击"智能生成"自动创建需求文档
3. 包含用户故事、验收标准等完整信息
4. 支持成本评估和可行性分析

### 4. 代码修改
1. 选择页面元素后切换到代码模式
2. 点击"AI生成"获取代码修改建议
3. 在Monaco Editor中编辑代码
4. 支持代码提交和版本控制

### 5. AI对话助手
1. 在任意模式下与AI助手对话
2. 获得智能化的操作建议
3. 支持多种对话模式切换

## 🔧 开发指南

### 添加新功能
1. 在 `src/components/` 目录下创建新组件
2. 在 `src/pages/` 目录下创建页面组件
3. 在 `src/types/` 目录下添加类型定义
4. 在 `src/utils/` 目录下添加工具函数

### 代码规范
- 使用TypeScript进行类型检查
- 遵循ESLint和Prettier规范
- 使用函数组件和Hooks
- 组件和函数使用PascalCase
- 变量和常量使用camelCase

### 样式规范
- 使用Less预处理器
- 遵循BEM命名规范
- 使用CSS Modules避免样式冲突
- 响应式设计支持移动端

## 🚀 部署指南

### 开发环境
```bash
npm run dev
```

### 生产构建
```bash
npm run build
```

### 静态部署
构建后的文件在 `dist/` 目录，可以部署到任何静态服务器。

### Docker部署
```dockerfile
FROM node:16-alpine as builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## 🤝 贡献指南

1. Fork本项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开Pull Request

## 📝 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🆘 技术支持

如果您在使用过程中遇到问题，请：

1. 查看本文档的常见问题部分
2. 搜索现有的Issue
3. 创建新的Issue描述问题
4. 联系开发团队

## 🔄 更新日志

### v1.0.0
- 初始版本发布
- 实现AI元素选择器
- 实现智能bug提报
- 实现产品需求生成
- 实现代码智能修改
- 集成AI对话助手

---

**后管系统** - 让开发更智能，让协作更高效！