/**
 * Dashboard Overview Page
 * Shows key metrics, recent activity, and quick actions
 */

'use client';

import { useState, useEffect } from 'react';
import {
  Phone,
  Calendar,
  Users,
  DollarSign,
  TrendingUp,
  Clock,
  AlertCircle,
  CheckCircle
} from 'lucide-react';

interface DashboardStats {
  callsToday: number;
  appointmentsToday: number;
  activeCustomers: number;
  revenueThisMonth: number;
  callAnswerRate: number;
  bookingRate: number;
}

interface RecentActivity {
  id: number;
  type: 'call' | 'appointment' | 'customer';
  title: string;
  description: string;
  time: string;
  status: 'success' | 'warning' | 'error';
}

export default function DashboardOverview() {
  const [stats, setStats] = useState<DashboardStats>({
    callsToday: 0,
    appointmentsToday: 0,
    activeCustomers: 0,
    revenueThisMonth: 0,
    callAnswerRate: 0,
    bookingRate: 0,
  });

  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    // Simulate API call
    setTimeout(() => {
      setStats({
        callsToday: 24,
        appointmentsToday: 18,
        activeCustomers: 142,
        revenueThisMonth: 28450,
        callAnswerRate: 96.5,
        bookingRate: 75,
      });

      setRecentActivity([
        {
          id: 1,
          type: 'call',
          title: 'Emergency Call - No Power',
          description: 'John Smith, Joondalup - Dispatched',
          time: '5 mins ago',
          status: 'error'
        },
        {
          id: 2,
          type: 'appointment',
          title: 'Appointment Confirmed',
          description: 'Pool service for Sarah Jones, Fremantle',
          time: '12 mins ago',
          status: 'success'
        },
        {
          id: 3,
          type: 'call',
          title: 'Quote Request',
          description: 'Air conditioning installation, Subiaco',
          time: '28 mins ago',
          status: 'warning'
        },
      ]);

      setLoading(false);
    }, 500);
  };

  const statCards = [
    {
      name: 'Calls Today',
      value: stats.callsToday,
      icon: Phone,
      color: 'blue',
      trend: '+12%',
    },
    {
      name: 'Appointments',
      value: stats.appointmentsToday,
      icon: Calendar,
      color: 'green',
      trend: '+8%',
    },
    {
      name: 'Active Customers',
      value: stats.activeCustomers,
      icon: Users,
      color: 'purple',
      trend: '+24',
    },
    {
      name: 'Revenue (MTD)',
      value: `$${stats.revenueThisMonth.toLocaleString()}`,
      icon: DollarSign,
      color: 'yellow',
      trend: '+18%',
    },
  ];

  const performanceMetrics = [
    {
      name: 'Call Answer Rate',
      value: `${stats.callAnswerRate}%`,
      target: '95%',
      status: stats.callAnswerRate >= 95 ? 'success' : 'warning',
    },
    {
      name: 'Booking Rate',
      value: `${stats.bookingRate}%`,
      target: '70%',
      status: stats.bookingRate >= 70 ? 'success' : 'warning',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-600 mt-1">
          Welcome back! Here's what's happening with your business today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.name}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
            >
              <div className="flex items-center justify-between">
                <div className={`p-3 rounded-lg bg-${stat.color}-50`}>
                  <Icon className={`w-6 h-6 text-${stat.color}-600`} />
                </div>
                <span className="text-sm font-medium text-green-600 flex items-center gap-1">
                  <TrendingUp className="w-4 h-4" />
                  {stat.trend}
                </span>
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                <p className="text-sm text-gray-600 mt-1">{stat.name}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {performanceMetrics.map((metric) => (
          <div
            key={metric.name}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">{metric.name}</h3>
              {metric.status === 'success' ? (
                <CheckCircle className="w-5 h-5 text-green-600" />
              ) : (
                <AlertCircle className="w-5 h-5 text-yellow-600" />
              )}
            </div>
            <div className="mt-4">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-gray-900">{metric.value}</span>
                <span className="text-sm text-gray-600">/ {metric.target} target</span>
              </div>
              <div className="mt-3 bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    metric.status === 'success' ? 'bg-green-600' : 'bg-yellow-600'
                  }`}
                  style={{
                    width: `${Math.min(
                      (parseFloat(metric.value) / parseFloat(metric.target)) * 100,
                      100
                    )}%`,
                  }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Recent Activity</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {recentActivity.map((activity) => (
            <div key={activity.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-start gap-4">
                <div
                  className={`p-2 rounded-lg ${
                    activity.status === 'success'
                      ? 'bg-green-50'
                      : activity.status === 'warning'
                      ? 'bg-yellow-50'
                      : 'bg-red-50'
                  }`}
                >
                  {activity.type === 'call' && (
                    <Phone
                      className={`w-5 h-5 ${
                        activity.status === 'success'
                          ? 'text-green-600'
                          : activity.status === 'warning'
                          ? 'text-yellow-600'
                          : 'text-red-600'
                      }`}
                    />
                  )}
                  {activity.type === 'appointment' && (
                    <Calendar className="w-5 h-5 text-green-600" />
                  )}
                  {activity.type === 'customer' && (
                    <Users className="w-5 h-5 text-blue-600" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{activity.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                </div>
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <Clock className="w-4 h-4" />
                  {activity.time}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
