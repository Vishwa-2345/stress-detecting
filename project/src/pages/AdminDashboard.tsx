import { useState } from 'react';
import { motion } from 'framer-motion';
import Header from '../components/Header';
import Navbar from '../components/Navbar';
import PieChartComponent from '../components/Charts/PieChartComponent';
import LineChartComponent from '../components/Charts/LineChartComponent';
import CalendarPicker from '../components/CalendarPicker';
import { Admin, studentsData, staffData, anonymousMessages } from '../data/mockData';
import { AlertTriangle, Filter, CheckCircle2 } from 'lucide-react';

interface AdminDashboardProps {
  user: Admin;
  onLogout: () => void;
  onUpdateStaffRequests: (staffId: number, requestId: number) => void;
}

export default function AdminDashboard({ user, onLogout, onUpdateStaffRequests }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedDate, setSelectedDate] = useState('2025-03-15');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [messageFilter, setMessageFilter] = useState<'all' | 'daily' | 'monthly'>('all');
  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<{ staffId: number; requestId: number } | null>(null);

  const overStressedStudents = studentsData.filter((s) => s.stressData.camera.avg > 75);

  const aggregateAllData = () => {
    let totalPositive = 0;
    let totalNeutral = 0;
    let totalNegative = 0;

    studentsData.forEach((s) => {
      totalPositive += s.stressData.text.positive;
      totalNeutral += s.stressData.text.neutral;
      totalNegative += s.stressData.text.negative;
    });

    const total = totalPositive + totalNeutral + totalNegative;
    return [
      { name: 'Positive', value: Math.round((totalPositive / total) * 100) },
      { name: 'Neutral', value: Math.round((totalNeutral / total) * 100) },
      { name: 'Negative', value: Math.round((totalNegative / total) * 100) },
    ];
  };

  const aggregateTrend = () => {
    const months = ['Jan', 'Feb', 'Mar'];
    return months.map((month) => {
      const monthData = studentsData.map((s) =>
        s.stressData.timeline.find((t) => t.month === month)
      );
      const avgStress =
        monthData.reduce((sum, m) => sum + (m?.stress || 0), 0) / monthData.length;
      return { month, stress: Math.round(avgStress) };
    });
  };

  const handleAcceptRequest = (staffId: number, requestId: number) => {
    setSelectedRequest({ staffId, requestId });
    setShowAcceptModal(true);
  };

  const confirmAccept = () => {
    if (selectedRequest) {
      onUpdateStaffRequests(selectedRequest.staffId, selectedRequest.requestId);
      setShowAcceptModal(false);
      setSelectedRequest(null);
    }
  };

  const allRequests = staffData.flatMap((staff) =>
    staff.requests.map((req) => ({
      ...req,
      staffId: staff.id,
      staffName: staff.name,
    }))
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <Header userName={user.name} onLogout={onLogout} />
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} role="admin" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mt-[144px]">
        {activeTab === 'overview' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
              <h2 className="text-2xl font-bold text-slate-800">University Stress Overview</h2>
              <div className="flex flex-col sm:flex-row gap-3">
                <select
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Departments</option>
                  <option value="science">Science</option>
                  <option value="arts">Arts</option>
                </select>
                <CalendarPicker selectedDate={selectedDate} onChange={setSelectedDate} />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Overall Sentiment</h3>
                <PieChartComponent
                  data={aggregateAllData()}
                  colors={['#10b981', '#f59e0b', '#ef4444']}
                />
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Stress Trend</h3>
                <LineChartComponent data={aggregateTrend()} />
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-4">Key Stress Points</h3>
              <div className="flex flex-wrap gap-2">
                {Array.from(
                  new Set(studentsData.flatMap((s) => s.stressData.keywords))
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

        {activeTab === 'overstressed' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="text-red-600" size={28} />
              <h2 className="text-2xl font-bold text-slate-800">Over Stressed Students</h2>
              <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-bold">
                {overStressedStudents.length} Students
              </span>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-xl p-6">
              <p className="text-red-800 mb-6">
                These students have stress levels above 75% and may require immediate attention.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {overStressedStudents.map((student) => (
                  <div
                    key={student.id}
                    className="bg-white rounded-lg p-5 border-l-4 border-red-600 shadow-sm"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-bold text-slate-800">{student.name}</h3>
                        <p className="text-sm text-slate-600">{student.regNo}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-red-600">
                          {student.stressData.camera.avg}%
                        </p>
                        <p className="text-xs text-slate-500">Stress Level</p>
                      </div>
                    </div>
                    <div className="border-t border-slate-200 pt-3">
                      <p className="text-xs text-slate-600 mb-1">Class: {student.class}{student.section}</p>
                      <p className="text-xs text-slate-600">
                        Key Issues: {student.stressData.keywords.slice(0, 2).join(', ')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'messages' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-2xl font-bold text-slate-800">Anonymous Messages</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setMessageFilter('all')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    messageFilter === 'all'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setMessageFilter('daily')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    messageFilter === 'daily'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                  }`}
                >
                  Daily
                </button>
                <button
                  onClick={() => setMessageFilter('monthly')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    messageFilter === 'monthly'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                  }`}
                >
                  Monthly
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {anonymousMessages.map((msg) => (
                <div key={msg.id} className="bg-white rounded-xl shadow-sm p-6">
                  <p className="text-slate-800 mb-3">{msg.message}</p>
                  <p className="text-sm text-slate-500">{msg.date}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'requests' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <h2 className="text-2xl font-bold text-slate-800">Staff Requests</h2>

            <div className="space-y-4">
              {allRequests.map((request) => (
                <div
                  key={`${request.staffId}-${request.id}`}
                  className="bg-white rounded-xl shadow-sm p-6 border-l-4"
                  style={{
                    borderLeftColor: request.status === 'accepted' ? '#10b981' : '#f59e0b',
                  }}
                >
                  <div className="flex flex-col lg:flex-row justify-between items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-bold text-slate-800">{request.staffName}</h3>
                        {request.status === 'accepted' && (
                          <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                            Accepted
                          </span>
                        )}
                      </div>
                      <p className="text-slate-700 mb-2">{request.message}</p>
                      <p className="text-sm text-slate-500">{request.date}</p>
                    </div>
                    {request.status === 'pending' && (
                      <button
                        onClick={() => handleAcceptRequest(request.staffId, request.id)}
                        className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center gap-2 whitespace-nowrap"
                      >
                        <CheckCircle2 size={18} />
                        <span>Accept</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {showAcceptModal && (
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
            <div className="flex justify-center mb-4">
              <CheckCircle2 className="text-green-600" size={64} />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2 text-center">Request Accepted!</h2>
            <p className="text-slate-600 text-center mb-6">
              The staff member will be notified that their request has been accepted.
            </p>
            <button
              onClick={confirmAccept}
              className="w-full py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
            >
              Confirm
            </button>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
