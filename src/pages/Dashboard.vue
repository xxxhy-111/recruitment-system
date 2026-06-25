<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { api } from '@/lib/api';
import AppLayout from '@/components/AppLayout.vue';
import {
  Briefcase,
  FileText,
  Clock,
  Users,
  ArrowRight,
  CalendarDays,
  MapPin,
} from 'lucide-vue-next';

const loading = ref(true);
const summary = ref<any>({
  publishedJobs: 0,
  totalApplications: 0,
  pendingApplications: 0,
  totalInterviews: 0,
});
const recentJobs = ref<any[]>([]);
const recentApplications = ref<any[]>([]);
const upcomingInterviews = ref<any[]>([]);

const statusLabels: Record<string, string> = {
  pending: '待处理',
  reviewing: '审核中',
  interview: '面试中',
  hired: '已录用',
  rejected: '已拒绝',
};

const statusColors: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  reviewing: 'bg-blue-100 text-blue-700',
  interview: 'bg-purple-100 text-purple-700',
  hired: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700',
};

const statsCards = computed(() => [
  {
    label: '招聘职位',
    value: summary.value.publishedJobs,
    icon: Briefcase,
    color: 'from-indigo-500 to-indigo-600',
    bgColor: 'bg-indigo-50',
    textColor: 'text-indigo-600',
  },
  {
    label: '简历总数',
    value: summary.value.totalApplications,
    icon: FileText,
    color: 'from-emerald-500 to-emerald-600',
    bgColor: 'bg-emerald-50',
    textColor: 'text-emerald-600',
  },
  {
    label: '待处理',
    value: summary.value.pendingApplications,
    icon: Clock,
    color: 'from-amber-500 to-amber-600',
    bgColor: 'bg-amber-50',
    textColor: 'text-amber-600',
  },
  {
    label: '面试安排',
    value: summary.value.totalInterviews,
    icon: Users,
    color: 'from-purple-500 to-purple-600',
    bgColor: 'bg-purple-50',
    textColor: 'text-purple-600',
  },
]);

import { computed } from 'vue';
import { useRouter } from 'vue-router';
const router = useRouter();

onMounted(async () => {
  const res = await api.stats.dashboard();
  if (res.success) {
    summary.value = res.summary;
    recentJobs.value = res.recentJobs || [];
    recentApplications.value = res.recentApplications || [];
    upcomingInterviews.value = res.upcomingInterviews || [];
  }
  loading.value = false;
});
</script>

<template>
  <AppLayout>
    <div class="p-8 max-w-7xl mx-auto">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-slate-800">仪表盘</h1>
        <p class="text-slate-500 mt-1">招聘数据一览</p>
      </div>

      <div v-if="loading" class="flex items-center justify-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
      </div>

      <template v-else>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div
            v-for="(stat, idx) in statsCards"
            :key="idx"
            class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-all cursor-pointer"
          >
            <div class="flex items-start justify-between mb-4">
              <div :class="['w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br', stat.color]">
                <component :is="stat.icon" :size="22" class="text-white" />
              </div>
            </div>
            <p class="text-3xl font-bold text-slate-800">{{ stat.value }}</p>
            <p class="text-sm text-slate-500 mt-1">{{ stat.label }}</p>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div class="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <div class="flex items-center justify-between mb-5">
              <h2 class="text-lg font-semibold text-slate-800">最新职位</h2>
              <router-link to="/admin/jobs" class="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                查看全部 <ArrowRight :size="14" />
              </router-link>
            </div>
            <div class="space-y-3">
              <div
                v-for="job in recentJobs"
                :key="job.id"
                class="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-all cursor-pointer"
                @click="router.push(`/admin/jobs`)"
              >
                <div>
                  <h3 class="font-medium text-slate-800">{{ job.title }}</h3>
                  <div class="flex items-center gap-3 mt-1 text-sm text-slate-500">
                    <span>{{ job.department }}</span>
                    <span>·</span>
                    <span class="flex items-center gap-1">
                      <MapPin :size="12" /> {{ job.location }}
                    </span>
                  </div>
                </div>
                <div class="text-sm text-slate-500">{{ job.salary_range }}</div>
              </div>
              <div v-if="recentJobs.length === 0" class="text-center py-8 text-slate-400">
                暂无职位数据
              </div>
            </div>
          </div>

          <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <div class="flex items-center justify-between mb-5">
              <h2 class="text-lg font-semibold text-slate-800">即将面试</h2>
              <router-link to="/admin/interviews" class="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                管理 <ArrowRight :size="14" />
              </router-link>
            </div>
            <div class="space-y-3">
              <div
                v-for="iv in upcomingInterviews"
                :key="iv.id"
                class="p-4 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl border border-purple-100"
              >
                <h3 class="font-medium text-slate-800">{{ iv.applicant_name }}</h3>
                <p class="text-sm text-slate-600 mt-0.5">{{ iv.job_title }}</p>
                <div class="flex items-center gap-2 mt-2 text-xs text-purple-700">
                  <CalendarDays :size="12" />
                  {{ iv.scheduled_at }}
                </div>
              </div>
              <div v-if="upcomingInterviews.length === 0" class="text-center py-8 text-slate-400">
                暂无安排的面试
              </div>
            </div>
          </div>
        </div>

        <div class="mt-6 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div class="flex items-center justify-between mb-5">
            <h2 class="text-lg font-semibold text-slate-800">最新简历</h2>
            <router-link to="/admin/applications" class="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
              查看全部 <ArrowRight :size="14" />
            </router-link>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead>
                <tr class="text-left text-sm text-slate-500 border-b border-slate-100">
                  <th class="pb-3 font-medium">候选人</th>
                  <th class="pb-3 font-medium">应聘职位</th>
                  <th class="pb-3 font-medium">状态</th>
                  <th class="pb-3 font-medium">投递时间</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="app in recentApplications"
                  :key="app.id"
                  class="border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors"
                  @click="router.push(`/admin/applications/${app.id}`)"
                >
                  <td class="py-3 font-medium text-slate-800">{{ app.applicant_name }}</td>
                  <td class="py-3 text-slate-600">{{ app.job_title }}</td>
                  <td class="py-3">
                    <span :class="['px-2.5 py-1 rounded-full text-xs font-medium', statusColors[app.status] || 'bg-slate-100 text-slate-700']">
                      {{ statusLabels[app.status] || app.status }}
                    </span>
                  </td>
                  <td class="py-3 text-slate-500 text-sm">{{ app.created_at }}</td>
                </tr>
              </tbody>
            </table>
            <div v-if="recentApplications.length === 0" class="text-center py-8 text-slate-400">
              暂无简历数据
            </div>
          </div>
        </div>
      </template>
    </div>
  </AppLayout>
</template>
