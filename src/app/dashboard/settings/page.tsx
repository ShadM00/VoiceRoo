/**
 * Business Configuration Settings
 * Manage business profile, hours, pricing, and AI settings
 */

'use client';

import { useState } from 'react';
import {
  Save,
  Building,
  Clock,
  DollarSign,
  Settings as SettingsIcon,
  Phone,
  Bell,
  User
} from 'lucide-react';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('business');
  const [saving, setSaving] = useState(false);

  // Business Info State
  const [businessInfo, setBusinessInfo] = useState({
    name: 'Perth Electrical Services',
    tradeType: 'electrician',
    phone: '+61412345678',
    email: 'contact@perthelectrical.com.au',
    abn: '12 345 678 901',
    licenseNumber: 'EC123456',
    baseSuburb: 'Perth',
  });

  // Hours State
  const [businessHours, setBusinessHours] = useState({
    monday: { open: '08:00', close: '17:00', closed: false },
    tuesday: { open: '08:00', close: '17:00', closed: false },
    wednesday: { open: '08:00', close: '17:00', closed: false },
    thursday: { open: '08:00', close: '17:00', closed: false },
    friday: { open: '08:00', close: '17:00', closed: false },
    saturday: { open: '09:00', close: '13:00', closed: false },
    sunday: { open: '', close: '', closed: true },
  });

  // Pricing State
  const [pricing, setPricing] = useState({
    hourlyRate: 95,
    calloutFee: 75,
    emergencyMultiplier: 2.0,
  });

  // AI Settings State
  const [aiSettings, setAISettings] = useState({
    voiceProfile: 'adam',
    autoBooking: true,
    emergencyDetection: true,
    priceQuotes: true,
    customGreeting: "G'day, thanks for calling Perth Electrical Services!",
  });

  const handleSave = async () => {
    setSaving(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    setSaving(false);
    alert('Settings saved successfully!');
  };

  const tabs = [
    { id: 'business', name: 'Business Info', icon: Building },
    { id: 'hours', name: 'Operating Hours', icon: Clock },
    { id: 'pricing', name: 'Pricing', icon: DollarSign },
    { id: 'ai', name: 'AI Settings', icon: SettingsIcon },
    { id: 'notifications', name: 'Notifications', icon: Bell },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-1">Configure your business settings and preferences</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 font-medium transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Icon className="w-5 h-5" />
              {tab.name}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        {/* Business Info Tab */}
        {activeTab === 'business' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">Business Information</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Business Name
                </label>
                <input
                  type="text"
                  value={businessInfo.name}
                  onChange={(e) =>
                    setBusinessInfo({ ...businessInfo, name: e.target.value })
                  }
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-gray-900 bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Trade Type
                </label>
                <select
                  value={businessInfo.tradeType}
                  onChange={(e) =>
                    setBusinessInfo({ ...businessInfo, tradeType: e.target.value })
                  }
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-gray-900 bg-white"
                >
                  <option value="electrician">Electrician</option>
                  <option value="plumber">Plumber</option>
                  <option value="hvac">HVAC Technician</option>
                  <option value="pool">Pool Service</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={businessInfo.phone}
                  onChange={(e) =>
                    setBusinessInfo({ ...businessInfo, phone: e.target.value })
                  }
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-gray-900 bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={businessInfo.email}
                  onChange={(e) =>
                    setBusinessInfo({ ...businessInfo, email: e.target.value })
                  }
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-gray-900 bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">ABN</label>
                <input
                  type="text"
                  value={businessInfo.abn}
                  onChange={(e) =>
                    setBusinessInfo({ ...businessInfo, abn: e.target.value })
                  }
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-gray-900 bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  License Number
                </label>
                <input
                  type="text"
                  value={businessInfo.licenseNumber}
                  onChange={(e) =>
                    setBusinessInfo({ ...businessInfo, licenseNumber: e.target.value })
                  }
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-gray-900 bg-white"
                />
              </div>
            </div>
          </div>
        )}

        {/* Operating Hours Tab */}
        {activeTab === 'hours' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">Operating Hours</h2>

            <div className="space-y-4">
              {Object.entries(businessHours).map(([day, hours]) => (
                <div key={day} className="flex items-center gap-4">
                  <div className="w-32 font-medium text-gray-900 capitalize">{day}</div>

                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={!hours.closed}
                      onChange={(e) =>
                        setBusinessHours({
                          ...businessHours,
                          [day]: { ...hours, closed: !e.target.checked },
                        })
                      }
                      className="w-4 h-4 text-blue-600 rounded"
                    />
                    <span className="text-sm text-gray-700">Open</span>
                  </label>

                  {!hours.closed && (
                    <>
                      <input
                        type="time"
                        value={hours.open}
                        onChange={(e) =>
                          setBusinessHours({
                            ...businessHours,
                            [day]: { ...hours, open: e.target.value },
                          })
                        }
                        className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-gray-900 bg-white"
                      />
                      <span className="text-gray-600">to</span>
                      <input
                        type="time"
                        value={hours.close}
                        onChange={(e) =>
                          setBusinessHours({
                            ...businessHours,
                            [day]: { ...hours, close: e.target.value },
                          })
                        }
                        className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-gray-900 bg-white"
                      />
                    </>
                  )}

                  {hours.closed && <span className="text-gray-500 italic">Closed</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pricing Tab */}
        {activeTab === 'pricing' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">Pricing Configuration</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Hourly Rate ($)
                </label>
                <input
                  type="number"
                  value={pricing.hourlyRate}
                  onChange={(e) =>
                    setPricing({ ...pricing, hourlyRate: parseFloat(e.target.value) })
                  }
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-gray-900 bg-white"
                />
                <p className="text-sm text-gray-600 mt-1">Standard hourly rate</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Callout Fee ($)
                </label>
                <input
                  type="number"
                  value={pricing.calloutFee}
                  onChange={(e) =>
                    setPricing({ ...pricing, calloutFee: parseFloat(e.target.value) })
                  }
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-gray-900 bg-white"
                />
                <p className="text-sm text-gray-600 mt-1">Base callout charge</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Emergency Multiplier
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={pricing.emergencyMultiplier}
                  onChange={(e) =>
                    setPricing({
                      ...pricing,
                      emergencyMultiplier: parseFloat(e.target.value),
                    })
                  }
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-gray-900 bg-white"
                />
                <p className="text-sm text-gray-600 mt-1">Emergency rate multiplier</p>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2">Pricing Example</h3>
              <div className="space-y-1 text-sm text-blue-800">
                <p>Standard job: ${pricing.calloutFee} + ${pricing.hourlyRate}/hr</p>
                <p>
                  Emergency job: ${pricing.calloutFee} + $
                  {(pricing.hourlyRate * pricing.emergencyMultiplier).toFixed(0)}/hr
                </p>
              </div>
            </div>
          </div>
        )}

        {/* AI Settings Tab */}
        {activeTab === 'ai' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">AI Configuration</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Voice Profile
              </label>
              <select
                value={aiSettings.voiceProfile}
                onChange={(e) =>
                  setAISettings({ ...aiSettings, voiceProfile: e.target.value })
                }
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-gray-900 bg-white"
              >
                <option value="adam">Adam (Australian Male)</option>
                <option value="bella">Bella (Australian Female)</option>
                <option value="charlie">Charlie (Professional Male)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Custom Greeting
              </label>
              <textarea
                value={aiSettings.customGreeting}
                onChange={(e) =>
                  setAISettings({ ...aiSettings, customGreeting: e.target.value })
                }
                rows={3}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-gray-900 bg-white"
              />
              <p className="text-sm text-gray-600 mt-1">
                Personalized greeting for incoming calls
              </p>
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-3 p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={aiSettings.autoBooking}
                  onChange={(e) =>
                    setAISettings({ ...aiSettings, autoBooking: e.target.checked })
                  }
                  className="w-5 h-5 text-blue-600 rounded"
                />
                <div>
                  <div className="font-medium text-gray-900">Auto-Booking</div>
                  <div className="text-sm text-gray-600">
                    Automatically book appointments without human intervention
                  </div>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={aiSettings.emergencyDetection}
                  onChange={(e) =>
                    setAISettings({ ...aiSettings, emergencyDetection: e.target.checked })
                  }
                  className="w-5 h-5 text-blue-600 rounded"
                />
                <div>
                  <div className="font-medium text-gray-900">Emergency Detection</div>
                  <div className="text-sm text-gray-600">
                    Automatically detect and prioritize emergency calls
                  </div>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={aiSettings.priceQuotes}
                  onChange={(e) =>
                    setAISettings({ ...aiSettings, priceQuotes: e.target.checked })
                  }
                  className="w-5 h-5 text-blue-600 rounded"
                />
                <div>
                  <div className="font-medium text-gray-900">Automated Price Quotes</div>
                  <div className="text-sm text-gray-600">
                    Provide price estimates during calls
                  </div>
                </div>
              </label>
            </div>
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">Notification Preferences</h2>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-gray-300 rounded-lg">
                <div>
                  <div className="font-medium text-gray-900">New Calls</div>
                  <div className="text-sm text-gray-600">Get notified when calls come in</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" defaultChecked className="sr-only peer" />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between p-4 border border-gray-300 rounded-lg">
                <div>
                  <div className="font-medium text-gray-900">Appointment Reminders</div>
                  <div className="text-sm text-gray-600">
                    Reminders before upcoming appointments
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" defaultChecked className="sr-only peer" />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between p-4 border border-gray-300 rounded-lg">
                <div>
                  <div className="font-medium text-gray-900">Emergency Alerts</div>
                  <div className="text-sm text-gray-600">Urgent notifications for emergencies</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" defaultChecked className="sr-only peer" />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Save Button */}
        <div className="pt-6 border-t border-gray-200 flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-5 h-5" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
