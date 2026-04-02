<script setup lang="ts">
import { computed } from "vue";

import CompactCarouselPanel from "../components/dashboard/CompactCarouselPanel.vue";
import InsightCard from "../components/dashboard/InsightCard.vue";
import ModelConfigPanel from "../components/dashboard/ModelConfigPanel.vue";
import ReportGenerator from "../components/dashboard/ReportGenerator.vue";
import { useCrossThink } from "../composables/useCrossThink";

const {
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
} = useCrossThink();

const accentShell = computed(() => {
  if (accentTone.value === "amber") {
    return "from-amber-50 via-white to-orange-50";
  }

  if (accentTone.value === "blue") {
    return "from-brand-blue/[0.04] via-white to-sky-50";
  }

  return "from-white via-slate-50 to-amber-50/40";
});

const modeButton = computed(() => {
  if (accentTone.value === "amber") {
    return "bg-amber-50 text-amber-700 ring-amber-200";
  }

  if (accentTone.value === "blue") {
    return "bg-brand-blue/[0.08] text-brand-blue ring-brand-blue/20";
  }

  return "bg-slate-100 text-slate-700 ring-slate-200";
});

const providerLabel = computed(() => (provider.value === "dashscope" ? "阿里百炼 DashScope" : "OpenAI"));
</script>

<template>
  <div class="h-screen overflow-hidden bg-gradient-to-br" :class="accentShell">
    <div class="grid h-full grid-cols-[260px,minmax(0,1fr),320px] gap-6 p-6">
      <aside class="grid h-full grid-rows-[minmax(0,1.35fr),minmax(0,0.9fr),minmax(0,0.9fr)] gap-4 overflow-hidden">
        <ModelConfigPanel
          :provider="provider"
          :model="model"
          :api-key="apiKey"
          :base-url="baseUrl"
          :available-models="availableModels"
          @update:provider="setProvider"
          @update:model="setModel"
          @update:apiKey="setApiKey"
          @update:baseUrl="setBaseUrl"
        />

        <CompactCarouselPanel
          title="历史项目"
          description="卡片轮播查看最近分析，不再占满整个侧栏。"
          :items="projectHistory"
          search-placeholder="搜索历史项目"
          empty-text="开始第一次分析后，这里会沉淀成你的项目上下文。"
          action-label="载入分析"
          @select="selectLibraryEntry"
        />

        <CompactCarouselPanel
          title="学科库"
          description="按模板切换问题语境，快速生成新的分析输入。"
          :items="libraryEntries"
          search-placeholder="搜索学科模板"
          empty-text="暂无学科模板。"
          action-label="使用模板"
          @select="selectLibraryEntry"
        />
      </aside>

      <main class="flex h-full flex-col gap-6 overflow-hidden">
        <header class="workspace-card p-6">
          <div class="flex items-start justify-between gap-6">
            <div>
              <h1 class="text-2xl font-semibold tracking-tight text-slate-950">跨学科创新工作站</h1>
              <p class="mt-2 max-w-3xl text-sm leading-7 text-slate-600">
                当前思维冲突点：
                <span class="font-semibold text-slate-900">
                  {{ currentResult?.conflict_point ?? "等待分析输入" }}
                </span>
              </p>
            </div>

            <div class="flex items-center gap-3 self-start">
              <button
                type="button"
                class="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-brand-blue/30 hover:text-brand-blue"
                @click="exportPdf"
              >
                导出报告
              </button>
              <span class="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600">
                {{ providerLabel }}
              </span>
              <button
                type="button"
                class="rounded-full px-4 py-2 text-sm font-medium ring-1"
                :class="modeButton"
              >
                {{ `${model} · ${modeLabel}` }}
              </button>
            </div>
          </div>

          <div class="mt-5">
            <div class="mb-2 flex items-center justify-between text-sm">
              <span class="text-slate-500">思维深度</span>
              <span class="font-semibold text-slate-900">{{ progressValue }}%</span>
            </div>
            <div class="h-2 overflow-hidden rounded-full bg-slate-100">
              <div class="h-full rounded-full bg-gradient-to-r from-brand-blue to-brand-amber" :style="{ width: `${progressValue}%` }"></div>
            </div>
          </div>
        </header>

        <section class="workspace-card flex-1 overflow-hidden p-6">
          <div class="flex items-center justify-between gap-4">
            <div>
              <h2 class="text-base font-semibold text-slate-900">对话主场</h2>
              <p class="mt-1 text-sm text-slate-500">左侧缩小为轮播卡片后，中区保留更完整的思维引导与内容阅读空间。</p>
            </div>

            <div class="inline-flex rounded-full border border-slate-200 bg-white p-1 shadow-sm">
              <button
                type="button"
                class="rounded-full px-4 py-2 text-sm font-medium transition"
                :class="reviewMode === 'expert' ? 'bg-brand-blue text-white shadow' : 'text-slate-600'"
                @click="setReviewMode('expert')"
              >
                专家点评
              </button>
              <button
                type="button"
                class="rounded-full px-4 py-2 text-sm font-medium transition"
                :class="reviewMode === 'public' ? 'bg-brand-amber text-white shadow' : 'text-slate-600'"
                @click="setReviewMode('public')"
              >
                普通民众
              </button>
            </div>
          </div>

          <div class="mt-6 flex h-[calc(100%-5rem)] flex-col gap-5">
            <div class="workspace-card p-5">
              <textarea
                v-model="message"
                rows="5"
                class="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-4 text-sm leading-7 text-slate-800 outline-none transition focus:border-brand-blue/40 focus:ring-4 focus:ring-brand-blue/10"
                placeholder="输入你的创新问题，例如：如何设计一个校园心理健康预警系统，同时兼顾准确率、误判风险和隐私边界？"
              ></textarea>

              <div class="mt-4 flex items-center gap-3">
                <button
                  type="button"
                  class="rounded-full bg-brand-blue px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-brand-blue/20 transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70"
                  :disabled="loading"
                  @click="submitMessage()"
                >
                  {{ loading ? "分析中..." : "开始引导" }}
                </button>
                <p v-if="errorMessage" class="text-sm font-medium text-rose-500">{{ errorMessage }}</p>
              </div>
            </div>

            <div class="flex-1 overflow-y-auto pr-1">
              <div v-if="loading" class="space-y-4">
                <div class="ml-auto h-24 w-3/4 animate-pulse rounded-2xl bg-slate-200"></div>
                <div class="h-32 w-5/6 animate-pulse rounded-2xl bg-slate-200"></div>
              </div>

              <div v-else-if="currentResult" class="space-y-4">
                <div class="ml-auto max-w-[80%] rounded-2xl rounded-br-md bg-slate-950 px-5 py-4 text-sm leading-7 text-white">
                  {{ message }}
                </div>
                <div
                  class="max-w-[90%] rounded-2xl rounded-bl-md border px-5 py-5 text-sm leading-7 text-slate-700"
                  :class="accentTone === 'amber' ? 'border-amber-200 bg-amber-50/80' : accentTone === 'blue' ? 'border-brand-blue/10 bg-brand-blue/[0.03]' : 'border-slate-200 bg-slate-50/80'"
                >
                  {{ currentResult.response_text }}
                </div>
              </div>

              <div
                v-else
                class="flex h-full items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500"
              >
                先在左侧填入 API Key，再选择模板或输入真实问题，工作站会在这里输出结构化引导。
              </div>
            </div>
          </div>
        </section>
      </main>

      <aside class="flex h-full flex-col gap-4 overflow-hidden">
        <section class="workspace-card p-3">
          <div class="grid grid-cols-2 gap-2">
            <button
              type="button"
              class="rounded-xl px-4 py-3 text-sm font-medium transition"
              :class="activeRightPanel === 'assets' ? 'bg-slate-950 text-white shadow-sm' : 'bg-slate-100 text-slate-600'"
              @click="setActiveRightPanel('assets')"
            >
              资产看板
            </button>
            <button
              type="button"
              class="rounded-xl px-4 py-3 text-sm font-medium transition"
              :class="activeRightPanel === 'report' ? 'bg-slate-950 text-white shadow-sm' : 'bg-slate-100 text-slate-600'"
              @click="setActiveRightPanel('report')"
            >
              思维报告
            </button>
          </div>
        </section>

        <section v-if="activeRightPanel === 'assets'" class="workspace-card flex-1 overflow-hidden p-6">
          <div class="mb-4">
            <h2 class="text-base font-semibold text-slate-900">跨学科资产看板</h2>
            <p class="mt-1 text-sm text-slate-500">当前只展开这一栏，避免右侧信息都被压缩。</p>
          </div>

          <div class="space-y-4 overflow-y-auto h-[calc(100%-5rem)] pr-1">
            <InsightCard
              v-for="risk in currentResult?.risk_analysis ?? []"
              :key="risk.title"
              :title="risk.title"
              :description="risk.description"
              badge="潜在风险点"
              tone="amber"
            />

            <InsightCard
              v-for="tool in currentResult?.tool_recommendations ?? []"
              :key="tool.name"
              :title="tool.name"
              :description="tool.description"
              :href="tool.url"
              badge="建议技术栈"
              tone="blue"
            />

            <InsightCard
              v-for="item in currentResult?.case_recommendations ?? []"
              :key="item.title"
              :title="item.title"
              :description="`${item.description} · ${item.source}`"
              badge="文献 / 案例"
              tone="slate"
            />

            <div
              v-if="!currentResult"
              class="flex min-h-40 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 text-center text-sm text-slate-500"
            >
              分析完成后，风险点、工具建议与案例会集中显示在这里。
            </div>
          </div>
        </section>

        <div v-else class="flex-1 overflow-y-auto">
          <ReportGenerator :scores="currentResult?.radar_scores ?? null" />
        </div>
      </aside>
    </div>
  </div>
</template>
