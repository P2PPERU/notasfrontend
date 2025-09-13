// lib/api.ts
import axios from 'axios';
import { toast } from 'react-hot-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token
api.interceptors.request.use(
  (config) => {
    // Solo agregar token si existe y no es una ruta de auth
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token && !config.url?.includes('/auth/')) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Solo redirigir a login si es 401 Y no estamos ya en login
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      
      // No redirigir si ya estamos en login o register
      if (!currentPath.includes('/login') && !currentPath.includes('/register')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        
        // Solo mostrar toast si realmente expiró la sesión
        if (error.response?.data?.error === 'Token expired' || 
            error.response?.data?.error === 'Invalid token') {
          toast.error('Sesión expirada. Por favor inicia sesión nuevamente.');
          window.location.href = '/login';
        }
      }
    } else if (error.response?.status === 403) {
      toast.error('No tienes permisos para realizar esta acción');
    } else if (error.response?.status === 500) {
      toast.error('Error del servidor. Intenta más tarde.');
    }
    
    return Promise.reject(error);
  }
);

export default api;

// Auth services
export const authService = {
  login: async (emailOrUsername: string, password: string) => {
    const response = await api.post('/auth/login', { emailOrUsername, password });
    return response.data;
  },
  
  register: async (email: string, username: string, password: string) => {
    const response = await api.post('/auth/register', { email, username, password });
    return response.data;
  },
  
  refreshToken: async () => {
    const response = await api.post('/auth/refresh');
    return response.data;
  },
};

// Player services
export const playerService = {
  create: async (data: any) => {
    const response = await api.post('/players', data);
    return response.data;
  },
  
  getAll: async (params?: any) => {
    const response = await api.get('/players', { params });
    return response.data;
  },
  
  getById: async (id: string) => {
    const response = await api.get(`/players/${id}`);
    return response.data;
  },
  
  update: async (id: string, data: any) => {
    const response = await api.patch(`/players/${id}`, data);
    return response.data;
  },
  
  delete: async (id: string) => {
    const response = await api.delete(`/players/${id}`);
    return response.data;
  },
  
  search: async (query: string) => {
    const response = await api.get('/players/search', { params: { q: query } });
    return response.data;
  },
};

// Note services
export const noteService = {
  create: async (data: any) => {
    const response = await api.post('/notes', data);
    return response.data;
  },
  
  getByPlayer: async (playerId: string, params?: any) => {
    const response = await api.get(`/notes/player/${playerId}`, { params });
    return response.data;
  },
  
  getRecent: async (limit?: number) => {
    const response = await api.get('/notes/recent', { params: { limit } });
    return response.data;
  },
  
  update: async (id: string, data: any) => {
    const response = await api.patch(`/notes/${id}`, data);
    return response.data;
  },
  
  delete: async (id: string) => {
    const response = await api.delete(`/notes/${id}`);
    return response.data;
  },
  
  toggleConfirmation: async (id: string, confirmed: boolean) => {
    const response = await api.post(`/notes/${id}/confirm`, { confirmed });
    return response.data;
  },
};

// Group services  
export const groupService = {
  create: async (data: any) => {
    const response = await api.post('/groups', data);
    return response.data;
  },
  
  join: async (inviteCode: string) => {
    const response = await api.post('/groups/join', { inviteCode });
    return response.data;
  },
  
  getMyGroups: async () => {
    const response = await api.get('/groups');
    return response.data;
  },
  
  getById: async (id: string) => {
    const response = await api.get(`/groups/${id}`);
    return response.data;
  },
  
  getGroupNotes: async (id: string, params?: any) => {
    const response = await api.get(`/groups/${id}/notes`, { params });
    return response.data;
  },
  
  leave: async (id: string) => {
    const response = await api.delete(`/groups/${id}/leave`);
    return response.data;
  }
};