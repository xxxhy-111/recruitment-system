import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import Login from '@/pages/Login.vue';
import Dashboard from '@/pages/Dashboard.vue';
import Jobs from '@/pages/Jobs.vue';
import JobDetail from '@/pages/JobDetail.vue';
import Applications from '@/pages/Applications.vue';
import ApplicationDetail from '@/pages/ApplicationDetail.vue';
import Interviews from '@/pages/Interviews.vue';
import Stats from '@/pages/Stats.vue';
import PublicJobs from '@/pages/PublicJobs.vue';
import Apply from '@/pages/Apply.vue';
import LlmChat from '@/pages/LlmChat.vue';
import LlmKnowledge from '@/pages/LlmKnowledge.vue';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/dashboard',
  },
  {
    path: '/login',
    name: 'login',
    component: Login,
  },
  {
    path: '/jobs',
    name: 'jobs-public',
    component: PublicJobs,
  },
  {
    path: '/jobs/:id',
    name: 'job-detail-public',
    component: JobDetail,
  },
  {
    path: '/apply/:jobId',
    name: 'apply',
    component: Apply,
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: Dashboard,
    meta: { requiresAuth: true },
  },
  {
    path: '/admin/jobs',
    name: 'admin-jobs',
    component: Jobs,
    meta: { requiresAuth: true },
  },
  {
    path: '/admin/applications',
    name: 'admin-applications',
    component: Applications,
    meta: { requiresAuth: true },
  },
  {
    path: '/admin/applications/:id',
    name: 'admin-application-detail',
    component: ApplicationDetail,
    meta: { requiresAuth: true },
  },
  {
    path: '/admin/interviews',
    name: 'admin-interviews',
    component: Interviews,
    meta: { requiresAuth: true },
  },
  {
    path: '/admin/stats',
    name: 'admin-stats',
    component: Stats,
    meta: { requiresAuth: true },
  },
  {
    path: '/llm/chat',
    name: 'llm-chat',
    component: LlmChat,
    meta: { requiresAuth: true },
  },
  {
    path: '/llm/knowledge',
    name: 'llm-knowledge',
    component: LlmKnowledge,
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHistory('/recruitment-system/'),
  routes,
});

router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('auth_token');
  if (to.meta.requiresAuth && !token) {
    next({ path: '/login', query: { redirect: to.fullPath } });
  } else {
    next();
  }
});

export default router;
