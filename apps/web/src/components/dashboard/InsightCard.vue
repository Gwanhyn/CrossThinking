<script setup lang="ts">
defineProps<{
  title: string;
  description: string;
  badge: string;
  href?: string;
  tone?: "blue" | "amber" | "slate";
}>();

const toneMap = {
  blue: "border-brand-blue/10 bg-brand-blue/[0.03]",
  amber: "border-amber-200 bg-amber-50/80",
  slate: "border-slate-200 bg-slate-50/80"
} as const;
</script>

<template>
  <a
    v-if="href"
    :href="href"
    target="_blank"
    rel="noreferrer"
    class="workspace-card block p-4"
    :class="toneMap[tone ?? 'slate']"
  >
    <div class="flex items-start justify-between gap-3">
      <strong class="text-sm font-semibold text-slate-900">{{ title }}</strong>
      <span class="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-slate-500 ring-1 ring-slate-200">
        {{ badge }}
      </span>
    </div>
    <p class="mt-3 text-sm leading-6 text-slate-600">{{ description }}</p>
  </a>

  <article v-else class="workspace-card p-4" :class="toneMap[tone ?? 'slate']">
    <div class="flex items-start justify-between gap-3">
      <strong class="text-sm font-semibold text-slate-900">{{ title }}</strong>
      <span class="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-slate-500 ring-1 ring-slate-200">
        {{ badge }}
      </span>
    </div>
    <p class="mt-3 text-sm leading-6 text-slate-600">{{ description }}</p>
  </article>
</template>
