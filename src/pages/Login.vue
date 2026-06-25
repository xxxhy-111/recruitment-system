<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { api, setToken, setUser } from '@/lib/api';
import { Briefcase, User, Lock, Building2, ArrowRight } from 'lucide-vue-next';

const router = useRouter();
const route = useRoute();

const activeTab = ref<'login' | 'register'>('login');
const username = ref('');
const password = ref('');
const email = ref('');
const name = ref('');
const phone = ref('');
const loading = ref(false);
const errorMsg = ref('');

const demoAccounts = [
  { username: 'admin', password: 'admin123', role: '系统管理员' },
  { username: 'hr_manager', password: 'hr12345', role: 'HR 经理' },
];

const isLogin = computed(() => activeTab.value === 'login');

const fillDemo = (acc: { username: string; password: string }) => {
  username.value = acc.username;
  password.value = acc.password;
  errorMsg.value = '';
};

const handleSubmit = async () => {
  errorMsg.value = '';
  if (!username.value || !password.value) {
    errorMsg.value = '请填写用户名和密码';
    return;
  }
  if (isLogin.value && !password.value) {
    errorMsg.value = '请输入密码';
    return;
  }
  if (!isLogin.value && !email.value) {
    errorMsg.value = '请输入邮箱';
    return;
  }

  loading.value = true;
  try {
    if (isLogin.value) {
      const res = await api.auth.login(username.value.trim(), password.value);
      if (res.success) {
        setToken(res.token);
        setUser(res.user);
        const redirect = (route.query.redirect as string) || '/dashboard';
        router.push(redirect);
      } else {
        errorMsg.value = res.error || '登录失败';
      }
    } else {
      const res = await api.auth.register({
        username: username.value,
        email: email.value,
        password: password.value,
        name: name.value,
        phone: phone.value,
      });
      if (res.success) {
        activeTab.value = 'login';
        errorMsg.value = '';
        const loginRes = await api.auth.login(username.value, password.value);
        if (loginRes.success) {
          setToken(loginRes.token);
          setUser(loginRes.user);
          router.push('/jobs');
        }
      } else {
        errorMsg.value = res.error || '注册失败';
      }
    }
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 flex items-center justify-center p-4">
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute -top-40 -right-40 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl"></div>
      <div class="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl"></div>
    </div>

    <div class="relative w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
      <div class="hidden md:block text-white space-y-6">
        <div class="flex items-center gap-3 mb-8">
          <div class="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/50">
            <Building2 :size="28" />
          </div>
          <div>
            <h1 class="text-2xl font-bold">招聘管理系统</h1>
            <p class="text-indigo-200 text-sm">Recruitment Management System</p>
          </div>
        </div>
        <h2 class="text-4xl font-bold leading-tight">
          高效招聘，<br />
          <span class="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">智能人才管理</span>
        </h2>
        <p class="text-indigo-100/80 text-lg leading-relaxed">
          一站式招聘管理平台，从职位发布、简历筛选到面试安排，全方位提升您的招聘效率。
        </p>

        <div class="space-y-4 pt-4">
          <div class="flex items-start gap-4 p-4 bg-white/5 rounded-xl border border-white/10 backdrop-blur-sm">
            <div class="w-10 h-10 bg-indigo-500/30 rounded-lg flex items-center justify-center flex-shrink-0">
              <Briefcase :size="18" class="text-indigo-300" />
            </div>
            <div>
              <h3 class="font-semibold">职位管理</h3>
              <p class="text-sm text-indigo-200/70">快速发布和管理招聘职位</p>
            </div>
          </div>
          <div class="flex items-start gap-4 p-4 bg-white/5 rounded-xl border border-white/10 backdrop-blur-sm">
            <div class="w-10 h-10 bg-purple-500/30 rounded-lg flex items-center justify-center flex-shrink-0">
              <User :size="18" class="text-purple-300" />
            </div>
            <div>
              <h3 class="font-semibold">简历管理</h3>
              <p class="text-sm text-indigo-200/70">智能筛选，高效管理候选人</p>
            </div>
          </div>
          <div class="flex items-start gap-4 p-4 bg-white/5 rounded-xl border border-white/10 backdrop-blur-sm">
            <div class="w-10 h-10 bg-emerald-500/30 rounded-lg flex items-center justify-center flex-shrink-0">
              <Lock :size="18" class="text-emerald-300" />
            </div>
            <div>
              <h3 class="font-semibold">权限管理</h3>
              <p class="text-sm text-indigo-200/70">多角色权限，数据安全可控</p>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-2xl shadow-2xl p-8">
        <div class="flex gap-2 mb-6 bg-slate-100 p-1 rounded-xl">
          <button
            @click="activeTab = 'login'"
            :class="[
              'flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all',
              isLogin ? 'bg-white text-slate-900 shadow' : 'text-slate-500 hover:text-slate-700',
            ]"
          >
            登录
          </button>
          <button
            @click="activeTab = 'register'"
            :class="[
              'flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all',
              !isLogin ? 'bg-white text-slate-900 shadow' : 'text-slate-500 hover:text-slate-700',
            ]"
          >
            注册
          </button>
        </div>

        <div v-if="isLogin" class="mb-6 p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
          <p class="text-xs text-indigo-700 font-medium mb-2">演示账号 (点击快速登录):</p>
          <div class="space-y-1.5">
            <button
              v-for="acc in demoAccounts"
              :key="acc.username"
              @click="fillDemo(acc)"
              class="flex items-center justify-between w-full text-left text-sm px-3 py-2 bg-white rounded-lg hover:bg-indigo-100 transition-all border border-indigo-100"
            >
              <span class="font-mono text-slate-700">{{ acc.username }} / {{ acc.password }}</span>
              <ArrowRight :size="14" class="text-indigo-500" />
            </button>
          </div>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1.5">用户名</label>
            <div class="relative">
              <User :size="18" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                v-model="username"
                type="text"
                placeholder="请输入用户名"
                class="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div v-if="!isLogin">
            <label class="block text-sm font-medium text-slate-700 mb-1.5">邮箱</label>
            <input
              v-model="email"
              type="email"
              placeholder="请输入邮箱"
              class="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          <div v-if="!isLogin">
            <label class="block text-sm font-medium text-slate-700 mb-1.5">姓名</label>
            <input
              v-model="name"
              type="text"
              placeholder="请输入姓名"
              class="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1.5">密码</label>
            <div class="relative">
              <Lock :size="18" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                v-model="password"
                type="password"
                placeholder="请输入密码"
                class="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div v-if="errorMsg" class="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            {{ errorMsg }}
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-medium rounded-lg shadow-lg shadow-indigo-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ loading ? '处理中...' : isLogin ? '登录' : '注册账号' }}
          </button>
        </form>

        <div class="mt-6 text-center text-sm text-slate-500">
          <router-link to="/jobs" class="text-indigo-600 hover:text-indigo-700 font-medium">
            浏览公开招聘职位 →
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>
