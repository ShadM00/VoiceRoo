/**
 * Enhanced Conversation API with Perth Intelligence
 * POST /api/conversation/enhanced
 */

import { NextRequest, NextResponse } from 'next/server';
import { enhancedConversationManager } from '@/lib/conversation/enhanced-flow';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { callSid, userInput, action, businessPhone } = body;

    if (!callSid) {
      return NextResponse.json(
        { error: 'callSid is required' },
        { status: 400 }
      );
    }

    // Get or create session
    let session = enhancedConversationManager.getSession(callSid);

    if (!session && action === 'init') {
      // Initialize new session
      const supabase = createServerSupabaseClient();

      // Get business data
      let businessData = null;
      if (businessPhone) {
        const { data } = await supabase
          .from('businesses')
          .select('*')
          .eq('phone', businessPhone)
          .single();

        businessData = data;
      }

      session = await enhancedConversationManager.initSession(
        callSid,
        businessData?.id || 1,
        businessPhone
      );

      return NextResponse.json({
        success: true,
        session: {
          callSid: session.callSid,
          phase: session.phase,
          seasonalContext: session.perthIntelligence?.seasonalContext,
        },
      });
    }

    if (!session) {
      return NextResponse.json(
        { error: 'Session not found. Initialize with action=init first.' },
        { status: 404 }
      );
    }

    if (action === 'end') {
      enhancedConversationManager.endSession(callSid);
      return NextResponse.json({ success: true, message: 'Session ended' });
    }

    if (!userInput) {
      return NextResponse.json(
        { error: 'userInput is required for conversation' },
        { status: 400 }
      );
    }

    // Get business data for Perth intelligence
    const supabase = createServerSupabaseClient();
    const { data: business } = await supabase
      .from('businesses')
      .select('*')
      .eq('id', session.businessId)
      .single();

    let businessData = null;
    if (business) {
      // Get business location if postcode is available
      const { data: location } = await supabase
        .from('locations')
        .select('*')
        .eq('postcode', business.service_area?.split(',')[0] || '6000')
        .eq('city', 'Perth')
        .single();

      businessData = {
        postcode: location?.postcode || '6000',
        lat: location?.lat || -31.9505,
        lng: location?.lng || 115.8605,
        zone: location?.zone || 'inner',
        tradeType: business.trade_type || 'electrician',
        baseRate: 150, // TODO: Get from business settings
      };
    }

    // Process input with Perth intelligence
    const response = await enhancedConversationManager.processInput(
      callSid,
      userInput,
      businessData
    );

    // If action requires database update
    if (response.action === 'book') {
      // Create appointment
      await supabase.from('appointments').insert({
        business_id: session.businessId,
        customer_name: session.collectedData.customerName,
        customer_phone: session.collectedData.customerPhone,
        customer_address: session.collectedData.customerAddress,
        service_type: session.collectedData.serviceType,
        service_description: session.collectedData.serviceDescription,
        scheduled_date: session.collectedData.preferredDate,
        scheduled_time: session.collectedData.preferredTime,
        status: 'pending',
        urgency: session.urgency,
      });
    }

    // Return response
    return NextResponse.json({
      success: true,
      response: {
        text: response.text,
        phase: response.nextPhase,
        action: response.action,
        metadata: response.metadata,
      },
      session: {
        phase: session.phase,
        intent: session.intent,
        urgency: session.urgency,
        collectedData: session.collectedData,
        intentAnalysis: session.intentAnalysis,
        perthIntelligence: {
          seasonalContext: session.perthIntelligence?.seasonalContext,
          detectedSlang: session.perthIntelligence?.detectedSlang,
          pricing: session.perthIntelligence?.pricing,
          travelTime: session.perthIntelligence?.emergencyDispatch?.responseTime,
        },
      },
    });
  } catch (error) {
    console.error('Enhanced conversation error:', error);
    return NextResponse.json(
      { error: 'Failed to process conversation', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

/**
 * GET endpoint to retrieve session state
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const callSid = searchParams.get('callSid');

    if (!callSid) {
      return NextResponse.json(
        { error: 'callSid is required' },
        { status: 400 }
      );
    }

    const session = enhancedConversationManager.getSession(callSid);

    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      session: {
        callSid: session.callSid,
        phase: session.phase,
        intent: session.intent,
        urgency: session.urgency,
        collectedData: session.collectedData,
        transcript: session.transcript,
        perthIntelligence: session.perthIntelligence,
      },
    });
  } catch (error) {
    console.error('Get session error:', error);
    return NextResponse.json(
      { error: 'Failed to get session' },
      { status: 500 }
    );
  }
}
