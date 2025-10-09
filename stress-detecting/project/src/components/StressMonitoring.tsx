import React, { useState, useEffect } from 'react';
import { Camera, Users, AlertTriangle, TrendingUp, Activity } from 'lucide-react';
import { StaffAnalytics } from '../api/firebaseStressAPI';

interface StressAnalyticsProps {
  userRole: 'staff' | 'admin';
}

const StressMonitoring: React.FC<StressAnalyticsProps> = () => {
  const [analytics, setAnalytics] = useState<StaffAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStressAnalytics = async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        throw new Error('Authentication token not found');
      }

      // For now, use mock data until backend is connected
      // TODO: Replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API delay

      const mockAnalytics: StaffAnalytics = {
        total_students: 25,
        high_stress_count: 2,
        average_stress: 45.2,
        stress_distribution: {
          low: 12,
          medium: 8,
          high: 5
        },
        emotion_distribution: {
          happy: 12,
          neutral: 8,
          sad: 3,
          angry: 2
        },
        recent_alerts: [
          {
            user_id: '1',
            stress_level: 78.5,
            timestamp: new Date().toISOString(),
            location: 'Computer Science Building'
          },
          {
            user_id: '2', 
            stress_level: 72.3,
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            location: 'Engineering Building'
          }
        ],
        hourly_data: [
          { hour: 9, average_stress: 35.2, count: 5 },
          { hour: 10, average_stress: 42.1, count: 8 },
          { hour: 11, average_stress: 48.7, count: 12 },
          { hour: 12, average_stress: 52.3, count: 15 },
          { hour: 13, average_stress: 45.9, count: 10 },
          { hour: 14, average_stress: 38.4, count: 7 }
        ],
        last_updated: new Date().toISOString()
      };

      setAnalytics(mockAnalytics);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch stress analytics');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStressAnalytics();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchStressAnalytics();
  };

  const getStressColor = (stress: number) => {
    if (stress < 40) return 'text-green-600';
    if (stress < 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        Error: {error}
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="text-center text-gray-500">
        No stress data available
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Activity className="text-blue-600" size={28} />
          Stress Monitoring Dashboard
        </h2>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {refreshing ? 'Refreshing...' : 'Refresh Data'}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Students</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.total_students}</p>
            </div>
            <Users className="text-blue-600" size={32} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Average Stress</p>
              <p className={`text-2xl font-bold ${getStressColor(analytics.average_stress)}`}>
                {analytics.average_stress.toFixed(1)}%
              </p>
            </div>
            <TrendingUp className="text-green-600" size={32} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">High Stress</p>
              <p className="text-2xl font-bold text-red-600">{analytics.high_stress_count}</p>
            </div>
            <AlertTriangle className="text-red-600" size={32} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Recent Alerts</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.recent_alerts.length}</p>
            </div>
            <Camera className="text-purple-600" size={32} />
          </div>
        </div>
      </div>

      {/* Stress Distribution */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Stress Level Distribution</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">{analytics.stress_distribution.low}</div>
            <div className="text-sm text-gray-600">Low</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-600">{analytics.stress_distribution.medium}</div>
            <div className="text-sm text-gray-600">Medium</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-red-600">{analytics.stress_distribution.high}</div>
            <div className="text-sm text-gray-600">High</div>
          </div>
        </div>
      </div>

      {/* Recent Alerts */}
      {analytics.recent_alerts.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="text-red-600" size={24} />
            <h3 className="text-lg font-semibold text-red-800">Recent High Stress Alerts</h3>
          </div>
          <div className="space-y-3">
            {analytics.recent_alerts.map((alert, index) => (
              <div key={index} className="bg-white p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-medium text-gray-900">User ID: {alert.user_id}</h4>
                    <p className="text-sm text-gray-600">{alert.location || 'Unknown location'}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-red-600">{alert.stress_level.toFixed(1)}%</div>
                    <div className="text-xs text-gray-500">
                      {new Date(alert.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Hourly Stress Data */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-800">Hourly Stress Data</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {analytics.hourly_data.map((hourData, index) => (
            <div key={index} className="p-6 hover:bg-gray-50">
              <div className="flex justify-between items-center">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{hourData.hour}:00</h4>
                  <p className="text-sm text-gray-600">{hourData.count} readings</p>
                </div>
                <div className="text-center mx-4">
                  <div className={`text-lg font-bold ${getStressColor(hourData.average_stress)}`}>
                    {hourData.average_stress.toFixed(1)}%
                  </div>
                  <div className="text-xs text-gray-500">Average</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StressMonitoring;