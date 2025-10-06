import { useState } from 'react';
import { motion } from 'framer-motion';
import Header from '../components/Header';
import Navbar from '../components/Navbar';
import { Student, booksData, anonymousMessages } from '../data/mockData';
import { Send, BookOpen, ExternalLink } from 'lucide-react';

interface StudentDashboardProps {
  user: Student;
  onLogout: () => void;
}

export default function StudentDashboard({ user, onLogout }: StudentDashboardProps) {
  const [activeTab, setActiveTab] = useState('home');
  const [showFeedbackModal, setShowFeedbackModal] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [anonymousMsg, setAnonymousMsg] = useState('');
  const [messages, setMessages] = useState<{ message: string; date: string }[]>([]);

  const handleFeedbackSubmit = () => {
    if (feedback.trim()) {
      setShowFeedbackModal(false);
    }
  };

  const handleSendMessage = () => {
    if (anonymousMsg.trim()) {
      const newMsg = {
        message: anonymousMsg,
        date: new Date().toLocaleString(),
      };
      setMessages([...messages, newMsg]);
      setAnonymousMsg('');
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
              <button className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors">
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
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <Send size={20} />
                  <span className="hidden sm:inline">Send</span>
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
                <h2 className="text-2xl font-bold text-slate-800">Stress Relief Books</h2>
              </div>
              <p className="text-slate-600 mb-6">
                Discover curated books to help you relax, manage stress, and improve your well-being
              </p>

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
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
