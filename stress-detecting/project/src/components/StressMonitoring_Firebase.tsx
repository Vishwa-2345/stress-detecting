import React, { useState, useEffect } from 'react';
import { Camera, Users, AlertTriangle, TrendingUp, Activity, RefreshCw } from 'lucide-react';
import { firebaseStressAPI, StaffAnalytics, AdminDashboardData } from '../api/firebaseStressAPI';

interface StressAnalyticsProps {
  userRole: 'staff' | 'admin';
}

interface AlertData {
  user_id: string;
  stress_level: number;
  timestamp: string;
  location?: string;
}

const StressMonitoring: React.FC<StressAnalyticsProps> = ({ userRole }) => {
  const [analytics, setAnalytics] = useState<StaffAnalytics | null>(null);
  const [adminData, setAdminData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStressAnalytics = async () => {
    try {
      setError(null);
      
      if (userRole === 'admin') {
        const data = await firebaseStressAPI.getAdminDashboardData();
        setAdminData(data);
        setAnalytics(data.analytics);
      } else {
        const data = await firebaseStressAPI.getStaffAnalytics();
        setAnalytics(data);
      }
      
    } catch (error) {
      console.error('Error fetching stress analytics:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch stress analytics');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStressAnalytics();
  }, [userRole]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchStressAnalytics();
  };

  const getStressColor = (stressLevel: number) => {
    if (stressLevel < 30) return 'text-green-600';
    if (stressLevel <= 75) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-red-800 mb-2">Error Loading Data</h3>
        <p className="text-red-600 mb-4">{error}</p>
        <button
          onClick={handleRefresh}
          className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
        <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-600 mb-2">No Data Available</h3>
        <p className="text-gray-500">No stress analysis data found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Stress Monitoring Dashboard</h2>
          <p className="text-gray-600">Real-time student stress analysis from camera feeds</p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <Users className="h-8 w-8 text-blue-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">Total Students</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.total_students}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <TrendingUp className="h-8 w-8 text-green-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">Average Stress</p>
              <p className={`text-2xl font-bold ${getStressColor(analytics.average_stress)}`}>
                {analytics.average_stress.toFixed(1)}%
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <AlertTriangle className="h-8 w-8 text-red-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">High Stress Alerts</p>
              <p className="text-2xl font-bold text-red-600">{analytics.high_stress_count}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <Camera className="h-8 w-8 text-purple-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">Total Analyses</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.recent_alerts.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stress Distribution */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Stress Level Distribution</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">{analytics.stress_distribution.low}</div>
            <div className="text-sm text-gray-600">Low Stress</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-600">{analytics.stress_distribution.medium}</div>
            <div className="text-sm text-gray-600">Medium Stress</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-red-600">{analytics.stress_distribution.high}</div>
            <div className="text-sm text-gray-600">High Stress</div>
          </div>
        </div>
      </div>

      {/* Emotion Distribution */}
      {Object.keys(analytics.emotion_distribution).length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Emotion Distribution</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(analytics.emotion_distribution).map(([emotion, count]) => (
              <div key={emotion} className="text-center">
                <div className="text-2xl font-bold text-blue-600">{count}</div>
                <div className="text-sm text-gray-600 capitalize">{emotion}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent High Stress Alerts */}
      {analytics.recent_alerts.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent High Stress Alerts</h3>
          <div className="space-y-3">
            {analytics.recent_alerts.slice(0, 5).map((alert: AlertData, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                <div>
                  <p className="font-medium text-red-800">Student: {alert.user_id}</p>
                  <p className="text-sm text-red-600">
                    Stress Level: {alert.stress_level}% 
                    {alert.location && ` • Location: ${alert.location}`}
                  </p>
                </div>
                <div className="text-sm text-red-500">
                  {formatTimestamp(alert.timestamp)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Hourly Stress Data Chart */}
      {analytics.hourly_data.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Hourly Stress Trends</h3>
          <div className="grid grid-cols-6 md:grid-cols-12 gap-2">
            {analytics.hourly_data.map((hourData, index) => (
              <div key={index} className="text-center">
                <div 
                  className="bg-blue-100 rounded-t px-2 py-1"
                  style={{ 
                    height: `${Math.max(20, (hourData.average_stress / 100) * 60)}px`,
                    backgroundColor: hourData.average_stress > 75 ? '#EF4444' : 
                                   hourData.average_stress > 50 ? '#F59E0B' : '#10B981'
                  }}
                />
                <div className="text-xs text-gray-600 mt-1">{hourData.hour}h</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Admin-specific data */}
      {userRole === 'admin' && adminData && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">System Statistics</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{adminData.statistics.total_analyses}</div>
              <div className="text-sm text-gray-600">Total Analyses</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{adminData.statistics.today_analyses}</div>
              <div className="text-sm text-gray-600">Today's Analyses</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{adminData.statistics.high_stress_today}</div>
              <div className="text-sm text-gray-600">High Stress Today</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{adminData.system_status}</div>
              <div className="text-sm text-gray-600">System Status</div>
            </div>
          </div>
        </div>
      )}

      {/* Last Updated */}
      <div className="text-center text-sm text-gray-500">
        Last updated: {formatTimestamp(analytics.last_updated)}
      </div>
    </div>
  );
};

export default StressMonitoring;