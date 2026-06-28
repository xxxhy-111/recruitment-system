const API_BASE = '/api';
const DEMO_MODE = true;

const mockData = {
  user: { id: 1, username: 'admin', role: 'admin', name: '演示管理员' },
  token: 'demo-token',
  jobs: [
    { id: 1, title: '高级前端开发工程师', department: '技术部', location: '深圳', salary: '20-30K', type: '全职', status: 'open', description: '负责公司核心产品前端开发', requirements: '3年以上前端经验', created_at: '2024-01-15', applicant_count: 12 },
    { id: 2, title: 'Java后端开发工程师', department: '技术部', location: '深圳', salary: '18-25K', type: '全职', status: 'open', description: '负责后端服务开发与维护', requirements: '2年以上Java经验', created_at: '2024-01-20', applicant_count: 8 },
    { id: 3, title: '产品经理', department: '产品部', location: '北京', salary: '15-25K', type: '全职', status: 'open', description: '负责产品规划与需求分析', requirements: '2年以上产品经验', created_at: '2024-02-01', applicant_count: 15 },
    { id: 4, title: 'UI设计师', department: '设计部', location: '上海', salary: '12-20K', type: '全职', status: 'closed', description: '负责产品界面设计', requirements: '1年以上设计经验', created_at: '2024-01-10', applicant_count: 20 },
    { id: 5, title: '软件测试工程师', department: '技术部', location: '深圳', salary: '10-15K', type: '全职', status: 'open', description: '负责产品质量保证', requirements: '1年以上测试经验', created_at: '2024-02-10', applicant_count: 6 },
  ],
  applications: [
    { id: 1, job_id: 1, job_title: '高级前端开发工程师', applicant_name: '张三', email: 'zhangsan@example.com', phone: '13800138001', status: 'pending', created_at: '2024-02-15' },
    { id: 2, job_id: 1, job_title: '高级前端开发工程师', applicant_name: '李四', email: 'lisi@example.com', phone: '13800138002', status: 'interview', created_at: '2024-02-16' },
    { id: 3, job_id: 2, job_title: 'Java后端开发工程师', applicant_name: '王五', email: 'wangwu@example.com', phone: '13800138003', status: 'accepted', created_at: '2024-02-17' },
    { id: 4, job_id: 3, job_title: '产品经理', applicant_name: '赵六', email: 'zhaoliu@example.com', phone: '13800138004', status: 'rejected', created_at: '2024-02-18' },
  ],
  interviews: [
    { id: 1, application_id: 2, applicant_name: '李四', job_title: '高级前端开发工程师', interviewer: '技术主管', date: '2024-02-20', time: '14:00', status: 'scheduled', type: '技术面', location: '会议室A', notes: '' },
    { id: 2, application_id: 3, applicant_name: '王五', job_title: 'Java后端开发工程师', interviewer: '技术总监', date: '2024-02-22', time: '10:00', status: 'completed', type: '技术面', location: '会议室B', notes: '技术能力强，基础扎实' },
  ],
  stats: {
    total_jobs: 5,
    total_applications: 48,
    total_interviews: 12,
    acceptance_rate: 25,
    applications_by_department: [
      { name: '技术部', value: 30 },
      { name: '产品部', value: 10 },
      { name: '设计部', value: 8 },
    ],
    applications_by_status: [
      { name: '待处理', value: 20 },
      { name: '面试中', value: 15 },
      { name: '已录用', value: 8 },
      { name: '已拒绝', value: 5 },
    ],
    interview_pass_rate: [65, 70, 60, 75, 80, 72],
    months: ['1月', '2月', '3月', '4月', '5月', '6月'],
  },
  departments: ['技术部', '产品部', '设计部', '运营部', '市场部'],
};

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  [key: string]: any;
}

const getToken = (): string | null => {
  return localStorage.getItem('auth_token');
};

export const setToken = (token: string): void => {
  localStorage.setItem('auth_token', token);
};

export const clearToken = (): void => {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('auth_user');
};

export const setUser = (user: any): void => {
  localStorage.setItem('auth_user', JSON.stringify(user));
};

export const getUser = (): any => {
  const userStr = localStorage.getItem('auth_user');
  return userStr ? JSON.parse(userStr) : null;
};

export const apiRequest = async (
  endpoint: string,
  options: RequestInit = {},
): Promise<ApiResponse> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });
    const data = await response.json();
    return data;
  } catch (error) {
    if (DEMO_MODE) {
      return getMockResponse(endpoint, options);
    }
    return {
      success: false,
      error: '网络请求失败，请检查服务器是否运行',
    };
  }
};

function getMockResponse(endpoint: string, options: RequestInit = {}): ApiResponse {
  const method = options.method || 'GET';
  const body = options.body ? JSON.parse(options.body as string) : {};

  if (endpoint.includes('/auth/login')) {
    return { success: true, token: mockData.token, user: mockData.user };
  }
  if (endpoint.includes('/auth/register')) {
    return { success: true, message: '注册成功' };
  }
  if (endpoint.includes('/auth/me')) {
    return { success: true, user: mockData.user };
  }
  if (endpoint.includes('/auth/logout')) {
    return { success: true };
  }

  if (endpoint.includes('/jobs/public')) {
    return { success: true, data: mockData.jobs.filter(j => j.status === 'open'), total: mockData.jobs.filter(j => j.status === 'open').length };
  }
  if (endpoint.match(/\/jobs\/\d+$/)) {
    const id = parseInt(endpoint.split('/').pop() || '1');
    const job = mockData.jobs.find(j => j.id === id) || mockData.jobs[0];
    return { success: true, data: job };
  }
  if (endpoint.includes('/jobs/filters')) {
    return { success: true, departments: mockData.departments };
  }
  if (endpoint.includes('/jobs') && method === 'GET') {
    return { success: true, data: mockData.jobs, total: mockData.jobs.length };
  }
  if (endpoint.includes('/jobs') && method === 'POST') {
    return { success: true, data: { ...body, id: Date.now() } };
  }
  if (endpoint.includes('/jobs') && method === 'PUT') {
    return { success: true, data: body };
  }
  if (endpoint.includes('/jobs') && method === 'DELETE') {
    return { success: true };
  }

  if (endpoint.match(/\/applications\/\d+$/)) {
    const id = parseInt(endpoint.split('/').pop() || '1');
    const app = mockData.applications.find(a => a.id === id) || mockData.applications[0];
    return { success: true, data: app };
  }
  if (endpoint.includes('/applications') && method === 'GET') {
    return { success: true, data: mockData.applications, total: mockData.applications.length };
  }
  if (endpoint.includes('/applications') && method === 'POST') {
    return { success: true, message: '投递成功' };
  }
  if (endpoint.includes('/applications') && method === 'PUT') {
    return { success: true, data: body };
  }
  if (endpoint.includes('/applications') && method === 'DELETE') {
    return { success: true };
  }

  if (endpoint.includes('/interviews') && method === 'GET') {
    return { success: true, data: mockData.interviews, total: mockData.interviews.length };
  }
  if (endpoint.includes('/interviews') && (method === 'POST' || method === 'PUT')) {
    return { success: true, data: body };
  }
  if (endpoint.includes('/interviews') && method === 'DELETE') {
    return { success: true };
  }

    if (endpoint.includes('/stats/dashboard')) {
    return {
      success: true,
      summary: {
        publishedJobs: mockData.stats.total_jobs,
        totalApplications: mockData.stats.total_applications,
        pendingApplications: mockData.stats.applications_by_status.find((s: any) => s.name === '待处理')?.value || 0,
        totalInterviews: mockData.stats.total_interviews,
      },
      recentJobs: mockData.jobs.slice(0, 3),
      recentApplications: mockData.applications.slice(0, 5),
      upcomingInterviews: mockData.interviews.filter((i: any) => i.status === 'scheduled').slice(0, 3),
    };
  }
  if (endpoint.includes('/stats')) {
    return { success: true, data: mockData.stats };
  }

  return { success: false, error: '未知接口' };
}

export const api = {
  auth: {
    login: (username: string, password: string) =>
      apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      }),
    register: (data: any) =>
      apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    logout: () => apiRequest('/auth/logout', { method: 'POST' }),
    me: () => apiRequest('/auth/me'),
  },
  jobs: {
    list: (params: any = {}) => {
      const query = new URLSearchParams(params).toString();
      return apiRequest(`/jobs${query ? `?${query}` : ''}`);
    },
    publicList: (params: any = {}) => {
      const query = new URLSearchParams(params).toString();
      return apiRequest(`/jobs/public${query ? `?${query}` : ''}`);
    },
    get: (id: number) => apiRequest(`/jobs/${id}`),
    create: (data: any) =>
      apiRequest('/jobs', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: number, data: any) =>
      apiRequest(`/jobs/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    remove: (id: number) =>
      apiRequest(`/jobs/${id}`, { method: 'DELETE' }),
    filters: () => apiRequest('/jobs/filters/departments'),
  },
  applications: {
    list: (params: any = {}) => {
      const query = new URLSearchParams(params).toString();
      return apiRequest(`/applications${query ? `?${query}` : ''}`);
    },
    get: (id: number) => apiRequest(`/applications/${id}`),
    create: (data: any) =>
      apiRequest('/applications', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: number, data: any) =>
      apiRequest(`/applications/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    remove: (id: number) =>
      apiRequest(`/applications/${id}`, { method: 'DELETE' }),
  },
  interviews: {
    list: (params: any = {}) => {
      const query = new URLSearchParams(params).toString();
      return apiRequest(`/interviews${query ? `?${query}` : ''}`);
    },
    create: (data: any) =>
      apiRequest('/interviews', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: number, data: any) =>
      apiRequest(`/interviews/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    remove: (id: number) =>
      apiRequest(`/interviews/${id}`, { method: 'DELETE' }),
  },
  stats: {
    get: () => apiRequest('/stats'),
    dashboard: () => apiRequest('/stats/dashboard'),
  },
};
