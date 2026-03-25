import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

// 自动附加 token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('yunji_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 响应拦截
api.interceptors.response.use(
  res => res.data,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('yunji_token');
      localStorage.removeItem('yunji_user');
    }
    return Promise.reject(err.response?.data || err);
  }
);

// 用户认证
export const authAPI = {
  register: data => api.post('/register', data),
  login: data => api.post('/login', data),
  me: () => api.get('/me'),
  updateMe: data => api.put('/me', data),
};

// 日记
export const journalAPI = {
  getPublic: (params) => api.get('/journals/public', { params }),
  getMy: () => api.get('/journals/my'),
  create: data => api.post('/journals', data),
  delete: id => api.delete(`/journals/${id}`),
};

// 情绪天气
export const moodAPI = {
  get: (params) => api.get('/mood', { params }),
  save: data => api.post('/mood', data),
};

// 身体数据
export const bodyAPI = {
  get: () => api.get('/body'),
  save: data => api.post('/body', data),
};

// 打卡
export const checkinAPI = {
  get: (params) => api.get('/checkins', { params }),
  checkin: data => api.post('/checkins', data),
};

// 论坛
export const postAPI = {
  getList: (params) => api.get('/posts', { params }),
  getDetail: id => api.get(`/posts/${id}`),
  create: data => api.post('/posts', data),
  like: id => api.post(`/posts/${id}/like`),
  reply: (id, data) => api.post(`/posts/${id}/replies`, data),
};

// 明信片
export const postcardAPI = {
  getAll: () => api.get('/postcards'),
  create: data => api.post('/postcards', data),
};

// 统计
export const statsAPI = {
  get: () => api.get('/stats'),
};

export default api;
