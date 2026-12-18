import axios from 'axios';
import type {
  AdminAnalytics,
  AuthResponse,
  CitizenStats,
  Complaint,
  NotificationItem,
  PageResponse,
  PublicTrackResult,
  StaffMember,
  StaffStats,
  UserProfile,
} from '../types';

export const API_BASE_URL =
  import.meta.env.VITE_API_URL ??
  (window.location.port === '5173'
    ? ''
    : `${window.location.protocol}//${window.location.hostname}:8080`);

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('gps_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const currentPath = window.location.pathname;
      if (!currentPath.includes('login') && !currentPath.includes('register') && currentPath !== '/') {
        localStorage.removeItem('gps_token');
        localStorage.removeItem('gps_user');
      }
    }
    return Promise.reject(err);
  }
);

export function resolveFileUrl(relativeUrl: string): string {
  if (!relativeUrl) return '';
  if (relativeUrl.startsWith('http://') || relativeUrl.startsWith('https://')) {
    return relativeUrl;
  }
  return `${API_BASE_URL}${relativeUrl}`;
}

export function extractErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response || error.code === 'ERR_NETWORK') {
      const target = API_BASE_URL || `${window.location.origin}/api`;
      return `Cannot connect to backend server (${target}). Please start the Spring Boot backend (runbat\\run-backend.bat) and verify MySQL is running.`;
    }
    const data = error.response?.data as
      | { message?: string; validationErrors?: Record<string, string> }
      | undefined;
    if (data?.validationErrors) {
      const first = Object.values(data.validationErrors)[0];
      if (first) return first;
    }
    if (data?.message) return data.message;
    if (error.message) return error.message;
  }
  return 'An unexpected error occurred. Please try again.';
}

// ============================================================================
// AUTH API
// ============================================================================
export const authApi = {
  registerCitizen: async (payload: {
    fullName: string;
    mobileNumber: string;
    email: string;
    villageName: string;
    address: string;
    wardNumber?: string;
    password: string;
    confirmPassword: string;
  }) => {
    const { data } = await api.post<AuthResponse>('/api/auth/register', payload);
    return data;
  },

  login: async (payload: { identifier: string; password: string; expectedRole?: string }) => {
    const { data } = await api.post<AuthResponse>('/api/auth/login', payload);
    return data;
  },

  me: async () => {
    const { data } = await api.get<UserProfile>('/api/auth/me');
    return data;
  },
};

// ============================================================================
// PUBLIC API
// ============================================================================
export interface GeocodeResult {
  displayName: string;
  latitude: number;
  longitude: number;
  pincode: string | null;
  villageOrArea: string | null;
  taluk: string | null;
  district: string | null;
  state: string | null;
  postOffices: string[];
}

export const publicApi = {
  trackComplaint: async (complaintCode: string) => {
    const { data } = await api.get<PublicTrackResult>(
      `/api/public/track/${encodeURIComponent(complaintCode.trim())}`
    );
    return data;
  },
  getSummaryStats: async () => {
    const { data } = await api.get<{
      totalComplaints: number;
      resolvedComplaints: number;
      inProgressComplaints: number;
    }>('/api/public/stats');
    return data;
  },
  geocode: async (query: string) => {
    const { data } = await api.get<GeocodeResult[]>('/api/public/geocode', {
      params: { query },
    });
    return data;
  },
  reverseGeocode: async (lat: number, lon: number) => {
    const { data } = await api.get<GeocodeResult>('/api/public/reverse-geocode', {
      params: { lat, lon },
    });
    return data;
  },
};

// ============================================================================
// CITIZEN API
// ============================================================================
export const citizenApi = {
  getStats: async () => {
    const { data } = await api.get<CitizenStats>('/api/citizen/stats');
    return data;
  },

  getComplaints: async (params: {
    search?: string;
    status?: string;
    category?: string;
    page?: number;
    size?: number;
  }) => {
    const { data } = await api.get<PageResponse<Complaint>>('/api/citizen/complaints', { params });
    return data;
  },

  getComplaintById: async (id: number) => {
    const { data } = await api.get<Complaint>(`/api/citizen/complaints/${id}`);
    return data;
  },

  submitComplaint: async (formData: FormData) => {
    const { data } = await api.post<Complaint>('/api/citizen/complaints', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
};

// ============================================================================
// ADMIN API
// ============================================================================
export const adminApi = {
  getAnalytics: async () => {
    const { data } = await api.get<AdminAnalytics>('/api/admin/analytics');
    return data;
  },

  getComplaints: async (params: {
    search?: string;
    category?: string;
    village?: string;
    status?: string;
    fromDate?: string;
    toDate?: string;
    page?: number;
    size?: number;
  }) => {
    const { data } = await api.get<PageResponse<Complaint>>('/api/admin/complaints', { params });
    return data;
  },

  getComplaintById: async (id: number) => {
    const { data } = await api.get<Complaint>(`/api/admin/complaints/${id}`);
    return data;
  },

  assignComplaint: async (id: number, payload: { staffId: number; remarks?: string }) => {
    const { data } = await api.post<Complaint>(`/api/admin/complaints/${id}/assign`, payload);
    return data;
  },

  updateStatus: async (id: number, payload: { status: string; remarks?: string }) => {
    const { data } = await api.patch<Complaint>(`/api/admin/complaints/${id}/status`, payload);
    return data;
  },

  getStaff: async () => {
    const { data } = await api.get<StaffMember[]>('/api/admin/staff');
    return data;
  },

  createStaff: async (payload: {
    fullName: string;
    email: string;
    mobileNumber: string;
    employeeCode: string;
    department: string;
    designation: string;
    assignedVillage?: string;
    password: string;
  }) => {
    const { data } = await api.post<StaffMember>('/api/admin/staff', payload);
    return data;
  },

  updateStaff: async (
    id: number,
    payload: {
      fullName: string;
      email: string;
      mobileNumber: string;
      department: string;
      designation: string;
      assignedVillage?: string;
      available?: boolean;
      active?: boolean;
      newPassword?: string;
    }
  ) => {
    const { data } = await api.put<StaffMember>(`/api/admin/staff/${id}`, payload);
    return data;
  },

  deleteStaff: async (id: number) => {
    const { data } = await api.delete<{ message: string }>(`/api/admin/staff/${id}`);
    return data;
  },
};

// ============================================================================
// STAFF API
// ============================================================================
export const staffApi = {
  getStats: async () => {
    const { data } = await api.get<StaffStats>('/api/staff/stats');
    return data;
  },

  getAssignedComplaints: async (params?: { status?: string; search?: string }) => {
    const { data } = await api.get<Complaint[]>('/api/staff/complaints', { params });
    return data;
  },

  getComplaintById: async (id: number) => {
    const { data } = await api.get<Complaint>(`/api/staff/complaints/${id}`);
    return data;
  },

  updateWorkProgress: async (id: number, formData: FormData) => {
    const { data } = await api.post<Complaint>(`/api/staff/complaints/${id}/work`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
};

// ============================================================================
// NOTIFICATIONS API
// ============================================================================
export const notificationApi = {
  list: async () => {
    const { data } = await api.get<NotificationItem[]>('/api/notifications');
    return data;
  },
  unreadCount: async () => {
    const { data } = await api.get<{ unreadCount: number }>('/api/notifications/unread-count');
    return data.unreadCount;
  },
  markAsRead: async (id: number) => {
    const { data } = await api.patch<NotificationItem>(`/api/notifications/${id}/read`);
    return data;
  },
  markAllRead: async () => {
    await api.patch('/api/notifications/read-all');
  },
};

export default api;
