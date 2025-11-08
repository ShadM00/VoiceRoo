# VoiceRoo Setup Guide

## Phase 1 Infrastructure - Setup Complete ✅

All core systems have been built and are ready to deploy. Follow these steps to get VoiceRoo running.

---

## 1. Environment Configuration

Your `.env.local` file has been created with placeholders. **Update it with your actual credentials:**

```bash
# Open .env.local and add your actual values:

# Supabase (Required)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Twilio (For Phase 1 Week 2)
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=+61_your_number

# ElevenLabs (For Phase 1 Week 2)
ELEVENLABS_API_KEY=your_elevenlabs_key

# Google Cloud (For Phase 1 Week 2)
GOOGLE_SPEECH_API_KEY=your_google_key

# Redis (Optional for now)
REDIS_URL=redis://localhost:6379
```

---

## 2. Database Migration

### Option A: Supabase Dashboard (Recommended)

1. Go to [your Supabase dashboard](https://app.supabase.com)
2. Navigate to **SQL Editor**
3. Open the file: `supabase/migrations/001_initial_schema.sql`
4. Copy all contents
5. Paste into SQL Editor and click **RUN**

### Option B: Supabase CLI

```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link your project
supabase link --project-ref your-project-ref

# Run migration
supabase db push
```

---

## 3. Verify Setup

After running the migration, verify your setup:

```bash
# Check database connection
npm run db:setup

# Start development server
npm run dev
```

Visit `http://localhost:3000` to see your landing page.

---

## 4. Test API Endpoints

Once the dev server is running, test these endpoints:

### Locations API
```
GET http://localhost:3000/api/perth/suburbs
GET http://localhost:3000/api/perth/suburbs?zone=inner
```

### Beta Applications
```
POST http://localhost:3000/api/beta/apply
Content-Type: application/json

{
  "business_name": "Test Electrical",
  "contact_name": "John Smith",
  "email": "john@test.com",
  "phone": "0412345678",
  "trade_type": "electrician",
  "current_call_volume": 50,
  "employees_count": 3,
  "service_area": "Perth Metro"
}
```

---

## 5. Database Tables Created

After migration, you should have these tables:

✅ **businesses** - Trade businesses using VoiceRoo
✅ **calls** - All incoming/outgoing calls
✅ **appointments** - Bookings from calls
✅ **communications** - SMS/email/call logs
✅ **locations** - Global suburbs/cities data
✅ **beta_applications** - Beta program signups
✅ **call_audit_reports** - Missed call tracking

---

## 6. What's Been Built (Phase 1 - Week 1)

### Core Systems ✅
- **Database Schema** - Global multi-region support (AU, US, GB, CA)
- **Voice Engine** - ElevenLabs TTS integration
- **Speech Recognition** - Google Speech-to-Text
- **Conversation AI** - Flow management framework
- **Twilio Integration** - Voice & SMS handling
- **Location System** - Global suburb/city management
- **Terminology Engine** - Regional trade slang support
- **Cache System** - Redis for 70% hit rate target

### API Routes ✅
- `/api/calls/*` - Call handling webhooks
- `/api/appointments/*` - Booking system
- `/api/perth/suburbs/*` - Location data (global)
- `/api/beta/apply` - Beta applications

### Regional Support ✅
- **Australia**: Perth, Sydney, Melbourne, Brisbane
- **United States**: California, New York
- **United Kingdom**: London
- **Canada**: Toronto

---

## 7. Next Steps (Phase 1 - Week 2)

Once your environment is configured and migration is complete:

1. **Configure Twilio**
   - Set up Australian phone number
   - Configure webhook endpoints
   - Test inbound call handling

2. **Configure ElevenLabs**
   - Set up Australian voice profiles
   - Test voice synthesis
   - Initialize cache with common phrases

3. **Test Voice Flow**
   - Simulate inbound calls
   - Test conversation AI
   - Verify booking creation

4. **Add Perth Suburbs Data**
   - Load initial 50 priority suburbs
   - Configure pricing zones
   - Test travel time calculations

---

## 8. Troubleshooting

### Database Connection Issues
```bash
# Verify Supabase credentials
npm run db:setup

# Check if .env.local is loaded
node -e "require('dotenv').config({path:'.env.local'}); console.log(process.env.NEXT_PUBLIC_SUPABASE_URL)"
```

### Migration Errors
- Ensure you're using the service role key, not anon key
- Check SQL syntax in migration file
- Run statements one section at a time if needed

### API Route Issues
- Make sure dev server is running: `npm run dev`
- Check browser console for errors
- Verify Supabase connection in Network tab

---

## 9. Project Structure

```
VoiceRoo/
├── src/
│   ├── app/
│   │   ├── api/              # API routes
│   │   │   ├── calls/        # Twilio webhooks
│   │   │   ├── appointments/ # Booking system
│   │   │   ├── perth/        # Location data
│   │   │   └── beta/         # Beta program
│   │   └── page.tsx          # Landing page
│   ├── lib/
│   │   ├── supabase/         # DB clients
│   │   ├── types/            # TypeScript types
│   │   ├── voice/            # Voice engine
│   │   ├── twilio/           # SMS/Voice
│   │   ├── locations/        # Global locations
│   │   ├── terminology/      # Regional slang
│   │   └── config/           # Regional config
│   └── components/           # React components
├── supabase/
│   └── migrations/           # SQL migrations
├── scripts/
│   └── setup-db.js           # Setup helper
└── .env.local                # Your credentials
```

---

## 10. Getting Help

- **Database Issues**: Check Supabase dashboard logs
- **API Issues**: Check browser Network tab + server console
- **Voice Issues**: Verify ElevenLabs/Google Cloud credits
- **Twilio Issues**: Check Twilio console debugger

---

## Ready to Launch! 🚀

Once environment variables are configured and migration is complete:

```bash
npm run dev
```

Your VoiceRoo AI phone assistant infrastructure is ready for Phase 1 - Week 2!
