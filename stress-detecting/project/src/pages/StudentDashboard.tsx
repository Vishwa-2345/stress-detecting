import { useState } from 'react';
import { motion } from 'framer-motion';
import Header from '../components/Header';
import Navbar from '../components/Navbar';
import { Student, booksData, videosData } from '../data/mockData';
import { Send, BookOpen, ExternalLink, Play, Clock, Eye } from 'lucide-react';
import { feedbackStorage } from '../services/feedbackStorage';
import { counsellingStorage } from '../services/counsellingStorage';
import FirebaseService from '../services/firebaseService';

interface StudentDashboardProps {
  user: Student;
  onLogout: () => void;
}

export default function StudentDashboard({ user, onLogout }: StudentDashboardProps) {
  const [activeTab, setActiveTab] = useState('home');
  const [booksSubTab, setBooksSubTab] = useState<'books' | 'videos'>('books');
  const [showFeedbackModal, setShowFeedbackModal] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [anonymousMsg, setAnonymousMsg] = useState('');
  const [messages, setMessages] = useState<{ message: string; date: string }[]>([]);
  const [showCounsellingModal, setShowCounsellingModal] = useState(false);
  const [counsellingReason, setCounsellingReason] = useState('');
  const [counsellingUrgency, setCounsellingUrgency] = useState<'low' | 'medium' | 'high'>('medium');
  const [counsellingTime, setCounsellingTime] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFeedbackSubmit = async () => {
    if (feedback.trim()) {
      setIsSubmitting(true);
      try {
        await feedbackStorage.addFeedback(user.name, user.id.toString(), feedback);
        console.log('Feedback saved successfully for:', user.name);
        alert('Thank you for your feedback! It has been shared with the admin team.');
        setFeedback('');
        setShowFeedbackModal(false);
      } catch (error) {
        console.error('Failed to save feedback:', error);
        alert('Your feedback was received but there was an issue saving it.');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleSendMessage = async () => {
    if (!anonymousMsg.trim()) return;

    setIsSubmitting(true);
    try {
      // Use FirebaseService to send anonymous message
      const messageId = await FirebaseService.addAnonymousMessage({
        message: anonymousMsg,
        student_name: user.name,
      });

      if (messageId) {
        const newMsg = {
          message: anonymousMsg,
          date: new Date().toLocaleString(),
        };
        setMessages([...messages, newMsg]);
        setAnonymousMsg('');
        alert('Message sent to admin successfully!');
      } else {
        alert('Failed to send message. Please try again.');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCounsellingRequest = async () => {
    if (!counsellingReason.trim()) {
      alert('Please provide a reason for counselling');
      return;
    }

    setIsSubmitting(true);
    try {
      // Create counselling request using shared storage
      const newRequestId = await counsellingStorage.addRequest({
        student_name: user.name,
        student_id: user.id.toString(),
        student_email: user.email,
        reason: counsellingReason,
        urgency: counsellingUrgency,
        preferred_time: counsellingTime || undefined,
        status: 'pending',
        timestamp: new Date().toISOString(),
      });

      if (newRequestId && newRequestId !== Date.now().toString()) {
        setShowCounsellingModal(false);
        setCounsellingReason('');
        setCounsellingTime('');
        setCounsellingUrgency('medium');
        alert('Counselling request submitted successfully! Your request has been sent to the admin team.');
      } else {
        alert('Failed to submit counselling request. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting counselling request:', error);
      alert('Failed to submit counselling request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Header userName={user.name} onLogout={onLogout} />
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} role="student" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mt-[144px]">
        {showFeedbackModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl"
            >
              <h2 className="text-2xl font-bold text-slate-800 mb-4">How was your day?</h2>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-3 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[120px]"
                placeholder="Share your thoughts..."
              />
              <button
                onClick={handleFeedbackSubmit}
                className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Submit Feedback
              </button>
            </motion.div>
          </motion.div>
        )}

        {activeTab === 'home' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-slate-800 mb-4">Profile</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-600">Name</p>
                  <p className="text-lg font-medium text-slate-800">{user.name}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Registration No</p>
                  <p className="text-lg font-medium text-slate-800">{user.regNo}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Class</p>
                  <p className="text-lg font-medium text-slate-800">{user.class}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Section</p>
                  <p className="text-lg font-medium text-slate-800">{user.section}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-slate-800 mb-4">Counselling Request</h2>
              <button 
                onClick={() => setShowCounsellingModal(true)}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Request Counselling
              </button>
            </div>
          </motion.div>
        )}

        {activeTab === 'chat' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-sm p-6"
          >
            <h2 className="text-xl font-bold text-slate-800 mb-4">Anonymous Chat</h2>
            <p className="text-slate-600 mb-4">Send anonymous messages to admin</p>

            <div className="mb-6">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={anonymousMsg}
                  onChange={(e) => setAnonymousMsg(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  className="flex-1 border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Type your message..."
                />
                <button
                  onClick={handleSendMessage}
                  disabled={isSubmitting}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send size={20} />
                  <span className="hidden sm:inline">{isSubmitting ? 'Sending...' : 'Send'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-slate-800">Your Messages</h3>
              {messages.length === 0 ? (
                <p className="text-slate-500 text-sm">No messages yet</p>
              ) : (
                messages.map((msg, idx) => (
                  <div key={idx} className="bg-slate-50 rounded-lg p-4">
                    <p className="text-slate-800">{msg.message}</p>
                    <p className="text-xs text-slate-500 mt-2">{msg.date}</p>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'books' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center gap-3 mb-6">
                <BookOpen className="text-blue-600" size={28} />
                <h2 className="text-2xl font-bold text-slate-800">Stress Relief Resources</h2>
              </div>
              <p className="text-slate-600 mb-6">
                Discover curated books and videos to help you relax, manage stress, and improve your well-being
              </p>

              {/* Sub-tabs for Books and Videos */}
              <div className="flex gap-1 mb-6 bg-slate-100 p-1 rounded-lg">
                <button
                  onClick={() => setBooksSubTab('books')}
                  className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    booksSubTab === 'books'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  📚 Books
                </button>
                <button
                  onClick={() => setBooksSubTab('videos')}
                  className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    booksSubTab === 'videos'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  🎥 Videos
                </button>
              </div>

              {/* Books Content */}
              {booksSubTab === 'books' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {booksData.map((book) => (
                    <motion.div
                      key={book.id}
                      whileHover={{ scale: 1.03 }}
                      className="bg-gradient-to-br from-slate-50 to-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all"
                    >
                      <div className={`h-32 ${book.coverColor} flex items-center justify-center`}>
                        <BookOpen className="text-white" size={48} />
                      </div>
                      <div className="p-5">
                        <h3 className="font-bold text-slate-800 mb-1 text-lg">{book.title}</h3>
                        <p className="text-sm text-blue-600 font-medium mb-3">{book.topic}</p>
                        <p className="text-sm text-slate-600 mb-4 line-clamp-3">{book.description}</p>
                        <a
                          href={book.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium text-sm"
                        >
                          <span>Read Book</span>
                          <ExternalLink size={16} />
                        </a>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Videos Content */}
              {booksSubTab === 'videos' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {videosData.map((video) => (
                    <motion.div
                      key={video.id}
                      whileHover={{ scale: 1.03 }}
                      className="bg-gradient-to-br from-slate-50 to-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all"
                    >
                      <div className="relative h-48 bg-slate-200 overflow-hidden">
                        <img
                          src={video.thumbnail}
                          alt={video.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.src = `https://via.placeholder.com/320x180/3B82F6/FFFFFF?text=${encodeURIComponent(video.title.split(' ').slice(0, 3).join(' '))}`;
                          }}
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                          <div className="bg-white bg-opacity-90 rounded-full p-3">
                            <Play className="text-blue-600" size={32} />
                          </div>
                        </div>
                        <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                          {video.duration}
                        </div>
                      </div>
                      <div className="p-5">
                        <h3 className="font-bold text-slate-800 mb-1 text-lg line-clamp-2">{video.title}</h3>
                        <p className="text-sm text-blue-600 font-medium mb-2">{video.topic}</p>
                        <div className="flex items-center gap-4 text-xs text-slate-500 mb-3">
                          <span className="flex items-center gap-1">
                            <Eye size={12} />
                            {video.views}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock size={12} />
                            {video.duration}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600 mb-4 line-clamp-2">{video.description}</p>
                        <a
                          href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-red-600 hover:text-red-700 font-medium text-sm"
                        >
                          <Play size={16} />
                          <span>Watch Video</span>
                        </a>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Counselling Request Modal */}
        {showCounsellingModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-lg p-6 w-full max-w-md mx-4"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Request Counselling
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reason for Counselling *
                  </label>
                  <textarea
                    value={counsellingReason}
                    onChange={(e) => setCounsellingReason(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={3}
                    placeholder="Please describe your reason for requesting counselling..."
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Urgency Level
                  </label>
                  <select
                    value={counsellingUrgency}
                    onChange={(e) => setCounsellingUrgency(e.target.value as 'low' | 'medium' | 'high')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preferred Time (Optional)
                  </label>
                  <input
                    type="datetime-local"
                    value={counsellingTime}
                    onChange={(e) => setCounsellingTime(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setShowCounsellingModal(false);
                    setCounsellingReason('');
                    setCounsellingTime('');
                    setCounsellingUrgency('medium');
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  onClick={handleCounsellingRequest}
                  disabled={isSubmitting || !counsellingReason.trim()}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
