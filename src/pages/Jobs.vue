<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { api, getUser } from '@/lib/api';
import AppLayout from '@/components/AppLayout.vue';
import {
  Briefcase,
  Plus,
  Search,
  MapPin,
  Pencil,
  Trash2,
  X,
  Building2,
  DollarSign,
  FileText,
  Check,
} from 'lucide-vue-next';

const loading = ref(true);
const jobs = ref<any[]>([]);
const searchQuery = ref('');
const statusFilter = ref('');
const showModal = ref(false);
const editingJob = ref<any>(null);
const form = ref({
  title: '',
  department: '',
  location: '',
  salary_range: '',
  job_type: '',
  description: '',
  requirements: '',
  status: 'published',
});

const user = getUser();
const canEdit = computed(() => user?.role === 'admin' || user?.role === 'hr');

const statusLabels: Record<string, string> = {
  published: '招聘中',
  archived: '已关闭',
  draft: '草稿',
};

const statusColors: Record<string, string> = {
  published: 'bg-emerald-100 text-emerald-700',
  archived: 'bg-slate-100 text-slate-600',
  draft: 'bg-amber-100 text-amber-700',
};

const filteredJobs = computed(() => {
  return jobs.value.filter((job) => {
    const matchSearch = !searchQuery.value ||
      job.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      job.department?.toLowerCase().includes(searchQuery.value.toLowerCase());
    const matchStatus = !statusFilter.value || job.status === statusFilter.value;
    return matchSearch && matchStatus;
  });
});

const loadJobs = async () => {
  const res = await api.jobs.list();
  if (res.success) {
    jobs.value = res.jobs || [];
  }
  loading.value = false;
};

onMounted(loadJobs);

const openCreate = () => {
  editingJob.value = null;
  form.value = {
    title: '',
    department: '',
    location: '',
    salary_range: '',
    job_type: '',
    description: '',
    requirements: '',
    status: 'published',
  };
  showModal.value = true;
};

const openEdit = (job: any) => {
  editingJob.value = job;
  form.value = {
    title: job.title,
    department: job.department || '',
    location: job.location || '',
    salary_range: job.salary_range || '',
    job_type: job.job_type || '',
    description: job.description || '',
    requirements: job.requirements || '',
    status: job.status,
  };
  showModal.value = true;
};

const handleSubmit = async () => {
  if (!form.value.title) {
    alert('请填写职位名称');
    return;
  }
  let res;
  if (editingJob.value) {
    res = await api.jobs.update(editingJob.value.id, form.value);
  } else {
    res = await api.jobs.create(form.value);
  }
  if (res.success) {
    showModal.value = false;
    loadJobs();
  } else {
    alert(res.error || '操作失败');
  }
};

const handleDelete = async (id: number) => {
  if (!confirm('确定要删除这个职位吗？')) return;
  const res = await api.jobs.remove(id);
  if (res.success) {
    loadJobs();
  }
};
</script>

<template>
  <AppLayout>
    <div class="p-8 max-w-7xl mx-auto">
      <div class="flex items-start justify-between mb-8">
        <div>
          <h1 class="text-3xl font-bold text-slate-800">职位管理</h1>
          <p class="text-slate-500 mt-1">管理所有招聘职位</p>
        </div>
        <button
          v-if="canEdit"
          @click="openCreate"
          class="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-xl shadow-lg shadow-indigo-500/30 hover:shadow-xl transition-all"
        >
          <Plus :size="18" />
          发布新职位
        </button>
      </div>

      <div class="bg-white rounded-2xl shadow-sm border border-slate-100">
        <div class="p-5 border-b border-slate-100 flex flex-col md:flex-row gap-4">
          <div class="relative flex-1">
            <Search :size="18" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索职位或部门..."
              class="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          <select
            v-model="statusFilter"
            class="px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            <option value="">全部状态</option>
            <option value="published">招聘中</option>
            <option value="archived">已关闭</option>
          </select>
        </div>

        <div v-if="loading" class="flex items-center justify-center py-20">
          <div class="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
        </div>

        <div v-else-if="filteredJobs.length === 0" class="py-20 text-center">
          <div class="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Briefcase :size="32" class="text-slate-400" />
          </div>
          <p class="text-slate-500">暂无职位数据</p>
        </div>

        <div v-else class="divide-y divide-slate-100">
          <div
            v-for="job in filteredJobs"
            :key="job.id"
            class="p-6 hover:bg-slate-50 transition-colors"
          >
            <div class="flex items-start justify-between gap-4">
              <div class="flex items-start gap-4 flex-1">
                <div class="w-12 h-12 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Briefcase :size="22" class="text-indigo-600" />
                </div>
                <div class="flex-1">
                  <div class="flex items-center gap-3 mb-2">
                    <h3 class="text-lg font-semibold text-slate-800">{{ job.title }}</h3>
                    <span :class="['px-2.5 py-0.5 rounded-full text-xs font-medium', statusColors[job.status]]">
                      {{ statusLabels[job.status] }}
                    </span>
                  </div>
                  <div class="flex items-center gap-4 text-sm text-slate-500 mb-2 flex-wrap">
                    <span class="flex items-center gap-1.5">
                      <Building2 :size="14" /> {{ job.department }}
                    </span>
                    <span class="flex items-center gap-1.5">
                      <MapPin :size="14" /> {{ job.location }}
                    </span>
                    <span class="flex items-center gap-1.5">
                      <DollarSign :size="14" /> {{ job.salary_range }}
                    </span>
                    <span class="flex items-center gap-1.5">
                      <FileText :size="14" /> {{ job.job_type }}
                    </span>
                  </div>
                  <p v-if="job.description" class="text-sm text-slate-600 line-clamp-2">{{ job.description }}</p>
                </div>
              </div>
              <div v-if="canEdit" class="flex items-center gap-2 flex-shrink-0">
                <button
                  @click="openEdit(job)"
                  class="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                >
                  <Pencil :size="18" />
                </button>
                <button
                  @click="handleDelete(job.id)"
                  class="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                >
                  <Trash2 :size="18" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" @click="showModal = false"></div>
        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-auto">
          <div class="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
            <h2 class="text-xl font-bold text-slate-800">{{ editingJob ? '编辑职位' : '发布新职位' }}</h2>
            <button @click="showModal = false" class="p-2 hover:bg-slate-100 rounded-lg">
              <X :size="20" class="text-slate-500" />
            </button>
          </div>

          <form @submit.prevent="handleSubmit" class="p-6 space-y-5">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">职位名称 *</label>
                <input
                  v-model="form.title"
                  type="text"
                  class="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="例如：前端开发工程师"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">部门</label>
                <input
                  v-model="form.department"
                  type="text"
                  class="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="例如：技术部"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">工作地点</label>
                <input
                  v-model="form.location"
                  type="text"
                  class="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="例如：深圳"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">薪资范围</label>
                <input
                  v-model="form.salary_range"
                  type="text"
                  class="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="例如：15-25K"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">工作类型</label>
                <input
                  v-model="form.job_type"
                  type="text"
                  class="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="例如：全职 / 实习"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">状态</label>
                <select
                  v-model="form.status"
                  class="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  <option value="published">招聘中</option>
                  <option value="archived">已关闭</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">职位描述</label>
              <textarea
                v-model="form.description"
                rows="4"
                class="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                placeholder="描述一下这个职位的主要职责..."
              ></textarea>
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">任职要求</label>
              <textarea
                v-model="form.requirements"
                rows="4"
                class="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                placeholder="列出这个职位的要求条件..."
              ></textarea>
            </div>

            <div class="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                @click="showModal = false"
                class="px-5 py-2.5 text-slate-700 font-medium rounded-xl hover:bg-slate-100 transition-all"
              >
                取消
              </button>
              <button
                type="submit"
                class="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-xl shadow-lg shadow-indigo-500/30 hover:shadow-xl transition-all"
              >
                <Check :size="18" />
                {{ editingJob ? '保存修改' : '发布职位' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </AppLayout>
</template>
