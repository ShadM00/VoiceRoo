-- VoiceRoo Initial Database Schema
-- Migration 001: Core tables and enums for AI phone assistant

-- ============================================================================
-- ENUMS
-- ============================================================================

CREATE TYPE trade_type AS ENUM ('electrician', 'plumber', 'hvac', 'pool');
CREATE TYPE urgency_level AS ENUM ('emergency', 'urgent', 'standard');
CREATE TYPE appointment_status AS ENUM ('confirmed', 'completed', 'cancelled', 'rescheduled');
CREATE TYPE communication_type AS ENUM ('sms', 'call', 'email');
CREATE TYPE communication_direction AS ENUM ('inbound', 'outbound');
CREATE TYPE pricing_zone AS ENUM ('inner', 'middle', 'outer');
CREATE TYPE call_outcome AS ENUM ('booked', 'quoted', 'escalated', 'voicemail', 'no_action');
CREATE TYPE call_intent AS ENUM ('booking', 'emergency', 'quote', 'inquiry', 'complaint', 'cancellation');

-- ============================================================================
-- TABLE: businesses
-- ============================================================================

CREATE TABLE businesses (
    id SERIAL PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Business Information
    name VARCHAR(255) NOT NULL,
    trade_type trade_type NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255) NOT NULL,
    abn VARCHAR(20),
    license_number VARCHAR(50),

    -- Service Area
    base_location VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    country VARCHAR(100) NOT NULL DEFAULT 'Australia',
    country_code VARCHAR(2) NOT NULL DEFAULT 'AU',
    timezone VARCHAR(50) NOT NULL DEFAULT 'Australia/Perth',
    service_postcodes TEXT[] NOT NULL DEFAULT '{}',
    max_travel_distance INTEGER NOT NULL DEFAULT 50, -- in km
    distance_unit VARCHAR(10) NOT NULL DEFAULT 'km' CHECK (distance_unit IN ('km', 'mi')),

    -- Scheduling
    business_hours JSONB NOT NULL DEFAULT '{}',
    emergency_hours JSONB NOT NULL DEFAULT '{"enabled": false, "rate_multiplier": 1.5, "auto_dispatch": false}',

    -- Pricing
    hourly_rate DECIMAL(10, 2) NOT NULL,
    callout_fee DECIMAL(10, 2) NOT NULL DEFAULT 0,
    emergency_multiplier DECIMAL(4, 2) NOT NULL DEFAULT 1.5,

    -- AI Configuration
    voice_profile JSONB NOT NULL DEFAULT '{"voice_id": "default", "speed": 1.0, "stability": 0.5, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": true}',
    custom_responses JSONB NOT NULL DEFAULT '{}',
    escalation_triggers JSONB NOT NULL DEFAULT '{"keywords": [], "customer_anger_threshold": 0.7, "complexity_threshold": 0.8, "emergency_keywords": []}',

    -- Status
    is_active BOOLEAN NOT NULL DEFAULT true,
    subscription_tier VARCHAR(20) NOT NULL DEFAULT 'starter' CHECK (subscription_tier IN ('starter', 'professional', 'enterprise'))
);

-- ============================================================================
-- TABLE: calls
-- ============================================================================

CREATE TABLE calls (
    id SERIAL PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Relationships
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    booking_id INTEGER, -- FK to appointments, added later to avoid circular dependency

    -- Call Details
    caller_phone VARCHAR(20) NOT NULL,
    call_duration INTEGER NOT NULL DEFAULT 0, -- in seconds
    call_recording_url TEXT,
    call_timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- AI Analysis
    transcript TEXT NOT NULL DEFAULT '',
    intent call_intent,
    confidence_score DECIMAL(3, 2) DEFAULT 0 CHECK (confidence_score >= 0 AND confidence_score <= 1),

    -- Outcome
    outcome call_outcome NOT NULL,
    escalated_at TIMESTAMPTZ,

    -- Performance Metrics
    response_time_ms INTEGER NOT NULL DEFAULT 0,
    voice_generation_time_ms INTEGER NOT NULL DEFAULT 0,
    customer_satisfaction INTEGER CHECK (customer_satisfaction >= 1 AND customer_satisfaction <= 5),

    -- Customer Information
    customer_suburb VARCHAR(100),
    estimated_job_value DECIMAL(10, 2),
    pricing_zone pricing_zone
);

-- ============================================================================
-- TABLE: appointments
-- ============================================================================

CREATE TABLE appointments (
    id SERIAL PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Relationships
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    call_id INTEGER NOT NULL REFERENCES calls(id) ON DELETE CASCADE,

    -- Customer Information
    customer_name VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    customer_email VARCHAR(255),
    customer_address TEXT NOT NULL,
    customer_suburb VARCHAR(100) NOT NULL,

    -- Service Details
    service_type VARCHAR(100) NOT NULL,
    service_description TEXT NOT NULL,
    urgency urgency_level NOT NULL DEFAULT 'standard',

    -- Scheduling
    scheduled_date DATE NOT NULL,
    scheduled_time_start TIME NOT NULL,
    scheduled_time_end TIME NOT NULL,
    estimated_duration INTEGER NOT NULL, -- in minutes

    -- Pricing
    quoted_price DECIMAL(10, 2),
    final_price DECIMAL(10, 2),

    -- Status
    status appointment_status NOT NULL DEFAULT 'confirmed',
    confirmation_sent_at TIMESTAMPTZ,
    reminder_sent_at TIMESTAMPTZ,

    -- Notes
    customer_notes TEXT,
    internal_notes TEXT
);

-- Add FK from calls to appointments now that appointments table exists
ALTER TABLE calls ADD CONSTRAINT fk_calls_booking_id
    FOREIGN KEY (booking_id) REFERENCES appointments(id) ON DELETE SET NULL;

-- ============================================================================
-- TABLE: communications
-- ============================================================================

CREATE TABLE communications (
    id SERIAL PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Relationships
    appointment_id INTEGER NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,

    -- Communication Details
    type communication_type NOT NULL,
    direction communication_direction NOT NULL,
    content TEXT NOT NULL,

    -- Tracking
    sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    delivered_at TIMESTAMPTZ,
    read_at TIMESTAMPTZ,

    -- Metadata
    external_id VARCHAR(100), -- Twilio SID, etc.
    error_message TEXT
);

-- ============================================================================
-- TABLE: locations (Global support - all cities/suburbs worldwide)
-- ============================================================================

CREATE TABLE locations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    postcode VARCHAR(20) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100),
    country VARCHAR(100) NOT NULL,
    country_code VARCHAR(2) NOT NULL, -- ISO 3166-1 alpha-2
    zone pricing_zone NOT NULL,
    lat DECIMAL(10, 8) NOT NULL,
    lng DECIMAL(11, 8) NOT NULL,
    population INTEGER,
    median_income INTEGER,
    is_priority BOOLEAN NOT NULL DEFAULT false,
    timezone VARCHAR(50) NOT NULL DEFAULT 'UTC',
    UNIQUE(name, city, country)
);

-- ============================================================================
-- TABLE: beta_applications
-- ============================================================================

CREATE TABLE beta_applications (
    id SERIAL PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Business Information
    business_name VARCHAR(255) NOT NULL,
    contact_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    trade_type trade_type NOT NULL,

    -- Business Details
    current_call_volume INTEGER NOT NULL,
    employees_count INTEGER NOT NULL,
    service_area VARCHAR(255) NOT NULL,

    -- Application Details
    missed_calls_per_week INTEGER,
    current_phone_solution TEXT,
    pain_points TEXT,

    -- Status
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'onboarded')),
    reviewed_at TIMESTAMPTZ,
    notes TEXT
);

-- ============================================================================
-- TABLE: call_audit_reports
-- ============================================================================

CREATE TABLE call_audit_reports (
    id SERIAL PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Business Information
    business_name VARCHAR(255) NOT NULL,
    business_phone VARCHAR(20) NOT NULL,
    email VARCHAR(255) NOT NULL,

    -- Audit Period
    audit_start_date DATE NOT NULL,
    audit_end_date DATE NOT NULL,

    -- Results
    total_calls INTEGER NOT NULL,
    missed_calls INTEGER NOT NULL,
    answered_calls INTEGER NOT NULL,
    average_ring_time DECIMAL(5, 2) NOT NULL,
    missed_revenue_estimate DECIMAL(10, 2) NOT NULL,

    -- Status
    report_sent_at TIMESTAMPTZ
);

-- ============================================================================
-- INDEXES
-- ============================================================================

-- businesses
CREATE INDEX idx_businesses_trade_type ON businesses(trade_type);
CREATE INDEX idx_businesses_base_location ON businesses(base_location);
CREATE INDEX idx_businesses_city ON businesses(city);
CREATE INDEX idx_businesses_country ON businesses(country);
CREATE INDEX idx_businesses_is_active ON businesses(is_active);

-- calls
CREATE INDEX idx_calls_business_id ON calls(business_id);
CREATE INDEX idx_calls_call_timestamp ON calls(call_timestamp);
CREATE INDEX idx_calls_intent ON calls(intent);
CREATE INDEX idx_calls_outcome ON calls(outcome);
CREATE INDEX idx_calls_caller_phone ON calls(caller_phone);

-- appointments
CREATE INDEX idx_appointments_business_id ON appointments(business_id);
CREATE INDEX idx_appointments_call_id ON appointments(call_id);
CREATE INDEX idx_appointments_scheduled_date ON appointments(scheduled_date);
CREATE INDEX idx_appointments_status ON appointments(status);
CREATE INDEX idx_appointments_customer_phone ON appointments(customer_phone);

-- communications
CREATE INDEX idx_communications_appointment_id ON communications(appointment_id);
CREATE INDEX idx_communications_business_id ON communications(business_id);
CREATE INDEX idx_communications_type ON communications(type);

-- locations
CREATE INDEX idx_locations_name ON locations(name);
CREATE INDEX idx_locations_postcode ON locations(postcode);
CREATE INDEX idx_locations_city ON locations(city);
CREATE INDEX idx_locations_country ON locations(country);
CREATE INDEX idx_locations_country_code ON locations(country_code);
CREATE INDEX idx_locations_zone ON locations(zone);
CREATE INDEX idx_locations_is_priority ON locations(is_priority);

-- beta_applications
CREATE INDEX idx_beta_applications_status ON beta_applications(status);
CREATE INDEX idx_beta_applications_email ON beta_applications(email);

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Update updated_at timestamp automatically
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_businesses_updated_at BEFORE UPDATE ON businesses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON appointments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- RLS (Row Level Security) Policies
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE communications ENABLE ROW LEVEL SECURITY;
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE beta_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE call_audit_reports ENABLE ROW LEVEL SECURITY;

-- Locations are public (read-only)
CREATE POLICY "Locations are viewable by everyone" ON locations
    FOR SELECT USING (true);

-- Beta applications can be inserted by anyone
CREATE POLICY "Anyone can submit beta applications" ON beta_applications
    FOR INSERT WITH CHECK (true);

-- Business owners can view their own data
CREATE POLICY "Business owners can view their own business" ON businesses
    FOR SELECT USING (auth.uid()::text = id::text); -- Will be updated with proper auth

CREATE POLICY "Business owners can view their own calls" ON calls
    FOR SELECT USING (auth.uid()::text = business_id::text);

CREATE POLICY "Business owners can view their own appointments" ON appointments
    FOR SELECT USING (auth.uid()::text = business_id::text);

CREATE POLICY "Business owners can view their own communications" ON communications
    FOR SELECT USING (auth.uid()::text = business_id::text);

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE businesses IS 'Trade businesses using VoiceRoo AI phone assistant';
COMMENT ON TABLE calls IS 'All incoming and outgoing calls handled by the AI';
COMMENT ON TABLE appointments IS 'Bookings created from calls';
COMMENT ON TABLE communications IS 'SMS, email, and call communications sent to customers';
COMMENT ON TABLE locations IS 'Global locations/suburbs with pricing zones and geographic data';
COMMENT ON TABLE beta_applications IS 'Beta program applications from potential customers';
COMMENT ON TABLE call_audit_reports IS 'Missed call audit reports for sales demos';
