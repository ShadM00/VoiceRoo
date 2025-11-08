/**
 * Appointments Calendar View
 * Visual calendar with drag-and-drop scheduling
 */

'use client';

import { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  User,
  Phone,
  AlertCircle,
  Plus,
  Filter
} from 'lucide-react';

interface Appointment {
  id: number;
  customerName: string;
  customerPhone: string;
  serviceType: string;
  address: string;
  suburb: string;
  date: string; // YYYY-MM-DD
  timeStart: string; // HH:MM
  timeEnd: string; // HH:MM
  status: 'confirmed' | 'pending' | 'completed' | 'cancelled';
  urgency: 'emergency' | 'urgent' | 'standard';
  quotedPrice?: number;
}

export default function AppointmentsPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<'day' | 'week' | 'month'>('week');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    loadAppointments();
  }, [currentDate]);

  const loadAppointments = () => {
    // Simulate API call
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    setAppointments([
      {
        id: 1,
        customerName: 'John Smith',
        customerPhone: '+61412345678',
        serviceType: 'Electrical Emergency',
        address: '123 Main St',
        suburb: 'Joondalup',
        date: today.toISOString().split('T')[0],
        timeStart: '09:00',
        timeEnd: '10:00',
        status: 'confirmed',
        urgency: 'emergency',
        quotedPrice: 250,
      },
      {
        id: 2,
        customerName: 'Sarah Jones',
        customerPhone: '+61423456789',
        serviceType: 'Pool Maintenance',
        address: '456 Beach Rd',
        suburb: 'Fremantle',
        date: today.toISOString().split('T')[0],
        timeStart: '11:00',
        timeEnd: '12:30',
        status: 'confirmed',
        urgency: 'standard',
        quotedPrice: 180,
      },
      {
        id: 3,
        customerName: 'Mike Brown',
        customerPhone: '+61434567890',
        serviceType: 'Air Conditioning Service',
        address: '789 Park Ave',
        suburb: 'Subiaco',
        date: tomorrow.toISOString().split('T')[0],
        timeStart: '14:00',
        timeEnd: '16:00',
        status: 'pending',
        urgency: 'standard',
      },
    ]);
  };

  const getWeekDays = () => {
    const start = new Date(currentDate);
    start.setDate(start.getDate() - start.getDay()); // Start from Sunday

    const days = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      days.push(date);
    }
    return days;
  };

  const getDayAppointments = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return appointments.filter((apt) => apt.date === dateStr);
  };

  const timeSlots = Array.from({ length: 24 }, (_, i) => {
    const hour = i.toString().padStart(2, '0');
    return `${hour}:00`;
  });

  const getAppointmentPosition = (apt: Appointment) => {
    const [startHour, startMin] = apt.timeStart.split(':').map(Number);
    const [endHour, endMin] = apt.timeEnd.split(':').map(Number);

    const top = ((startHour + startMin / 60) / 24) * 100;
    const duration = endHour - startHour + (endMin - startMin) / 60;
    const height = (duration / 24) * 100;

    return { top: `${top}%`, height: `${height}%` };
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 border-green-300 text-green-900';
      case 'pending':
        return 'bg-yellow-100 border-yellow-300 text-yellow-900';
      case 'completed':
        return 'bg-gray-100 border-gray-300 text-gray-900';
      case 'cancelled':
        return 'bg-red-100 border-red-300 text-red-900';
      default:
        return 'bg-gray-100 border-gray-300 text-gray-900';
    }
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
    setCurrentDate(newDate);
  };

  const weekDays = getWeekDays();
  const isToday = (date: Date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Appointments</h1>
          <p className="text-gray-600 mt-1">Manage your appointment schedule</p>
        </div>

        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2">
          <Plus className="w-5 h-5" />
          New Appointment
        </button>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        {/* Navigation */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigateWeek('prev')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <h2 className="text-xl font-semibold text-gray-900 min-w-[200px] text-center">
            {weekDays[0].toLocaleDateString('en-AU', { month: 'long', year: 'numeric' })}
          </h2>

          <button
            onClick={() => navigateWeek('next')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <button
            onClick={() => setCurrentDate(new Date())}
            className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors font-medium"
          >
            Today
          </button>
        </div>

        {/* View Toggle */}
        <div className="flex gap-2">
          {['day', 'week', 'month'].map((v) => (
            <button
              key={v}
              onClick={() => setView(v as typeof view)}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                view === v
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {/* Week Header */}
        <div className="grid grid-cols-8 border-b border-gray-200">
          <div className="p-4 bg-gray-50"></div>
          {weekDays.map((day) => (
            <div
              key={day.toISOString()}
              className={`p-4 text-center border-l border-gray-200 ${
                isToday(day) ? 'bg-blue-50' : 'bg-gray-50'
              }`}
            >
              <div className="text-sm text-gray-600">
                {day.toLocaleDateString('en-AU', { weekday: 'short' })}
              </div>
              <div
                className={`text-2xl font-bold mt-1 ${
                  isToday(day) ? 'text-blue-600' : 'text-gray-900'
                }`}
              >
                {day.getDate()}
              </div>
            </div>
          ))}
        </div>

        {/* Time Grid */}
        <div className="grid grid-cols-8 relative" style={{ height: '800px' }}>
          {/* Time Labels */}
          <div className="border-r border-gray-200 bg-gray-50">
            {timeSlots.filter((_, i) => i % 2 === 0).map((time) => (
              <div key={time} className="h-16 border-b border-gray-200 px-2 py-1 text-xs text-gray-600">
                {time}
              </div>
            ))}
          </div>

          {/* Day Columns */}
          {weekDays.map((day, dayIndex) => {
            const dayApts = getDayAppointments(day);

            return (
              <div
                key={day.toISOString()}
                className="relative border-r border-gray-200"
              >
                {/* Hour Lines */}
                {timeSlots.map((time, i) => (
                  <div
                    key={time}
                    className={`absolute left-0 right-0 border-t ${
                      i % 2 === 0 ? 'border-gray-200' : 'border-gray-100'
                    }`}
                    style={{ top: `${(i / 24) * 100}%` }}
                  ></div>
                ))}

                {/* Appointments */}
                {dayApts.map((apt) => {
                  const pos = getAppointmentPosition(apt);

                  return (
                    <div
                      key={apt.id}
                      onClick={() => setSelectedAppointment(apt)}
                      className={`absolute left-1 right-1 p-2 rounded-lg border-l-4 cursor-pointer hover:shadow-lg transition-all ${getStatusColor(
                        apt.status
                      )}`}
                      style={{
                        top: pos.top,
                        height: pos.height,
                        minHeight: '60px',
                      }}
                    >
                      <div className="text-xs font-semibold">{apt.timeStart}</div>
                      <div className="text-sm font-medium truncate">{apt.customerName}</div>
                      <div className="text-xs truncate">{apt.serviceType}</div>
                      {apt.urgency === 'emergency' && (
                        <AlertCircle className="w-3 h-3 text-red-600 mt-1" />
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Appointment Details Modal */}
      {selectedAppointment && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Appointment Details</h2>
              <button
                onClick={() => setSelectedAppointment(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Customer</label>
                  <p className="text-gray-900 font-semibold">{selectedAppointment.customerName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Phone</label>
                  <p className="text-gray-900">{selectedAppointment.customerPhone}</p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">Service</label>
                <p className="text-gray-900">{selectedAppointment.serviceType}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">Location</label>
                <p className="text-gray-900">
                  {selectedAppointment.address}, {selectedAppointment.suburb}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Date & Time</label>
                  <p className="text-gray-900">
                    {new Date(selectedAppointment.date).toLocaleDateString('en-AU')} at{' '}
                    {selectedAppointment.timeStart}
                  </p>
                </div>
                {selectedAppointment.quotedPrice && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">Quoted Price</label>
                    <p className="text-gray-900 font-semibold">
                      ${selectedAppointment.quotedPrice}
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-gray-200 flex gap-3">
                <button className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                  Edit Appointment
                </button>
                <button className="flex-1 px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium">
                  Reschedule
                </button>
                <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
