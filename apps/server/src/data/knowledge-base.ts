import type { LibraryCard, Track } from "../types.js";

interface ExampleQuestion {
  id: string;
  title: string;
  scene: string;
  text: string;
  track: Track;
}

interface TrackProfile {
  label: string;
  keywords: string[];
}

export const trackProfiles: Record<Exclude<Track, "hybrid">, TrackProfile> = {
  engineering: {
    label: "理工向问题",
    keywords: [
      "算法",
      "模型",
      "无人机",
      "续航",
      "优化",
      "系统",
      "平台",
      "性能",
      "算力",
      "传感器",
      "自动化",
      "工程",
      "芯片",
      "网络",
      "编码",
      "数据结构",
      "机器人",
      "程序",
      "开发",
      "AI",
      "产品架构",
      "供应链"
    ]
  },
  humanities: {
    label: "人文社科向问题",
    keywords: [
      "历史",
      "商帮",
      "社会",
      "治理",
      "传播",
      "文化",
      "教育",
      "访谈",
      "叙事",
      "舆论",
      "乡村",
      "社区",
      "文学",
      "青年",
      "城市",
      "政策",
      "认同",
      "公平",
      "伦理",
      "问卷",
      "比较研究",
      "文本"
    ]
  }
};

export const exampleQuestions: ExampleQuestion[] = [
  {
    id: "drone",
    title: "校园无人机配送",
    scene: "理工案例",
    text: "怎么优化无人机续航，让它能覆盖更大的校园配送范围？",
    track: "engineering"
  },
  {
    id: "robotics",
    title: "机器人客服部署",
    scene: "理工案例",
    text: "给政务大厅上机器人客服时，除了识别准确率，还应该补充哪些社会影响指标？",
    track: "engineering"
  },
  {
    id: "smart-library",
    title: "图书馆智能预约",
    scene: "理工案例",
    text: "做一个图书馆座位智能预约系统，怎样避免热门时段资源分配不公平？",
    track: "engineering"
  },
  {
    id: "ming-trade",
    title: "明代商帮衰落",
    scene: "文科案例",
    text: "如果我要分析明代商帮的衰落，可以从哪些角度建立研究假设？",
    track: "humanities"
  },
  {
    id: "youth-culture",
    title: "青年文化传播",
    scene: "文科案例",
    text: "研究短视频如何塑造青年文化认同，哪些内容适合做文本分析和情绪分类？",
    track: "humanities"
  },
  {
    id: "rural-study",
    title: "乡村治理调研",
    scene: "文科案例",
    text: "做乡村治理调研时，怎样把访谈中的主观判断转成可比较的数据证据？",
    track: "humanities"
  },
  {
    id: "campus-ai",
    title: "校园 AI 学习助手",
    scene: "混合案例",
    text: "学校想上线一个 AI 学习助手，怎样既提升效率又避免学生依赖？",
    track: "hybrid"
  },
  {
    id: "museum",
    title: "数字博物馆产品",
    scene: "混合案例",
    text: "如果做一个数字博物馆导览产品，怎么同时兼顾沉浸体验、教育价值和无障碍设计？",
    track: "hybrid"
  },
  {
    id: "mental-health",
    title: "心理健康预警",
    scene: "混合案例",
    text: "校园心理健康预警系统如何在提高识别率的同时避免误判和标签化风险？",
    track: "hybrid"
  }
];

export const integrationProfiles = [
  {
    id: "mock-engine",
    name: "Mock Guide Engine",
    status: "active",
    endpoint: "/api/guide",
    description: "当前默认启用的本地规则引擎，适合快速演示分类、追问和知识库卡片效果。"
  },
  {
    id: "external-analysis",
    name: "External LLM / Dify Adapter",
    status: "reserved",
    endpoint: "/api/analyze/external",
    description: "已预留给真实大模型、Dify 工作流或 OpenAI 兼容接口，当前阶段先不接通。"
  }
] as const;

export const humanitiesPromptLibrary: LibraryCard[] = [
  {
    title: "公平性追问",
    category: "人文追问库",
    description: "追问技术方案会不会让不同群体得到不一样的结果或负担。",
    example: "共享单车投放数量是否向核心商圈倾斜，边缘社区是否被忽略？"
  },
  {
    title: "治理与责任边界",
    category: "人文追问库",
    description: "帮助用户思考技术落地以后谁来监管、出问题谁负责。",
    example: "无人机配送出现安全事故时，责任在平台、运营者还是校方？"
  },
  {
    title: "环境与外部性",
    category: "人文追问库",
    description: "从噪音、能耗、空间占用、生态影响等角度补充方案评估。",
    example: "校园内新增自动配送路线会不会加剧噪音、打扰宿舍区休息？"
  },
  {
    title: "技术滥用风险",
    category: "人文追问库",
    description: "提醒团队考虑最坏情况、误用场景与应急预案。",
    example: "如果识别系统被用于过度监控，会怎样影响学生的信任感？"
  }
];

export const engineeringToolLibrary: LibraryCard[] = [
  {
    title: "文本分析工具包",
    category: "理工工具库",
    description: "适合访谈、评论、史料等文本材料，能做词频、主题聚类和情绪分析。",
    example: "用 Python + jieba 做历史文献高频词统计，再用 ECharts 可视化变化。"
  },
  {
    title: "问卷与统计验证",
    category: "理工工具库",
    description: "适合把抽象判断转成可量化指标，再做相关性或回归检验。",
    example: "用问卷量化“城市认同感”，再用 SPSS 或 Excel 做显著性分析。"
  },
  {
    title: "关系网络分析",
    category: "理工工具库",
    description: "适合研究商帮、社群、传播链路等主体之间的连接结构。",
    example: "用 Gephi 展示商帮之间的贸易网络，看核心节点如何变化。"
  },
  {
    title: "时间线与地理空间",
    category: "理工工具库",
    description: "适合处理历史演变、区域分布和事件迁移。",
    example: "把政策、经济指标和地区变化放进时间线或地图，观察同步性。"
  }
];

export function pickAssets(track: Track): LibraryCard[] {
  if (track === "engineering") {
    return humanitiesPromptLibrary.slice(0, 3);
  }

  if (track === "humanities") {
    return engineeringToolLibrary.slice(0, 3);
  }

  return [humanitiesPromptLibrary[1], engineeringToolLibrary[1], engineeringToolLibrary[3]];
}
