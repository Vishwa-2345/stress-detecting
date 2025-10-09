import { useState } from 'react';
import { motion } from 'framer-motion';
import Header from '../components/Header';
import Navbar from '../components/Navbar';
import AdminMessages from '../components/AdminMessages';
import AdminCounselling from '../components/AdminCounselling';
import AdminFeedback from '../components/AdminFeedback';
import PieChartComponent from '../components/Charts/PieChartComponent';
import LineChartComponent from '../components/Charts/LineChartComponent';
import CalendarPicker from '../components/CalendarPicker';
import { Admin, studentsData } from '../data/mockData';
import { AlertTriangle } from 'lucide-react';

interface AdminDashboardProps {
  user: Admin;
  onLogout: () => void;
}

export default function AdminDashboard({ user, onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedDate, setSelectedDate] = useState('2025-03-15');
  const [selectedDepartment, setSelectedDepartment] = useState('all');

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
                <div className="text-gray-500 text-sm italic">
                  No stress points data available
                </div>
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

        {activeTab === 'feedback' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <AdminFeedback />
          </motion.div>
        )}

        {activeTab === 'messages' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <AdminMessages />
          </motion.div>
        )}

        {activeTab === 'counselling' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <AdminCounselling />
          </motion.div>
        )}
      </div>
    </div>
  );
}
