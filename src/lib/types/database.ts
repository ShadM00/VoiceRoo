/**
 * VoiceRoo Database Types
 * Generated from Supabase schema for AI-powered phone assistant
 */

// ============================================================================
// ENUMS
// ============================================================================

export type TradeType = 'electrician' | 'plumber' | 'hvac' | 'pool';
export type UrgencyLevel = 'emergency' | 'urgent' | 'standard';
export type AppointmentStatus = 'confirmed' | 'completed' | 'cancelled' | 'rescheduled';
export type CommunicationType = 'sms' | 'call' | 'email';
export type CommunicationDirection = 'inbound' | 'outbound';
export type PricingZone = 'inner' | 'middle' | 'outer';
export type CallOutcome = 'booked' | 'quoted' | 'escalated' | 'voicemail' | 'no_action';
export type CallIntent = 'booking' | 'emergency' | 'quote' | 'inquiry' | 'complaint' | 'cancellation';

// ============================================================================
// BUSINESS HOURS & SETTINGS
// ============================================================================

export interface BusinessHours {
  monday?: { start: string; end: string; enabled: boolean };
  tuesday?: { start: string; end: string; enabled: boolean };
  wednesday?: { start: string; end: string; enabled: boolean };
  thursday?: { start: string; end: string; enabled: boolean };
  friday?: { start: string; end: string; enabled: boolean };
  saturday?: { start: string; end: string; enabled: boolean };
  sunday?: { start: string; end: string; enabled: boolean };
}

export interface EmergencyHours {
  enabled: boolean;
  rate_multiplier: number;
  auto_dispatch: boolean;
}

export interface VoiceProfile {
  voice_id: string;
  speed: number;
  stability: number;
  similarity_boost: number;
  style: number;
  use_speaker_boost: boolean;
}

export interface CustomResponses {
  greeting?: string;
  unavailable?: string;
  booking_confirmation?: string;
  emergency_acknowledgment?: string;
  voicemail?: string;
}

export interface EscalationTriggers {
  keywords: string[];
  customer_anger_threshold: number;
  complexity_threshold: number;
  emergency_keywords: string[];
}

// ============================================================================
// TABLE: businesses
// ============================================================================

export interface Business {
  id: number;
  created_at: string;
  updated_at: string;

  // Business Information
  name: string;
  trade_type: TradeType;
  phone: string;
  email: string;
  abn?: string;
  license_number?: string;

  // Service Area
  base_suburb: string;
  service_postcodes: string[];
  max_travel_distance: number; // in km

  // Scheduling
  business_hours: BusinessHours;
  emergency_hours: EmergencyHours;

  // Pricing
  hourly_rate: number;
  callout_fee: number;
  emergency_multiplier: number;

  // AI Configuration
  voice_profile: VoiceProfile;
  custom_responses: CustomResponses;
  escalation_triggers: EscalationTriggers;

  // Status
  is_active: boolean;
  subscription_tier: 'starter' | 'professional' | 'enterprise';
}

export interface InsertBusiness extends Omit<Business, 'id' | 'created_at' | 'updated_at'> {}
export interface UpdateBusiness extends Partial<InsertBusiness> {}

// ============================================================================
// TABLE: calls
// ============================================================================

export interface Call {
  id: number;
  created_at: string;

  // Relationships
  business_id: number;
  booking_id?: number;

  // Call Details
  caller_phone: string;
  call_duration: number; // in seconds
  call_recording_url?: string;
  call_timestamp: string;

  // AI Analysis
  transcript: string;
  intent: CallIntent;
  confidence_score: number; // 0-1

  // Outcome
  outcome: CallOutcome;
  escalated_at?: string;

  // Performance Metrics
  response_time_ms: number;
  voice_generation_time_ms: number;
  customer_satisfaction?: number; // 1-5

  // Customer Information
  customer_suburb?: string;
  estimated_job_value?: number;
  pricing_zone?: PricingZone;
}

export interface InsertCall extends Omit<Call, 'id' | 'created_at'> {}
export interface UpdateCall extends Partial<InsertCall> {}

// ============================================================================
// TABLE: appointments
// ============================================================================

export interface Appointment {
  id: number;
  created_at: string;
  updated_at: string;

  // Relationships
  business_id: number;
  call_id: number;

  // Customer Information
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  customer_address: string;
  customer_suburb: string;

  // Service Details
  service_type: string;
  service_description: string;
  urgency: UrgencyLevel;

  // Scheduling
  scheduled_date: string;
  scheduled_time_start: string;
  scheduled_time_end: string;
  estimated_duration: number; // in minutes

  // Pricing
  quoted_price?: number;
  final_price?: number;

  // Status
  status: AppointmentStatus;
  confirmation_sent_at?: string;
  reminder_sent_at?: string;

  // Notes
  customer_notes?: string;
  internal_notes?: string;
}

export interface InsertAppointment extends Omit<Appointment, 'id' | 'created_at' | 'updated_at'> {}
export interface UpdateAppointment extends Partial<InsertAppointment> {}

// ============================================================================
// TABLE: communications
// ============================================================================

export interface Communication {
  id: number;
  created_at: string;

  // Relationships
  appointment_id: number;
  business_id: number;

  // Communication Details
  type: CommunicationType;
  direction: CommunicationDirection;
  content: string;

  // Tracking
  sent_at: string;
  delivered_at?: string;
  read_at?: string;

  // Metadata
  external_id?: string; // Twilio SID, etc.
  error_message?: string;
}

export interface InsertCommunication extends Omit<Communication, 'id' | 'created_at'> {}
export interface UpdateCommunication extends Partial<InsertCommunication> {}

// ============================================================================
// TABLE: perth_suburbs (for Perth-specific features)
// ============================================================================

export interface PerthSuburb {
  id: number;
  name: string;
  postcode: number;
  zone: PricingZone;
  lat: number;
  lng: number;
  population?: number;
  median_income?: number;
  is_priority: boolean; // Top 50 suburbs
}

export interface InsertPerthSuburb extends Omit<PerthSuburb, 'id'> {}

// ============================================================================
// TABLE: beta_applications
// ============================================================================

export interface BetaApplication {
  id: number;
  created_at: string;

  // Business Information
  business_name: string;
  contact_name: string;
  email: string;
  phone: string;
  trade_type: TradeType;

  // Business Details
  current_call_volume: number;
  employees_count: number;
  service_area: string;

  // Application Details
  missed_calls_per_week?: number;
  current_phone_solution?: string;
  pain_points?: string;

  // Status
  status: 'pending' | 'approved' | 'rejected' | 'onboarded';
  reviewed_at?: string;
  notes?: string;
}

export interface InsertBetaApplication extends Omit<BetaApplication, 'id' | 'created_at'> {}
export interface UpdateBetaApplication extends Partial<InsertBetaApplication> {}

// ============================================================================
// TABLE: call_audit_reports (for missed call tracking)
// ============================================================================

export interface CallAuditReport {
  id: number;
  created_at: string;

  // Business Information
  business_name: string;
  business_phone: string;
  email: string;

  // Audit Period
  audit_start_date: string;
  audit_end_date: string;

  // Results
  total_calls: number;
  missed_calls: number;
  answered_calls: number;
  average_ring_time: number;
  missed_revenue_estimate: number;

  // Status
  report_sent_at?: string;
}

export interface InsertCallAuditReport extends Omit<CallAuditReport, 'id' | 'created_at'> {}

// ============================================================================
// DATABASE TYPE
// ============================================================================

export interface Database {
  public: {
    Tables: {
      businesses: {
        Row: Business;
        Insert: InsertBusiness;
        Update: UpdateBusiness;
      };
      calls: {
        Row: Call;
        Insert: InsertCall;
        Update: UpdateCall;
      };
      appointments: {
        Row: Appointment;
        Insert: InsertAppointment;
        Update: UpdateAppointment;
      };
      communications: {
        Row: Communication;
        Insert: InsertCommunication;
        Update: UpdateCommunication;
      };
      perth_suburbs: {
        Row: PerthSuburb;
        Insert: InsertPerthSuburb;
        Update: Partial<InsertPerthSuburb>;
      };
      beta_applications: {
        Row: BetaApplication;
        Insert: InsertBetaApplication;
        Update: UpdateBetaApplication;
      };
      call_audit_reports: {
        Row: CallAuditReport;
        Insert: InsertCallAuditReport;
        Update: Partial<InsertCallAuditReport>;
      };
    };
    Views: {};
    Functions: {};
    Enums: {
      trade_type: TradeType;
      urgency_level: UrgencyLevel;
      appointment_status: AppointmentStatus;
      communication_type: CommunicationType;
      communication_direction: CommunicationDirection;
      pricing_zone: PricingZone;
      call_outcome: CallOutcome;
      call_intent: CallIntent;
    };
  };
}
