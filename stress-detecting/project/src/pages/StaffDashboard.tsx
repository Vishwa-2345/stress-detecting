import { useState } from 'react';
import { motion } from 'framer-motion';
import Header from '../components/Header';
import Navbar from '../components/Navbar';
import StaffCounselling from '../components/StaffCounselling';
import PieChartComponent from '../components/Charts/PieChartComponent';
import LineChartComponent from '../components/Charts/LineChartComponent';
import CalendarPicker from '../components/CalendarPicker';
import { Staff, studentsData } from '../data/mockData';
import { AlertTriangle } from 'lucide-react';

interface StaffDashboardProps {
  user: Staff;
  onLogout: () => void;
}

export default function StaffDashboard({ user, onLogout }: StaffDashboardProps) {
  const [activeTab, setActiveTab] = useState('analytics');
  const [selectedDate, setSelectedDate] = useState('2025-03-15');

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
              <h3 className="text-lg font-semibold text-slate-800 mb-6">Camera Analysis</h3>
              
              {/* Header Row */}
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-200">
                <div className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                  Student Name
                </div>
                <div className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                  Percentage
                </div>
              </div>

              {/* Student List */}
              <div className="space-y-6">
                {mentees.map((mentee) => (
                  <div key={mentee.id} className="flex items-center justify-between">
                    {/* Student Name */}
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 text-lg">
                        {mentee.name.toUpperCase()}
                      </h4>
                    </div>
                    
                    {/* Percentage and Progress Bar */}
                    <div className="flex items-center gap-4 min-w-[200px]">
                      {/* Progress Bar */}
                      <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            mentee.stressData.camera.avg > 75
                              ? 'bg-red-500'
                              : mentee.stressData.camera.avg > 60
                              ? 'bg-orange-500'
                              : 'bg-green-500'
                          }`}
                          style={{ width: `${mentee.stressData.camera.avg}%` }}
                        />
                      </div>
                      
                      {/* Percentage Text */}
                      <div className={`text-lg font-bold min-w-[50px] text-right ${
                        mentee.stressData.camera.avg > 75
                          ? 'text-red-600'
                          : mentee.stressData.camera.avg > 60
                          ? 'text-orange-600'
                          : 'text-green-600'
                      }`}>
                        {mentee.stressData.camera.avg}%
                      </div>
                    </div>
                  </div>
                ))}
                
                {mentees.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No mentees assigned
                  </div>
                )}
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

        {activeTab === 'counselling' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <StaffCounselling staffId={user.id.toString()} staffName={user.name} />
          </motion.div>
        )}
      </div>
    </div>
  );
}
