import { useState } from 'react';
import { motion } from 'framer-motion';
import Header from '../components/Header';
import Navbar from '../components/Navbar';
import PieChartComponent from '../components/Charts/PieChartComponent';
import LineChartComponent from '../components/Charts/LineChartComponent';
import BarChartComponent from '../components/Charts/BarChartComponent';
import CalendarPicker from '../components/CalendarPicker';
import { Staff, studentsData } from '../data/mockData';
import { AlertTriangle, CheckCircle2, Clock, Send } from 'lucide-react';

interface StaffDashboardProps {
  user: Staff;
  onLogout: () => void;
}

export default function StaffDashboard({ user, onLogout }: StaffDashboardProps) {
  const [activeTab, setActiveTab] = useState('analytics');
  const [selectedDate, setSelectedDate] = useState('2025-03-15');
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestMessage, setRequestMessage] = useState('');

  const mentees = studentsData.filter((s) => user.mentees.includes(s.id));
  const overStressed = mentees.filter((m) => m.stressData.camera.avg > 75);

  const aggregateData = () => {
    let totalPositive = 0;
    let totalNeutral = 0;
    let totalNegative = 0;

    mentees.forEach((m) => {
      totalPositive += m.stressData.text.positive;
      totalNeutral += m.stressData.text.neutral;
      totalNegative += m.stressData.text.negative;
    });

    const total = totalPositive + totalNeutral + totalNegative;
    return [
      { name: 'Positive', value: Math.round((totalPositive / total) * 100) },
      { name: 'Neutral', value: Math.round((totalNeutral / total) * 100) },
      { name: 'Negative', value: Math.round((totalNegative / total) * 100) },
    ];
  };

  const handleRequestSubmit = () => {
    if (requestMessage.trim()) {
      console.log('Request sent to admin:', requestMessage);
      setShowRequestModal(false);
      setRequestMessage('');
      setTimeout(() => {
        alert('Request sent successfully!');
      }, 100);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Header userName={user.name} onLogout={onLogout} />
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} role="staff" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mt-[144px]">
        {activeTab === 'analytics' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <h2 className="text-2xl font-bold text-slate-800">Mentee Stress Analysis</h2>
              <CalendarPicker selectedDate={selectedDate} onChange={setSelectedDate} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Sentiment Distribution</h3>
                <PieChartComponent
                  data={aggregateData()}
                  colors={['#10b981', '#f59e0b', '#ef4444']}
                />
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Stress Trend (Monthly)</h3>
                <LineChartComponent data={mentees[0]?.stressData.timeline || []} />
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-4">Camera-Based Stress</h3>
              <BarChartComponent
                data={mentees.map((m) => ({
                  name: m.name.split(' ')[0],
                  stress: m.stressData.camera.avg,
                }))}
              />
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-4">Key Stress Points</h3>
              <div className="flex flex-wrap gap-2">
                {Array.from(
                  new Set(mentees.flatMap((m) => m.stressData.keywords))
                ).map((keyword, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'mentees' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <h2 className="text-2xl font-bold text-slate-800">My Mentees</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mentees.map((mentee) => (
                <div
                  key={mentee.id}
                  className="bg-white rounded-xl shadow-sm p-5 border-l-4"
                  style={{
                    borderLeftColor:
                      mentee.stressData.camera.avg > 75
                        ? '#ef4444'
                        : mentee.stressData.camera.avg > 60
                        ? '#f59e0b'
                        : '#10b981',
                  }}
                >
                  <h3 className="font-bold text-slate-800 mb-1">{mentee.name}</h3>
                  <p className="text-sm text-slate-600 mb-3">{mentee.regNo}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Stress Level</span>
                    <span
                      className={`font-bold ${
                        mentee.stressData.camera.avg > 75
                          ? 'text-red-600'
                          : mentee.stressData.camera.avg > 60
                          ? 'text-orange-600'
                          : 'text-green-600'
                      }`}
                    >
                      {mentee.stressData.camera.avg}%
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {overStressed.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <AlertTriangle className="text-red-600" size={24} />
                  <h3 className="text-lg font-bold text-red-800">Over Stressed Students</h3>
                </div>
                <div className="space-y-2">
                  {overStressed.map((student) => (
                    <div
                      key={student.id}
                      className="flex justify-between items-center bg-white p-3 rounded-lg"
                    >
                      <div>
                        <p className="font-medium text-slate-800">{student.name}</p>
                        <p className="text-sm text-slate-600">{student.regNo}</p>
                      </div>
                      <span className="font-bold text-red-600">{student.stressData.camera.avg}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'requests' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-slate-800">Admin Requests</h2>
              <button
                onClick={() => setShowRequestModal(true)}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <Send size={20} />
                <span>Request Admin</span>
              </button>
            </div>

            <div className="space-y-4">
              {user.requests.map((request) => (
                <div
                  key={request.id}
                  className="bg-white rounded-xl shadow-sm p-6 border-l-4"
                  style={{
                    borderLeftColor: request.status === 'accepted' ? '#10b981' : '#f59e0b',
                  }}
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div className="flex-1">
                      <p className="text-slate-800 mb-2">{request.message}</p>
                      <p className="text-sm text-slate-500">{request.date}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {request.status === 'accepted' ? (
                        <>
                          <CheckCircle2 className="text-green-600" size={20} />
                          <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                            Accepted
                          </span>
                        </>
                      ) : (
                        <>
                          <Clock className="text-orange-600" size={20} />
                          <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm font-medium">
                            Pending
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {showRequestModal && (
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
            <h2 className="text-2xl font-bold text-slate-800 mb-4">Request Admin Support</h2>
            <textarea
              value={requestMessage}
              onChange={(e) => setRequestMessage(e.target.value)}
              className="w-full border border-slate-300 rounded-lg p-3 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[120px]"
              placeholder="Describe your request..."
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowRequestModal(false)}
                className="flex-1 py-3 border border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleRequestSubmit}
                className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Send Request
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
