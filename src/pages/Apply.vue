<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '@/lib/api';
import {
  User,
  Mail,
  Phone,
  Briefcase,
  GraduationCap,
  FileText,
  Star,
  ArrowLeft,
  Check,
  Building2,
} from 'lucide-vue-next';

const route = useRoute();
const router = useRouter();
const loading = ref(true);
const submitting = ref(false);
const job = ref<any>(null);
const successMsg = ref('');
const form = ref({
  applicant_name: '',
  applicant_email: '',
  applicant_phone: '',
  skills: '',
  experience: '',
  education: '',
  cover_letter: '',
});

onMounted(async () => {
  const id = Number(route.params.jobId);
  const res = await api.jobs.publicList();
  if (res.success) {
    const jobs: any[] = res.jobs || [];
    job.value = jobs.find((j) => j.id === id);
  }
  loading.value = false;
});

const submit = async () => {
  if (!form.value.applicant_name || !form.value.applicant_email) {
    alert('请填写姓名和邮箱');
    return;
  }
  submitting.value = true;
  const res = await api.applications.create({
    job_id: Number(route.params.jobId),
    ...form.value,
  });
  submitting.value = false;
  if (res.success) {
    successMsg.value = res.message || '投递成功！';
  } else {
    alert(res.error || '投递失败，请重试');
  }
};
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

    <div class="max-w-3xl mx-auto px-4 py-8">
      <button
        @click="router.back()"
        class="flex items-center gap-2 text-slate-600 hover:text-indigo-600 mb-6 transition-colors"
      >
        <ArrowLeft :size="18" />
        返回
      </button>

      <div v-if="loading" class="flex items-center justify-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
      </div>

      <template v-else-if="successMsg">
        <div class="bg-white rounded-3xl shadow-sm border border-slate-100 p-12 text-center">
          <div class="w-24 h-24 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-emerald-500/30">
            <Check :size="48" class="text-white" />
          </div>
          <h1 class="text-3xl font-bold text-slate-800 mb-3">投递成功！</h1>
          <p class="text-slate-600 mb-8">{{ successMsg }}<br />HR 会尽快查看您的简历并与您联系</p>
          <div class="flex items-center justify-center gap-3">
            <button
              @click="router.push('/jobs')"
              class="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-xl shadow-lg shadow-indigo-500/30 hover:shadow-xl transition-all"
            >
              浏览更多职位
            </button>
          </div>
        </div>
      </template>

      <template v-else-if="job">
        <div class="bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-700 rounded-3xl p-8 text-white mb-6 shadow-xl">
          <h1 class="text-2xl font-bold mb-2">投递简历</h1>
          <p class="text-indigo-100 mb-5">应聘职位: {{ job.title }}</p>
          <div class="flex items-center gap-4 text-sm text-indigo-100">
            <span>{{ job.department }}</span>
            <span>·</span>
            <span>{{ job.location }}</span>
            <span>·</span>
            <span>{{ job.salary_range }}</span>
          </div>
        </div>

        <form @submit.prevent="submit" class="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label class="block text-sm font-semibold text-slate-700 mb-2">
                <User :size="14" class="inline mr-1.5" />
                姓名 *
              </label>
              <input
                v-model="form.applicant_name"
                type="text"
                required
                class="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                placeholder="请输入您的姓名"
              />
            </div>
            <div>
              <label class="block text-sm font-semibold text-slate-700 mb-2">
                <Mail :size="14" class="inline mr-1.5" />
                邮箱 *
              </label>
              <input
                v-model="form.applicant_email"
                type="email"
                required
                class="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                placeholder="your@email.com"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2">
              <Phone :size="14" class="inline mr-1.5" />
              手机号
            </label>
            <input
              v-model="form.applicant_phone"
              type="tel"
              class="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              placeholder="例如：13800138000"
            />
          </div>

          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2">
              <Star :size="14" class="inline mr-1.5" />
              技能标签
            </label>
            <input
              v-model="form.skills"
              type="text"
              class="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              placeholder="例如：Vue, JavaScript, Node.js, MySQL (用逗号分隔)"
            />
          </div>

          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2">
              <Briefcase :size="14" class="inline mr-1.5" />
              工作经验
            </label>
            <textarea
              v-model="form.experience"
              rows="3"
              class="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
              placeholder="简单描述您的工作经验..."
            ></textarea>
          </div>

          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2">
              <GraduationCap :size="14" class="inline mr-1.5" />
              教育背景
            </label>
            <textarea
              v-model="form.education"
              rows="2"
              class="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
              placeholder="例如：本科 - 计算机科学与技术 - XX大学"
            ></textarea>
          </div>

          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2">
              <FileText :size="14" class="inline mr-1.5" />
              个人简介
            </label>
            <textarea
              v-model="form.cover_letter"
              rows="4"
              class="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
              placeholder="向 HR 介绍一下自己，为什么您是这个职位的合适人选..."
            ></textarea>
          </div>

          <div class="pt-4 border-t border-slate-100">
            <button
              type="submit"
              :disabled="submitting"
              class="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:scale-[1.02] transition-all disabled:opacity-50 disabled:scale-100"
            >
              {{ submitting ? '提交中...' : '确认投递' }}
            </button>
          </div>
        </form>
      </template>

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
