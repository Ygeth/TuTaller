import { stripe } from "@/lib/stripe/server";
import { createClient } from "@/lib/supabase/server";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import Stripe from "stripe";

export async function POST(req: Request) {
  const body = await req.text();
  const headersList = await headers();
  const signature = headersList.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "No signature" }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const supabase = await createClient();

  try {
    switch (event.type) {
      case "account.updated": {
        const account = event.data.object as Stripe.Account;
        const tenantId = account.metadata?.tenant_id;

        if (tenantId) {
          await supabase
            .from("tenants")
            .update({
              stripe_account_id: account.id,
            })
            .eq("id", tenantId);
        }
        break;
      }

      case "payment_intent.succeeded": {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        const appointmentId = paymentIntent.metadata.appointment_id;

        if (appointmentId) {
          await supabase
            .from("appointments")
            .update({
              paid: true,
              payment_intent_id: paymentIntent.id,
            })
            .eq("id", appointmentId);
        }
        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        const subscriptionType = subscription.metadata.type;
        const userId = subscription.metadata.user_id;
        const tenantId = subscription.metadata.tenant_id;
        const planId = subscription.metadata.plan_id;
        const billingInterval = subscription.metadata.billing_interval;

        // Handle platform subscriptions
        if (subscriptionType === "platform" && tenantId && planId) {
          const price = subscription.items.data[0].price;
          const isMonthly = price.recurring?.interval === "month";

          const { data: existingSub } = await supabase
            .from("tenant_subscriptions")
            .select("*")
            .eq("tenant_id", tenantId)
            .single();

          const subscriptionData = {
            tenant_id: tenantId,
            stripe_subscription_id: subscription.id,
            stripe_customer_id: subscription.customer as string,
            plan_id: planId,
            status: subscription.status,
            billing_interval: isMonthly ? "month" : "year",
            current_period_start: new Date((subscription as any).current_period_start * 1000).toISOString(),
            current_period_end: new Date((subscription as any).current_period_end * 1000).toISOString(),
            cancel_at_period_end: subscription.cancel_at_period_end,
          };

          // Get plan name before updating
          const { data: plan, error: planError } = await supabase
            .from("platform_plans")
            .select("name")
            .eq("id", planId)
            .single();

          if (planError || !plan) {
            console.error("Platform plan not found:", planId);
            throw new Error(`Platform plan not found: ${planId}`);
          }

          const planName = plan.name.toLowerCase(); // Ensure lowercase for tenants.plan

          if (existingSub) {
            await supabase
              .from("tenant_subscriptions")
              .update(subscriptionData)
              .eq("id", existingSub.id);

            // Update tenant plan
            await supabase
              .from("tenants")
              .update({ plan: planName })
              .eq("id", tenantId);
          } else {
            const { data: newSub, error: insertError } = await supabase
              .from("tenant_subscriptions")
              .insert(subscriptionData)
              .select()
              .single();

            if (insertError || !newSub) {
              console.error("Failed to create tenant subscription:", insertError);
              throw new Error("Failed to create tenant subscription");
            }

            // Update tenant with subscription reference and plan
            await supabase
              .from("tenants")
              .update({
                platform_subscription_id: newSub.id,
                plan: planName,
              })
              .eq("id", tenantId);
          }
        }
        // Handle user subscriptions (existing logic)
        else if (userId && tenantId) {
          await supabase
            .from("user_subscriptions")
            .upsert({
              user_id: userId,
              tenant_id: tenantId,
              stripe_subscription_id: subscription.id,
              stripe_customer_id: subscription.customer as string,
              status: subscription.status === "active" ? "active" : "past_due",
              current_period_start: new Date((subscription as any).current_period_start * 1000).toISOString(),
              current_period_end: new Date((subscription as any).current_period_end * 1000).toISOString(),
            })
            .eq("stripe_subscription_id", subscription.id);
        }
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        const subscriptionType = subscription.metadata.type;
        const tenantId = subscription.metadata.tenant_id;

        // Handle platform subscription deletion
        if (subscriptionType === "platform" && tenantId) {
          await supabase
            .from("tenant_subscriptions")
            .update({ status: "canceled" })
            .eq("stripe_subscription_id", subscription.id);

          // Update tenant plan back to 'listed'
          await supabase
            .from("tenants")
            .update({ plan: "listed", platform_subscription_id: null })
            .eq("id", tenantId);
        }
        // Handle user subscription deletion (existing logic)
        else {
          await supabase
            .from("user_subscriptions")
            .update({ status: "cancelled" })
            .eq("stripe_subscription_id", subscription.id);
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Error processing webhook:", error);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }
}
