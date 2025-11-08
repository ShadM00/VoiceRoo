# Phase 1 Week 2 - Testing Guide

**Status**: Ready for Testing
**Date**: January 4, 2025

---

## 🎯 Week 2 Objectives

1. ✅ Test voice synthesis (ElevenLabs)
2. ✅ Test speech-to-text (Google)
3. ✅ Test conversation flow
4. ✅ Test Twilio webhooks
5. ✅ Initialize cache system
6. ✅ Load Perth suburbs data

---

## 📋 Prerequisites

### 1. Database Migration

Run both migrations in Supabase SQL Editor:

**Migration 1: Core Schema**
```sql
-- Copy contents from: supabase/migrations/001_initial_schema.sql
-- Paste and run in Supabase SQL Editor
```

**Migration 2: Perth Suburbs**
```sql
-- Copy contents from: supabase/migrations/002_perth_suburbs_seed.sql
-- Paste and run in Supabase SQL Editor
```

### 2. Environment Variables

Ensure your `.env` file has:
```bash
# Required for Week 2 Testing
ELEVENLABS_API_KEY=your_key_here
GOOGLE_SPEECH_API_KEY=your_key_here
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
REDIS_URL=redis://localhost:6379  # or your Redis URL
```

### 3. Start Development Server

```bash
npm run dev
```

---

## 🧪 Test Endpoints

### 1. Voice Synthesis Test

**Test ElevenLabs Integration**

```bash
# POST /api/voice/synthesize
curl -X POST http://localhost:3000/api/voice/synthesize \
  -H "Content-Type: application/json" \
  -d '{
    "text": "G'\''day! Thanks for calling. How can I help you today?",
    "voiceId": "default",
    "regionCode": "AU",
    "useCache": true
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "cached": false,
  "audioUrl": "...",
  "characterCount": 52,
  "synthesisTimeMs": 1234,
  "responseTimeMs": 1250,
  "performanceTarget": "MET"
}
```

**Check Cache Stats:**
```bash
# GET /api/voice/synthesize
curl http://localhost:3000/api/voice/synthesize
```

### 2. Speech-to-Text Test

**Test Google Speech Recognition**

```bash
# POST /api/voice/transcribe
# Requires audio file
curl -X POST http://localhost:3000/api/voice/transcribe \
  -F "audio=@test-audio.wav" \
  -F "regionCode=AU" \
  -F "detectIntent=true"
```

**Expected Response:**
```json
{
  "success": true,
  "transcript": "I need a plumber for a leaking tap",
  "processedTranscript": "I need a plumber for a leaking tap",
  "confidence": 0.95,
  "intent": {
    "intent": "booking",
    "confidence": 0.85
  },
  "responseTimeMs": 2100
}
```

### 3. Conversation Flow Test

**Interactive Test Page:**
Visit: `http://localhost:3000/test/conversation`

**API Test:**
```bash
# Start conversation
curl -X POST http://localhost:3000/api/conversation/test \
  -H "Content-Type: application/json" \
  -d '{
    "businessId": 1,
    "regionCode": "AU"
  }'

# Continue conversation
curl -X POST http://localhost:3000/api/conversation/test \
  -H "Content-Type: application/json" \
  -d '{
    "callSid": "SESSION_ID_FROM_RESPONSE",
    "userInput": "I need a plumber",
    "regionCode": "AU"
  }'
```

### 4. Cache Pre-warming

**Initialize Cache:**
```bash
# POST /api/voice/cache/prewarm
curl -X POST http://localhost:3000/api/voice/cache/prewarm \
  -H "Content-Type: application/json" \
  -d '{
    "voiceId": "default",
    "regionCode": "AU",
    "force": false
  }'
```

**Check Cache Stats:**
```bash
# GET /api/voice/cache/prewarm
curl http://localhost:3000/api/voice/cache/prewarm
```

**Clear Cache:**
```bash
# DELETE /api/voice/cache/prewarm
curl -X DELETE http://localhost:3000/api/voice/cache/prewarm
```

### 5. Perth Suburbs Data

**Get All Suburbs:**
```bash
curl http://localhost:3000/api/perth/suburbs
```

**Filter by Zone:**
```bash
# Inner zone
curl "http://localhost:3000/api/perth/suburbs?zone=inner"

# Priority suburbs only
curl "http://localhost:3000/api/perth/suburbs?priority=true"
```

### 6. Beta Applications

**Submit Application:**
```bash
curl -X POST http://localhost:3000/api/beta/apply \
  -H "Content-Type: application/json" \
  -d '{
    "business_name": "Test Plumbing",
    "contact_name": "John Smith",
    "email": "john@testplumbing.com.au",
    "phone": "0412345678",
    "trade_type": "plumber",
    "current_call_volume": 100,
    "employees_count": 3,
    "service_area": "Perth Metro"
  }'
```

---

## 🔄 Test Scenarios

### Scenario 1: Standard Booking Flow

**Test Page**: `http://localhost:3000/test/conversation`

1. **Start Conversation** (AU region)
2. **User**: "I need a plumber"
   - Expected: AI asks for name
3. **User**: "John Smith"
   - Expected: AI asks for phone
4. **User**: "0412345678"
   - Expected: AI asks for suburb
5. **User**: "Perth"
   - Expected: AI asks for service type
6. **User**: "Leaking tap"
   - Expected: AI asks for preferred time
7. **User**: "Tomorrow afternoon"
   - Expected: AI confirms booking

**Success Criteria:**
- ✅ All data collected correctly
- ✅ Booking intent detected
- ✅ Conversation flows naturally
- ✅ Regional greeting used

### Scenario 2: Emergency Call

1. **User**: "Emergency! Water everywhere"
   - Expected: AI detects emergency, asks for phone quickly
2. **User**: "Sarah at 0487654321"
   - Expected: AI asks for location
3. **User**: "Fremantle"
   - Expected: AI asks what happened
4. **User**: "Burst pipe in the kitchen"
   - Expected: AI confirms emergency dispatch

**Success Criteria:**
- ✅ Emergency detected immediately
- ✅ Urgency level set to 'emergency'
- ✅ Faster information gathering
- ✅ Appropriate response

### Scenario 3: Quote Request

1. **User**: "How much for aircon service?"
   - Expected: AI identifies quote intent
2. **User**: "Mike Brown"
3. **User**: "0491234567"
4. **User**: "Joondalup"
5. **User**: "Ducted air conditioning service"
   - Expected: AI promises quote within the hour

**Success Criteria:**
- ✅ Quote intent detected
- ✅ Service type identified
- ✅ Suburb stored for pricing zone

### Scenario 4: Regional Test (US)

**Switch to US region on test page**

1. **User**: "I need an electrician"
   - Expected: US greeting ("Good morning" not "G'day")
2. **User**: "to fix my outlet"
   - Expected: AI recognizes "outlet" (not "power point")

**Success Criteria:**
- ✅ Regional greeting appropriate
- ✅ Terminology recognized
- ✅ US formatting applied

---

## 📊 Performance Targets

### Voice Response Time
- **Target**: < 3 seconds
- **Test**: Check `responseTimeMs` in API responses
- **Pass Criteria**: 90% of requests < 3000ms

### Cache Hit Rate
- **Target**: > 70%
- **Test**: GET /api/voice/synthesize (stats)
- **Pass Criteria**: `hitRate` > 0.7 after warm-up

### Transcription Accuracy
- **Target**: > 90% confidence
- **Test**: Check `confidence` in transcription responses
- **Pass Criteria**: Average confidence > 0.9

### Booking Success Rate
- **Target**: > 90%
- **Test**: Complete booking flows
- **Pass Criteria**: 9/10 test bookings complete

---

## 🐛 Troubleshooting

### Voice Synthesis Fails

**Problem**: 401 Unauthorized
```bash
# Check API key
echo $ELEVENLABS_API_KEY
```

**Solution**: Update `.env` with valid key

### Speech-to-Text Fails

**Problem**: No transcript returned
- Check audio file format (WAV, LINEAR16, 16kHz)
- Verify Google API key
- Check API quota

### Conversation Doesn't Progress

**Problem**: Session not found
```bash
# Check session exists
curl "http://localhost:3000/api/conversation/test?sessionId=YOUR_ID"
```

**Solution**: Ensure sessionId is passed correctly

### Redis Connection Fails

**Problem**: Cache operations fail
```bash
# Check Redis is running
redis-cli ping
# Should return: PONG
```

**Solution**: Start Redis or update `REDIS_URL`

### Database Query Fails

**Problem**: Table doesn't exist
- Run migrations in correct order
- Check Supabase dashboard for tables

---

## ✅ Week 2 Completion Checklist

### Infrastructure
- [ ] Database migrations run successfully
- [ ] 50 Perth suburbs loaded
- [ ] Environment variables configured
- [ ] Redis running and connected

### Voice Engine
- [ ] ElevenLabs synthesis working
- [ ] Response time < 3 seconds
- [ ] Cache hit rate > 70%
- [ ] Common phrases pre-warmed

### Speech Recognition
- [ ] Google Speech-to-Text working
- [ ] Australian accent recognized
- [ ] Intent detection accurate
- [ ] Confidence > 90%

### Conversation Flow
- [ ] Greeting phase works
- [ ] Intent detection works
- [ ] Data collection works
- [ ] Booking creation works
- [ ] Emergency detection works

### Regional Features
- [ ] AU region working
- [ ] US region working
- [ ] GB region working
- [ ] CA region working
- [ ] Terminology correct per region

### Integration
- [ ] Twilio webhooks ready
- [ ] Database logging works
- [ ] Appointments created
- [ ] SMS templates ready

---

## 📈 Next Steps (Week 3)

Once Week 2 testing is complete:

1. **Perth Intelligence** (Week 3)
   - Load full 300+ suburbs
   - Travel time calculations
   - Seasonal pricing
   - Emergency area mapping

2. **Production Prep** (Week 4+)
   - AWS deployment
   - Twilio number setup
   - Production monitoring
   - Beta customer onboarding

---

## 📞 Test Call Flow (When Twilio is Ready)

1. **Configure Twilio Webhook**
   - Point to: `https://your-domain.com/api/calls/inbound`
   - Method: POST
   - Include signature validation

2. **Make Test Call**
   - Call your Twilio number
   - Follow conversation prompts
   - Verify call logged in database

3. **Check Results**
   - Database: calls table
   - Database: appointments table
   - SMS: confirmation sent

---

**Testing Documentation Complete** ✅

Visit `http://localhost:3000/test/conversation` to start interactive testing!
