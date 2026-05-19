// lib/stripe/checkout.ts
// Stripe Checkout integration for booking payments
// DEFERRED - Structure prepared for future implementation

import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-04-22.dahlia",
});

export interface CheckoutSessionParams {
  tenantId: string;
  stripeAccountId: string;
  appointmentId: string;
  amount: number;
  customerEmail?: string;
  successUrl: string;
  cancelUrl: string;
}

/**
 * Create a Stripe Checkout Session for booking payment
 * 
 * This function will be implemented when Stripe Checkout is activated.
 * It will create a payment session with transfer_data to send funds to the tenant's
 * connected account (Stripe Connect Express).
 * 
 * @param params - Checkout session parameters
 * @returns Checkout session URL
 * 
 * @example
 * ```typescript
 * const sessionUrl = await createCheckoutSession({
 *   tenantId: "tenant-uuid",
 *   stripeAccountId: "acct_xxx",
 *   appointmentId: "appointment-uuid",
 *   amount: 5000, // Amount in cents (€50.00)
 *   customerEmail: "customer@example.com",
 *   successUrl: "https://example.com/success",
 *   cancelUrl: "https://example.com/cancel",
 * });
 * ```
 */
export async function createCheckoutSession(params: CheckoutSessionParams): Promise<string> {
  // TODO: Implement Stripe Checkout session creation
  // 
  // Implementation steps:
  // 1. Create a PaymentIntent with transfer_data to send funds to tenant's connected account
  // 2. Use stripe.checkout.sessions.create with the payment_intent
  // 3. Include metadata for webhook routing (appointment_id, tenant_id)
  // 4. Set success_url and cancel_url for redirect after payment
  // 
  // Example structure:
  // const session = await stripe.checkout.sessions.create({
  //   payment_method_types: ['card'],
  //   line_items: [{
  //     price_data: {
  //       currency: 'eur',
  //       product_data: {
  //         name: 'Reserva de Servicio',
  //       },
  //       unit_amount: params.amount,
  //     },
  //     quantity: 1,
  //   }],
  //   mode: 'payment',
  //   payment_intent_data: {
  //     transfer_data: {
  //       destination: params.stripeAccountId,
  //     },
  //     metadata: {
  //       appointment_id: params.appointmentId,
  //       tenant_id: params.tenantId,
  //     },
  //   },
  //   customer_email: params.customerEmail,
  //   success_url: params.successUrl,
  //   cancel_url: params.cancelUrl,
  // });
  // 
  // return session.url;

  throw new Error("Stripe Checkout not yet implemented");
}

/**
 * Retrieve a Checkout Session by ID
 * 
 * @param sessionId - Stripe Checkout Session ID
 * @returns Checkout session object
 */
export async function getCheckoutSession(sessionId: string) {
  // TODO: Implement session retrieval
  throw new Error("Stripe Checkout not yet implemented");
}
