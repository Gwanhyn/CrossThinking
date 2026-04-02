# CrossThink

CrossThink 是一个面向跨学科思维训练的对话式原型。当前版本包含：

- Vue 3 + Vite 前端界面
- Express + TypeScript 后端 API
- 本地“人文追问库”和“理工工具库”
- 可直接演示的“跨学科视角切换”核心流程

## 快速开始

```bash
npm install
npm run dev
```

默认地址：

- 前端：`http://localhost:5173`
- 后端：`http://localhost:3000`

## 项目结构

```text
apps/
  server/   # 引导逻辑与 API
  web/      # Vue 前端
```

## 当前 MVP 能力

- 判断输入更偏向理工、文科还是混合问题
- 对理工类问题补充人文、伦理、治理、社会影响追问
- 对文科类问题推荐数据分析、可视化、调研与验证工具
- 用结构化卡片展示“换个学科视角看问题”的效果

