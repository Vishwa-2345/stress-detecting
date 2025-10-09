import React, { useState } from 'react';
import FirebaseService from '../services/firebaseService';

const FirebaseTest: React.FC = () => {
  const [status, setStatus] = useState<string>('Ready to test');
  const [isLoading, setIsLoading] = useState(false);

  const testConnection = async () => {
    setIsLoading(true);
    setStatus('Testing Firebase connection...');
    
    try {
      const result = await FirebaseService.testConnection();
      if (result) {
        setStatus('✅ Firebase connection successful!');
      } else {
        setStatus('❌ Firebase connection failed');
      }
    } catch (error) {
      setStatus(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const testFeedback = async () => {
    setIsLoading(true);
    setStatus('Testing feedback storage...');
    
    try {
      const feedbackId = await FirebaseService.addFeedback({
        studentName: 'Test Student',
        studentId: 'TEST001',
        feedback: 'This is a test feedback message',
        mood: 'positive',
        date: new Date().toLocaleDateString()
      });
      
      if (feedbackId) {
        setStatus(`✅ Feedback stored successfully! ID: ${feedbackId}`);
        
        // Now try to retrieve all feedback
        const allFeedback = await FirebaseService.getAllFeedback();
        console.log('All feedback retrieved:', allFeedback);
      } else {
        setStatus('❌ Failed to store feedback');
      }
    } catch (error) {
      setStatus(`❌ Feedback error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const testCounselling = async () => {
    setIsLoading(true);
    setStatus('Testing counselling request storage...');
    
    try {
      const requestId = await FirebaseService.addCounsellingRequest({
        student_name: 'Test Student',
        student_id: 'TEST001',
        student_email: 'test@student.com',
        reason: 'Test counselling request',
        urgency: 'medium',
        status: 'pending'
      });
      
      if (requestId) {
        setStatus(`✅ Counselling request stored successfully! ID: ${requestId}`);
        
        // Now try to retrieve all requests
        const allRequests = await FirebaseService.getAllCounsellingRequests();
        console.log('All counselling requests retrieved:', allRequests);
      } else {
        setStatus('❌ Failed to store counselling request');
      }
    } catch (error) {
      setStatus(`❌ Counselling error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg max-w-md mx-auto mt-8">
      <h2 className="text-xl font-bold mb-4">Firebase Test Panel</h2>
      
      <div className="mb-4 p-3 bg-gray-100 rounded min-h-[50px]">
        <p className="text-sm">{status}</p>
      </div>
      
      <div className="space-y-2">
        <button
          onClick={testConnection}
          disabled={isLoading}
          className="w-full py-2 px-4 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
        >
          {isLoading ? 'Testing...' : 'Test Connection'}
        </button>
        
        <button
          onClick={testFeedback}
          disabled={isLoading}
          className="w-full py-2 px-4 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
        >
          {isLoading ? 'Testing...' : 'Test Feedback Storage'}
        </button>
        
        <button
          onClick={testCounselling}
          disabled={isLoading}
          className="w-full py-2 px-4 bg-purple-500 text-white rounded hover:bg-purple-600 disabled:opacity-50"
        >
          {isLoading ? 'Testing...' : 'Test Counselling Storage'}
        </button>
      </div>
    </div>
  );
};

export default FirebaseTest;