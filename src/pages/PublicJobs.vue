<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '@/lib/api';
import { Briefcase, Search, MapPin, Building2, DollarSign, FileText, ArrowRight, User } from 'lucide-vue-next';

const router = useRouter();
const loading = ref(true);
const jobs = ref<any[]>([]);
const departments = ref<any[]>([]);
const locations = ref<any[]>([]);
const searchQuery = ref('');
const departmentFilter = ref('');
const locationFilter = ref('');

const filteredJobs = computed(() => {
  return jobs.value.filter((job) => {
    const matchSearch = !searchQuery.value ||
      job.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      job.department?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      job.description?.toLowerCase().includes(searchQuery.value.toLowerCase());
    const matchDept = !departmentFilter.value || job.department === departmentFilter.value;
    const matchLoc = !locationFilter.value || job.location === locationFilter.value;
    return matchSearch && matchDept && matchLoc;
  });
});

const loadJobs = async () => {
  const res = await api.jobs.publicList();
  const filtersRes = await api.jobs.filters();
  if (res.success) {
    jobs.value = res.jobs || [];
  }
  if (filtersRes.success) {
    departments.value = filtersRes.departments || [];
    locations.value = filtersRes.locations || [];
  }
  loading.value = false;
};

onMounted(loadJobs);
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
          class="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all text-sm font-medium"
        >
          <User :size="16" />
          登录
        </button>
      </div>
    </header>

    <div class="bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-700 text-white">
      <div class="max-w-7xl mx-auto px-4 py-16">
        <h1 class="text-4xl md:text-5xl font-bold mb-4 text-center">
          加入我们，共创未来
        </h1>
        <p class="text-lg text-indigo-100 text-center max-w-2xl mx-auto mb-8">
          {{ jobs.length }} 个精选职位正在等待您的申请。无论您是技术专家还是职场新锐，我们都有适合您的机会。
        </p>
        <div class="max-w-xl mx-auto relative">
          <Search :size="20" class="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="搜索职位、部门、关键词..."
            class="w-full pl-14 pr-6 py-4 text-slate-800 bg-white rounded-2xl shadow-2xl focus:outline-none focus:ring-4 focus:ring-white/20 text-base"
          />
        </div>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 py-8">
      <div class="flex flex-wrap gap-3 mb-8 justify-center">
        <select
          v-model="departmentFilter"
          class="px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium text-slate-700"
        >
          <option value="">全部部门</option>
          <option v-for="dept in departments" :key="dept" :value="dept">{{ dept }}</option>
        </select>
        <select
          v-model="locationFilter"
          class="px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium text-slate-700"
        >
          <option value="">全部地点</option>
          <option v-for="loc in locations" :key="loc" :value="loc">{{ loc }}</option>
        </select>
      </div>

      <div v-if="loading" class="flex items-center justify-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
      </div>

      <div v-else-if="filteredJobs.length === 0" class="text-center py-20">
        <div class="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-5">
          <Briefcase :size="40" class="text-slate-400" />
        </div>
        <h3 class="text-xl font-semibold text-slate-700 mb-2">暂无匹配的职位</h3>
        <p class="text-slate-500">请尝试调整搜索条件或筛选器</p>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <div
          v-for="job in filteredJobs"
          :key="job.id"
          class="group bg-white rounded-2xl shadow-sm hover:shadow-xl border border-slate-100 overflow-hidden transition-all cursor-pointer"
          @click="router.push(`/jobs/${job.id}`)"
        >
          <div class="p-6">
            <div class="flex items-start justify-between mb-4">
              <div class="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30 group-hover:scale-110 transition-transform">
                <Briefcase :size="26" class="text-white" />
              </div>
              <span class="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-medium rounded-full">
                招聘中
              </span>
            </div>
            <h3 class="text-xl font-bold text-slate-800 mb-2 group-hover:text-indigo-600 transition-colors">
              {{ job.title }}
            </h3>
            <div class="flex items-center gap-3 text-sm text-slate-500 mb-3 flex-wrap">
              <span class="flex items-center gap-1.5">
                <Building2 :size="14" /> {{ job.department }}
              </span>
              <span class="flex items-center gap-1.5">
                <MapPin :size="14" /> {{ job.location }}
              </span>
            </div>
            <div class="flex items-center gap-2 text-sm mb-4 flex-wrap">
              <span class="flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg">
                <DollarSign :size="12" /> {{ job.salary_range }}
              </span>
              <span class="flex items-center gap-1.5 px-2.5 py-1 bg-purple-50 text-purple-700 rounded-lg">
                <FileText :size="12" /> {{ job.job_type }}
              </span>
            </div>
            <p v-if="job.description" class="text-sm text-slate-600 line-clamp-2 leading-relaxed">
              {{ job.description }}
            </p>
          </div>
          <div class="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
            <span class="text-xs text-slate-400">发布于 {{ job.created_at?.split('T')[0] || '' }}</span>
            <span class="flex items-center gap-1.5 text-sm font-medium text-indigo-600 group-hover:gap-2 transition-all">
              查看详情 <ArrowRight :size="16" />
            </span>
          </div>
        </div>
      </div>
    </div>

    <footer class="bg-slate-900 text-slate-400 py-8 mt-16">
      <div class="max-w-7xl mx-auto px-4 text-center text-sm">
        <p>© 2025 招聘管理系统 · Recruitment Management System</p>
      </div>
    </footer>
  </div>
</template>
