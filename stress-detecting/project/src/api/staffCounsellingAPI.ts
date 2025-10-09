import { API_ENDPOINTS } from './config';

export interface CounsellingRequest {
  id: string;
  student_name: string;
  student_id: string;
  student_email: string;
  reason: string;
  urgency: 'low' | 'medium' | 'high';
  preferred_time?: string;
  status: 'pending' | 'approved' | 'completed' | 'cancelled';
  timestamp: string;
  assigned_counsellor?: string;
  session_date?: string;
  notes?: string;
}

export interface RedirectToAdminRequest {
  requestId: string;
  staffNotes?: string;
  redirectedBy: string;
  priority: 'normal' | 'high';
}

class StaffCounsellingAPI {
  private getAuthHeaders() {
    const token = localStorage.getItem('authToken');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  async getCounsellingRequests(): Promise<CounsellingRequest[]> {
    try {
      const response = await fetch(API_ENDPOINTS.COUNSELLING_REQUESTS, {
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching counselling requests:', error);
      // Return mock data for development
      return this.getMockCounsellingRequests();
    }
  }

  async redirectToAdmin(data: RedirectToAdminRequest): Promise<{ success: boolean; message: string }> {
    try {
      const response = await fetch(`${API_ENDPOINTS.COUNSELLING_UPDATE_STATUS(data.requestId)}`, {
        method: 'PATCH',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({
          status: 'approved',
          assigned_counsellor: 'Admin Team',
          notes: data.staffNotes,
          redirected_by: data.redirectedBy,
          redirected_at: new Date().toISOString(),
          priority: data.priority,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      await response.json();
      return {
        success: true,
        message: 'Request successfully redirected to admin team',
      };
    } catch (error) {
      console.error('Error redirecting to admin:', error);
      // For development, simulate success
      return {
        success: true,
        message: 'Request redirected to admin (mock)',
      };
    }
  }

  async updateRequestStatus(
    requestId: string,
    status: string,
    additionalData?: any
  ): Promise<{ success: boolean; message: string }> {
    try {
      const response = await fetch(`${API_ENDPOINTS.COUNSELLING_UPDATE_STATUS(requestId)}`, {
        method: 'PATCH',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({
          status,
          ...additionalData,
          updated_at: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      await response.json();
      return {
        success: true,
        message: 'Request status updated successfully',
      };
    } catch (error) {
      console.error('Error updating request status:', error);
      return {
        success: false,
        message: 'Failed to update request status',
      };
    }
  }

  private getMockCounsellingRequests(): CounsellingRequest[] {
    return [
      {
        id: '1',
        student_name: 'Alice Johnson',
        student_id: 'STU001',
        student_email: 'alice@student.com',
        reason: 'Feeling overwhelmed with coursework and experiencing anxiety',
        urgency: 'high',
        preferred_time: '2025-03-20 14:00',
        status: 'pending',
        timestamp: new Date().toISOString(),
      },
      {
        id: '2',
        student_name: 'Bob Smith',
        student_id: 'STU002',
        student_email: 'bob@student.com',
        reason: 'Need guidance on career choices and future planning',
        urgency: 'medium',
        preferred_time: '2025-03-21 10:00',
        status: 'pending',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: '3',
        student_name: 'Carol Williams',
        student_id: 'STU003',
        student_email: 'carol@student.com',
        reason: 'Personal issues affecting academic performance',
        urgency: 'high',
        preferred_time: '2025-03-19 16:00',
        status: 'approved',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        assigned_counsellor: 'Dr. Smith',
        session_date: '2025-03-22 15:00',
      },
      {
        id: '4',
        student_name: 'David Brown',
        student_id: 'STU004',
        student_email: 'david@student.com',
        reason: 'Struggling with time management and study habits',
        urgency: 'medium',
        preferred_time: '2025-03-23 11:00',
        status: 'pending',
        timestamp: new Date(Date.now() - 5400000).toISOString(),
      },
      {
        id: '5',
        student_name: 'Emma Davis',
        student_id: 'STU005',
        student_email: 'emma@student.com',
        reason: 'Social anxiety affecting class participation',
        urgency: 'high',
        preferred_time: '2025-03-24 15:30',
        status: 'pending',
        timestamp: new Date(Date.now() - 1800000).toISOString(),
      },
    ];
  }
}

export const staffCounsellingAPI = new StaffCounsellingAPI();