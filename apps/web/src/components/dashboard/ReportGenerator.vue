<script setup lang="ts">
import { computed } from "vue";

import type { RadarScores } from "../../types";

const props = defineProps<{
  scores: RadarScores | null;
}>();

const axes = [
  ["技术深度", "technical_depth"],
  ["人文敏感", "humanistic_awareness"],
  ["证据能力", "evidence_strength"],
  ["风险意识", "risk_awareness"],
  ["落地可行", "feasibility"],
  ["跨界跨度", "collaboration_span"]
] as const;

const values = computed(() =>
  axes.map(([, key]) => props.scores?.[key] ?? 45)
);

const polygonPoints = computed(() => {
  const center = 110;
  const radius = 78;

  return values.value
    .map((score, index) => {
      const angle = (-Math.PI / 2) + (Math.PI * 2 * index) / axes.length;
      const scaledRadius = (radius * score) / 100;
      const x = center + Math.cos(angle) * scaledRadius;
      const y = center + Math.sin(angle) * scaledRadius;
      return `${x},${y}`;
    })
    .join(" ");
});
</script>

<template>
  <section class="workspace-card p-6">
    <div class="mb-4">
      <h3 class="text-sm font-semibold text-slate-900">思维报告</h3>
      <p class="mt-1 text-sm text-slate-500">雷达图用于展示用户当前的思维广度与结构均衡度。</p>
    </div>

    <div class="grid gap-4">
      <svg viewBox="0 0 220 220" class="mx-auto h-56 w-56">
        <circle cx="110" cy="110" r="78" fill="none" stroke="#E2E8F0" stroke-width="1" />
        <circle cx="110" cy="110" r="54" fill="none" stroke="#E2E8F0" stroke-width="1" />
        <circle cx="110" cy="110" r="30" fill="none" stroke="#E2E8F0" stroke-width="1" />
        <polygon points="110,32 177,71 177,149 110,188 43,149 43,71" fill="none" stroke="#CBD5E1" stroke-width="1" />
        <polygon :points="polygonPoints" fill="rgba(37, 99, 235, 0.16)" stroke="#2563EB" stroke-width="2" />
      </svg>

      <div class="grid gap-2">
        <div
          v-for="([label], index) in axes"
          :key="label"
          class="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm"
        >
          <span class="text-slate-600">{{ label }}</span>
          <span class="font-semibold text-slate-900">{{ values[index] }}</span>
        </div>
      </div>
    </div>
  </section>
</template>
