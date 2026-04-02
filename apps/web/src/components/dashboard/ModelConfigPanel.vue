<script setup lang="ts">
import { computed, ref } from "vue";

const props = defineProps<{
  provider: "dashscope" | "openai";
  model: "qwen-flash" | "qwen-plus" | "gpt-4.1-mini";
  apiKey: string;
  baseUrl: string;
  availableModels: Array<{ label: string; value: "qwen-flash" | "qwen-plus" | "gpt-4.1-mini" }>;
}>();

const emit = defineEmits<{
  "update:provider": [value: "dashscope" | "openai"];
  "update:model": [value: "qwen-flash" | "qwen-plus" | "gpt-4.1-mini"];
  "update:apiKey": [value: string];
  "update:baseUrl": [value: string];
}>();

const showApiKey = ref(false);

const baseUrlPlaceholder = computed(() => {
  if (props.provider === "dashscope") {
    return "https://dashscope.aliyuncs.com/compatible-mode/v1";
  }

  return "可选：自定义 OpenAI Base URL";
});
</script>

<template>
  <section class="workspace-card flex h-full flex-col p-5">
    <div>
      <h2 class="text-base font-semibold text-slate-900">模型配置</h2>
      <p class="mt-1 text-sm leading-6 text-slate-500">
        API Key 改为手动输入，不再依赖项目内预设，便于开源与切换环境。
      </p>
    </div>

    <div class="mt-5 grid gap-4">
      <label class="grid gap-2 text-sm text-slate-600">
        <span>接口提供方</span>
        <select
          :value="provider"
          class="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-slate-800 outline-none transition focus:border-brand-blue/30 focus:ring-4 focus:ring-brand-blue/10"
          @change="emit('update:provider', ($event.target as HTMLSelectElement).value as 'dashscope' | 'openai')"
        >
          <option value="dashscope">阿里百炼 DashScope</option>
          <option value="openai">OpenAI</option>
        </select>
      </label>

      <label class="grid gap-2 text-sm text-slate-600">
        <span>模型</span>
        <select
          :value="model"
          class="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-slate-800 outline-none transition focus:border-brand-blue/30 focus:ring-4 focus:ring-brand-blue/10"
          @change="emit('update:model', ($event.target as HTMLSelectElement).value as 'qwen-flash' | 'qwen-plus' | 'gpt-4.1-mini')"
        >
          <option
            v-for="modelOption in availableModels"
            :key="modelOption.value"
            :value="modelOption.value"
          >
            {{ modelOption.label }}
          </option>
        </select>
      </label>

      <label class="grid gap-2 text-sm text-slate-600">
        <span>API Key</span>
        <div class="relative">
          <input
            :value="apiKey"
            :type="showApiKey ? 'text' : 'password'"
            placeholder="输入你的 API Key"
            class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 pr-20 text-slate-800 outline-none transition focus:border-brand-blue/30 focus:ring-4 focus:ring-brand-blue/10"
            @input="emit('update:apiKey', ($event.target as HTMLInputElement).value)"
          />
          <button
            type="button"
            class="absolute right-2 top-1/2 -translate-y-1/2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-500"
            @click="showApiKey = !showApiKey"
          >
            {{ showApiKey ? "隐藏" : "显示" }}
          </button>
        </div>
      </label>

      <label class="grid gap-2 text-sm text-slate-600">
        <span>Base URL</span>
        <input
          :value="baseUrl"
          type="text"
          :placeholder="baseUrlPlaceholder"
          class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-slate-800 outline-none transition focus:border-brand-blue/30 focus:ring-4 focus:ring-brand-blue/10"
          @input="emit('update:baseUrl', ($event.target as HTMLInputElement).value)"
        />
      </label>
    </div>

    <div class="mt-auto rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-6 text-slate-500">
      当前配置仅用于本地会话请求；后端归档分析结果时不会保存你的 API Key。
    </div>
  </section>
</template>
