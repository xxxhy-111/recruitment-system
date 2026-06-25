const API_BASE = '/api';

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
    return {
      success: false,
      error: '网络请求失败，请检查服务器是否运行',
    };
  }
};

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
