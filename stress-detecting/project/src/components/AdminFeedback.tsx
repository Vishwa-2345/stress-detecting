import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Clock, User, TrendingUp, TrendingDown, Minus, Filter, Calendar } from 'lucide-react';
import { feedbackStorage, StudentFeedback } from '../services/feedbackStorage';

const AdminFeedback: React.FC = () => {
  const [feedbackList, setFeedbackList] = useState<StudentFeedback[]>([]);
  const [filteredFeedback, setFilteredFeedback] = useState<StudentFeedback[]>([]);
  const [moodFilter, setMoodFilter] = useState<'all' | 'positive' | 'neutral' | 'negative'>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [stats, setStats] = useState({
    total: 0,
    positive: 0,
    neutral: 0,
    negative: 0,
    todayCount: 0,
  });

  useEffect(() => {
    const loadFeedback = async () => {
      try {
        const allFeedback = await feedbackStorage.getAllFeedback();
        const feedbackStats = await feedbackStorage.getFeedbackStats();
        
        setFeedbackList(allFeedback);
        setStats(feedbackStats);
      } catch (error) {
        console.error('Error loading feedback:', error);
      }
    };

    loadFeedback();
    
    // Set up an interval to check for new feedback
    const interval = setInterval(loadFeedback, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let filtered = [...feedbackList];

    // Apply mood filter
    if (moodFilter !== 'all') {
      filtered = filtered.filter(feedback => feedback.mood === moodFilter);
    }

    // Apply date filter
    if (dateFilter !== 'all') {
      const now = new Date();
      if (dateFilter === 'today') {
        const today = now.toLocaleDateString();
        filtered = filtered.filter(feedback => feedback.date === today);
      } else if (dateFilter === 'week') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        filtered = filtered.filter(feedback => new Date(feedback.timestamp) >= weekAgo);
      } else if (dateFilter === 'month') {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        filtered = filtered.filter(feedback => new Date(feedback.timestamp) >= monthAgo);
      }
    }

    // Sort by timestamp (newest first)
    filtered.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    setFilteredFeedback(filtered);
  }, [feedbackList, moodFilter, dateFilter]);

  const getMoodIcon = (mood: string) => {
    switch (mood) {
      case 'positive':
        return <TrendingUp className="text-green-500" size={20} />;
      case 'negative':
        return <TrendingDown className="text-red-500" size={20} />;
      case 'neutral':
      default:
        return <Minus className="text-yellow-500" size={20} />;
    }
  };

  const getMoodColor = (mood: string) => {
    switch (mood) {
      case 'positive':
        return 'bg-green-50 border-green-200';
      case 'negative':
        return 'bg-red-50 border-red-200';
      case 'neutral':
      default:
        return 'bg-yellow-50 border-yellow-200';
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
      return `${diffInMinutes} minutes ago`;
    } else if (diffInHours < 24) {
      return `${diffInHours} hours ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays} days ago`;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Heart className="text-pink-600" size={28} />
          <h1 className="text-2xl font-bold text-slate-800">Student Feedback</h1>
        </div>
        <div className="text-sm text-slate-600">
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-4 rounded-xl shadow-sm border border-slate-200"
        >
          <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
          <div className="text-sm text-slate-600">Total Feedback</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-4 rounded-xl shadow-sm border border-slate-200"
        >
          <div className="text-2xl font-bold text-green-600">{stats.positive}</div>
          <div className="text-sm text-slate-600">Positive</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-4 rounded-xl shadow-sm border border-slate-200"
        >
          <div className="text-2xl font-bold text-yellow-600">{stats.neutral}</div>
          <div className="text-sm text-slate-600">Neutral</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white p-4 rounded-xl shadow-sm border border-slate-200"
        >
          <div className="text-2xl font-bold text-red-600">{stats.negative}</div>
          <div className="text-sm text-slate-600">Negative</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-white p-4 rounded-xl shadow-sm border border-slate-200"
        >
          <div className="text-2xl font-bold text-purple-600">{stats.todayCount}</div>
          <div className="text-sm text-slate-600">Today</div>
        </motion.div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <Filter size={20} className="text-slate-600" />
            <span className="text-sm font-medium text-slate-700">Filters:</span>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-600">Mood:</span>
            <select
              value={moodFilter}
              onChange={(e) => setMoodFilter(e.target.value as any)}
              className="border border-slate-300 rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Moods</option>
              <option value="positive">Positive</option>
              <option value="neutral">Neutral</option>
              <option value="negative">Negative</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-slate-600" />
            <span className="text-sm text-slate-600">Date:</span>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value as any)}
              className="border border-slate-300 rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>
          </div>

          <div className="text-sm text-slate-600">
            Showing {filteredFeedback.length} of {feedbackList.length} entries
          </div>
        </div>
      </div>

      {/* Feedback List */}
      <div className="space-y-4">
        {filteredFeedback.length === 0 ? (
          <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 text-center">
            <Heart className="mx-auto text-slate-400 mb-4" size={48} />
            <h3 className="text-lg font-medium text-slate-600 mb-2">No feedback found</h3>
            <p className="text-slate-500">
              {feedbackList.length === 0 
                ? "No student feedback has been submitted yet."
                : "No feedback matches your current filters."
              }
            </p>
          </div>
        ) : (
          filteredFeedback.map((feedback, index) => (
            <motion.div
              key={feedback.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`bg-white p-6 rounded-xl shadow-sm border ${getMoodColor(feedback.mood || 'neutral')}`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <User className="text-slate-600" size={20} />
                  <div>
                    <h3 className="font-medium text-slate-800">{feedback.studentName}</h3>
                    <p className="text-sm text-slate-600">ID: {feedback.studentId}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {getMoodIcon(feedback.mood || 'neutral')}
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-sm text-slate-600">
                      <Clock size={14} />
                      {formatTime(feedback.timestamp)}
                    </div>
                    <div className="text-xs text-slate-500">{feedback.date}</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-white p-4 rounded-lg border border-slate-100">
                <p className="text-slate-700 leading-relaxed">{feedback.feedback}</p>
              </div>
              
              {feedback.mood && (
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-xs font-medium text-slate-600">Mood Analysis:</span>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    feedback.mood === 'positive' ? 'bg-green-100 text-green-700' :
                    feedback.mood === 'negative' ? 'bg-red-100 text-red-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {feedback.mood.charAt(0).toUpperCase() + feedback.mood.slice(1)}
                  </span>
                </div>
              )}
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  );
};

export default AdminFeedback;