import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Clock, User, CheckCircle, Edit, Calendar } from 'lucide-react';
import { counsellingStorage, CounsellingRequest } from '../services/counsellingStorage';

const AdminCounselling: React.FC = () => {
  const [requests, setRequests] = useState<CounsellingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'completed'>('all');
  const [selectedRequest, setSelectedRequest] = useState<CounsellingRequest | null>(null);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [updateData, setUpdateData] = useState({
    status: '',
    assigned_counsellor: '',
    session_date: '',
    notes: '',
  });

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setLoading(true);
        // Get all counselling requests (both direct student requests and redirected ones)
        const allRequests = await counsellingStorage.getAllRequests();
        const redirectedRequests = counsellingStorage.getRedirectedRequests();
        
        // Combine both types of requests and remove duplicates
        const combinedRequests = [...allRequests];
        redirectedRequests.forEach(redirected => {
          const existsInAll = allRequests.find(req => req.id === redirected.id);
          if (!existsInAll) {
            combinedRequests.push(redirected);
          }
        });
        
        setRequests(combinedRequests);
      } catch (error) {
        console.error('Failed to fetch counselling requests:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
    
    // Set up an interval to check for new requests
    const interval = setInterval(fetchRequests, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateRequest = async () => {
    if (!selectedRequest) return;

    try {
      // Use shared storage to update request
      const success = await counsellingStorage.updateRequest(selectedRequest.id, {
        status: updateData.status as any,
        assigned_counsellor: updateData.assigned_counsellor,
        session_date: updateData.session_date,
        notes: updateData.notes,
      });

      if (success) {
        setRequests(prev => prev.map(req =>
          req.id === selectedRequest.id
            ? {
                ...req,
                status: updateData.status as any,
                assigned_counsellor: updateData.assigned_counsellor,
                session_date: updateData.session_date,
                notes: updateData.notes,
              }
            : req
        ));

        setShowUpdateModal(false);
        setSelectedRequest(null);
        setUpdateData({ status: '', assigned_counsellor: '', session_date: '', notes: '' });
        alert('Request updated successfully');
      } else {
        alert('Failed to update request');
      }
    } catch (error) {
      console.error('Failed to update request:', error);
      alert('Failed to update request');
    }
  };

  const openUpdateModal = (request: CounsellingRequest) => {
    setSelectedRequest(request);
    setUpdateData({
      status: request.status,
      assigned_counsellor: request.assigned_counsellor || '',
      session_date: request.session_date || '',
      notes: request.notes || '',
    });
    setShowUpdateModal(true);
  };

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
          Counselling Requests
        </h2>
        
        {/* Filter Buttons */}
        <div className="flex gap-2">
          {['all', 'pending', 'approved', 'completed'].map((filterType) => (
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
          <h3 className="text-lg font-semibold text-gray-800">Student Counselling Requests</h3>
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
                          <Calendar size={14} />
                          Preferred: {new Date(request.preferred_time).toLocaleString()}
                        </div>
                      )}
                    </div>
                    
                    {request.assigned_counsellor && (
                      <div className="mt-2 text-sm text-blue-600">
                        Assigned to: {request.assigned_counsellor}
                      </div>
                    )}
                    
                    {request.session_date && (
                      <div className="mt-1 text-sm text-green-600">
                        Session: {new Date(request.session_date).toLocaleString()}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => openUpdateModal(request)}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                    >
                      <Edit size={16} />
                      Update
                    </button>
                    {request.status === 'completed' && (
                      <div className="flex items-center gap-2 text-green-600">
                        <CheckCircle size={16} />
                        <span className="text-sm font-medium">Completed</span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Update Modal */}
      {showUpdateModal && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg p-6 w-full max-w-md mx-4"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Update Counselling Request
            </h3>
            
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">
                Student: <span className="font-medium">{selectedRequest.student_name}</span>
              </p>
              <p className="text-sm text-gray-600">
                Reason: {selectedRequest.reason}
              </p>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={updateData.status}
                  onChange={(e) => setUpdateData({ ...updateData, status: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Assigned Counsellor
                </label>
                <input
                  type="text"
                  value={updateData.assigned_counsellor}
                  onChange={(e) => setUpdateData({ ...updateData, assigned_counsellor: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter counsellor name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Session Date & Time
                </label>
                <input
                  type="datetime-local"
                  value={updateData.session_date}
                  onChange={(e) => setUpdateData({ ...updateData, session_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes
                </label>
                <textarea
                  value={updateData.notes}
                  onChange={(e) => setUpdateData({ ...updateData, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="Add any notes..."
                />
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowUpdateModal(false);
                  setSelectedRequest(null);
                  setUpdateData({ status: '', assigned_counsellor: '', session_date: '', notes: '' });
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateRequest}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Update Request
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminCounselling;