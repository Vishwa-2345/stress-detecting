// API configuration for the frontend
const API_BASE_URL = 'http://localhost:8000/api/v1';

// API endpoints
export const API_ENDPOINTS = {
  // Authentication
  LOGIN: `${API_BASE_URL}/auth/login`,
  REGISTER: `${API_BASE_URL}/auth/register`,
  REFRESH: `${API_BASE_URL}/auth/refresh`,
  
  // Users
  USERS: `${API_BASE_URL}/users`,
  USER_PROFILE: `${API_BASE_URL}/users/profile`,
  
  // Stress Data
  STRESS_DATA: `${API_BASE_URL}/stress`,
  STRESS_SUBMIT: `${API_BASE_URL}/stress/submit`,
  STRESS_HISTORY: `${API_BASE_URL}/stress/history`,
  
  // Dashboard
  ADMIN_DASHBOARD: `${API_BASE_URL}/dashboard/admin`,
  STUDENT_DASHBOARD: `${API_BASE_URL}/dashboard/student`,
  STAFF_DASHBOARD: `${API_BASE_URL}/dashboard/staff`,
  
  // Requests (NEW)
  REQUESTS: `${API_BASE_URL}/requests`,
  REQUEST_CREATE: `${API_BASE_URL}/requests`,
  REQUEST_BY_ID: (id: number) => `${API_BASE_URL}/requests/${id}`,
  REQUEST_UPDATE_STATUS: (id: number) => `${API_BASE_URL}/requests/${id}/status`,
  REQUEST_ASSIGN: (id: number) => `${API_BASE_URL}/requests/${id}/assign`,
  
  // Counselling
  COUNSELLING_REQUESTS: `${API_BASE_URL}/counselling/admin`,
  COUNSELLING_CREATE: `${API_BASE_URL}/counselling/request`,
  COUNSELLING_MY_REQUESTS: `${API_BASE_URL}/counselling/request/my-requests`,
  COUNSELLING_UPDATE_STATUS: (id: string) => `${API_BASE_URL}/counselling/admin/${id}/status`,
  COUNSELLING_STATS: `${API_BASE_URL}/counselling/stats`,
  
  // Messages
  MESSAGES_ANONYMOUS: `${API_BASE_URL}/messages/anonymous`,
  MESSAGES_ADMIN: `${API_BASE_URL}/messages/admin`,
  MESSAGES_UPDATE_STATUS: (id: string) => `${API_BASE_URL}/messages/admin/${id}/status`,
  
  // Stress Analysis with Firebase (NEW)
  STRESS_ANALYZE_IMAGE: `${API_BASE_URL}/stress-analysis/analyze-image`,
  STRESS_MANUAL_ENTRY: `${API_BASE_URL}/stress-analysis/manual-entry`,
  STRESS_ANALYTICS: `${API_BASE_URL}/stress-analysis/analytics`,
  
  // Firebase-powered endpoints
  FIREBASE_USER_HISTORY: (userId: string) => `${API_BASE_URL}/stress-analysis/firebase/user-history/${userId}`,
  FIREBASE_STAFF_ANALYTICS: `${API_BASE_URL}/stress-analysis/firebase/staff-analytics`,
  FIREBASE_ADMIN_DASHBOARD: `${API_BASE_URL}/stress-analysis/firebase/admin-dashboard`,
  FIREBASE_REAL_TIME_MONITORING: `${API_BASE_URL}/stress-analysis/firebase/real-time-monitoring`,
  REQUEST_COMMENTS: (id: number) => `${API_BASE_URL}/requests/${id}/comments`,
  REQUEST_SUMMARY: `${API_BASE_URL}/requests/summary`,
  MY_REQUESTS: `${API_BASE_URL}/requests/my-requests`,
};

// Request types for the frontend
export const REQUEST_TYPES = {
  RESOURCE_REQUEST: 'resource_request',
  LEAVE_REQUEST: 'leave_request',
  IT_SUPPORT: 'it_support',
  FACILITY_ISSUE: 'facility_issue',
  OTHER: 'other'
};

// Request statuses
export const REQUEST_STATUSES = {
  PENDING: 'pending',
  IN_REVIEW: 'in_review',
  APPROVED: 'approved',
  REJECTED: 'rejected'
};

// Priority levels
export const PRIORITY_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent'
};

// HTTP headers helper
export const getAuthHeaders = (token: string) => ({
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json',
});

// API helper functions
export const apiHelpers = {
  // Create a new request
  createRequest: async (requestData: any, token: string) => {
    const response = await fetch(API_ENDPOINTS.REQUEST_CREATE, {
      method: 'POST',
      headers: getAuthHeaders(token),
      body: JSON.stringify(requestData),
    });
    return response.json();
  },

  // Get all requests (admin only)
  getAllRequests: async (token: string, filters?: any) => {
    let url = API_ENDPOINTS.REQUESTS;
    if (filters) {
      const params = new URLSearchParams(filters);
      url += `?${params}`;
    }
    
    const response = await fetch(url, {
      headers: getAuthHeaders(token),
    });
    return response.json();
  },

  // Get user's own requests
  getMyRequests: async (token: string, filters?: any) => {
    let url = API_ENDPOINTS.MY_REQUESTS;
    if (filters) {
      const params = new URLSearchParams(filters);
      url += `?${params}`;
    }
    
    const response = await fetch(url, {
      headers: getAuthHeaders(token),
    });
    return response.json();
  },

  // Update request status (admin only)
  updateRequestStatus: async (requestId: number, statusData: any, token: string) => {
    const response = await fetch(API_ENDPOINTS.REQUEST_UPDATE_STATUS(requestId), {
      method: 'PUT',
      headers: getAuthHeaders(token),
      body: JSON.stringify(statusData),
    });
    return response.json();
  },

  // Get request summary (admin only)
  getRequestSummary: async (token: string) => {
    const response = await fetch(API_ENDPOINTS.REQUEST_SUMMARY, {
      headers: getAuthHeaders(token),
    });
    return response.json();
  },

  // Add comment to request
  addRequestComment: async (requestId: number, comment: string, token: string) => {
    const response = await fetch(API_ENDPOINTS.REQUEST_COMMENTS(requestId), {
      method: 'POST',
      headers: getAuthHeaders(token),
      body: JSON.stringify({ comment, is_internal: false }),
    });
    return response.json();
  },
};

export default {
  API_ENDPOINTS,
  REQUEST_TYPES,
  REQUEST_STATUSES,
  PRIORITY_LEVELS,
  getAuthHeaders,
  apiHelpers,
};