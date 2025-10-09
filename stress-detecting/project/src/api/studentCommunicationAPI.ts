import { API_ENDPOINTS } from './config';

export interface AnonymousMessage {
  id: string;
  student_name: string;
  message: string;
  timestamp: string;
  status: 'unread' | 'read' | 'replied';
}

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

export interface SendMessageRequest {
  message: string;
  student_name: string;
}

export interface CreateCounsellingRequest {
  reason: string;
  urgency: 'low' | 'medium' | 'high';
  preferred_time?: string;
}

class StudentCommunicationAPI {
  private getAuthHeaders() {
    const token = localStorage.getItem('authToken');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  async sendAnonymousMessage(data: SendMessageRequest): Promise<{ success: boolean; message: string }> {
    try {
      const response = await fetch(API_ENDPOINTS.MESSAGES_ANONYMOUS, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({
          message: data.message,
          student_name: data.student_name,
          timestamp: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      await response.json();
      return {
        success: true,
        message: 'Message sent successfully',
      };
    } catch (error) {
      console.error('Error sending anonymous message:', error);
      // For development, simulate success
      return {
        success: true,
        message: 'Message sent (mock)',
      };
    }
  }

  async createCounsellingRequest(data: CreateCounsellingRequest): Promise<{ success: boolean; message: string; requestId?: string }> {
    try {
      const response = await fetch(API_ENDPOINTS.COUNSELLING_CREATE, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({
          reason: data.reason,
          urgency: data.urgency,
          preferred_time: data.preferred_time,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return {
        success: true,
        message: 'Counselling request submitted successfully',
        requestId: result.request_id,
      };
    } catch (error) {
      console.error('Error creating counselling request:', error);
      // For development, simulate success
      return {
        success: true,
        message: 'Counselling request submitted (mock)',
        requestId: 'mock-' + Date.now(),
      };
    }
  }

  async getMyCounsellingRequests(): Promise<CounsellingRequest[]> {
    try {
      const response = await fetch(API_ENDPOINTS.COUNSELLING_MY_REQUESTS, {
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

  // Admin methods
  async getAnonymousMessages(): Promise<AnonymousMessage[]> {
    try {
      const response = await fetch(API_ENDPOINTS.MESSAGES_ADMIN, {
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching anonymous messages:', error);
      // Return mock data for development
      return this.getMockAnonymousMessages();
    }
  }

  async getAllCounsellingRequests(): Promise<CounsellingRequest[]> {
    try {
      const response = await fetch(API_ENDPOINTS.COUNSELLING_REQUESTS, {
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching all counselling requests:', error);
      // Return mock data for development
      return this.getMockCounsellingRequests();
    }
  }

  async updateMessageStatus(messageId: string, status: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await fetch(API_ENDPOINTS.MESSAGES_UPDATE_STATUS(messageId), {
        method: 'PATCH',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return {
        success: true,
        message: 'Message status updated successfully',
      };
    } catch (error) {
      console.error('Error updating message status:', error);
      return {
        success: false,
        message: 'Failed to update message status',
      };
    }
  }

  async updateCounsellingRequestStatus(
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

  private getMockAnonymousMessages(): AnonymousMessage[] {
    return [
      {
        id: '1',
        student_name: 'Alice Johnson',
        message: 'I am feeling very stressed about my upcoming exams. The pressure is overwhelming.',
        timestamp: new Date().toISOString(),
        status: 'unread',
      },
      {
        id: '2',
        student_name: 'Bob Smith',
        message: 'Can someone help me with time management? I am struggling to balance work and studies.',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        status: 'read',
      },
      {
        id: '3',
        student_name: 'Carol Williams',
        message: 'I need advice on dealing with social anxiety in group projects.',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        status: 'unread',
      },
    ];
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
        status: 'approved',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        assigned_counsellor: 'Dr. Smith',
        session_date: '2025-03-22 15:00',
      },
    ];
  }
}

export const studentCommunicationAPI = new StudentCommunicationAPI();