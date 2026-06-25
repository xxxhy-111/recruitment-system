<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue';
import { llmApi, type ChatRole } from '@/lib/llm';
import AppLayout from '@/components/AppLayout.vue';
import {
  Send,
  Bot,
  User,
  Trash2,
  Sparkles,
  BookOpen,
  ChevronDown,
  Copy,
  Check,
  RefreshCw,
  Settings2,
  FileText,
  Zap,
} from 'lucide-vue-next';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  retrieved_docs?: Array<{
    content: string;
    score: number;
    source: string;
  }>;
  streaming?: boolean;
  timestamp: string;
}

const messages = ref<Message[]>([]);
const inputText = ref('');
const loading = ref(false);
const useRag = ref(true);
const roles = ref<ChatRole[]>([]);
const selectedRole = ref('assistant');
const showRolePanel = ref(false);
const showDocPanel = ref(false);
const copiedId = ref('');
const messagesEndRef = ref<HTMLDivElement | null>(null);
let abortController: (() => void) | null = null;

const scrollToBottom = () => {
  nextTick(() => {
    if (messagesEndRef.value) {
      messagesEndRef.value.scrollIntoView({ behavior: 'smooth' });
    }
  });
};

const getRoleName = (id: string) => {
  return roles.value.find((r) => r.id === id)?.name || id;
};

const sendMessage = async () => {
  const text = inputText.value.trim();
  if (!text || loading.value) return;

  const userMsg: Message = {
    id: Date.now().toString(),
    role: 'user',
    content: text,
    timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
  };
  messages.value.push(userMsg);
  inputText.value = '';
  loading.value = true;
  scrollToBottom();

  const assistantMsg: Message = {
    id: (Date.now() + 1).toString(),
    role: 'assistant',
    content: '',
    streaming: true,
    timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
  };
  messages.value.push(assistantMsg);

  abortController = llmApi.chatStream(
    text,
    { useRag: useRag.value, role: selectedRole.value },
    (token) => {
      assistantMsg.content += token;
      scrollToBottom();
    },
    () => {
      assistantMsg.streaming = false;
      loading.value = false;
      scrollToBottom();
    },
    (error) => {
      assistantMsg.content = `错误: ${error}`;
      assistantMsg.streaming = false;
      loading.value = false;
    },
  );
};

const clearHistory = async () => {
  if (!confirm('确定要清除所有对话历史吗？')) return;
  await llmApi.clearHistory();
  messages.value = [];
};

const copyMessage = (msg: Message) => {
  navigator.clipboard.writeText(msg.content);
  copiedId.value = msg.id;
  setTimeout(() => (copiedId.value = ''), 2000);
};

onMounted(async () => {
  const res = await llmApi.getRoles();
  if (res.success) {
    roles.value = res.roles;
  }

  messages.value.push({
    id: 'welcome',
    role: 'assistant',
    content: '你好！我是 AI 助手。我可以基于知识库中的文档回答您的问题，也可以进行自由的对话交流。\n\n请先在左侧上传文档到知识库，然后开始提问。我会优先从知识库中检索相关内容来回答您的问题。',
    timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
  });
});

onUnmounted(() => {
  if (abortController) abortController();
});
</script>

<template>
  <AppLayout>
    <div class="h-[calc(100vh-0px)] flex flex-col">
      <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/30">
            <Sparkles :size="20" class="text-white" />
          </div>
          <div>
            <h1 class="text-xl font-bold text-slate-800">AI 智能助手</h1>
            <p class="text-xs text-slate-500">{{ getRoleName(selectedRole) }}</p>
          </div>
        </div>

        <div class="flex items-center gap-3">
          <div class="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-lg">
            <input
              type="checkbox"
              id="rag-toggle"
              v-model="useRag"
              class="w-4 h-4 accent-purple-600"
            />
            <label for="rag-toggle" class="text-sm text-slate-600 flex items-center gap-1.5 cursor-pointer select-none">
              <BookOpen :size="14" />
              RAG 检索
            </label>
          </div>

          <button
            @click="showRolePanel = !showRolePanel"
            class="flex items-center gap-2 px-3 py-1.5 text-sm text-slate-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-all"
          >
            <Settings2 :size="16" />
            {{ getRoleName(selectedRole) }}
            <ChevronDown :size="14" />
          </button>

          <router-link
            to="/llm/knowledge"
            class="flex items-center gap-2 px-3 py-1.5 text-sm text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
          >
            <FileText :size="16" />
            知识库
          </router-link>

          <button
            @click="clearHistory"
            class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
          >
            <Trash2 :size="16" />
          </button>
        </div>
      </div>

      <!-- Role Panel Dropdown -->
      <div v-if="showRolePanel" class="absolute right-16 top-16 z-50 bg-white rounded-xl shadow-2xl border border-slate-100 p-2 min-w-64">
        <button
          v-for="role in roles"
          :key="role.id"
          @click="selectedRole = role.id; showRolePanel = false"
          :class="[
            'w-full text-left px-3 py-2.5 rounded-lg transition-all flex items-start gap-2',
            selectedRole === role.id
              ? 'bg-purple-50 text-purple-700'
              : 'hover:bg-slate-50 text-slate-700',
          ]"
        >
          <div class="w-8 h-8 bg-gradient-to-br from-purple-100 to-violet-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Bot :size="14" class="text-purple-600" />
          </div>
          <div>
            <p class="text-sm font-medium">{{ role.name }}</p>
            <p class="text-xs text-slate-500">{{ role.description }}</p>
          </div>
        </button>
      </div>

      <!-- Messages Area -->
      <div class="flex-1 overflow-y-auto px-6 py-6 space-y-6 bg-slate-50/50">
        <div
          v-for="msg in messages"
          :key="msg.id"
          :class="[
            'flex gap-4 max-w-5xl mx-auto',
            msg.role === 'user' ? 'flex-row-reverse' : '',
          ]"
        >
          <div
            :class="[
              'w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0',
              msg.role === 'user'
                ? 'bg-gradient-to-br from-indigo-500 to-purple-600'
                : 'bg-gradient-to-br from-violet-500 to-purple-600',
            ]"
          >
            <User v-if="msg.role === 'user'" :size="18" class="text-white" />
            <Bot v-else :size="18" class="text-white" />
          </div>

          <div :class="['max-w-3xl', msg.role === 'user' ? 'text-right' : '']">
            <div
              :class="[
                'inline-block px-5 py-3.5 rounded-2xl leading-relaxed text-sm whitespace-pre-wrap',
                msg.role === 'user'
                  ? 'bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-tr-md'
                  : 'bg-white border border-slate-200 text-slate-700 rounded-tl-md shadow-sm',
              ]"
            >
              <span v-if="msg.streaming" class="inline-block w-2 h-4 bg-purple-600 animate-pulse ml-1"></span>
              {{ msg.content }}
            </div>

            <div :class="['flex items-center gap-2 mt-1.5', msg.role === 'user' ? 'justify-end' : '']">
              <button
                v-if="msg.role === 'assistant' && msg.content"
                @click="copyMessage(msg)"
                class="p-1 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <Check v-if="copiedId === msg.id" :size="14" class="text-emerald-500" />
                <Copy v-else :size="14" />
              </button>
              <span class="text-xs text-slate-400">{{ msg.timestamp }}</span>
            </div>

            <!-- Retrieved Docs -->
            <div v-if="msg.retrieved_docs && msg.retrieved_docs.length > 0" class="mt-3 space-y-2">
              <p class="text-xs text-slate-500 font-medium">📚 参考文档</p>
              <div
                v-for="(doc, idx) in msg.retrieved_docs"
                :key="idx"
                class="p-3 bg-indigo-50 border border-indigo-100 rounded-xl text-xs text-slate-600"
              >
                <div class="flex items-center justify-between mb-1">
                  <span class="font-medium text-indigo-700">{{ doc.source }}</span>
                  <span class="text-indigo-400">{{ (doc.score * 100).toFixed(0) }}% 相关</span>
                </div>
                <p class="line-clamp-2">{{ doc.content }}</p>
              </div>
            </div>
          </div>
        </div>

        <div ref="messagesEndRef"></div>
      </div>

      <!-- Input Area -->
      <div class="px-6 py-4 bg-white border-t border-slate-100">
        <div class="max-w-4xl mx-auto">
          <div class="relative flex items-end gap-3 bg-slate-100 rounded-2xl px-5 py-3">
            <textarea
              v-model="inputText"
              @keydown.enter.exact.prevent="sendMessage"
              @keydown.enter.shift.exact="inputText += '\n'"
              placeholder="输入消息... (Enter 发送，Shift+Enter 换行)"
              rows="1"
              class="flex-1 bg-transparent resize-none outline-none text-sm text-slate-700 placeholder-slate-400 max-h-32"
              :disabled="loading"
            ></textarea>
            <button
              @click="sendMessage"
              :disabled="loading || !inputText.trim()"
              :class="[
                'w-10 h-10 rounded-xl flex items-center justify-center transition-all flex-shrink-0',
                loading || !inputText.trim()
                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                  : 'bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-lg shadow-purple-500/30 hover:shadow-xl hover:scale-105',
              ]"
            >
              <RefreshCw v-if="loading" :size="18" class="animate-spin" />
              <Send v-else :size="18" />
            </button>
          </div>
          <p class="text-xs text-slate-400 mt-2 text-center">
            AI 助手可能会产生不准确的信息，请批判性思考 · Powered by RAG + LLM
          </p>
        </div>
      </div>
    </div>
  </AppLayout>
</template>
