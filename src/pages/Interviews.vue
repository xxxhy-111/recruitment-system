<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { api } from '@/lib/api';
import AppLayout from '@/components/AppLayout.vue';
import { CalendarDays, Search, MapPin, Star, Check } from 'lucide-vue-next';

const loading = ref(true);
const interviews = ref<any[]>([]);
const searchQuery = ref('');

const resultLabels: Record<string, string> = {
  pending: '待定',
  pass: '通过',
  fail: '未通过',
};

const resultColors: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  pass: 'bg-emerald-100 text-emerald-700',
  fail: 'bg-red-100 text-red-700',
};

const filteredInterviews = computed(() => {
  if (!searchQuery.value) return interviews.value;
  return interviews.value.filter((iv) =>
    iv.applicant_name?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    iv.job_title?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    iv.interviewer?.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
});

const sortedInterviews = computed(() => {
  return [...filteredInterviews.value].sort((a, b) => {
    return new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime();
  });
});

onMounted(async () => {
  const res = await api.interviews.list();
  if (res.success) {
    interviews.value = res.interviews || [];
  }
  loading.value = false;
});
</script>

<template>
  <AppLayout>
    <div class="p-8 max-w-7xl mx-auto">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-slate-800">面试安排</h1>
        <p class="text-slate-500 mt-1">管理所有面试记录</p>
      </div>

      <div class="bg-white rounded-2xl shadow-sm border border-slate-100">
        <div class="p-5 border-b border-slate-100">
          <div class="relative max-w-md">
            <Search :size="18" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索候选人、职位或面试官..."
              class="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
        </div>

        <div v-if="loading" class="flex items-center justify-center py-20">
          <div class="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
        </div>

        <div v-else-if="sortedInterviews.length === 0" class="py-20 text-center">
          <div class="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <CalendarDays :size="32" class="text-slate-400" />
          </div>
          <p class="text-slate-500">暂无面试记录</p>
        </div>

        <div v-else class="divide-y divide-slate-100">
          <div
            v-for="(iv, idx) in sortedInterviews"
            :key="iv.id"
            class="p-6 hover:bg-slate-50 transition-colors"
          >
            <div class="flex items-start gap-4">
              <div class="w-12 h-12 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <span class="text-purple-600 font-bold">{{ idx + 1 }}</span>
              </div>
              <div class="flex-1">
                <div class="flex items-center gap-3 mb-2 flex-wrap">
                  <h3 class="text-lg font-semibold text-slate-800">{{ iv.applicant_name }}</h3>
                  <span class="text-slate-500">·</span>
                  <span class="text-slate-600">{{ iv.job_title }}</span>
                  <span
                    :class="['ml-auto px-3 py-1 rounded-full text-xs font-medium', resultColors[iv.result]]"
                  >
                    {{ resultLabels[iv.result] || iv.result }}
                  </span>
                </div>
                <div class="flex items-center gap-4 text-sm text-slate-500 flex-wrap">
                  <span class="flex items-center gap-1.5">
                    <CalendarDays :size="14" /> {{ iv.scheduled_at }}
                  </span>
                  <span v-if="iv.location" class="flex items-center gap-1.5">
                    <MapPin :size="14" /> {{ iv.location }}
                  </span>
                  <span v-if="iv.interview_type">{{ iv.interview_type }}</span>
                  <span v-if="iv.interviewer">面试官: {{ iv.interviewer }}</span>
                  <span v-if="iv.rating" class="flex items-center gap-1.5">
                    <Star :size="14" class="text-amber-400" /> {{ iv.rating }}/5
                  </span>
                </div>
                <p v-if="iv.notes" class="mt-3 text-sm text-slate-600 bg-slate-50 p-3 rounded-lg">
                  {{ iv.notes }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AppLayout>
</template>
