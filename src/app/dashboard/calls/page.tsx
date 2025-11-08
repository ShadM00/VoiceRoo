/**
 * Live Calls Monitoring
 * Real-time view of active and recent calls with AI analysis
 */

'use client';

import { useState, useEffect } from 'react';
import {
  Phone,
  PhoneIncoming,
  PhoneOff,
  Clock,
  MapPin,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  Volume2,
  FileText
} from 'lucide-react';

interface LiveCall {
  id: number;
  callSid: string;
  customerPhone: string;
  customerName?: string;
  duration: number; // seconds
  status: 'ringing' | 'in-progress' | 'completed' | 'failed';
  intent?: string;
  urgency?: 'emergency' | 'urgent' | 'standard';
  suburb?: string;
  confidence?: number;
  transcript?: string;
}

export default function LiveCallsPage() {
  const [activeCalls, setActiveCalls] = useState<LiveCall[]>([]);
  const [recentCalls, setRecentCalls] = useState<LiveCall[]>([]);
  const [selectedCall, setSelectedCall] = useState<LiveCall | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  useEffect(() => {
    // Simulate WebSocket connection
    loadCallData();

    // Refresh every 3 seconds
    const interval = setInterval(() => {
      loadCallData();
      updateCallDurations();
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const loadCallData = () => {
    // Simulate active calls
    setActiveCalls([
      {
        id: 1,
        callSid: 'CA-123456',
        customerPhone: '+61412345678',
        customerName: 'John Smith',
        duration: 45,
        status: 'in-progress',
        intent: 'emergency',
        urgency: 'emergency',
        suburb: 'Joondalup',
        confidence: 0.95,
        transcript: "G'day, we've got no power in the whole house...",
      },
      {
        id: 2,
        callSid: 'CA-123457',
        customerPhone: '+61423456789',
        duration: 12,
        status: 'ringing',
      },
    ]);

    // Simulate recent completed calls
    setRecentCalls([
      {
        id: 3,
        callSid: 'CA-123455',
        customerPhone: '+61434567890',
        customerName: 'Sarah Jones',
        duration: 180,
        status: 'completed',
        intent: 'booking',
        urgency: 'standard',
        suburb: 'Fremantle',
        confidence: 0.88,
      },
      {
        id: 4,
        callSid: 'CA-123454',
        customerPhone: '+61445678901',
        customerName: 'Mike Brown',
        duration: 120,
        status: 'completed',
        intent: 'quote',
        urgency: 'standard',
        suburb: 'Subiaco',
        confidence: 0.92,
      },
    ]);
  };

  const updateCallDurations = () => {
    setActiveCalls((prev) =>
      prev.map((call) =>
        call.status === 'in-progress'
          ? { ...call, duration: call.duration + 3 }
          : call
      )
    );
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ringing':
        return 'text-blue-600 bg-blue-50';
      case 'in-progress':
        return 'text-green-600 bg-green-50';
      case 'completed':
        return 'text-gray-600 bg-gray-50';
      case 'failed':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getUrgencyBadge = (urgency?: string) => {
    if (!urgency) return null;

    const colors = {
      emergency: 'bg-red-100 text-red-800 border-red-200',
      urgent: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      standard: 'bg-blue-100 text-blue-800 border-blue-200',
    };

    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${
          colors[urgency as keyof typeof colors]
        }`}
      >
        {urgency === 'emergency' && <AlertCircle className="w-3 h-3" />}
        {urgency.toUpperCase()}
      </span>
    );
  };

  const displayCalls = filter === 'all'
    ? [...activeCalls, ...recentCalls]
    : filter === 'active'
    ? activeCalls
    : recentCalls;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Live Calls</h1>
          <p className="text-gray-600 mt-1">Monitor and manage incoming calls in real-time</p>
        </div>

        {/* Stats */}
        <div className="flex gap-4">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 px-6 py-3">
            <div className="text-2xl font-bold text-green-600">{activeCalls.length}</div>
            <div className="text-sm text-gray-600">Active Now</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 px-6 py-3">
            <div className="text-2xl font-bold text-gray-900">{activeCalls.length + recentCalls.length}</div>
            <div className="text-sm text-gray-600">Total Today</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {['all', 'active', 'completed'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab as typeof filter)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === tab
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Calls Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Calls List */}
        <div className="space-y-4">
          {displayCalls.map((call) => (
            <div
              key={call.id}
              onClick={() => setSelectedCall(call)}
              className={`bg-white rounded-lg shadow-sm border-2 p-6 cursor-pointer transition-all ${
                selectedCall?.id === call.id
                  ? 'border-blue-600 ring-2 ring-blue-100'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${getStatusColor(call.status)}`}>
                    {call.status === 'ringing' && <PhoneIncoming className="w-5 h-5" />}
                    {call.status === 'in-progress' && <Phone className="w-5 h-5 animate-pulse" />}
                    {call.status === 'completed' && <CheckCircle className="w-5 h-5" />}
                    {call.status === 'failed' && <PhoneOff className="w-5 h-5" />}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {call.customerName || 'Unknown Caller'}
                    </h3>
                    <p className="text-sm text-gray-600">{call.customerPhone}</p>
                  </div>
                </div>
                {getUrgencyBadge(call.urgency)}
              </div>

              {/* Details */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock className="w-4 h-4" />
                  {formatDuration(call.duration)}
                </div>
                {call.suburb && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin className="w-4 h-4" />
                    {call.suburb}
                  </div>
                )}
              </div>

              {/* Intent & Confidence */}
              {call.intent && (
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-gray-700">
                    <strong>Intent:</strong> {call.intent}
                  </span>
                  {call.confidence && (
                    <span className="text-gray-600">
                      {Math.round(call.confidence * 100)}% confidence
                    </span>
                  )}
                </div>
              )}
            </div>
          ))}

          {displayCalls.length === 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
              <Phone className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No calls to display</h3>
              <p className="text-gray-600">Calls will appear here when they come in</p>
            </div>
          )}
        </div>

        {/* Call Details Panel */}
        <div className="lg:sticky lg:top-6 h-fit">
          {selectedCall ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Call Details</h2>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Call SID</label>
                  <p className="text-gray-900 font-mono text-sm">{selectedCall.callSid}</p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">Status</label>
                  <p className="text-gray-900 capitalize">{selectedCall.status}</p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">Duration</label>
                  <p className="text-gray-900">{formatDuration(selectedCall.duration)}</p>
                </div>

                {selectedCall.intent && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">Detected Intent</label>
                    <p className="text-gray-900 capitalize">{selectedCall.intent}</p>
                  </div>
                )}

                {selectedCall.transcript && (
                  <div>
                    <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      Live Transcript
                    </label>
                    <div className="mt-2 bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <p className="text-sm text-gray-900">{selectedCall.transcript}</p>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="pt-4 border-t border-gray-200 space-y-2">
                  <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                    View Full Details
                  </button>
                  <button className="w-full px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium">
                    Listen to Recording
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
              <Volume2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Select a call</h3>
              <p className="text-gray-600">Click on a call to view details and transcript</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
