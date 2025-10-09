import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, User, Clock, CheckCircle, Eye } from 'lucide-react';
import FirebaseService from '../services/firebaseService';

interface AnonymousMessage {
  id: string;
  message: string;
  student_name: string;
  timestamp: string;
  date: string;
  status?: 'unread' | 'read' | 'replied';
}

const AdminMessages: React.FC = () => {
  const [messages, setMessages] = useState<AnonymousMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        setLoading(true);
        const data = await FirebaseService.getAllAnonymousMessages();
        // Map the data to include default status if not present
        const messagesWithStatus = data.map(msg => ({
          ...msg,
          status: msg.status || 'unread' as const
        }));
        setMessages(messagesWithStatus);
      } catch (error) {
        console.error('Failed to fetch anonymous messages:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
    
    // Set up an interval to check for new messages
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkAsRead = async (messageId: string) => {
    try {
      // For now, just update locally (you can implement Firebase update if needed)
      setMessages(prev => prev.map(msg => 
        msg.id === messageId ? { ...msg, status: 'read' as const } : msg
      ));
    } catch (error) {
      console.error('Failed to update message status:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'unread':
        return 'text-red-600 bg-red-100';
      case 'read':
        return 'text-green-600 bg-green-100';
      case 'replied':
        return 'text-blue-600 bg-blue-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const filteredMessages = messages.filter(message => {
    if (filter === 'all') return true;
    return (message.status || 'unread') === filter;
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
          Anonymous Messages
        </h2>
        
        {/* Filter Buttons */}
        <div className="flex gap-2">
          {['all', 'unread', 'read'].map((filterType) => (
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="text-2xl font-bold text-gray-900">{messages.length}</div>
          <div className="text-sm text-gray-600">Total Messages</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="text-2xl font-bold text-red-600">
            {messages.filter(m => (m.status || 'unread') === 'unread').length}
          </div>
          <div className="text-sm text-gray-600">Unread</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="text-2xl font-bold text-green-600">
            {messages.filter(m => (m.status || 'unread') === 'read').length}
          </div>
          <div className="text-sm text-gray-600">Read</div>
        </div>
      </div>

      {/* Messages List */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-800">Student Messages</h3>
        </div>
        
        {filteredMessages.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No messages found for the selected filter.
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredMessages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <User className="text-gray-400" size={16} />
                      <h4 className="font-semibold text-gray-900">{message.student_name}</h4>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(message.status || 'unread')}`}>
                        {message.status || 'unread'}
                      </span>
                    </div>
                    
                    <p className="text-gray-800 mb-3">{message.message}</p>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Clock size={14} />
                        {new Date(message.timestamp).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 ml-4">
                    {message.status === 'unread' && (
                      <button
                        onClick={() => handleMarkAsRead(message.id)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                      >
                        <Eye size={16} />
                        Mark as Read
                      </button>
                    )}
                    {message.status === 'read' && (
                      <div className="flex items-center gap-2 text-green-600">
                        <CheckCircle size={16} />
                        <span className="text-sm font-medium">Read</span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminMessages;