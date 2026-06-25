<script setup lang="ts">
import { ref, onMounted } from 'vue';
import AppLayout from '@/components/AppLayout.vue';
import { llmApi } from '@/lib/llm';
import {
  Upload,
  FileText,
  Trash2,
  Plus,
  Database,
  X,
  BookOpen,
  Search,
  Layers,
  RefreshCw,
  File,
  Check,
  AlertCircle,
} from 'lucide-vue-next';

const loading = ref(false);
const uploading = ref(false);
const stats = ref({
  total_chunks: 0,
  total_sources: 0,
  sources: [] as string[],
});
const manualText = ref('');
const manualSource = ref('');
const showManualModal = ref(false);
const searchQuery = ref('');
const searchResults = ref<any[]>([]);
const searching = ref(false);

const loadStats = async () => {
  loading.value = true;
  const res = await llmApi.knowledge.stats();
  if (res.success) {
    stats.value = res;
  }
  loading.value = false;
};

onMounted(loadStats);

const handleFileUpload = async (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  uploading.value = true;
  try {
    const res = await llmApi.knowledge.upload(file);
    if (res.success) {
      await loadStats();
    } else {
      alert(res.error || '上传失败');
    }
  } catch (e) {
    alert('上传失败，请重试');
  }
  uploading.value = false;
  input.value = '';
};

const addManualText = async () => {
  if (!manualText.value.trim()) {
    alert('请输入文本内容');
    return;
  }
  const source = manualSource.value.trim() || 'manual';
  uploading.value = true;
  try {
    const res = await llmApi.knowledge.addText(manualText.value, source);
    if (res.success) {
      await loadStats();
      showManualModal.value = false;
      manualText.value = '';
      manualSource.value = '';
    } else {
      alert(res.error || '添加失败');
    }
  } finally {
    uploading.value = false;
  }
};

const deleteSource = async (source: string) => {
  if (!confirm(`确定要删除知识库中来源为 "${source}" 的所有文档吗？`)) return;
  const res = await llmApi.knowledge.delete(source);
  if (res.success) {
    await loadStats();
  } else {
    alert(res.error || '删除失败');
  }
};

const clearAll = async () => {
  if (!confirm('确定要清空整个知识库吗？此操作不可恢复！')) return;
  const res = await llmApi.knowledge.delete('all');
  if (res.success) {
    await loadStats();
  }
};

const searchKnowledge = async () => {
  if (!searchQuery.value.trim()) return;
  searching.value = true;
  const res = await llmApi.searchKnowledge(searchQuery.value, 5);
  if (res.success) {
    searchResults.value = res.results || [];
  }
  searching.value = false;
};
</script>

<template>
  <AppLayout>
    <div class="p-8 max-w-5xl mx-auto">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-slate-800">知识库管理</h1>
        <p class="text-slate-500 mt-1">上传文档，构建专属知识库（RAG）</p>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex items-center gap-4">
          <div class="w-14 h-14 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-2xl flex items-center justify-center">
            <Layers :size="26" class="text-indigo-600" />
          </div>
          <div>
            <p class="text-3xl font-bold text-slate-800">{{ stats.total_chunks }}</p>
            <p class="text-sm text-slate-500">文本块数量</p>
          </div>
        </div>
        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex items-center gap-4">
          <div class="w-14 h-14 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-2xl flex items-center justify-center">
            <BookOpen :size="26" class="text-emerald-600" />
          </div>
          <div>
            <p class="text-3xl font-bold text-slate-800">{{ stats.total_sources }}</p>
            <p class="text-sm text-slate-500">文档来源数</p>
          </div>
        </div>
        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex items-center gap-4">
          <div class="w-14 h-14 bg-gradient-to-br from-violet-100 to-purple-100 rounded-2xl flex items-center justify-center">
            <File :size="26" class="text-violet-600" />
          </div>
          <div>
            <p class="text-3xl font-bold text-slate-800">{{ stats.sources.length }}</p>
            <p class="text-sm text-slate-500">知识库条目</p>
          </div>
        </div>
      </div>

      <!-- Upload Section -->
      <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-6">
        <h2 class="text-lg font-semibold text-slate-800 mb-5 flex items-center gap-2">
          <Upload :size="20" class="text-indigo-600" />
          上传文档到知识库
        </h2>

        <div class="flex flex-col md:flex-row gap-4 mb-6">
          <label class="flex-1">
            <div class="border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/30 transition-all">
              <Upload :size="32" class="mx-auto mb-3 text-slate-400" />
              <p class="text-sm font-medium text-slate-600">点击上传文件</p>
              <p class="text-xs text-slate-400 mt-1">支持 .txt, .md, .pdf</p>
              <input
                type="file"
                accept=".txt,.md,.pdf"
                class="hidden"
                @change="handleFileUpload"
                :disabled="uploading"
              />
            </div>
          </label>

          <div class="flex-1 flex flex-col gap-3">
            <button
              @click="showManualModal = true"
              class="flex-1 border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center cursor-pointer hover:border-emerald-400 hover:bg-emerald-50/30 transition-all"
            >
              <Plus :size="32" class="mx-auto mb-3 text-slate-400" />
              <p class="text-sm font-medium text-slate-600">手动输入文本</p>
              <p class="text-xs text-slate-400 mt-1">直接粘贴文本内容</p>
            </button>

            <div v-if="uploading" class="flex items-center justify-center gap-2 py-3 bg-indigo-50 rounded-xl">
              <RefreshCw :size="16" class="text-indigo-600 animate-spin" />
              <span class="text-sm text-indigo-600">处理中...</span>
            </div>
          </div>
        </div>

        <!-- Source List -->
        <div v-if="stats.sources.length > 0" class="space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-semibold text-slate-700">已上传的文档</h3>
            <button
              @click="clearAll"
              class="text-xs text-red-500 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded-lg transition-all"
            >
              清空知识库
            </button>
          </div>
          <div class="flex flex-wrap gap-2">
            <div
              v-for="source in stats.sources"
              :key="source"
              class="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-xl border border-slate-100 group"
            >
              <FileText :size="14" class="text-slate-500" />
              <span class="text-sm text-slate-700">{{ source }}</span>
              <button
                @click="deleteSource(source)"
                class="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-all opacity-0 group-hover:opacity-100"
              >
                <X :size="12" />
              </button>
            </div>
          </div>
        </div>

        <div v-else class="text-center py-8 text-slate-400">
          <Database :size="40" class="mx-auto mb-3 opacity-50" />
          <p class="text-sm">知识库为空，请上传文档</p>
        </div>
      </div>

      <!-- Search Section -->
      <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <h2 class="text-lg font-semibold text-slate-800 mb-5 flex items-center gap-2">
          <Search :size="20" class="text-indigo-600" />
          检索测试
        </h2>

        <div class="flex gap-3 mb-5">
          <input
            v-model="searchQuery"
            @keydown.enter="searchKnowledge"
            type="text"
            placeholder="输入关键词测试向量检索..."
            class="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            @click="searchKnowledge"
            :disabled="searching"
            class="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-xl shadow-lg shadow-indigo-500/30 hover:shadow-xl transition-all disabled:opacity-50"
          >
            {{ searching ? '检索中...' : '检索' }}
          </button>
        </div>

        <div v-if="searchResults.length > 0" class="space-y-3">
          <div
            v-for="(result, idx) in searchResults"
            :key="idx"
            class="p-4 bg-indigo-50 border border-indigo-100 rounded-xl"
          >
            <div class="flex items-center justify-between mb-2">
              <span class="font-medium text-indigo-700 text-sm">{{ result.source }}</span>
              <span class="px-2 py-0.5 bg-indigo-200 text-indigo-700 text-xs rounded-full">
                {{ (result.score * 100).toFixed(0) }}% 相关
              </span>
            </div>
            <p class="text-sm text-slate-600 leading-relaxed">{{ result.content }}</p>
          </div>
        </div>

        <div v-else class="text-center py-6 text-slate-400 text-sm">
          输入关键词进行向量检索测试
        </div>
      </div>
    </div>

    <!-- Manual Text Modal -->
    <Teleport to="body">
      <div v-if="showManualModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" @click="showManualModal = false"></div>
        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg">
          <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 class="text-xl font-bold text-slate-800">添加文本到知识库</h2>
            <button @click="showManualModal = false" class="p-2 hover:bg-slate-100 rounded-lg">
              <X :size="20" class="text-slate-500" />
            </button>
          </div>
          <div class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">来源名称</label>
              <input
                v-model="manualSource"
                type="text"
                placeholder="例如：产品手册、技术文档"
                class="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">文本内容</label>
              <textarea
                v-model="manualText"
                rows="8"
                placeholder="粘贴或输入要添加到知识库的文本内容..."
                class="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              ></textarea>
              <p class="text-xs text-slate-400 mt-1">文本将自动分块并存储到向量数据库中</p>
            </div>
          </div>
          <div class="px-6 py-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              @click="showManualModal = false"
              class="px-5 py-2.5 text-slate-700 font-medium rounded-xl hover:bg-slate-100 transition-all"
            >
              取消
            </button>
            <button
              @click="addManualText"
              :disabled="uploading"
              class="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-xl shadow-lg shadow-indigo-500/30 hover:shadow-xl transition-all disabled:opacity-50"
            >
              {{ uploading ? '添加中...' : '添加到知识库' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </AppLayout>
</template>
