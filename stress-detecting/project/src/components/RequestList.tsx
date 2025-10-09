import React, { useState, useEffect } from 'react';
import { REQUEST_STATUSES, PRIORITY_LEVELS } from '../api/config';
import requestStorage, { Request as StoredRequest } from '../services/requestStorage';

interface Request {
  id: number;
  title: string;
  description: string;
  status: string;
  request_type: string;
  priority: string;
  requester_name: string;
  requester_department: string;
  created_at: string;
  deadline?: string;
  estimated_cost?: number;
}

interface RequestListProps {
  userRole: 'admin' | 'staff' | 'student';
  showMyRequestsOnly?: boolean;
}

const RequestList: React.FC<RequestListProps> = ({ userRole, showMyRequestsOnly = false }) => {
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [selectedPriority, setSelectedPriority] = useState<string>('');

  const fetchRequests = async () => {
    try {
      setLoading(true);
      
      // Get current user info
      const currentUser = requestStorage.getCurrentUser();
      if (!currentUser) {
        throw new Error('Authentication token not found. Please log in again.');
      }

      // Get requests from shared storage
      let requests: StoredRequest[];
      
      if (showMyRequestsOnly || userRole !== 'admin') {
        // Staff: only show their own requests
        requests = requestStorage.getUserRequests(currentUser.id);
      } else {
        // Admin: show all requests
        requests = requestStorage.getFilteredRequests({
          status: selectedStatus || undefined,
          priority: selectedPriority || undefined,
        });
      }

      // Convert to the expected format
      const formattedRequests: Request[] = requests.map(req => ({
        id: req.id,
        title: req.title,
        description: req.description,
        status: req.status,
        request_type: req.request_type,
        priority: req.priority,
        requester_name: req.requester_name,
        requester_department: req.requester_department,
        created_at: req.created_at,
        deadline: req.deadline,
        estimated_cost: req.estimated_cost,
      }));

      setRequests(formattedRequests);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [selectedStatus, selectedPriority, showMyRequestsOnly, userRole]);

  const handleStatusUpdate = async (requestId: number, newStatus: string, adminResponse?: string) => {
    try {
      const currentUser = requestStorage.getCurrentUser();
      if (!currentUser) {
        throw new Error('Authentication token not found. Please log in again.');
      }

      // Update request status in shared storage
      const updatedRequest = requestStorage.updateRequestStatus(
        requestId, 
        newStatus as any, 
        adminResponse,
        newStatus === 'rejected' ? adminResponse : undefined
      );
      
      if (!updatedRequest) {
        throw new Error('Request not found');
      }

      console.log('Request status updated:', updatedRequest);
      
      // Refresh the requests list
      fetchRequests();
      
      alert('Request status updated successfully!');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update request status');
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case REQUEST_STATUSES.PENDING:
        return 'bg-yellow-100 text-yellow-800';
      case REQUEST_STATUSES.IN_REVIEW:
        return 'bg-blue-100 text-blue-800';
      case REQUEST_STATUSES.APPROVED:
        return 'bg-green-100 text-green-800';
      case REQUEST_STATUSES.REJECTED:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
      case PRIORITY_LEVELS.LOW:
        return 'bg-gray-100 text-gray-800';
      case PRIORITY_LEVELS.MEDIUM:
        return 'bg-blue-100 text-blue-800';
      case PRIORITY_LEVELS.HIGH:
        return 'bg-orange-100 text-orange-800';
      case PRIORITY_LEVELS.URGENT:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        Error: {error}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md">
      <div className="p-6 border-b">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          {showMyRequestsOnly ? 'My Requests' : 'All Requests'}
        </h2>
        
        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-4">
          <div>
            <label htmlFor="status-filter" className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Status
            </label>
            <select
              id="status-filter"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Statuses</option>
              <option value={REQUEST_STATUSES.PENDING}>Pending</option>
              <option value={REQUEST_STATUSES.IN_REVIEW}>In Review</option>
              <option value={REQUEST_STATUSES.APPROVED}>Approved</option>
              <option value={REQUEST_STATUSES.REJECTED}>Rejected</option>
            </select>
          </div>
          
          <div>
            <label htmlFor="priority-filter" className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Priority
            </label>
            <select
              id="priority-filter"
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Priorities</option>
              <option value={PRIORITY_LEVELS.LOW}>Low</option>
              <option value={PRIORITY_LEVELS.MEDIUM}>Medium</option>
              <option value={PRIORITY_LEVELS.HIGH}>High</option>
              <option value={PRIORITY_LEVELS.URGENT}>Urgent</option>
            </select>
          </div>
        </div>
      </div>

      {/* Requests List */}
      <div className="divide-y divide-gray-200">
        {requests.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            No requests found
          </div>
        ) : (
          requests.map((request) => (
            <div key={request.id} className="p-6 hover:bg-gray-50">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-medium text-gray-900">{request.title}</h3>
                <div className="flex gap-2">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusBadgeColor(request.status)}`}>
                    {request.status.replace('_', ' ').toUpperCase()}
                  </span>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityBadgeColor(request.priority)}`}>
                    {request.priority.toUpperCase()}
                  </span>
                </div>
              </div>
              
              <p className="text-gray-600 mb-3">{request.description}</p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-500 mb-3">
                <div>
                  <span className="font-medium">Type:</span> {request.request_type.replace('_', ' ')}
                </div>
                <div>
                  <span className="font-medium">Requester:</span> {request.requester_name}
                </div>
                <div>
                  <span className="font-medium">Department:</span> {request.requester_department}
                </div>
                <div>
                  <span className="font-medium">Created:</span> {new Date(request.created_at).toLocaleDateString()}
                </div>
              </div>

              {request.estimated_cost && (
                <div className="text-sm text-gray-500 mb-3">
                  <span className="font-medium">Estimated Cost:</span> ${request.estimated_cost.toFixed(2)}
                </div>
              )}

              {request.deadline && (
                <div className="text-sm text-gray-500 mb-3">
                  <span className="font-medium">Deadline:</span> {new Date(request.deadline).toLocaleDateString()}
                </div>
              )}

              {/* Admin Actions */}
              {userRole === 'admin' && request.status === REQUEST_STATUSES.PENDING && (
                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => handleStatusUpdate(request.id, REQUEST_STATUSES.APPROVED, 'Request approved')}
                    className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => {
                      const reason = prompt('Please provide a reason for rejection:');
                      if (reason) {
                        handleStatusUpdate(request.id, REQUEST_STATUSES.REJECTED, reason);
                      }
                    }}
                    className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => handleStatusUpdate(request.id, REQUEST_STATUSES.IN_REVIEW, 'Request under review')}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    Mark In Review
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default RequestList;