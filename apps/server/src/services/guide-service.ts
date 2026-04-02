import {
  engineeringToolLibrary,
  humanitiesPromptLibrary,
  pickAssets,
  trackProfiles
} from "../data/knowledge-base.js";
import type { GuideResult, LibraryCard, Track } from "../types.js";

interface ScoreDetail {
  track: Exclude<Track, "hybrid">;
  hits: string[];
}

function countHits(question: string, keywords: string[]): string[] {
  return keywords.filter((keyword) => question.toLowerCase().includes(keyword.toLowerCase()));
}

function detectTrack(question: string): {
  track: Track;
  confidence: number;
  reasoningSignals: string[];
} {
  const scores: ScoreDetail[] = [
    {
      track: "engineering",
      hits: countHits(question, trackProfiles.engineering.keywords)
    },
    {
      track: "humanities",
      hits: countHits(question, trackProfiles.humanities.keywords)
    }
  ];

  const engineeringHits = scores.find((item) => item.track === "engineering")?.hits ?? [];
  const humanitiesHits = scores.find((item) => item.track === "humanities")?.hits ?? [];
  const difference = Math.abs(engineeringHits.length - humanitiesHits.length);
  const total = engineeringHits.length + humanitiesHits.length;

  let track: Track = "hybrid";

  if (difference >= 2) {
    track = engineeringHits.length > humanitiesHits.length ? "engineering" : "humanities";
  } else if (engineeringHits.length >= 2 && humanitiesHits.length === 0) {
    track = "engineering";
  } else if (humanitiesHits.length >= 2 && engineeringHits.length === 0) {
    track = "humanities";
  }

  const confidenceBase = total === 0 ? 0.52 : Math.min(0.95, 0.58 + difference * 0.09 + total * 0.03);

  const reasoningSignals = [
    ...engineeringHits.slice(0, 3).map((keyword) => `检测到理工关键词：${keyword}`),
    ...humanitiesHits.slice(0, 3).map((keyword) => `检测到人文关键词：${keyword}`)
  ];

  return {
    track,
    confidence: Number(confidenceBase.toFixed(2)),
    reasoningSignals: reasoningSignals.length > 0 ? reasoningSignals : ["关键词较少，按综合议题处理"]
  };
}

function pickHumanitiesAngles(question: string): LibraryCard[] {
  if (question.includes("无人机") || question.includes("配送")) {
    return [humanitiesPromptLibrary[2], humanitiesPromptLibrary[1], humanitiesPromptLibrary[3]];
  }

  if (question.includes("AI") || question.includes("算法") || question.includes("识别")) {
    return [humanitiesPromptLibrary[0], humanitiesPromptLibrary[3], humanitiesPromptLibrary[1]];
  }

  return humanitiesPromptLibrary.slice(0, 3);
}

function pickEngineeringTools(question: string): LibraryCard[] {
  if (question.includes("历史") || question.includes("商帮")) {
    return [engineeringToolLibrary[2], engineeringToolLibrary[3], engineeringToolLibrary[0]];
  }

  if (question.includes("访谈") || question.includes("文本") || question.includes("舆论")) {
    return [engineeringToolLibrary[0], engineeringToolLibrary[1], engineeringToolLibrary[3]];
  }

  return engineeringToolLibrary.slice(0, 3);
}

function buildEngineeringGuide(question: string): Omit<GuideResult, "question" | "track" | "trackLabel" | "confidence" | "reasoningSignals"> {
  const assets = pickHumanitiesAngles(question);

  return {
    summary: "你的提问明显偏向方案优化与技术实现，适合先补上社会影响、治理责任和使用场景的评估。",
    bridge: "先别急着继续卷性能，我们换到人文视角，看看这个方案会如何影响真实的人和环境。",
    followUps: [
      "这个方案会不会把便利集中给少数人，却把噪音、风险或成本留给另一些人？",
      "如果系统规模扩大，学校、社区或平台分别需要承担什么治理责任？",
      "在最坏情况下，这项技术可能被误用或滥用到什么程度？"
    ],
    assets,
    nextSteps: [
      "先列出直接受影响的人群，再比较他们获得的收益与承担的代价。",
      "把“性能指标”之外，额外加入公平性、可接受度和治理成本指标。",
      "挑一个极端场景做风险推演，验证方案是否需要边界条件。"
    ]
  };
}

function buildHumanitiesGuide(question: string): Omit<GuideResult, "question" | "track" | "trackLabel" | "confidence" | "reasoningSignals"> {
  const assets = pickEngineeringTools(question);

  return {
    summary: "你的问题更像人文社科研究选题，下一步最有价值的是把抽象判断转成可观察、可比较、可验证的证据链。",
    bridge: "我们先不急着扩展理论背景，换到理工工具视角，看看这个问题怎样被量化、验证和可视化。",
    followUps: [
      "这个议题里有没有能量化的指标，比如规模、频率、情感倾向或网络中心度？",
      "你能不能把一个大命题拆成两到三个可验证假设，再分别找数据支持？",
      "哪些材料适合做文本分析，哪些现象适合做问卷、时间线或关系网络图？"
    ],
    assets,
    nextSteps: [
      "先把研究问题改写成“变量 + 关系”的表达，再决定所需数据。",
      "优先找一份小样本材料做验证，快速试一次文本分析或统计分析。",
      "把结论展示方式提前想清楚，例如词云、折线图、地图或关系图。"
    ]
  };
}

function buildHybridGuide(): Omit<GuideResult, "question" | "track" | "trackLabel" | "confidence" | "reasoningSignals"> {
  return {
    summary: "你的提问同时包含产品、技术和教育/社会层面的目标，是典型的跨学科复合议题。",
    bridge: "这类问题最适合双向思考：一边看技术可行性，一边看人的行为变化和制度边界。",
    followUps: [
      "如果目标是提升效率，你准备如何避免用户把系统当成“替代思考”的捷径？",
      "为了判断产品是否真的有效，需要记录哪些学习结果、使用习惯和反馈差异？",
      "当不同群体的收益不一致时，你会优先优化谁的体验，为什么？"
    ],
    assets: pickAssets("hybrid"),
    nextSteps: [
      "把目标拆成技术指标和教育/社会指标两组，避免只看单一效果。",
      "同时设计一项使用数据采集方案和一项用户访谈方案。",
      "先做一轮小范围试点，再根据反馈迭代引导逻辑。"
    ]
  };
}

export function generateGuide(question: string): GuideResult {
  const trimmedQuestion = question.trim();
  const { track, confidence, reasoningSignals } = detectTrack(trimmedQuestion);

  const base =
    track === "engineering"
      ? buildEngineeringGuide(trimmedQuestion)
      : track === "humanities"
        ? buildHumanitiesGuide(trimmedQuestion)
        : buildHybridGuide();

  const trackLabel =
    track === "engineering"
      ? trackProfiles.engineering.label
      : track === "humanities"
        ? trackProfiles.humanities.label
        : "混合型问题";

  return {
    question: trimmedQuestion,
    track,
    trackLabel,
    confidence,
    reasoningSignals,
    ...base
  };
}

