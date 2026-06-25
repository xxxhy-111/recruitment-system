<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { api } from '@/lib/api';
import AppLayout from '@/components/AppLayout.vue';
import { Briefcase, FileText, Users, Check, BarChart3, PieChart } from 'lucide-vue-next';
import * as echarts from 'echarts';
import { use } from 'echarts/core';

const loading = ref(true);
const stats = ref<any>({
  totalJobs: 0,
  totalApplications: 0,
  totalInterviews: 0,
  totalHired: 0,
});
const statusStats = ref<any[]>([]);
const departmentStats = ref<any[]>([]);
const locationStats = ref<any[]>([]);
const jobStats = ref<any[]>([]);
const dailyStats = ref<any[]>([]);

const statusChart = ref<HTMLDivElement | null>(null);
const departmentChart = ref<HTMLDivElement | null>(null);
const dailyChart = ref<HTMLDivElement | null>(null);

const statusLabels: Record<string, string> = {
  pending: '待处理',
  reviewing: '审核中',
  interview: '面试中',
  hired: '已录用',
  rejected: '已拒绝',
};

const initCharts = () => {
  if (statusChart.value && statusStats.value.length > 0) {
    const chart = echarts.init(statusChart.value);
    chart.setOption({
      tooltip: { trigger: 'item' },
      legend: {
        orient: 'vertical',
        right: 10,
        top: 'center',
        textStyle: { color: '#475569' },
      },
      series: [
        {
          type: 'pie',
          radius: ['50%', '75%'],
          center: ['40%', '50%'],
          avoidLabelOverlap: false,
          itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
          label: { show: false },
          emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' } },
          data: statusStats.value.map((s: any) => ({
            value: s.count,
            name: statusLabels[s.status] || s.status,
          })),
          color: ['#f59e0b', '#3b82f6', '#a855f7', '#10b981', '#ef4444'],
        },
      ],
    });
  }

  if (departmentChart.value && departmentStats.value.length > 0) {
    const chart = echarts.init(departmentChart.value);
    chart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { data: ['职位数', '申请数'], textStyle: { color: '#475569' } },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: {
        type: 'category',
        data: departmentStats.value.map((d: any) => d.name),
        axisLabel: { color: '#64748b' },
        axisLine: { lineStyle: { color: '#e2e8f0' } },
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: '#64748b' },
        axisLine: { lineStyle: { color: '#e2e8f0' } },
        splitLine: { lineStyle: { color: '#f1f5f9' } },
      },
      series: [
        {
          name: '职位数',
          type: 'bar',
          data: departmentStats.value.map((d: any) => d.jobs || 0),
          itemStyle: { color: '#6366f1', borderRadius: [4, 4, 0, 0] },
        },
        {
          name: '申请数',
          type: 'bar',
          data: departmentStats.value.map((d: any) => d.applications || 0),
          itemStyle: { color: '#a855f7', borderRadius: [4, 4, 0, 0] },
        },
      ],
    });
  }

  if (dailyChart.value && dailyStats.value.length > 0) {
    const chart = echarts.init(dailyChart.value);
    chart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: dailyStats.value.map((d: any) => d.date),
        axisLabel: { color: '#64748b' },
        axisLine: { lineStyle: { color: '#e2e8f0' } },
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: '#64748b' },
        axisLine: { lineStyle: { color: '#e2e8f0' } },
        splitLine: { lineStyle: { color: '#f1f5f9' } },
      },
      series: [
        {
          name: '简历数',
          type: 'line',
          smooth: true,
          data: dailyStats.value.map((d: any) => d.count),
          itemStyle: { color: '#6366f1' },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(99, 102, 241, 0.3)' },
              { offset: 1, color: 'rgba(99, 102, 241, 0.02)' },
            ]),
          },
          lineStyle: { width: 3 },
        },
      ],
    });
  }
};

onMounted(async () => {
  const res = await api.stats.get();
  if (res.success) {
    stats.value = res.stats || stats.value;
    statusStats.value = res.statusStats || [];
    departmentStats.value = res.departmentStats || [];
    locationStats.value = res.locationStats || [];
    jobStats.value = res.jobStats || [];
    dailyStats.value = res.dailyStats || [];
  }
  loading.value = false;
  setTimeout(initCharts, 100);
});
</script>

<template>
  <AppLayout>
    <div class="p-8 max-w-7xl mx-auto">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-slate-800">数据统计</h1>
        <p class="text-slate-500 mt-1">招聘数据可视化分析</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div class="flex items-center justify-between mb-4">
            <div class="w-12 h-12 bg-gradient-to-br from-indigo-100 to-indigo-50 rounded-xl flex items-center justify-center">
              <Briefcase :size="22" class="text-indigo-600" />
            </div>
          </div>
          <p class="text-3xl font-bold text-slate-800">{{ stats.totalJobs }}</p>
          <p class="text-sm text-slate-500 mt-1">招聘职位</p>
        </div>
        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div class="flex items-center justify-between mb-4">
            <div class="w-12 h-12 bg-gradient-to-br from-emerald-100 to-emerald-50 rounded-xl flex items-center justify-center">
              <FileText :size="22" class="text-emerald-600" />
            </div>
          </div>
          <p class="text-3xl font-bold text-slate-800">{{ stats.totalApplications }}</p>
          <p class="text-sm text-slate-500 mt-1">简历总数</p>
        </div>
        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div class="flex items-center justify-between mb-4">
            <div class="w-12 h-12 bg-gradient-to-br from-purple-100 to-purple-50 rounded-xl flex items-center justify-center">
              <Users :size="22" class="text-purple-600" />
            </div>
          </div>
          <p class="text-3xl font-bold text-slate-800">{{ stats.totalInterviews }}</p>
          <p class="text-sm text-slate-500 mt-1">面试安排</p>
        </div>
        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div class="flex items-center justify-between mb-4">
            <div class="w-12 h-12 bg-gradient-to-br from-amber-100 to-amber-50 rounded-xl flex items-center justify-center">
              <Check :size="22" class="text-amber-600" />
            </div>
          </div>
          <p class="text-3xl font-bold text-slate-800">{{ stats.totalHired }}</p>
          <p class="text-sm text-slate-500 mt-1">已录用</p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h2 class="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <PieChart :size="20" class="text-indigo-600" />
            申请状态分布
          </h2>
          <div ref="statusChart" class="h-80"></div>
        </div>
        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h2 class="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <BarChart3 :size="20" class="text-indigo-600" />
            部门招聘情况
          </h2>
          <div ref="departmentChart" class="h-80"></div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h2 class="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <BarChart3 :size="20" class="text-indigo-600" />
            近期投递趋势
          </h2>
          <div ref="dailyChart" class="h-80"></div>
        </div>

        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h2 class="text-lg font-semibold text-slate-800 mb-4">热门职位 TOP</h2>
          <div class="space-y-3">
            <div
              v-for="(job, idx) in jobStats.slice(0, 8)"
              :key="job.id"
              class="flex items-center gap-3 p-3 bg-slate-50 rounded-xl"
            >
              <div class="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center text-white text-sm font-bold">
                {{ idx + 1 }}
              </div>
              <div class="flex-1">
                <p class="font-medium text-slate-800 text-sm">{{ job.title }}</p>
              </div>
              <div class="text-right">
                <span class="text-lg font-bold text-indigo-600">{{ job.application_count }}</span>
                <p class="text-xs text-slate-500">申请</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AppLayout>
</template>
