/**
 * Analytics and Reporting
 * Business performance metrics and insights
 */

'use client';

import { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Phone,
  Calendar,
  DollarSign,
  Clock,
  Users,
  AlertCircle,
  CheckCircle,
  BarChart3
} from 'lucide-react';

interface AnalyticsData {
  callMetrics: {
    totalCalls: number;
    answeredCalls: number;
    missedCalls: number;
    avgDuration: number;
    answerRate: number;
    trend: number;
  };
  bookingMetrics: {
    totalBookings: number;
    bookingRate: number;
    completedJobs: number;
    cancelledJobs: number;
    trend: number;
  };
  revenueMetrics: {
    thisMonth: number;
    lastMonth: number;
    avgJobValue: number;
    trend: number;
  };
  performanceMetrics: {
    avgResponseTime: number;
    customerSatisfaction: number;
    aiAccuracy: number;
  };
}

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, [timeRange]);

  const loadAnalytics = () => {
    setLoading(true);

    // Simulate API call
    setTimeout(() => {
      setData({
        callMetrics: {
          totalCalls: 248,
          answeredCalls: 239,
          missedCalls: 9,
          avgDuration: 142, // seconds
          answerRate: 96.4,
          trend: 12.5,
        },
        bookingMetrics: {
          totalBookings: 186,
          bookingRate: 75.0,
          completedJobs: 168,
          cancelledJobs: 18,
          trend: 8.3,
        },
        revenueMetrics: {
          thisMonth: 28450,
          lastMonth: 24200,
          avgJobValue: 169,
          trend: 17.6,
        },
        performanceMetrics: {
          avgResponseTime: 2.4, // seconds
          customerSatisfaction: 4.7, // out of 5
          aiAccuracy: 92.3, // percentage
        },
      });

      setLoading(false);
    }, 500);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const TrendBadge = ({ value }: { value: number }) => {
    const isPositive = value >= 0;

    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
          isPositive
            ? 'bg-green-100 text-green-800'
            : 'bg-red-100 text-red-800'
        }`}
      >
        {isPositive ? (
          <TrendingUp className="w-3 h-3" />
        ) : (
          <TrendingDown className="w-3 h-3" />
        )}
        {Math.abs(value)}%
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-600 mt-1">Track your business performance and insights</p>
        </div>

        {/* Time Range Selector */}
        <div className="flex gap-2">
          {[
            { value: '7d', label: '7 Days' },
            { value: '30d', label: '30 Days' },
            { value: '90d', label: '90 Days' },
          ].map((range) => (
            <button
              key={range.value}
              onClick={() => setTimeRange(range.value as typeof timeRange)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                timeRange === range.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Calls */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-lg bg-blue-50">
              <Phone className="w-6 h-6 text-blue-600" />
            </div>
            <TrendBadge value={data.callMetrics.trend} />
          </div>
          <h3 className="text-3xl font-bold text-gray-900">{data.callMetrics.totalCalls}</h3>
          <p className="text-sm text-gray-600 mt-1">Total Calls</p>
          <div className="mt-4 pt-4 border-t border-gray-200 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Answered</span>
              <span className="text-gray-900 font-semibold">{data.callMetrics.answeredCalls}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Answer Rate</span>
              <span className="text-green-600 font-semibold">{data.callMetrics.answerRate}%</span>
            </div>
          </div>
        </div>

        {/* Bookings */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-lg bg-green-50">
              <Calendar className="w-6 h-6 text-green-600" />
            </div>
            <TrendBadge value={data.bookingMetrics.trend} />
          </div>
          <h3 className="text-3xl font-bold text-gray-900">{data.bookingMetrics.totalBookings}</h3>
          <p className="text-sm text-gray-600 mt-1">Appointments Booked</p>
          <div className="mt-4 pt-4 border-t border-gray-200 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Booking Rate</span>
              <span className="text-green-600 font-semibold">{data.bookingMetrics.bookingRate}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Completed</span>
              <span className="text-gray-900 font-semibold">{data.bookingMetrics.completedJobs}</span>
            </div>
          </div>
        </div>

        {/* Revenue */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-lg bg-purple-50">
              <DollarSign className="w-6 h-6 text-purple-600" />
            </div>
            <TrendBadge value={data.revenueMetrics.trend} />
          </div>
          <h3 className="text-3xl font-bold text-gray-900">
            ${data.revenueMetrics.thisMonth.toLocaleString()}
          </h3>
          <p className="text-sm text-gray-600 mt-1">Revenue (This Month)</p>
          <div className="mt-4 pt-4 border-t border-gray-200 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Last Month</span>
              <span className="text-gray-900 font-semibold">
                ${data.revenueMetrics.lastMonth.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Avg Job Value</span>
              <span className="text-gray-900 font-semibold">${data.revenueMetrics.avgJobValue}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Response Time */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Response Time</h3>
            <Clock className="w-5 h-5 text-gray-400" />
          </div>
          <div className="text-3xl font-bold text-gray-900">
            {data.performanceMetrics.avgResponseTime}s
          </div>
          <div className="mt-2">
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="text-gray-600">Target: &lt;3s</span>
              <CheckCircle className="w-4 h-4 text-green-600" />
            </div>
            <div className="bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-600 h-2 rounded-full"
                style={{
                  width: `${Math.min(
                    (3 / data.performanceMetrics.avgResponseTime) * 100,
                    100
                  )}%`,
                }}
              ></div>
            </div>
          </div>
        </div>

        {/* Customer Satisfaction */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Customer Satisfaction</h3>
            <Users className="w-5 h-5 text-gray-400" />
          </div>
          <div className="text-3xl font-bold text-gray-900">
            {data.performanceMetrics.customerSatisfaction}/5.0
          </div>
          <div className="mt-2 flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <div
                key={star}
                className={`w-6 h-6 ${
                  star <= data.performanceMetrics.customerSatisfaction
                    ? 'text-yellow-400'
                    : 'text-gray-300'
                }`}
              >
                ★
              </div>
            ))}
          </div>
        </div>

        {/* AI Accuracy */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">AI Accuracy</h3>
            <BarChart3 className="w-5 h-5 text-gray-400" />
          </div>
          <div className="text-3xl font-bold text-gray-900">
            {data.performanceMetrics.aiAccuracy}%
          </div>
          <div className="mt-2">
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="text-gray-600">Target: &gt;85%</span>
              <CheckCircle className="w-4 h-4 text-green-600" />
            </div>
            <div className="bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full"
                style={{ width: `${data.performanceMetrics.aiAccuracy}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Call Volume Chart (Placeholder) */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Call Volume Trend</h3>
          <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
            <div className="text-center text-gray-500">
              <BarChart3 className="w-12 h-12 mx-auto mb-2" />
              <p>Chart visualization</p>
              <p className="text-sm">(Integrate charting library)</p>
            </div>
          </div>
        </div>

        {/* Revenue Chart (Placeholder) */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Growth</h3>
          <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
            <div className="text-center text-gray-500">
              <TrendingUp className="w-12 h-12 mx-auto mb-2" />
              <p>Chart visualization</p>
              <p className="text-sm">(Integrate charting library)</p>
            </div>
          </div>
        </div>
      </div>

      {/* Insights */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Insights</h3>
        <div className="space-y-3">
          <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
            <div>
              <div className="font-semibold text-green-900">Excellent call answer rate</div>
              <div className="text-sm text-green-800">
                Your 96.4% answer rate is above the industry average of 85%
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
            <TrendingUp className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <div className="font-semibold text-blue-900">Revenue growing steadily</div>
              <div className="text-sm text-blue-800">
                17.6% increase compared to last period - keep up the great work!
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg">
            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
            <div>
              <div className="font-semibold text-yellow-900">Opportunity to improve</div>
              <div className="text-sm text-yellow-800">
                {data.bookingMetrics.cancelledJobs} jobs cancelled - consider follow-up strategies
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
