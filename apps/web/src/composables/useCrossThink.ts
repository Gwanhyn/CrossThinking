import { computed, ref, watch } from "vue";

import { sendChat } from "../api/chat";
import type { ChatResponse, HistoryEntry, ModeState, ModelOption, ProviderOption, ReviewMode } from "../types";

const STORAGE_KEY = "crossthink-model-config";

const message = ref("");
const loading = ref(false);
const errorMessage = ref("");
const currentResult = ref<ChatResponse | null>(null);
const reviewMode = ref<ReviewMode>("expert");
const provider = ref<ProviderOption>("dashscope");
const model = ref<ModelOption>("qwen-flash");
const apiKey = ref("");
const baseUrl = ref("");
const activeRightPanel = ref<"assets" | "report">("assets");

if (typeof window !== "undefined") {
  const savedConfig = window.localStorage.getItem(STORAGE_KEY);
  if (savedConfig) {
    try {
      const parsed = JSON.parse(savedConfig) as {
        provider?: ProviderOption;
        model?: ModelOption;
        apiKey?: string;
        baseUrl?: string;
      };
      provider.value = parsed.provider ?? "dashscope";
      model.value = parsed.model ?? (provider.value === "openai" ? "gpt-4.1-mini" : "qwen-flash");
      apiKey.value = parsed.apiKey ?? "";
      baseUrl.value = parsed.baseUrl ?? "";
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }
}

if (provider.value === "openai" && model.value !== "gpt-4.1-mini") {
  model.value = "gpt-4.1-mini";
}

if (provider.value === "dashscope" && model.value !== "qwen-flash" && model.value !== "qwen-plus") {
  model.value = "qwen-flash";
}

/**
 * 左侧“项目历史与学科库”同时承担两个角色：
 * 1. 复用最近分析结果，形成可持续的工作流上下文；
 * 2. 把学术概念包装成行业可理解的场景模板，强化产品化感知。
 */
const libraryEntries = ref<HistoryEntry[]>([
  {
    id: "stem-drone",
    title: "校园无人机配送",
    category: "STEM",
    prompt: "怎么优化校园无人机配送系统，同时兼顾效率、噪音和公平性？"
  },
  {
    id: "social-commerce",
    title: "明代商帮衰落",
    category: "Social Science",
    prompt: "如果我要分析明代商帮的衰落，如何把研究问题拆成可验证假设？"
  },
  {
    id: "arts-museum",
    title: "数字博物馆导览",
    category: "Arts",
    prompt: "如果做一个数字博物馆导览产品，怎么同时兼顾沉浸体验、教育价值和无障碍设计？"
  }
]);

const projectHistory = ref<HistoryEntry[]>([]);

function resolveTone(state: ModeState | null) {
  if (state === "humanities") {
    return "amber";
  }

  if (state === "technology") {
    return "blue";
  }

  return "balanced";
}

const accentTone = computed(() => resolveTone(currentResult.value?.mode_state ?? null));

const availableModels = computed(() => {
  if (provider.value === "dashscope") {
    return [
      { label: "qwen-flash", value: "qwen-flash" as const },
      { label: "qwen-plus", value: "qwen-plus" as const }
    ];
  }

  return [{ label: "gpt-4.1-mini", value: "gpt-4.1-mini" as const }];
});

watch([provider, model, apiKey, baseUrl], () => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      provider: provider.value,
      model: model.value,
      apiKey: apiKey.value,
      baseUrl: baseUrl.value
    })
  );
});

const modeLabel = computed(() => {
  if (currentResult.value?.mode_state === "humanities") {
    return "补齐人文视角";
  }

  if (currentResult.value?.mode_state === "technology") {
    return "强化技术思维";
  }

  return "平衡双向视角";
});

const progressValue = computed(() => {
  if (!currentResult.value) {
    return 48;
  }

  const scores = Object.values(currentResult.value.radar_scores);
  return Math.round(scores.reduce((sum, item) => sum + item, 0) / scores.length);
});

async function submitMessage(customMessage?: string) {
  const finalMessage = (customMessage ?? message.value).trim();

  if (!finalMessage || loading.value) {
    return;
  }

  if (!apiKey.value.trim()) {
    errorMessage.value = "请先在左侧模型配置中填写 API Key";
    return;
  }

  loading.value = true;
  errorMessage.value = "";

  try {
    const result = await sendChat({
      message: finalMessage,
      mode: reviewMode.value,
      provider: provider.value,
      model: model.value,
      api_key: apiKey.value.trim(),
      base_url: baseUrl.value.trim()
    });

    currentResult.value = result;
    message.value = finalMessage;
    projectHistory.value = [
      {
        id: `${Date.now()}`,
        title: result.conflict_point,
        category: model.value,
        prompt: finalMessage,
        response: result,
        createdAt: new Date().toLocaleString("zh-CN", {
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit"
        })
      },
      ...projectHistory.value.filter((item) => item.prompt !== finalMessage)
    ].slice(0, 8);
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : "请求失败，请稍后重试";
  } finally {
    loading.value = false;
  }
}

async function selectLibraryEntry(entry: HistoryEntry) {
  message.value = entry.prompt;

  if (entry.response) {
    currentResult.value = entry.response;
    return;
  }

  await submitMessage(entry.prompt);
}

function setReviewMode(mode: ReviewMode) {
  reviewMode.value = mode;
}

function setProvider(value: ProviderOption) {
  provider.value = value;

  if (value === "dashscope" && (model.value !== "qwen-flash" && model.value !== "qwen-plus")) {
    model.value = "qwen-flash";
  }

  if (value === "openai") {
    model.value = "gpt-4.1-mini";
  }
}

function setModel(value: ModelOption) {
  model.value = value;
}

function setApiKey(value: string) {
  apiKey.value = value;
}

function setBaseUrl(value: string) {
  baseUrl.value = value;
}

function setActiveRightPanel(value: "assets" | "report") {
  activeRightPanel.value = value;
}

/**
 * 商业化预埋：这里先只保留函数签名。
 * 后续可以接入 html2pdf、服务端 PDF 渲染或知识库归档流程。
 */
async function exportPdf() {
  return Promise.resolve();
}

export function useCrossThink() {
  return {
    message,
    loading,
    errorMessage,
    currentResult,
    reviewMode,
    provider,
    model,
    apiKey,
    baseUrl,
    libraryEntries,
    projectHistory,
    accentTone,
    modeLabel,
    progressValue,
    availableModels,
    activeRightPanel,
    submitMessage,
    selectLibraryEntry,
    setReviewMode,
    setProvider,
    setModel,
    setApiKey,
    setBaseUrl,
    setActiveRightPanel,
    exportPdf
  };
}
