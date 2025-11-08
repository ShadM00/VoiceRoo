'use client';

import { useState } from 'react';

export default function ConversationTestPage() {
  const [sessionId, setSessionId] = useState('');
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'ai'; text: string }>>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [regionCode, setRegionCode] = useState('AU');

  const startConversation = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/conversation/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId: 1,
          regionCode,
        }),
      });

      const data = await response.json();
      setSessionId(data.sessionId);
      setMessages([{ role: 'ai', text: data.aiResponse }]);
    } catch (error) {
      console.error('Error starting conversation:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || !sessionId) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setLoading(true);

    try {
      const response = await fetch('/api/conversation/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          callSid: sessionId,
          userInput: userMessage,
          regionCode,
        }),
      });

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'ai', text: data.aiResponse }]);

      if (data.action === 'book') {
        setMessages(prev => [...prev, {
          role: 'ai',
          text: `✅ Booking confirmed! Data collected: ${JSON.stringify(data.collectedData, null, 2)}`
        }]);
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetConversation = async () => {
    if (sessionId) {
      await fetch(`/api/conversation/test?sessionId=${sessionId}`, {
        method: 'DELETE',
      });
    }
    setSessionId('');
    setMessages([]);
    setInput('');
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">VoiceRoo Conversation Test</h1>

        {/* Controls */}
        <div className="mb-8 flex gap-4 items-center">
          <select
            value={regionCode}
            onChange={(e) => setRegionCode(e.target.value)}
            className="px-4 py-2 bg-gray-800 rounded-lg border border-gray-700"
            disabled={!!sessionId}
          >
            <option value="AU">Australia</option>
            <option value="US">United States</option>
            <option value="GB">United Kingdom</option>
            <option value="CA">Canada</option>
          </select>

          {!sessionId ? (
            <button
              onClick={startConversation}
              disabled={loading}
              className="px-6 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg font-semibold disabled:opacity-50"
            >
              {loading ? 'Starting...' : 'Start Conversation'}
            </button>
          ) : (
            <button
              onClick={resetConversation}
              className="px-6 py-2 bg-red-600 hover:bg-red-700 rounded-lg font-semibold"
            >
              Reset
            </button>
          )}

          {sessionId && (
            <span className="text-sm text-gray-400">
              Session: {sessionId}
            </span>
          )}
        </div>

        {/* Chat Messages */}
        <div className="bg-gray-900 rounded-lg p-6 mb-4 min-h-[400px] max-h-[600px] overflow-y-auto">
          {messages.length === 0 && (
            <p className="text-gray-500 text-center py-20">
              Click "Start Conversation" to begin testing
            </p>
          )}

          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`mb-4 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}
            >
              <div
                className={`inline-block px-4 py-2 rounded-lg max-w-[80%] ${
                  msg.role === 'user'
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-800 text-gray-100'
                }`}
              >
                <p className="text-xs uppercase mb-1 opacity-60">
                  {msg.role === 'user' ? 'You' : 'AI Assistant'}
                </p>
                <p className="whitespace-pre-wrap">{msg.text}</p>
              </div>
            </div>
          ))}

          {loading && (
            <div className="text-center text-gray-500">
              <p>AI is thinking...</p>
            </div>
          )}
        </div>

        {/* Input */}
        {sessionId && (
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Type your message..."
              className="flex-1 px-4 py-3 bg-gray-800 rounded-lg border border-gray-700 focus:border-purple-500 focus:outline-none"
              disabled={loading}
            />
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              className="px-8 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg font-semibold disabled:opacity-50"
            >
              Send
            </button>
          </div>
        )}

        {/* Test Scenarios */}
        <div className="mt-8 p-6 bg-gray-900 rounded-lg">
          <h2 className="text-xl font-bold mb-4">Test Scenarios</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-gray-800 rounded">
              <h3 className="font-semibold mb-2">📞 Standard Booking</h3>
              <ol className="text-sm text-gray-400 space-y-1">
                <li>1. "I need a plumber"</li>
                <li>2. "My name is John Smith"</li>
                <li>3. "0412345678"</li>
                <li>4. "Perth"</li>
                <li>5. "Leaking tap"</li>
                <li>6. "Tomorrow afternoon"</li>
              </ol>
            </div>

            <div className="p-4 bg-gray-800 rounded">
              <h3 className="font-semibold mb-2">🚨 Emergency Call</h3>
              <ol className="text-sm text-gray-400 space-y-1">
                <li>1. "Emergency! Water everywhere"</li>
                <li>2. "Sarah Johnson"</li>
                <li>3. "0487654321"</li>
                <li>4. "Fremantle"</li>
                <li>5. "Burst pipe in kitchen"</li>
              </ol>
            </div>

            <div className="p-4 bg-gray-800 rounded">
              <h3 className="font-semibold mb-2">💰 Quote Request</h3>
              <ol className="text-sm text-gray-400 space-y-1">
                <li>1. "How much for aircon service?"</li>
                <li>2. "Mike Brown"</li>
                <li>3. "0491234567"</li>
                <li>4. "Joondalup"</li>
                <li>5. "Ducted air conditioning service"</li>
              </ol>
            </div>

            <div className="p-4 bg-gray-800 rounded">
              <h3 className="font-semibold mb-2">🌍 Regional Test (US)</h3>
              <p className="text-sm text-gray-400">
                Switch to US region and try: "I need an electrician to fix my outlet"
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
