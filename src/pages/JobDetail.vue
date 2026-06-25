<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '@/lib/api';
import {
  Briefcase,
  Building2,
  MapPin,
  DollarSign,
  FileText,
  ArrowLeft,
  ArrowRight,
} from 'lucide-vue-next';

const route = useRoute();
const router = useRouter();
const loading = ref(true);
const job = ref<any>(null);

onMounted(async () => {
  const id = Number(route.params.id);
  const res = await api.jobs.publicList();
  if (res.success) {
    const jobs: any[] = res.jobs || [];
    job.value = jobs.find((j) => j.id === id);
  }
  loading.value = false;
});
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50">
    <header class="bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-40">
      <div class="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <div class="flex items-center gap-3 cursor-pointer" @click="router.push('/jobs')">
          <div class="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Building2 :size="20" class="text-white" />
          </div>
          <div>
            <h1 class="font-bold text-slate-800">招聘管理系统</h1>
            <p class="text-xs text-slate-500">Careers</p>
          </div>
        </div>
        <button
          @click="router.push('/login')"
          class="px-4 py-2 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all text-sm font-medium"
        >
          登录
        </button>
      </div>
    </header>

    <div class="max-w-5xl mx-auto px-4 py-8">
      <button
        @click="router.push('/jobs')"
        class="flex items-center gap-2 text-slate-600 hover:text-indigo-600 mb-6 transition-colors"
      >
        <ArrowLeft :size="18" />
        返回职位列表
      </button>

      <div v-if="loading" class="flex items-center justify-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
      </div>

      <div v-else-if="job" class="space-y-6">
        <div class="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div class="bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-700 p-8 text-white">
            <div class="flex items-start gap-5">
              <div class="w-20 h-20 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center shadow-2xl">
                <Briefcase :size="40" class="text-white" />
              </div>
              <div class="flex-1">
                <h1 class="text-3xl font-bold mb-2">{{ job.title }}</h1>
                <div class="flex items-center gap-4 text-indigo-100 flex-wrap">
                  <span class="flex items-center gap-1.5">
                    <Building2 :size="16" /> {{ job.department }}
                  </span>
                  <span class="flex items-center gap-1.5">
                    <MapPin :size="16" /> {{ job.location }}
                  </span>
                </div>
                <div class="flex items-center gap-3 mt-4 flex-wrap">
                  <span class="px-4 py-1.5 bg-white/20 backdrop-blur rounded-full text-sm font-medium">
                    {{ job.salary_range }}
                  </span>
                  <span class="px-4 py-1.5 bg-white/20 backdrop-blur rounded-full text-sm font-medium">
                    {{ job.job_type }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div class="p-8">
            <div class="mb-8">
              <h2 class="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <FileText :size="22" class="text-indigo-600" />
                职位描述
              </h2>
              <p class="text-slate-600 leading-relaxed whitespace-pre-line">
                {{ job.description || '暂无职位描述' }}
              </p>
            </div>

            <div class="mb-8">
              <h2 class="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <DollarSign :size="22" class="text-indigo-600" />
                任职要求
              </h2>
              <p class="text-slate-600 leading-relaxed whitespace-pre-line">
                {{ job.requirements || '暂无任职要求' }}
              </p>
            </div>

            <div class="p-6 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl border border-indigo-100">
              <div class="flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                  <h3 class="text-lg font-bold text-slate-800 mb-1">对这个职位感兴趣？</h3>
                  <p class="text-sm text-slate-600">现在就投递您的简历，开启职业新篇章！</p>
                </div>
                <button
                  @click="router.push(`/apply/${job.id}`)"
                  class="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:scale-105 transition-all whitespace-nowrap"
                >
                  立即投递
                  <ArrowRight :size="18" />
                </button>
              </div>
            </div>

            <div class="mt-6 text-sm text-slate-400 text-right">
              职位发布时间：{{ job.created_at?.split('T')[0] || '' }}
            </div>
          </div>
        </div>
      </div>

      <div v-else class="text-center py-20">
        <div class="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-5">
          <Briefcase :size="40" class="text-slate-400" />
        </div>
        <h3 class="text-xl font-semibold text-slate-700 mb-2">职位不存在</h3>
        <p class="text-slate-500 mb-6">该职位可能已被关闭或删除</p>
        <button
          @click="router.push('/jobs')"
          class="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition-all"
        >
          <ArrowLeft :size="18" />
          返回职位列表
        </button>
      </div>
    </div>

    <footer class="bg-slate-900 text-slate-400 py-8 mt-16">
      <div class="max-w-7xl mx-auto px-4 text-center text-sm">
        <p>© 2025 招聘管理系统 · Recruitment Management System</p>
      </div>
    </footer>
  </div>
</template>
