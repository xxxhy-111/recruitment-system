<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '@/lib/api';
import AppLayout from '@/components/AppLayout.vue';
import { Search, FileText, MapPin, Eye, Briefcase } from 'lucide-vue-next';

const router = useRouter();
const loading = ref(true);
const applications = ref<any[]>([]);
const jobs = ref<any[]>([]);
const searchQuery = ref('');
const statusFilter = ref('');
const jobFilter = ref('');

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

const filteredApplications = computed(() => {
  return applications.value.filter((app) => {
    const matchSearch = !searchQuery.value ||
      app.applicant_name?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      app.skills?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      app.job_title?.toLowerCase().includes(searchQuery.value.toLowerCase());
    const matchStatus = !statusFilter.value || app.status === statusFilter.value;
    const matchJob = !jobFilter.value || String(app.job_id) === String(jobFilter.value);
    return matchSearch && matchStatus && matchJob;
  });
});

const loadApplications = async () => {
  const res = await api.applications.list();
  const jobsRes = await api.jobs.list();
  if (res.success) {
    applications.value = res.applications || [];
  }
  if (jobsRes.success) {
    jobs.value = jobsRes.jobs || [];
  }
  loading.value = false;
};

onMounted(loadApplications);

const updateStatus = async (app: any, newStatus: string) => {
  const res = await api.applications.update(app.id, { status: newStatus });
  if (res.success) {
    app.status = newStatus;
  } else {
    alert(res.error || '更新失败');
  }
};

const getJobById = (id: number) => {
  return jobs.value.find((j) => j.id === id);
};
</script>

<template>
  <AppLayout>
    <div class="p-8 max-w-7xl mx-auto">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-slate-800">简历管理</h1>
        <p class="text-slate-500 mt-1">管理所有投递的简历和申请</p>
      </div>

      <div class="bg-white rounded-2xl shadow-sm border border-slate-100">
        <div class="p-5 border-b border-slate-100 flex flex-col md:flex-row gap-4">
          <div class="relative flex-1">
            <Search :size="18" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索候选人姓名、技能或职位..."
              class="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          <select
            v-model="statusFilter"
            class="px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            <option value="">全部状态</option>
            <option value="pending">待处理</option>
            <option value="reviewing">审核中</option>
            <option value="interview">面试中</option>
            <option value="hired">已录用</option>
            <option value="rejected">已拒绝</option>
          </select>
          <select
            v-model="jobFilter"
            class="px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            <option value="">全部职位</option>
            <option v-for="job in jobs" :key="job.id" :value="job.id">{{ job.title }}</option>
          </select>
        </div>

        <div v-if="loading" class="flex items-center justify-center py-20">
          <div class="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
        </div>

        <div v-else-if="filteredApplications.length === 0" class="py-20 text-center">
          <div class="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FileText :size="32" class="text-slate-400" />
          </div>
          <p class="text-slate-500">暂无简历数据</p>
        </div>

        <div v-else class="divide-y divide-slate-100">
          <div
            v-for="app in filteredApplications"
            :key="app.id"
            class="p-6 hover:bg-slate-50 transition-colors cursor-pointer"
            @click="router.push(`/admin/applications/${app.id}`)"
          >
            <div class="flex items-start justify-between gap-4">
              <div class="flex items-start gap-4 flex-1">
                <div class="w-12 h-12 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <span class="text-lg font-bold text-emerald-600">{{ app.applicant_name?.charAt(0) || '?' }}</span>
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-3 mb-2 flex-wrap">
                    <h3 class="text-lg font-semibold text-slate-800">{{ app.applicant_name }}</h3>
                    <span :class="['px-2.5 py-0.5 rounded-full text-xs font-medium', statusColors[app.status]]">
                      {{ statusLabels[app.status] }}
                    </span>
                  </div>
                  <div class="flex items-center gap-3 text-sm text-slate-500 mb-2 flex-wrap">
                    <span class="flex items-center gap-1.5">
                      <Briefcase :size="14" /> {{ app.job_title }}
                    </span>
                    <span class="text-slate-300">|</span>
                    <span>{{ app.applicant_email }}</span>
                    <span v-if="app.applicant_phone" class="text-slate-300">|</span>
                    <span v-if="app.applicant_phone">{{ app.applicant_phone }}</span>
                  </div>
                  <div v-if="app.skills" class="flex flex-wrap gap-1.5 mt-2">
                    <span
                      v-for="(skill, idx) in app.skills.split(',').slice(0, 5)"
                      :key="idx"
                      class="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded-md"
                    >
                      {{ skill.trim() }}
                    </span>
                  </div>
                </div>
              </div>

              <div class="flex items-center gap-3 flex-shrink-0" @click.stop>
                <select
                  :value="app.status"
                  @change="updateStatus(app, ($event.target as HTMLSelectElement).value)"
                  class="px-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  <option value="pending">待处理</option>
                  <option value="reviewing">审核中</option>
                  <option value="interview">面试中</option>
                  <option value="hired">已录用</option>
                  <option value="rejected">已拒绝</option>
                </select>
                <button
                  @click="router.push(`/admin/applications/${app.id}`)"
                  class="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                >
                  <Eye :size="18" />
                </button>
              </div>
            </div>
            <div class="mt-3 text-xs text-slate-400 pl-16">
              投递时间：{{ app.created_at }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </AppLayout>
</template>
