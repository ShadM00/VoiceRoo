/**
 * Enhanced Twilio Conversation Handler with Perth Intelligence
 * POST /api/calls/conversation-enhanced
 */

import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { enhancedConversationManager } from '@/lib/conversation/enhanced-flow';
import { twilioClient } from '@/lib/twilio/client';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const { searchParams } = new URL(request.url);

    // Extract parameters
    const callSid = searchParams.get('callSid') || (formData.get('CallSid') as string);
    const businessId = parseInt(searchParams.get('businessId') || '0');
    const speechResult = formData.get('SpeechResult') as string;
    const confidence = parseFloat(formData.get('Confidence') as string || '0');

    console.log('Enhanced conversation:', { callSid, businessId, speechResult, confidence });

    if (!callSid) {
      throw new Error('Missing callSid');
    }

    // Get session
    const session = enhancedConversationManager.getSession(callSid);

    if (!session) {
      console.error('Session not found for callSid:', callSid);
      const errorTwiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="Polly.Nicole">
        Sorry, I lost track of our conversation. Please call back to start fresh.
    </Say>
    <Hangup/>
</Response>`;
      return new NextResponse(errorTwiml, {
        headers: { 'Content-Type': 'text/xml' },
      });
    }

    // Handle no speech detected
    if (!speechResult || speechResult.trim() === '') {
      const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="Polly.Nicole">
        Sorry, I didn't catch that. Could you please repeat?
    </Say>
    <Gather input="speech" action="/api/calls/conversation-enhanced?callSid=${callSid}&businessId=${businessId}" method="POST" timeout="5" speechTimeout="auto" language="en-AU">
        <Say voice="Polly.Nicole">I'm listening...</Say>
    </Gather>
    <Say voice="Polly.Nicole">
        I'm having trouble hearing you. Please try calling back. Thanks!
    </Say>
    <Hangup/>
</Response>`;
      return new NextResponse(twiml, {
        headers: { 'Content-Type': 'text/xml' },
      });
    }

    // Get business data for Perth intelligence
    const supabase = createServerSupabaseClient();
    const { data: business } = await supabase
      .from('businesses')
      .select('*')
      .eq('id', businessId)
      .single();

    let businessData = null;
    if (business?.service_area) {
      const firstPostcode = business.service_area.split(',')[0]?.trim();
      if (firstPostcode) {
        const { data: location } = await supabase
          .from('locations')
          .select('*')
          .eq('postcode', firstPostcode)
          .eq('city', 'Perth')
          .single();

        if (location) {
          businessData = {
            postcode: location.postcode,
            lat: location.lat,
            lng: location.lng,
            zone: location.zone,
            tradeType: business.trade_type || 'electrician',
            baseRate: 150, // TODO: Get from business settings
          };
        }
      }
    }

    // Process input with enhanced conversation manager
    const response = await enhancedConversationManager.processInput(
      callSid,
      speechResult,
      businessData
    );

    // Update call transcript in database
    await supabase
      .from('calls')
      .update({
        transcript: JSON.stringify(session.transcript),
      })
      .eq('call_sid', callSid);

    // Handle booking action
    if (response.action === 'book') {
      const { collectedData } = session;

      await supabase.from('appointments').insert({
        business_id: businessId,
        customer_name: collectedData.customerName,
        customer_phone: collectedData.customerPhone,
        customer_address: collectedData.customerSuburb,
        service_type: collectedData.serviceType,
        service_description: collectedData.serviceDescription,
        scheduled_date: collectedData.preferredDate,
        scheduled_time: collectedData.preferredTime,
        status: 'confirmed',
        urgency: session.urgency || 'standard',
      });

      // Send SMS confirmation
      if (collectedData.customerPhone && business) {
        const smsBody = `G'day ${collectedData.customerName}! Your appointment with ${business.name} is confirmed for ${collectedData.preferredDate} ${collectedData.preferredTime}. We'll see you then!`;

        await twilioClient.sendSMS(
          business.phone,
          collectedData.customerPhone,
          smsBody
        );

        await supabase.from('communications').insert({
          business_id: businessId,
          recipient_phone: collectedData.customerPhone,
          message_type: 'sms',
          message_content: smsBody,
          sent_at: new Date().toISOString(),
          status: 'sent',
        });
      }
    }

    // Handle emergency dispatch action
    if (response.action === 'emergency_dispatch') {
      const { collectedData } = session;
      const emergencyDispatch = session.perthIntelligence?.emergencyDispatch;

      // Create high-priority appointment
      await supabase.from('appointments').insert({
        business_id: businessId,
        customer_name: collectedData.customerName || 'Emergency',
        customer_phone: collectedData.customerPhone,
        customer_address: collectedData.customerSuburb,
        service_type: collectedData.serviceType || 'Emergency Service',
        service_description: collectedData.serviceDescription || 'Emergency callout',
        scheduled_date: 'today',
        scheduled_time: 'ASAP',
        status: 'confirmed',
        urgency: 'emergency',
      });

      // Send SMS with ETA
      if (collectedData.customerPhone && business) {
        const eta = emergencyDispatch?.responseTime || 'ASAP';
        const smsBody = `EMERGENCY: ${business.name} is dispatching a technician to ${collectedData.customerSuburb}. ETA: ${eta} minutes. We'll call when en route.`;

        await twilioClient.sendSMS(
          business.phone,
          collectedData.customerPhone,
          smsBody
        );
      }
    }

    // Handle quote action
    if (response.action === 'quote') {
      const { collectedData } = session;
      const pricing = session.perthIntelligence?.pricing;

      if (collectedData.customerPhone && business && pricing) {
        const smsBody = `Quote from ${business.name}: ${collectedData.serviceType} in ${collectedData.customerSuburb}. Callout fee: $${pricing.estimatedQuote?.calloutFee}. Estimated total: $${pricing.estimatedQuote?.minPrice}-$${pricing.estimatedQuote?.maxPrice}. Call to book!`;

        await twilioClient.sendSMS(
          business.phone,
          collectedData.customerPhone,
          smsBody
        );
      }
    }

    // Generate TwiML response based on action
    let twiml = '';

    if (response.action === 'hangup' || response.nextPhase === 'closing') {
      // Update call outcome
      await supabase
        .from('calls')
        .update({
          outcome: response.action === 'book' ? 'booked' : response.action === 'quote' ? 'quote_sent' : 'completed',
        })
        .eq('call_sid', callSid);

      // End session
      enhancedConversationManager.endSession(callSid);

      twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="Polly.Nicole">
        ${response.text}
    </Say>
    <Hangup/>
</Response>`;
    } else if (response.action === 'escalate') {
      twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="Polly.Nicole">
        ${response.text}
    </Say>
    <Dial>${business?.phone || ''}</Dial>
    <Hangup/>
</Response>`;
    } else {
      // Continue conversation
      twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="Polly.Nicole">
        ${response.text}
    </Say>
    <Gather input="speech" action="/api/calls/conversation-enhanced?callSid=${callSid}&businessId=${businessId}" method="POST" timeout="5" speechTimeout="auto" language="en-AU">
        <Say voice="Polly.Nicole">Go ahead...</Say>
    </Gather>
    <Say voice="Polly.Nicole">
        Sorry, I didn't hear anything. Please call back if you need assistance. Thanks!
    </Say>
    <Hangup/>
</Response>`;
    }

    return new NextResponse(twiml, {
      headers: { 'Content-Type': 'text/xml' },
    });
  } catch (error: any) {
    console.error('Enhanced conversation error:', error);

    const errorTwiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="Polly.Nicole">
        Sorry, something went wrong. Please try calling back. Thanks!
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
