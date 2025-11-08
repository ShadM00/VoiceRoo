/**
 * Emergency Deposit & Payment Processing
 * Stripe integration for emergency callout deposits and upfront payments
 */

import Stripe from 'stripe';

export interface DepositRequest {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  amount: number; // in cents
  currency: 'aud';
  description: string;
  appointmentId?: number;
  urgency: 'emergency' | 'urgent' | 'standard';
  metadata?: Record<string, string>;
}

export interface PaymentIntent {
  id: string;
  clientSecret: string;
  amount: number;
  status: string;
  paymentUrl?: string;
}

/**
 * Initialize Stripe client
 */
function getStripeClient(): Stripe {
  const secretKey = process.env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    throw new Error('STRIPE_SECRET_KEY not configured');
  }

  return new Stripe(secretKey, {
    apiVersion: '2024-11-20.acacia',
  });
}

/**
 * Create payment intent for emergency deposit
 */
export async function createEmergencyDeposit(
  request: DepositRequest
): Promise<PaymentIntent> {
  const stripe = getStripeClient();

  // For emergency jobs, we typically charge a callout fee upfront
  const paymentIntent = await stripe.paymentIntents.create({
    amount: request.amount,
    currency: request.currency,
    description: request.description,
    metadata: {
      customer_name: request.customerName,
      customer_phone: request.customerPhone,
      appointment_id: request.appointmentId?.toString() || '',
      urgency: request.urgency,
      ...request.metadata,
    },
    payment_method_types: ['card'],
    // Automatically capture for emergency deposits
    capture_method: 'automatic',
  });

  return {
    id: paymentIntent.id,
    clientSecret: paymentIntent.client_secret || '',
    amount: paymentIntent.amount,
    status: paymentIntent.status,
  };
}

/**
 * Create payment link for SMS/email
 */
export async function createPaymentLink(
  request: DepositRequest
): Promise<{ url: string; id: string }> {
  const stripe = getStripeClient();

  // Create a one-time price
  const price = await stripe.prices.create({
    unit_amount: request.amount,
    currency: request.currency,
    product_data: {
      name: request.description,
      description: `${request.urgency.toUpperCase()} - ${request.customerName}`,
    },
  });

  // Create payment link
  const paymentLink = await stripe.paymentLinks.create({
    line_items: [
      {
        price: price.id,
        quantity: 1,
      },
    ],
    metadata: {
      customer_name: request.customerName,
      customer_phone: request.customerPhone,
      appointment_id: request.appointmentId?.toString() || '',
      urgency: request.urgency,
    },
    after_completion: {
      type: 'redirect',
      redirect: {
        url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/success?appointment=${request.appointmentId}`,
      },
    },
  });

  return {
    url: paymentLink.url,
    id: paymentLink.id,
  };
}

/**
 * Send deposit request via SMS
 */
export async function sendDepositRequestSMS(
  customerPhone: string,
  paymentUrl: string,
  amount: number,
  urgency: 'emergency' | 'urgent' | 'standard'
): Promise<void> {
  // This would integrate with Twilio SMS
  const message = urgency === 'emergency'
    ? `EMERGENCY CALLOUT: To secure your emergency appointment, please pay the $${(amount / 100).toFixed(2)} callout fee: ${paymentUrl}`
    : `To confirm your appointment, please pay the $${(amount / 100).toFixed(2)} deposit: ${paymentUrl}`;

  // TODO: Integrate with Twilio SMS (src/lib/twilio/client.ts)
  console.log(`SMS to ${customerPhone}: ${message}`);
}

/**
 * Standard deposit amounts by urgency
 */
export const DEPOSIT_AMOUNTS = {
  emergency: 15000, // $150 AUD emergency callout
  urgent: 10000,    // $100 AUD urgent callout
  standard: 5000,   // $50 AUD standard deposit
};

/**
 * Calculate deposit amount based on urgency and estimated job value
 */
export function calculateDepositAmount(
  urgency: 'emergency' | 'urgent' | 'standard',
  estimatedJobValue?: number
): number {
  // For emergency jobs, use fixed emergency callout fee
  if (urgency === 'emergency') {
    return DEPOSIT_AMOUNTS.emergency;
  }

  // For high-value jobs, use 20% deposit
  if (estimatedJobValue && estimatedJobValue > 50000) { // > $500
    return Math.round(estimatedJobValue * 0.2);
  }

  // Default deposit by urgency
  return DEPOSIT_AMOUNTS[urgency];
}

/**
 * Check if payment was successful
 */
export async function checkPaymentStatus(paymentIntentId: string): Promise<{
  status: 'succeeded' | 'pending' | 'failed';
  amount: number;
  paidAt?: Date;
}> {
  const stripe = getStripeClient();

  const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

  return {
    status: paymentIntent.status === 'succeeded' ? 'succeeded'
          : paymentIntent.status === 'requires_payment_method' || paymentIntent.status === 'requires_confirmation'
          ? 'pending'
          : 'failed',
    amount: paymentIntent.amount,
    paidAt: paymentIntent.status === 'succeeded' && paymentIntent.charges.data[0]
      ? new Date(paymentIntent.charges.data[0].created * 1000)
      : undefined,
  };
}

/**
 * Refund deposit (if job is cancelled)
 */
export async function refundDeposit(
  paymentIntentId: string,
  reason?: string
): Promise<{ success: boolean; refundId?: string }> {
  const stripe = getStripeClient();

  try {
    const refund = await stripe.refunds.create({
      payment_intent: paymentIntentId,
      reason: 'requested_by_customer',
      metadata: {
        refund_reason: reason || 'Job cancelled',
      },
    });

    return {
      success: refund.status === 'succeeded',
      refundId: refund.id,
    };
  } catch (error) {
    console.error('Refund failed:', error);
    return { success: false };
  }
}

/**
 * Create customer for recurring payments (optional)
 */
export async function createStripeCustomer(
  name: string,
  email?: string,
  phone?: string
): Promise<{ customerId: string }> {
  const stripe = getStripeClient();

  const customer = await stripe.customers.create({
    name,
    email,
    phone,
    metadata: {
      source: 'voiceroo',
    },
  });

  return { customerId: customer.id };
}

/**
 * Store payment method for future use
 */
export async function savePaymentMethod(
  customerId: string,
  paymentMethodId: string
): Promise<{ success: boolean }> {
  const stripe = getStripeClient();

  try {
    await stripe.paymentMethods.attach(paymentMethodId, {
      customer: customerId,
    });

    // Set as default payment method
    await stripe.customers.update(customerId, {
      invoice_settings: {
        default_payment_method: paymentMethodId,
      },
    });

    return { success: true };
  } catch (error) {
    console.error('Failed to save payment method:', error);
    return { success: false };
  }
}

/**
 * Webhook handler for Stripe events
 */
export async function handleStripeWebhook(
  signature: string,
  body: string
): Promise<{ processed: boolean; event?: Stripe.Event }> {
  const stripe = getStripeClient();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    throw new Error('STRIPE_WEBHOOK_SECRET not configured');
  }

  try {
    const event = stripe.webhooks.constructEvent(body, signature, webhookSecret);

    // Handle different event types
    switch (event.type) {
      case 'payment_intent.succeeded':
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.log(`Payment succeeded: ${paymentIntent.id}`);
        // TODO: Update appointment status, send confirmation SMS
        break;

      case 'payment_intent.payment_failed':
        const failedPayment = event.data.object as Stripe.PaymentIntent;
        console.log(`Payment failed: ${failedPayment.id}`);
        // TODO: Notify business, contact customer
        break;

      case 'charge.refunded':
        const refund = event.data.object as Stripe.Charge;
        console.log(`Refund processed: ${refund.id}`);
        // TODO: Update appointment status
        break;
    }

    return { processed: true, event };
  } catch (error) {
    console.error('Webhook error:', error);
    return { processed: false };
  }
}

/**
 * Australian payment regulations compliance
 */
export const PAYMENT_REGULATIONS = {
  // Maximum deposit allowed in most Australian states
  maxDepositPercentage: 0.10, // 10% for residential work in most states

  // NSW: Deposits capped at 10% or $1,000 (whichever is less) for residential <$20k
  nsw: {
    maxDepositResidential: 10000, // $100 AUD in cents
    maxDepositPercentage: 0.10,
    threshold: 2000000, // $20,000 threshold
  },

  // VIC: Similar to NSW
  vic: {
    maxDepositPercentage: 0.10,
  },

  // QLD: 10% deposit limit for domestic building contracts
  qld: {
    maxDepositPercentage: 0.10,
  },

  // Emergency callouts are typically exempt from deposit limits
  emergencyExempt: true,
};

/**
 * Validate deposit amount against state regulations
 */
export function validateDepositAmount(
  amount: number,
  estimatedJobValue: number,
  state: 'NSW' | 'VIC' | 'QLD' | 'WA' | 'SA' | 'ACT' | 'TAS' | 'NT',
  urgency: 'emergency' | 'urgent' | 'standard'
): { valid: boolean; reason?: string } {
  // Emergency callouts are exempt
  if (urgency === 'emergency') {
    return { valid: true };
  }

  // Check percentage
  const depositPercentage = amount / estimatedJobValue;

  if (depositPercentage > PAYMENT_REGULATIONS.maxDepositPercentage) {
    return {
      valid: false,
      reason: `Deposit exceeds ${PAYMENT_REGULATIONS.maxDepositPercentage * 100}% maximum`,
    };
  }

  // NSW specific rules
  if (state === 'NSW' && estimatedJobValue < PAYMENT_REGULATIONS.nsw.threshold) {
    if (amount > PAYMENT_REGULATIONS.nsw.maxDepositResidential) {
      return {
        valid: false,
        reason: 'Deposit exceeds NSW residential work limit of $1,000',
      };
    }
  }

  return { valid: true };
}
