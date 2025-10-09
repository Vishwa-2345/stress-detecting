import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Clock, User, Send, CheckCircle } from 'lucide-react';
import { counsellingStorage, CounsellingRequest } from '../services/counsellingStorage';

interface StaffCounsellingProps {
  staffId: string;
  staffName: string;
}

const StaffCounselling: React.FC<StaffCounsellingProps> = ({ staffName }) => {
  const [requests, setRequests] = useState<CounsellingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<CounsellingRequest | null>(null);
  const [showRedirectModal, setShowRedirectModal] = useState(false);
  const [redirectNotes, setRedirectNotes] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved'>('all');

  // Mock data for development
  const mockRequests: CounsellingRequest[] = [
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
    }
  ];

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setLoading(true);
        // Use shared storage instead of API
        const data = await counsellingStorage.getAllRequests();
        setRequests(data);
      } catch (error) {
        console.error('Failed to fetch counselling requests:', error);
        // Use mock data as fallback
        setRequests(mockRequests);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'high':
        return 'text-red-600 bg-red-100';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100';
      case 'low':
        return 'text-green-600 bg-green-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'text-orange-600 bg-orange-100';
      case 'approved':
        return 'text-blue-600 bg-blue-100';
      case 'completed':
        return 'text-green-600 bg-green-100';
      case 'cancelled':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const handleRedirectToAdmin = async () => {
    if (!selectedRequest) return;

    try {
      // Use shared storage to redirect request to admin
      await counsellingStorage.redirectToAdmin(selectedRequest.id, staffName);

      // Update request status locally
      setRequests(prev => prev.map(req => 
        req.id === selectedRequest.id 
          ? { ...req, status: 'approved', assigned_counsellor: 'Admin Team' }
          : req
      ));

      setShowRedirectModal(false);
      setSelectedRequest(null);
      setRedirectNotes('');
      
      alert(`Request from ${selectedRequest.student_name} has been redirected to admin successfully.`);
    } catch (error) {
      console.error('Failed to redirect request:', error);
      alert('Failed to redirect request. Please try again.');
    }
  };

  const filteredRequests = requests.filter(request => {
    if (filter === 'all') return true;
    return request.status === filter;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <MessageSquare className="text-blue-600" size={28} />
          Student Counselling Requests
        </h2>
        
        {/* Filter Buttons */}
        <div className="flex gap-2">
          {['all', 'pending', 'approved'].map((filterType) => (
            <button
              key={filterType}
              onClick={() => setFilter(filterType as any)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === filterType
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="text-2xl font-bold text-gray-900">{requests.length}</div>
          <div className="text-sm text-gray-600">Total Requests</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="text-2xl font-bold text-orange-600">
            {requests.filter(r => r.status === 'pending').length}
          </div>
          <div className="text-sm text-gray-600">Pending</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="text-2xl font-bold text-blue-600">
            {requests.filter(r => r.status === 'approved').length}
          </div>
          <div className="text-sm text-gray-600">Approved</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="text-2xl font-bold text-red-600">
            {requests.filter(r => r.urgency === 'high').length}
          </div>
          <div className="text-sm text-gray-600">High Priority</div>
        </div>
      </div>

      {/* Requests List */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-800">Counselling Requests</h3>
        </div>
        
        {filteredRequests.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No counselling requests found for the selected filter.
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredRequests.map((request) => (
              <motion.div
                key={request.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <User className="text-gray-400" size={16} />
                      <h4 className="font-semibold text-gray-900">{request.student_name}</h4>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getUrgencyColor(request.urgency)}`}>
                        {request.urgency} priority
                      </span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(request.status)}`}>
                        {request.status}
                      </span>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-2">{request.student_email}</p>
                    <p className="text-gray-800 mb-3">{request.reason}</p>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Clock size={14} />
                        {new Date(request.timestamp).toLocaleString()}
                      </div>
                      {request.preferred_time && (
                        <div className="flex items-center gap-1">
                          <span>Preferred:</span>
                          {new Date(request.preferred_time).toLocaleString()}
                        </div>
                      )}
                    </div>
                    
                    {request.assigned_counsellor && (
                      <div className="mt-2 text-sm text-blue-600">
                        Assigned to: {request.assigned_counsellor}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex gap-2 ml-4">
                    {request.status === 'pending' && (
                      <button
                        onClick={() => {
                          setSelectedRequest(request);
                          setShowRedirectModal(true);
                        }}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                      >
                        <Send size={16} />
                        Redirect to Admin
                      </button>
                    )}
                    {request.status === 'approved' && (
                      <div className="flex items-center gap-2 text-green-600">
                        <CheckCircle size={16} />
                        <span className="text-sm font-medium">Processed</span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Redirect to Admin Modal */}
      {showRedirectModal && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg p-6 w-full max-w-md mx-4"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Redirect to Admin
            </h3>
            
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">
                Student: <span className="font-medium">{selectedRequest.student_name}</span>
              </p>
              <p className="text-sm text-gray-600 mb-2">
                Urgency: <span className={`font-medium ${selectedRequest.urgency === 'high' ? 'text-red-600' : selectedRequest.urgency === 'medium' ? 'text-yellow-600' : 'text-green-600'}`}>
                  {selectedRequest.urgency}
                </span>
              </p>
              <p className="text-sm text-gray-600">
                Reason: {selectedRequest.reason}
              </p>
            </div>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Staff Notes (Optional)
              </label>
              <textarea
                value={redirectNotes}
                onChange={(e) => setRedirectNotes(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="Add any notes for the admin team..."
              />
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowRedirectModal(false);
                  setSelectedRequest(null);
                  setRedirectNotes('');
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleRedirectToAdmin}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Redirect to Admin
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default StaffCounselling;