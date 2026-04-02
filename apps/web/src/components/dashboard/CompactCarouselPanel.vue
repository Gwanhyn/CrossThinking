<script setup lang="ts">
import { computed, ref, watch } from "vue";

interface CarouselItem {
  id: string;
  title: string;
  category: string;
  prompt: string;
  createdAt?: string;
}

const props = defineProps<{
  title: string;
  description: string;
  items: CarouselItem[];
  searchPlaceholder: string;
  emptyText: string;
  actionLabel: string;
}>();

const emit = defineEmits<{
  select: [item: CarouselItem];
}>();

const searchTerm = ref("");
const currentIndex = ref(0);

const filteredItems = computed(() => {
  const keyword = searchTerm.value.trim().toLowerCase();
  if (!keyword) {
    return props.items;
  }

  return props.items.filter((item) =>
    [item.title, item.category, item.prompt, item.createdAt]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(keyword))
  );
});

const currentItem = computed(() => filteredItems.value[currentIndex.value] ?? null);

watch(filteredItems, (items) => {
  if (!items.length) {
    currentIndex.value = 0;
    return;
  }

  if (currentIndex.value >= items.length) {
    currentIndex.value = 0;
  }
});

function showPrevious() {
  if (!filteredItems.value.length) {
    return;
  }

  currentIndex.value = (currentIndex.value - 1 + filteredItems.value.length) % filteredItems.value.length;
}

function showNext() {
  if (!filteredItems.value.length) {
    return;
  }

  currentIndex.value = (currentIndex.value + 1) % filteredItems.value.length;
}
</script>

<template>
  <section class="workspace-card flex h-full flex-col p-4">
    <div class="flex items-start justify-between gap-3">
      <div>
        <h2 class="text-sm font-semibold text-slate-900">{{ title }}</h2>
        <p class="mt-1 text-xs leading-5 text-slate-500">{{ description }}</p>
      </div>
      <div class="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-500">
        <span>{{ filteredItems.length || 0 }}</span>
        <span>/</span>
        <span>{{ items.length }}</span>
      </div>
    </div>

    <input
      v-model="searchTerm"
      type="text"
      :placeholder="searchPlaceholder"
      class="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-brand-blue/30 focus:ring-4 focus:ring-brand-blue/10"
    />

    <div class="mt-4 flex flex-1 flex-col">
      <div v-if="currentItem" class="workspace-card flex flex-1 flex-col justify-between bg-slate-50/70 p-4">
        <div>
          <div class="flex items-start justify-between gap-3">
            <strong class="text-sm font-semibold leading-6 text-slate-900">{{ currentItem.title }}</strong>
            <span class="rounded-full bg-white px-2 py-1 text-[11px] font-medium text-slate-500 ring-1 ring-slate-200">
              {{ currentItem.createdAt ?? currentItem.category }}
            </span>
          </div>
          <p class="mt-3 max-h-24 overflow-hidden text-sm leading-6 text-slate-600">{{ currentItem.prompt }}</p>
        </div>

        <button
          type="button"
          class="mt-4 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-brand-blue/30 hover:text-brand-blue"
          @click="emit('select', currentItem)"
        >
          {{ actionLabel }}
        </button>
      </div>

      <div
        v-else
        class="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 text-center text-sm text-slate-500"
      >
        {{ emptyText }}
      </div>
    </div>

    <div class="mt-4 flex items-center justify-between">
      <button
        type="button"
        class="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 transition hover:border-slate-300 hover:text-slate-900 disabled:opacity-40"
        :disabled="filteredItems.length <= 1"
        @click="showPrevious"
      >
        上一项
      </button>
      <span class="text-xs text-slate-400">
        {{ filteredItems.length ? `${currentIndex + 1} / ${filteredItems.length}` : "0 / 0" }}
      </span>
      <button
        type="button"
        class="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 transition hover:border-slate-300 hover:text-slate-900 disabled:opacity-40"
        :disabled="filteredItems.length <= 1"
        @click="showNext"
      >
        下一项
      </button>
    </div>
  </section>
</template>
