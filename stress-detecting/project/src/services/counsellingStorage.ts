import FirebaseService from './firebaseService';

// Shared storage for counselling requests across staff and admin
interface CounsellingRequest {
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
  redirected_by?: string;
  redirected_at?: string;
  staff_notes?: string;
}

class CounsellingStorage {
  private redirectedRequests: CounsellingRequest[] = [];

  // Initialize with default data if storage is empty
  private getDefaultRequests(): CounsellingRequest[] {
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
        status: 'pending',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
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

  constructor() {
    // Initialize default data if Firebase is empty
    this.initializeDefaultData();
  }

  private async initializeDefaultData(): Promise<void> {
    try {
      const existing = await this.getAllRequests();
      if (existing.length === 0) {
        const defaultRequests = this.getDefaultRequests();
        for (const request of defaultRequests) {
          await FirebaseService.addCounsellingRequest({
            student_name: request.student_name,
            student_id: request.student_id,
            student_email: request.student_email,
            reason: request.reason,
            urgency: request.urgency,
            preferred_time: request.preferred_time,
            status: request.status
          });
        }
      }
    } catch (error) {
      console.error('Error initializing default counselling data:', error);
    }
  }

  // Get only requests that have been redirected to admin
  getRedirectedRequests(): CounsellingRequest[] {
    return this.redirectedRequests;
  }

  // Get all requests from Firebase
  async getAllRequests(): Promise<CounsellingRequest[]> {
    try {
      return await FirebaseService.getAllCounsellingRequests();
    } catch (error) {
      console.error('Error reading counselling requests from Firebase:', error);
      return [];
    }
  }

  async updateRequest(requestId: string, updates: Partial<CounsellingRequest>): Promise<boolean> {
    try {
      return await FirebaseService.updateCounsellingRequest(requestId, updates);
    } catch (error) {
      console.error('Error updating counselling request:', error);
      return false;
    }
  }

  async redirectToAdmin(
    requestId: string, 
    staffName: string, 
    staffNotes?: string
  ): Promise<boolean> {
    try {
      const requests = await this.getAllRequests();
      const request = requests.find(req => req.id === requestId);
      
      if (request) {
        // Update the request with redirect information
        const updates = {
          status: 'approved' as const,
          assigned_counsellor: 'Admin Team',
          redirected_by: staffName,
          redirected_at: new Date().toISOString(),
          staff_notes: staffNotes,
        };

        return await this.updateRequest(requestId, updates);
      }
      return false;
    } catch (error) {
      console.error('Error redirecting request to admin:', error);
      return false;
    }
  }

  async addRequest(request: Omit<CounsellingRequest, 'id'>): Promise<string> {
    try {
      const requestData = {
        student_name: request.student_name,
        student_id: request.student_id,
        student_email: request.student_email,
        reason: request.reason,
        urgency: request.urgency,
        preferred_time: request.preferred_time,
        status: request.status
      };
      
      const id = await FirebaseService.addCounsellingRequest(requestData);
      return id || Date.now().toString(); // Fallback ID
    } catch (error) {
      console.error('Error adding new counselling request:', error);
      return Date.now().toString(); // Fallback ID
    }
  }

  // Get requests filtered by status
  async getRequestsByStatus(status?: string): Promise<CounsellingRequest[]> {
    const allRequests = await this.getAllRequests();
    if (!status || status === 'all') {
      return allRequests;
    }
    return allRequests.filter(req => req.status === status);
  }

  // Get requests redirected to admin
  async getAdminRequests(): Promise<CounsellingRequest[]> {
    const allRequests = await this.getAllRequests();
    return allRequests.filter(req => 
      req.assigned_counsellor === 'Admin Team' || req.redirected_by
    );
  }
}

export const counsellingStorage = new CounsellingStorage();
export type { CounsellingRequest };