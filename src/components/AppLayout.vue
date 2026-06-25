<script setup lang="ts">
import { computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { getUser, clearToken } from '@/lib/api';
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  CalendarDays,
  BarChart3,
  LogOut,
  User,
  Building2,
  Sparkles,
  BookOpen,
} from 'lucide-vue-next';

const router = useRouter();
const route = useRoute();

const user = computed(() => getUser());

const menuItems = [
  { path: '/dashboard', label: '仪表盘', icon: LayoutDashboard },
  { path: '/admin/jobs', label: '职位管理', icon: Briefcase },
  { path: '/admin/applications', label: '简历管理', icon: FileText },
  { path: '/admin/interviews', label: '面试安排', icon: CalendarDays },
  { path: '/admin/stats', label: '数据统计', icon: BarChart3 },
  { path: '/llm/chat', label: 'AI 助手', icon: Sparkles },
  { path: '/llm/knowledge', label: '知识库', icon: BookOpen },
];

const isActive = (path: string) => {
  return route.path === path || route.path.startsWith(path + '/');
};

const handleLogout = () => {
  clearToken();
  router.push('/login');
};
</script>

<template>
  <div class="min-h-screen bg-slate-50 flex">
    <aside class="w-64 bg-gradient-to-b from-slate-800 to-slate-900 text-white flex flex-col shadow-xl">
      <div class="p-6 border-b border-slate-700">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Building2 :size="22" />
          </div>
          <div>
            <h1 class="text-lg font-bold">招聘管理系统</h1>
            <p class="text-xs text-slate-400">Recruitment System</p>
          </div>
        </div>
      </div>

      <nav class="flex-1 p-4 space-y-1">
        <router-link
          v-for="item in menuItems"
          :key="item.path"
          :to="item.path"
          :class="[
            'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all',
            isActive(item.path)
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
              : 'text-slate-300 hover:text-white hover:bg-slate-700',
          ]"
        >
          <component :is="item.icon" :size="18" />
          {{ item.label }}
        </router-link>
      </nav>

      <div class="p-4 border-t border-slate-700">
        <div class="flex items-center gap-3 px-3 py-3 mb-3 rounded-lg bg-slate-700/50">
          <div class="w-9 h-9 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center">
            <User :size="16" class="text-white" />
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium truncate">{{ user?.name || '用户' }}</p>
            <p class="text-xs text-slate-400">
              {{ user?.role === 'admin' ? '系统管理员' : user?.role === 'hr' ? 'HR 经理' : '普通用户' }}
            </p>
          </div>
        </div>
        <button
          @click="handleLogout"
          class="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-300 hover:text-white hover:bg-red-600/20 rounded-lg transition-all"
        >
          <LogOut :size="16" />
          退出登录
        </button>
      </div>
    </aside>

    <main class="flex-1 overflow-auto">
      <slot />
    </main>
  </div>
</template>
