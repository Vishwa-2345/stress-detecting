import { API_ENDPOINTS } from './config';

export interface StressAnalysisData {
  user_id: string;
  analysis_id: string;
  stress_level: number;
  emotions: Record<string, number>;
  dominant_emotion: string;
  confidence: number;
  stress_category: 'low' | 'medium' | 'high';
  recommendations: string[];
  analysis_source: string;
  location?: string;
  timestamp: string;
  face_detected: boolean;
  image_quality: string;
  firebase_id?: string;
}

export interface StaffAnalytics {
  total_students: number;
  high_stress_count: number;
  average_stress: number;
  stress_distribution: {
    low: number;
    medium: number;
    high: number;
  };
  emotion_distribution: Record<string, number>;
  recent_alerts: Array<{
    user_id: string;
    stress_level: number;
    timestamp: string;
    location?: string;
  }>;
  hourly_data: Array<{
    hour: number;
    average_stress: number;
    count: number;
  }>;
  last_updated: string;
}

export interface AdminDashboardData {
  statistics: {
    total_analyses: number;
    today_analyses: number;
    high_stress_today: number;
    last_updated: string;
  };
  analytics: StaffAnalytics;
  high_stress_alerts: Array<{
    user_id: string;
    stress_level: number;
    timestamp: string;
    location?: string;
  }>;
  system_status: string;
  last_updated: string;
}

export interface RealTimeMonitoringData {
  recent_analyses: StressAnalysisData[];
  active_alerts: Array<{
    user_id: string;
    stress_level: number;
    timestamp: string;
    location?: string;
  }>;
  statistics: {
    total_analyses: number;
    today_analyses: number;
    high_stress_today: number;
    last_updated: string;
  };
  timestamp: string;
}

class FirebaseStressAPI {
  private async makeRequest<T>(url: string, options: RequestInit = {}): Promise<T> {
    const token = localStorage.getItem('token');
    
    const defaultHeaders: HeadersInit = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      defaultHeaders.Authorization = `Bearer ${token}`;
    }
    
    const response = await fetch(url, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    });
    
    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }
    
    const result = await response.json();
    return result.data || result;
  }

  async analyzeStressFromImage(imageFile: File, location?: string): Promise<StressAnalysisData> {
    const formData = new FormData();
    formData.append('image', imageFile);
    if (location) {
      formData.append('location', location);
    }

    const token = localStorage.getItem('token');
    const response = await fetch(API_ENDPOINTS.STRESS_ANALYZE_IMAGE, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Stress analysis failed: ${response.statusText}`);
    }

    const result = await response.json();
    return result.data;
  }

  async getUserStressHistory(userId: string, limit: number = 50): Promise<StressAnalysisData[]> {
    const url = `${API_ENDPOINTS.FIREBASE_USER_HISTORY(userId)}?limit=${limit}`;
    const result = await this.makeRequest<{ history: StressAnalysisData[] }>(url);
    return result.history;
  }

  async getStaffAnalytics(dateFrom?: string, dateTo?: string): Promise<StaffAnalytics> {
    let url = API_ENDPOINTS.FIREBASE_STAFF_ANALYTICS;
    const params = new URLSearchParams();
    
    if (dateFrom) params.append('date_from', dateFrom);
    if (dateTo) params.append('date_to', dateTo);
    
    if (params.toString()) {
      url += `?${params.toString()}`;
    }
    
    return this.makeRequest<StaffAnalytics>(url);
  }

  async getAdminDashboardData(): Promise<AdminDashboardData> {
    return this.makeRequest<AdminDashboardData>(API_ENDPOINTS.FIREBASE_ADMIN_DASHBOARD);
  }

  async getRealTimeMonitoring(): Promise<RealTimeMonitoringData> {
    return this.makeRequest<RealTimeMonitoringData>(API_ENDPOINTS.FIREBASE_REAL_TIME_MONITORING);
  }

  async submitManualStressEntry(stressLevel: number, notes?: string): Promise<StressAnalysisData> {
    const formData = new FormData();
    formData.append('stress_level', stressLevel.toString());
    if (notes) {
      formData.append('notes', notes);
    }

    const token = localStorage.getItem('token');
    const response = await fetch(API_ENDPOINTS.STRESS_MANUAL_ENTRY, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Manual entry failed: ${response.statusText}`);
    }

    const result = await response.json();
    return result.data;
  }

  // Utility methods
  getCategoryColor(category: string): string {
    switch (category) {
      case 'low':
        return '#10B981'; // green
      case 'medium':
        return '#F59E0B'; // yellow
      case 'high':
        return '#EF4444'; // red
      default:
        return '#6B7280'; // gray
    }
  }

  getStressLevelColor(level: number): string {
    if (level < 30) return '#10B981'; // green
    if (level <= 75) return '#F59E0B'; // yellow
    return '#EF4444'; // red
  }

  formatTimestamp(timestamp: string): string {
    return new Date(timestamp).toLocaleString();
  }

  // Real-time updates (could be extended with WebSocket)
  async startRealTimeUpdates(callback: (data: RealTimeMonitoringData) => void, interval: number = 30000): Promise<() => void> {
    const updateData = async () => {
      try {
        const data = await this.getRealTimeMonitoring();
        callback(data);
      } catch (error) {
        console.error('Error fetching real-time data:', error);
      }
    };

    // Initial fetch
    updateData();

    // Set up interval
    const intervalId = setInterval(updateData, interval);

    // Return cleanup function
    return () => {
      clearInterval(intervalId);
    };
  }
}

export const firebaseStressAPI = new FirebaseStressAPI();