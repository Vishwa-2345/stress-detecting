// Shared request storage service using localStorage
// This allows staff to submit requests and admins to view them

export interface Request {
  id: number;
  title: string;
  description: string;
  status: 'pending' | 'in_review' | 'approved' | 'rejected';
  request_type: 'resource_request' | 'leave_request' | 'it_support' | 'facility_issue' | 'other';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  requester_name: string;
  requester_department: string;
  requester_id: number;
  created_at: string;
  deadline?: string;
  estimated_cost?: number;
  admin_response?: string;
  rejection_reason?: string;
}

const STORAGE_KEY = 'stress_detection_requests';

class RequestStorageService {
  // Get all requests from localStorage
  getAllRequests(): Request[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading requests from storage:', error);
      return [];
    }
  }

  // Save all requests to localStorage
  saveRequests(requests: Request[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
    } catch (error) {
      console.error('Error saving requests to storage:', error);
    }
  }

  // Add a new request
  addRequest(requestData: Omit<Request, 'id' | 'created_at' | 'status'>): Request {
    const requests = this.getAllRequests();
    const newRequest: Request = {
      ...requestData,
      id: Date.now(), // Simple ID generation
      created_at: new Date().toISOString(),
      status: 'pending'
    };
    
    requests.push(newRequest);
    this.saveRequests(requests);
    return newRequest;
  }

  // Get requests for a specific user
  getUserRequests(userId: number): Request[] {
    return this.getAllRequests().filter(request => request.requester_id === userId);
  }

  // Update request status (admin only)
  updateRequestStatus(requestId: number, status: Request['status'], adminResponse?: string, rejectionReason?: string): Request | null {
    const requests = this.getAllRequests();
    const requestIndex = requests.findIndex(req => req.id === requestId);
    
    if (requestIndex === -1) {
      return null;
    }

    requests[requestIndex] = {
      ...requests[requestIndex],
      status,
      admin_response: adminResponse,
      rejection_reason: rejectionReason
    };

    this.saveRequests(requests);
    return requests[requestIndex];
  }

  // Get requests filtered by status, type, priority
  getFilteredRequests(filters: {
    status?: string;
    request_type?: string;
    priority?: string;
    user_id?: number;
  }): Request[] {
    let requests = this.getAllRequests();

    if (filters.user_id) {
      requests = requests.filter(req => req.requester_id === filters.user_id);
    }

    if (filters.status) {
      requests = requests.filter(req => req.status === filters.status);
    }

    if (filters.request_type) {
      requests = requests.filter(req => req.request_type === filters.request_type);
    }

    if (filters.priority) {
      requests = requests.filter(req => req.priority === filters.priority);
    }

    // Sort by creation date (newest first)
    return requests.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  // Get request statistics
  getRequestStats(): {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    in_review: number;
    urgent: number;
  } {
    const requests = this.getAllRequests();
    
    return {
      total: requests.length,
      pending: requests.filter(req => req.status === 'pending').length,
      approved: requests.filter(req => req.status === 'approved').length,
      rejected: requests.filter(req => req.status === 'rejected').length,
      in_review: requests.filter(req => req.status === 'in_review').length,
      urgent: requests.filter(req => req.priority === 'urgent').length,
    };
  }

  // Clear all requests (for testing/reset)
  clearAllRequests(): void {
    localStorage.removeItem(STORAGE_KEY);
  }

  // Get user info from stored auth token
  getCurrentUser(): { id: number; name: string; department: string; role: string } | null {
    try {
      const token = localStorage.getItem('authToken');
      if (token) {
        const userData = JSON.parse(atob(token));
        return {
          id: userData.userId,
          name: userData.name,
          department: userData.department,
          role: userData.role
        };
      }
    } catch (error) {
      console.error('Error parsing user data:', error);
    }
    return null;
  }
}

// Export a singleton instance
export const requestStorage = new RequestStorageService();
export default requestStorage;