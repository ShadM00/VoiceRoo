/**
 * Enhanced Twilio Webhook: Inbound Call Handler with Perth Intelligence
 * POST /api/calls/inbound-enhanced
 */

import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { enhancedConversationManager } from '@/lib/conversation/enhanced-flow';
import { getTimeOfDay } from '@/lib/locations';
import { twilioClient } from '@/lib/twilio/client';
import { getCurrentSeasonalContext, getSeasonalGreeting } from '@/lib/perth/seasonal';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    // Extract Twilio parameters
    const callSid = formData.get('CallSid') as string;
    const from = formData.get('From') as string;
    const to = formData.get('To') as string;
    const callStatus = formData.get('CallStatus') as string;

    console.log('Enhanced inbound call received:', { callSid, from, to, callStatus });

    // Validate Twilio signature (security)
    const signature = request.headers.get('x-twilio-signature') || '';
    const url = request.url;
    const params = Object.fromEntries(formData.entries());

    if (!twilioClient.validateWebhook(signature, url, params)) {
      console.warn('Invalid Twilio signature');
      if (process.env.NODE_ENV === 'production') {
        throw new Error('Invalid webhook signature');
      }
    }

    // Look up business by phone number
    const supabase = createServerSupabaseClient();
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

    // Initialize enhanced conversation session with Perth intelligence
    await enhancedConversationManager.initSession(callSid, business.id, to);

    // Get Perth seasonal context
    const seasonalContext = getCurrentSeasonalContext();

    // Generate Perth-aware greeting
    const greeting = getSeasonalGreeting(seasonalContext);

    // Get business location for Perth intelligence
    let businessLocation = null;
    if (business.service_area) {
      const firstPostcode = business.service_area.split(',')[0]?.trim();
      if (firstPostcode) {
        const { data: location } = await supabase
          .from('locations')
          .select('*')
          .eq('postcode', firstPostcode)
          .eq('city', 'Perth')
          .single();

        businessLocation = location;
      }
    }

    // Log call to database with Perth intelligence
    await supabase.from('calls').insert({
      business_id: business.id,
      caller_phone: from,
      call_sid: callSid,
      call_timestamp: new Date().toISOString(),
      outcome: 'in_progress',
      transcript: JSON.stringify({
        greeting,
        seasonalContext: {
          season: seasonalContext.season,
          temperature: seasonalContext.temperature,
          demandLevel: seasonalContext.demandLevel,
        },
      }),
    });

    // Build enhanced greeting based on seasonal context and demand level
    let demandNotice = '';
    if (seasonalContext.demandLevel === 'peak') {
      demandNotice = ` We're experiencing high ${seasonalContext.season} demand, but we'll do our best to help you quickly.`;
    }

    // Return TwiML response with Perth-aware greeting
    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="Polly.Nicole">
        ${greeting} Thanks for calling ${business.name}.${demandNotice} How can I help you today?
    </Say>
    <Gather input="speech" action="/api/calls/conversation-enhanced?callSid=${callSid}&businessId=${business.id}" method="POST" timeout="5" speechTimeout="auto" language="en-AU">
        <Say voice="Polly.Nicole">I'm listening...</Say>
    </Gather>
    <Redirect>/api/calls/conversation-enhanced?callSid=${callSid}&businessId=${business.id}</Redirect>
</Response>`;

    return new NextResponse(twiml, {
      status: 200,
      headers: {
        'Content-Type': 'text/xml',
      },
    });
  } catch (error: any) {
    console.error('Error handling enhanced inbound call:', error);

    // Return error TwiML
    const errorTwiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="Polly.Nicole">
        Sorry, we're experiencing technical difficulties. Please try again later or call back in a few minutes.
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
