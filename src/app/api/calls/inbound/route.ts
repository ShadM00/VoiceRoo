import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { conversationManager } from '@/lib/voice/conversation';
import { getTimeOfDay } from '@/lib/locations';
import { getRegionalGreeting } from '@/lib/terminology';
import { detectRegionFromPhone } from '@/lib/config/regions';
import { twilioClient } from '@/lib/twilio/client';

/**
 * Twilio Webhook: Inbound Call Handler
 * This endpoint receives incoming calls from Twilio and initiates the AI conversation
 */

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    // Extract Twilio parameters
    const callSid = formData.get('CallSid') as string;
    const from = formData.get('From') as string;
    const to = formData.get('To') as string;
    const callStatus = formData.get('CallStatus') as string;

    console.log('Inbound call received:', { callSid, from, to, callStatus });

    // Validate Twilio signature (security)
    const signature = request.headers.get('x-twilio-signature') || '';
    const url = request.url;
    const params = Object.fromEntries(formData.entries());

    if (!twilioClient.validateWebhook(signature, url, params)) {
      console.warn('Invalid Twilio signature');
      // Continue anyway in development, reject in production
      if (process.env.NODE_ENV === 'production') {
        throw new Error('Invalid webhook signature');
      }
    }

    // Look up business by phone number
    const supabase = await createClient();
    const { data: business } = await supabase
      .from('businesses')
      .select('*')
      .eq('phone', to)
      .eq('is_active', true)
      .single();

    if (!business) {
      console.error('No business found for number:', to);
      const errorTwiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="Polly.Nicole">
        Sorry, this number is not configured. Please contact support.
    </Say>
    <Hangup/>
</Response>`;
      return new NextResponse(errorTwiml, {
        headers: { 'Content-Type': 'text/xml' },
      });
    }

    // Detect region from business location
    const regionCode = business.country_code || 'AU';
    const timezone = business.timezone || 'Australia/Perth';

    // Initialize conversation session
    conversationManager.initSession(callSid, business.id);

    // Generate regional greeting
    const timeOfDay = getTimeOfDay(timezone);
    const greeting = getRegionalGreeting(regionCode, timeOfDay);

    // Log call to database
    await supabase.from('calls').insert({
      business_id: business.id,
      caller_phone: from,
      call_timestamp: new Date().toISOString(),
      outcome: 'booked', // Will be updated later
      transcript: `Call started: ${greeting}`,
    });

    // Return TwiML response
    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="Polly.Nicole">
        ${greeting} Thanks for calling ${business.name}. How can I help you today?
    </Say>
    <Gather input="speech" action="/api/calls/conversation?callSid=${callSid}&businessId=${business.id}" method="POST" timeout="5" speechTimeout="auto">
        <Say voice="Polly.Nicole">I'm listening...</Say>
    </Gather>
    <Redirect>/api/calls/conversation?callSid=${callSid}&businessId=${business.id}</Redirect>
</Response>`;

    return new NextResponse(twiml, {
      status: 200,
      headers: {
        'Content-Type': 'text/xml',
      },
    });
  } catch (error: any) {
    console.error('Error handling inbound call:', error);

    // Return error TwiML
    const errorTwiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="Polly.Nicole">
        Sorry, we're experiencing technical difficulties. Please try again later.
    </Say>
    <Hangup/>
</Response>`;

    return new NextResponse(errorTwiml, {
      status: 500,
      headers: {
        'Content-Type': 'text/xml',
      },
    });
  }
}
