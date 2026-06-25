<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '@/lib/api';
import AppLayout from '@/components/AppLayout.vue';
import {
  ArrowLeft,
  Mail,
  Phone,
  Briefcase,
  GraduationCap,
  FileText,
  CalendarDays,
  Clock,
  Plus,
  Trash2,
  Check,
  Star,
  MapPin,
} from 'lucide-vue-next';

const route = useRoute();
const router = useRouter();
const loading = ref(true);
const application = ref<any>(null);
const interviews = ref<any[]>([]);
const showInterviewModal = ref(false);
const interviewForm = ref({
  interview_type: '现场面试',
  scheduled_at: '',
  location: '',
  interviewer: '',
  notes: '',
  rating: 3,
  result: 'pending',
});

const statusLabels: Record<string, string> = {
  pending: '待处理',
  reviewing: '审核中',
  interview: '面试中',
  hired: '已录用',
  rejected: '已拒绝',
};

const resultLabels: Record<string, string> = {
  pending: '待定',
  pass: '通过',
  fail: '未通过',
};

const statusColors: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  reviewing: 'bg-blue-100 text-blue-700',
  interview: 'bg-purple-100 text-purple-700',
  hired: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700',
};

const loadDetail = async () => {
  const id = Number(route.params.id);
  const res = await api.applications.get(id);
  if (res.success) {
    application.value = res.application;
    interviews.value = res.interviews || [];
  }
  loading.value = false;
};

onMounted(loadDetail);

const updateStatus = async (newStatus: string) => {
  const res = await api.applications.update(application.value.id, { status: newStatus });
  if (res.success) {
    application.value.status = newStatus;
  }
};

const openInterviewModal = () => {
  interviewForm.value = {
    interview_type: '现场面试',
    scheduled_at: '',
    location: application.value?.job_location || '',
    interviewer: '',
    notes: '',
    rating: 3,
    result: 'pending',
  };
  showInterviewModal.value = true;
};

const addInterview = async () => {
  if (!interviewForm.value.scheduled_at) {
    alert('请选择面试时间');
    return;
  }
  const res = await api.interviews.create({
    application_id: application.value.id,
    job_id: application.value.job_id,
    ...interviewForm.value,
  });
  if (res.success) {
    showInterviewModal.value = false;
    loadDetail();
    if (application.value.status !== 'interview') {
      updateStatus('interview');
    }
  } else {
    alert(res.error || '创建失败');
  }
};

const deleteInterview = async (id: number) => {
  if (!confirm('确定删除这条面试记录吗？')) return;
  const res = await api.interviews.remove(id);
  if (res.success) {
    loadDetail();
  }
};
</script>

<template>
  <AppLayout>
    <div class="p-8 max-w-6xl mx-auto">
      <button
        @click="router.push('/admin/applications')"
        class="flex items-center gap-2 text-slate-600 hover:text-indigo-600 mb-6 transition-colors"
      >
        <ArrowLeft :size="18" />
        返回列表
      </button>

      <div v-if="loading" class="flex items-center justify-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
      </div>

      <template v-else-if="application">
        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 mb-6">
          <div class="flex items-start justify-between gap-6 mb-6">
            <div class="flex items-start gap-4">
              <div class="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-indigo-500/30">
                {{ application.applicant_name?.charAt(0) || '?' }}
              </div>
              <div>
                <h1 class="text-2xl font-bold text-slate-800">{{ application.applicant_name }}</h1>
                <div class="flex items-center gap-3 mt-2 text-slate-500 text-sm flex-wrap">
                  <span class="flex items-center gap-1.5">
                    <Mail :size="14" /> {{ application.applicant_email }}
                  </span>
                  <span v-if="application.applicant_phone" class="flex items-center gap-1.5">
                    <Phone :size="14" /> {{ application.applicant_phone }}
                  </span>
                </div>
                <div class="mt-3">
                  <span :class="['inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium', statusColors[application.status]]">
                    <Clock :size="14" />
                    {{ statusLabels[application.status] }}
                  </span>
                </div>
              </div>
            </div>

            <div class="flex flex-col gap-2">
              <button
                @click="openInterviewModal"
                class="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-xl shadow-lg shadow-indigo-500/30 hover:shadow-xl transition-all text-sm"
              >
                <Plus :size="16" />
                安排面试
              </button>
              <select
                :value="application.status"
                @change="updateStatus(($event.target as HTMLSelectElement).value)"
                class="px-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                <option value="pending">待处理</option>
                <option value="reviewing">审核中</option>
                <option value="interview">面试中</option>
                <option value="hired">已录用</option>
                <option value="rejected">已拒绝</option>
              </select>
            </div>
          </div>

          <div class="p-5 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-100 mb-6">
            <h3 class="font-semibold text-slate-800 mb-2 flex items-center gap-2">
              <Briefcase :size="18" class="text-indigo-600" />
              应聘职位
            </h3>
            <p class="text-lg font-medium text-slate-800">{{ application.job_title }}</p>
            <p class="text-sm text-slate-500 mt-1">
              {{ application.job_department }} · {{ application.job_location }}
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div v-if="application.skills">
              <h3 class="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                <Star :size="18" class="text-amber-500" />
                技能标签
              </h3>
              <div class="flex flex-wrap gap-2">
                <span
                  v-for="(skill, idx) in application.skills.split(',')"
                  :key="idx"
                  class="px-3 py-1.5 bg-slate-100 text-slate-700 text-sm rounded-lg"
                >
                  {{ skill.trim() }}
                </span>
              </div>
            </div>

            <div v-if="application.experience">
              <h3 class="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                <Briefcase :size="18" class="text-emerald-500" />
                工作经验
              </h3>
              <p class="text-slate-600">{{ application.experience }}</p>
            </div>

            <div v-if="application.education">
              <h3 class="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                <GraduationCap :size="18" class="text-blue-500" />
                教育背景
              </h3>
              <p class="text-slate-600">{{ application.education }}</p>
            </div>

            <div v-if="application.cover_letter">
              <h3 class="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                <FileText :size="18" class="text-purple-500" />
                个人简介
              </h3>
              <p class="text-slate-600">{{ application.cover_letter }}</p>
            </div>
          </div>

          <div class="mt-6 pt-6 border-t border-slate-100 text-sm text-slate-400">
            投递时间：{{ application.created_at }}
          </div>
        </div>

        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
          <h2 class="text-xl font-bold text-slate-800 mb-5 flex items-center gap-2">
            <CalendarDays :size="22" class="text-indigo-600" />
            面试记录
          </h2>

          <div v-if="interviews.length === 0" class="text-center py-12">
            <div class="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <CalendarDays :size="32" class="text-slate-400" />
            </div>
            <p class="text-slate-500 mb-4">暂无面试记录</p>
            <button
              @click="openInterviewModal"
              class="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-all text-sm"
            >
              <Plus :size="16" />
              安排第一次面试
            </button>
          </div>

          <div v-else class="space-y-4">
            <div
              v-for="(iv, idx) in interviews"
              :key="iv.id"
              class="p-5 bg-slate-50 rounded-xl border border-slate-100 relative"
            >
              <div class="flex items-start justify-between gap-4">
                <div class="flex items-start gap-4">
                  <div class="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold">
                    {{ idx + 1 }}
                  </div>
                  <div>
                    <div class="flex items-center gap-3 mb-2">
                      <h3 class="font-semibold text-slate-800">{{ iv.interview_type }}</h3>
                      <span
                        :class="[
                          'px-2 py-0.5 rounded-full text-xs font-medium',
                          iv.result === 'pass' ? 'bg-emerald-100 text-emerald-700' :
                          iv.result === 'fail' ? 'bg-red-100 text-red-700' :
                          'bg-amber-100 text-amber-700',
                        ]"
                      >
                        {{ resultLabels[iv.result] || iv.result }}
                      </span>
                    </div>
                    <div class="space-y-1 text-sm text-slate-600">
                      <p class="flex items-center gap-2">
                        <CalendarDays :size="14" class="text-slate-400" />
                        {{ iv.scheduled_at }}
                      </p>
                      <p v-if="iv.location" class="flex items-center gap-2">
                        <MapPin :size="14" class="text-slate-400" />
                        {{ iv.location }}
                      </p>
                      <p v-if="iv.interviewer" class="flex items-center gap-2">
                        <Check :size="14" class="text-slate-400" />
                        面试官：{{ iv.interviewer }}
                      </p>
                      <p v-if="iv.rating" class="flex items-center gap-2">
                        <Star :size="14" class="text-amber-400" />
                        评分：{{ iv.rating }}/5
                      </p>
                      <p v-if="iv.notes" class="mt-2 p-3 bg-white rounded-lg text-slate-600 border border-slate-100">
                        {{ iv.notes }}
                      </p>
                    </div>
                  </div>
                </div>
                <button
                  @click="deleteInterview(iv.id)"
                  class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                >
                  <Trash2 :size="16" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>

    <Teleport to="body">
      <div v-if="showInterviewModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" @click="showInterviewModal = false"></div>
        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg">
          <div class="px-6 py-4 border-b border-slate-100">
            <h2 class="text-xl font-bold text-slate-800">安排面试</h2>
          </div>
          <form @submit.prevent="addInterview" class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">面试类型</label>
              <select
                v-model="interviewForm.interview_type"
                class="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                <option value="现场面试">现场面试</option>
                <option value="电话面试">电话面试</option>
                <option value="视频面试">视频面试</option>
                <option value="终面">终面</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">面试时间</label>
              <input
                v-model="interviewForm.scheduled_at"
                type="datetime-local"
                class="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">面试地点</label>
              <input
                v-model="interviewForm.location"
                type="text"
                class="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="例如：深圳总部会议室A"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">面试官</label>
              <input
                v-model="interviewForm.interviewer"
                type="text"
                class="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="面试官姓名"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">面试备注</label>
              <textarea
                v-model="interviewForm.notes"
                rows="3"
                class="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                placeholder="面试笔记、候选人表现等..."
              ></textarea>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">评分</label>
                <select
                  v-model="interviewForm.rating"
                  class="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  <option :value="1">1 星</option>
                  <option :value="2">2 星</option>
                  <option :value="3">3 星</option>
                  <option :value="4">4 星</option>
                  <option :value="5">5 星</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">结果</label>
                <select
                  v-model="interviewForm.result"
                  class="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  <option value="pending">待定</option>
                  <option value="pass">通过</option>
                  <option value="fail">未通过</option>
                </select>
              </div>
            </div>
            <div class="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                @click="showInterviewModal = false"
                class="px-5 py-2.5 text-slate-700 font-medium rounded-xl hover:bg-slate-100 transition-all"
              >
                取消
              </button>
              <button
                type="submit"
                class="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-xl shadow-lg shadow-indigo-500/30 hover:shadow-xl transition-all"
              >
                确认安排
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </AppLayout>
</template>
