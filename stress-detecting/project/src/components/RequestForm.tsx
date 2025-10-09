import React, { useState } from 'react';
import { REQUEST_TYPES, PRIORITY_LEVELS } from '../api/config';
import requestStorage from '../services/requestStorage';

interface RequestFormProps {
  onRequestSubmitted?: () => void;
  onCancel?: () => void;
}

interface RequestFormData {
  title: string;
  description: string;
  request_type: string;
  priority: string;
  department: string;
  estimated_cost?: number;
  deadline?: string;
}

const RequestForm: React.FC<RequestFormProps> = ({ onRequestSubmitted, onCancel }) => {
  // Get user info from localStorage for default values
  const getUserInfo = () => {
    try {
      const token = localStorage.getItem('authToken');
      if (token) {
        const userData = JSON.parse(atob(token));
        return userData;
      }
    } catch (error) {
      console.error('Error parsing user data:', error);
    }
    return { department: '', name: '' };
  };

  const userInfo = getUserInfo();

  const [formData, setFormData] = useState<RequestFormData>({
    title: '',
    description: '',
    request_type: REQUEST_TYPES.RESOURCE_REQUEST,
    priority: PRIORITY_LEVELS.MEDIUM,
    department: userInfo.department || '',
    estimated_cost: undefined,
    deadline: undefined,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? (value ? parseFloat(value) : undefined) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      // Get current user info from auth token
      const currentUser = requestStorage.getCurrentUser();
      if (!currentUser) {
        throw new Error('Authentication token not found. Please log in again.');
      }

      // Create request using shared storage
      const newRequest = requestStorage.addRequest({
        title: formData.title,
        description: formData.description,
        request_type: formData.request_type as any,
        priority: formData.priority as any,
        requester_name: currentUser.name,
        requester_department: currentUser.department,
        requester_id: currentUser.id,
        deadline: formData.deadline,
        estimated_cost: formData.estimated_cost,
      });

      console.log('Request submitted successfully:', newRequest);
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        request_type: REQUEST_TYPES.RESOURCE_REQUEST,
        priority: PRIORITY_LEVELS.MEDIUM,
        department: userInfo.department || '',
        estimated_cost: undefined,
        deadline: undefined,
      });

      // Notify parent component
      if (onRequestSubmitted) {
        onRequestSubmitted();
      }

      alert('Request submitted successfully!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit request');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md max-w-none w-full">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Submit New Request</h2>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
            Title *
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Brief title for your request"
          />
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Description *
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            required
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Detailed description of your request"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="request_type" className="block text-sm font-medium text-gray-700 mb-1">
              Request Type *
            </label>
            <select
              id="request_type"
              name="request_type"
              value={formData.request_type}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={REQUEST_TYPES.RESOURCE_REQUEST}>Resource Request</option>
              <option value={REQUEST_TYPES.LEAVE_REQUEST}>Leave Request</option>
              <option value={REQUEST_TYPES.IT_SUPPORT}>IT Support</option>
              <option value={REQUEST_TYPES.FACILITY_ISSUE}>Facility Issue</option>
              <option value={REQUEST_TYPES.OTHER}>Other</option>
            </select>
          </div>

          <div>
            <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
              Priority *
            </label>
            <select
              id="priority"
              name="priority"
              value={formData.priority}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={PRIORITY_LEVELS.LOW}>Low</option>
              <option value={PRIORITY_LEVELS.MEDIUM}>Medium</option>
              <option value={PRIORITY_LEVELS.HIGH}>High</option>
              <option value={PRIORITY_LEVELS.URGENT}>Urgent</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="department" className="block text-sm font-medium text-gray-700 mb-1">
              Department *
            </label>
            <input
              type="text"
              id="department"
              name="department"
              value={formData.department}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Your department"
            />
          </div>

          <div>
            <label htmlFor="estimated_cost" className="block text-sm font-medium text-gray-700 mb-1">
              Estimated Cost (Optional)
            </label>
            <input
              type="number"
              id="estimated_cost"
              name="estimated_cost"
              value={formData.estimated_cost || ''}
              onChange={handleInputChange}
              min="0"
              step="0.01"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0.00"
            />
          </div>
        </div>

        <div>
          <label htmlFor="deadline" className="block text-sm font-medium text-gray-700 mb-1">
            Deadline (Optional)
          </label>
          <input
            type="date"
            id="deadline"
            name="deadline"
            value={formData.deadline || ''}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Request'}
          </button>
          
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="bg-gray-500 text-white px-6 py-2 rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default RequestForm;