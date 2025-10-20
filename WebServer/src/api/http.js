import axios from 'axios';
import { Message } from 'element-ui';
import { BASE_URL } from '../config';

const http = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});

http.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = token;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

http.interceptors.response.use(
  (response) => {
    const res = response.data;
    if (res.code === 200) {
      return res; // 返回统一结构 { code, msg, data, timestamp }
    }
    if (res.code === 100) {
      Message.warning('登入授权失败，需要重新登入');
      localStorage.removeItem('token');
      localStorage.removeItem('userName');
      // 使用 hash 路由，确保跳转
      window.location.hash = '#/login';
      return Promise.reject(res);
    }
    Message.error(res.msg || '请求失败');
    return Promise.reject(res);
  },
  (error) => {
    Message.error(error.message || '网络错误');
    return Promise.reject(error);
  }
);

export default http;