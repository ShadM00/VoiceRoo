import { NextRequest, NextResponse } from 'next/server';
import { conversationManager } from '@/lib/voice/conversation';
import { createClient } from '@/lib/supabase/server';

/**
 * Twilio Conversation Handler
 * Processes speech input and continues the conversation
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const searchParams = request.nextUrl.searchParams;

    const callSid = searchParams.get('callSid') || formData.get('CallSid') as string;
    const businessId = parseInt(searchParams.get('businessId') || '0');
    const speechResult = formData.get('SpeechResult') as string;

    if (!callSid) {
      throw new Error('Call SID is required');
    }

    const supabase = await createClient();

    // Get or create session
    let session = conversationManager.getSession(callSid);
    if (!session) {
      session = conversationManager.initSession(callSid, businessId);
    }

    // If no speech detected, prompt again
    if (!speechResult) {
      const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Gather input="speech" action="/api/calls/conversation?callSid=${callSid}&businessId=${businessId}" method="POST" timeout="5" speechTimeout="auto">
        <Say voice="Polly.Nicole">Sorry, I didn't catch that. Could you please repeat?</Say>
    </Gather>
    <Say voice="Polly.Nicole">I'm having trouble hearing you. Let me transfer you to someone who can help.</Say>
    <Hangup/>
</Response>`;
      return new NextResponse(twiml, {
        headers: { 'Content-Type': 'text/xml' },
      });
    }

    // Process user input through conversation manager
    const response = await conversationManager.processInput(callSid, speechResult);

    // Update call transcript in database
    await supabase
      .from('calls')
      .update({
        transcript: session.transcript.join('\n'),
        intent: session.intent,
      })
      .eq('business_id', businessId)
      .eq('caller_phone', callSid); // Temporary, should match actual caller

    // Handle conversation actions
    if (response.action === 'book') {
      // Create appointment
      const appointmentData = {
        business_id: businessId,
        call_id: 0, // Will be updated
        customer_name: session.collectedData.customerName || 'Unknown',
        customer_phone: session.collectedData.customerPhone || '',
        customer_address: session.collectedData.customerAddress || '',
        customer_suburb: session.collectedData.customerSuburb || '',
        service_type: session.collectedData.serviceType || 'General Service',
        service_description: session.collectedData.serviceDescription || '',
        urgency: session.collectedData.urgency || 'standard',
        scheduled_date: session.collectedData.preferredDate || new Date().toISOString().split('T')[0],
        scheduled_time_start: '09:00',
        scheduled_time_end: '10:00',
        estimated_duration: 60,
        status: 'confirmed',
      };

      await supabase.from('appointments').insert(appointmentData);
    }

    // Determine if conversation should continue or end
    const shouldContinue = response.action !== 'hangup' && response.nextPhase !== 'closing';

    let twiml: string;

    if (shouldContinue) {
      twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Gather input="speech" action="/api/calls/conversation?callSid=${callSid}&businessId=${businessId}" method="POST" timeout="5" speechTimeout="auto">
        <Say voice="Polly.Nicole">${response.text}</Say>
    </Gather>
    <Redirect>/api/calls/conversation?callSid=${callSid}&businessId=${businessId}</Redirect>
</Response>`;
    } else {
      // End conversation
      conversationManager.endSession(callSid);

      twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="Polly.Nicole">${response.text}</Say>
    <Pause length="1"/>
    <Hangup/>
</Response>`;

      // Update final call outcome
      await supabase
        .from('calls')
        .update({
          outcome: response.action === 'book' ? 'booked' :
                  response.action === 'quote' ? 'quoted' :
                  response.action === 'escalate' ? 'escalated' : 'no_action',
          call_duration: Math.floor((Date.now() - session.startTime) / 1000),
        })
        .eq('business_id', businessId);
    }

    return new NextResponse(twiml, {
      status: 200,
      headers: {
        'Content-Type': 'text/xml',
      },
    });
  } catch (error: any) {
    console.error('Conversation error:', error);

    const errorTwiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="Polly.Nicole">
        I apologize, but I'm having trouble processing your request.
        Let me transfer you to someone who can help.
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
