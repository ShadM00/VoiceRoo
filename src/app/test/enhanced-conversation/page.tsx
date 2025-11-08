'use client';

import { useState } from 'react';

export default function EnhancedConversationTest() {
  const [callSid, setCallSid] = useState('');
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'ai'; text: string; metadata?: any }>>([]);
  const [userInput, setUserInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionData, setSessionData] = useState<any>(null);

  // Initialize session
  const initSession = async () => {
    setLoading(true);
    try {
      const newCallSid = `TEST-${Date.now()}`;
      const response = await fetch('/api/conversation/enhanced', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          callSid: newCallSid,
          action: 'init',
          businessPhone: '+61412345678', // Test business
        }),
      });

      const data = await response.json();

      if (data.success) {
        setCallSid(newCallSid);
        setMessages([{
          role: 'ai',
          text: `${data.session.seasonalContext?.monthName || 'G\'day'}! Thanks for calling. How can I help you today?`,
          metadata: data.session,
        }]);
        setSessionData(data.session);
      }
    } catch (error) {
      console.error('Init error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Send message
  const sendMessage = async () => {
    if (!userInput.trim() || !callSid) return;

    const userMessage = userInput;
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setUserInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/conversation/enhanced', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          callSid,
          userInput: userMessage,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setMessages(prev => [...prev, {
          role: 'ai',
          text: data.response.text,
          metadata: data.response.metadata,
        }]);
        setSessionData(data.session);
      } else {
        setMessages(prev => [...prev, {
          role: 'ai',
          text: 'Sorry, something went wrong. Please try again.',
        }]);
      }
    } catch (error) {
      console.error('Send error:', error);
      setMessages(prev => [...prev, {
        role: 'ai',
        text: 'Error processing message.',
      }]);
    } finally {
      setLoading(false);
    }
  };

  // Test scenarios
  const testScenarios = [
    {
      name: 'Emergency - No Power',
      messages: [
        "G'day, we've got no power in Joondy and it's an emergency!",
        "John Smith",
        "0412345678",
        "Joondalup",
        "The whole house is out, tried the switchboard but nothing's working",
      ],
    },
    {
      name: 'Booking - Pool Service',
      messages: [
        "Hi, I'd like to book a pool service",
        "Sarah Jones",
        "0498765432",
        "Scarborough",
        "My pool pump is making a weird noise",
        "Tomorrow afternoon",
      ],
    },
    {
      name: 'Quote - Hot Water',
      messages: [
        "How much for a hot water system replacement?",
        "Mike",
        "0487654321",
        "Fremantle",
        "My HWS is about 15 years old and leaking",
      ],
    },
    {
      name: 'Perth Slang - AC Service',
      messages: [
        "Need a sparky to check my aircon, it's been a scorcher!",
        "Dave",
        "0456789123",
        "Cott",
        "Split system not cooling properly",
        "This arvo if possible",
      ],
    },
  ];

  const runScenario = async (scenario: typeof testScenarios[0]) => {
    setMessages([]);
    setSessionData(null);
    await initSession();

    // Wait for init
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Send each message with delay
    for (const msg of scenario.messages) {
      await new Promise(resolve => setTimeout(resolve, 1500));
      setUserInput(msg);
      await new Promise(resolve => setTimeout(resolve, 500));
      await sendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8" style={{ colorScheme: 'light' }}>
      <div className="max-w-6xl mx-auto" style={{ color: '#111827' }}>
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h1 className="text-3xl font-bold mb-2">Enhanced Conversation Test</h1>
          <p className="text-gray-700 mb-4">
            Test the Perth-aware AI conversation flow with intent classification, pricing, and seasonal awareness
          </p>

          {!callSid ? (
            <button
              onClick={initSession}
              disabled={loading}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? 'Starting...' : 'Start Conversation'}
            </button>
          ) : (
            <div className="text-sm text-gray-700 font-medium">
              Session: {callSid}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Conversation Area */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Conversation</h2>

            <div className="h-96 overflow-y-auto mb-4 border rounded-lg p-4 bg-gray-50">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`mb-3 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}
                >
                  <div
                    className={`inline-block px-4 py-2 rounded-lg max-w-[80%] ${
                      msg.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-200 text-gray-900'
                    }`}
                  >
                    <div className="text-sm font-semibold mb-1">
                      {msg.role === 'user' ? 'Customer' : 'AI Assistant'}
                    </div>
                    <div>{msg.text}</div>
                    {msg.metadata && (
                      <div className="text-xs mt-2 opacity-75">
                        {msg.metadata.pricing && (
                          <div>💰 Pricing calculated</div>
                        )}
                        {msg.metadata.travelTime && (
                          <div>🚗 ETA: {msg.metadata.travelTime} min</div>
                        )}
                        {msg.metadata.urgency === 'emergency' && (
                          <div>🚨 Emergency detected</div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {callSid && (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Type your message..."
                  className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-gray-900 bg-white placeholder-gray-400"
                  disabled={loading}
                />
                <button
                  onClick={sendMessage}
                  disabled={loading || !userInput.trim()}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 font-medium"
                >
                  {loading ? 'Sending...' : 'Send'}
                </button>
              </div>
            )}
          </div>

          {/* Session Data & Test Scenarios */}
          <div className="space-y-6">
            {/* Test Scenarios */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-900">Test Scenarios</h2>
              <div className="space-y-2">
                {testScenarios.map((scenario) => (
                  <button
                    key={scenario.name}
                    onClick={() => runScenario(scenario)}
                    disabled={loading}
                    className="w-full text-left px-4 py-3 bg-blue-50 hover:bg-blue-100 border-2 border-blue-200 rounded-lg text-sm font-medium text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {scenario.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Session Data */}
            {sessionData && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-semibold mb-4 text-gray-900">Session Data</h2>
                <div className="space-y-3 text-sm">
                  <div>
                    <div className="font-semibold text-gray-900">Phase:</div>
                    <div className="text-gray-700 font-medium">{sessionData.phase}</div>
                  </div>

                  {sessionData.intent && (
                    <div>
                      <div className="font-semibold text-gray-900">Intent:</div>
                      <div className="text-gray-700 font-medium">{sessionData.intent}</div>
                    </div>
                  )}

                  {sessionData.urgency && (
                    <div>
                      <div className="font-semibold text-gray-900">Urgency:</div>
                      <div className={`font-medium ${sessionData.urgency === 'emergency' ? 'text-red-600' : 'text-gray-700'}`}>
                        {sessionData.urgency}
                      </div>
                    </div>
                  )}

                  {sessionData.intentAnalysis && (
                    <div>
                      <div className="font-semibold text-gray-900">Intent Analysis:</div>
                      <div className="text-gray-700 font-medium">
                        {sessionData.intentAnalysis.intent} ({Math.round(sessionData.intentAnalysis.confidence * 100)}%)
                      </div>
                    </div>
                  )}

                  {sessionData.perthIntelligence?.seasonalContext && (
                    <div>
                      <div className="font-semibold text-gray-900">Season:</div>
                      <div className="text-gray-700 font-medium">
                        {sessionData.perthIntelligence.seasonalContext.season} ({sessionData.perthIntelligence.seasonalContext.temperature})
                      </div>
                    </div>
                  )}

                  {sessionData.perthIntelligence?.detectedSlang && (
                    <div>
                      <div className="font-semibold text-gray-900">Perth Slang:</div>
                      <div className="text-gray-700 font-medium">
                        {sessionData.perthIntelligence.detectedSlang.join(', ')}
                      </div>
                    </div>
                  )}

                  {sessionData.collectedData && Object.keys(sessionData.collectedData).length > 0 && (
                    <div>
                      <div className="font-semibold text-gray-900 mb-1">Collected Data:</div>
                      <div className="text-xs text-gray-900 bg-gray-100 border border-gray-300 p-3 rounded font-mono">
                        <pre>{JSON.stringify(sessionData.collectedData, null, 2)}</pre>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
