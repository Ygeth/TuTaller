#!/usr/bin/env tsx
// scripts/setup-platform-plans.ts
// This script creates Stripe Products and Prices for the platform subscription plans
// Run with: npx tsx --env-file=.env.local scripts/setup-platform-plans.ts

import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-04-22.dahlia",
});

// Create Supabase client for script usage (not server-side)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const plans = [
  {
    name: "Listed",
    description: "Visibilidad básica en el buscador",
    monthlyPrice: 0, // Free
    annualPrice: 0, // Free
    features: [
      "Ficha en el buscador",
      "Información básica (nombre, dirección, descripción)",
      "Sin límites de visualización",
      "CTA de captación de clientes",
    ],
    limits: {
      maxAppointmentsPerMonth: 0,
      maxCatalogItems: 0,
      maxSubscriptions: 0,
    },
    skipStripe: true, // Don't create Stripe products for free plan
  },
  {
    name: "Starter",
    description: "Para talleres que empiezan a digitalizar",
    monthlyPrice: 2900, // 29.00 EUR in cents
    annualPrice: 29000, // 290.00 EUR in cents
    features: [
      "Perfil completo del taller",
      "Catálogo de servicios (máx. 50)",
      "Sistema de reservas online",
      "Calendario de disponibilidad",
      "Notificaciones por email",
      "Hasta 100 reservas/mes",
    ],
    limits: {
      maxAppointmentsPerMonth: 100,
      maxCatalogItems: 50,
      maxSubscriptions: 0,
    },
  },
  {
    name: "Professional",
    description: "Para talleres en crecimiento",
    monthlyPrice: 7900, // 79.00 EUR in cents
    annualPrice: 79000, // 790.00 EUR in cents
    features: [
      "Todo lo de Starter",
      "Suscripciones de clientes",
      "Facturación automática",
      "Analytics básico",
      "Hasta 500 reservas/mes",
      "Hasta 200 servicios",
      "Hasta 100 suscripciones activas",
    ],
    limits: {
      maxAppointmentsPerMonth: 500,
      maxCatalogItems: 200,
      maxSubscriptions: 100,
    },
  },
  {
    name: "Enterprise",
    description: "Para talleres establecidos con alto volumen",
    monthlyPrice: 19900, // 199.00 EUR in cents
    annualPrice: 199000, // 1990.00 EUR in cents
    features: [
      "Todo lo de Professional",
      "Reservas ilimitadas",
      "Servicios ilimitados",
      "Suscripciones ilimitadas",
      "Dominio custom",
      "API access",
      "Soporte prioritario",
      "Analytics avanzado",
    ],
    limits: {
      maxAppointmentsPerMonth: null, // unlimited
      maxCatalogItems: null, // unlimited
      maxSubscriptions: null, // unlimited
    },
  },
];

async function main() {
  console.log("Setting up Stripe Products and Prices for platform plans...\n");

  for (const plan of plans) {
    console.log(`Creating product for ${plan.name}...`);

    let productId: string;
    let monthlyPriceId: string;
    let annualPriceId: string;

    if ((plan as any).skipStripe) {
      // Free plan - use dummy IDs
      console.log(`  Skipping Stripe (free plan)`);
      productId = `prod_${plan.name.toLowerCase()}_free`;
      monthlyPriceId = `price_${plan.name.toLowerCase()}_free_monthly`;
      annualPriceId = `price_${plan.name.toLowerCase()}_free_annual`;
    } else {
      // Create Stripe Product
      const product = await stripe.products.create({
        name: `TuTaller ${plan.name}`,
        description: plan.description,
        metadata: {
          plan: plan.name.toLowerCase(),
          type: "platform_subscription",
        },
      });

      console.log(`  Product ID: ${product.id}`);
      productId = product.id;

      // Create Monthly Price
      const monthlyPrice = await stripe.prices.create({
        product: product.id,
        unit_amount: plan.monthlyPrice,
        currency: "eur",
        recurring: {
          interval: "month",
          trial_period_days: 14,
        },
        metadata: {
          plan: plan.name.toLowerCase(),
          billing: "monthly",
        },
      });

      console.log(`  Monthly Price ID: ${monthlyPrice.id}`);
      monthlyPriceId = monthlyPrice.id;

      // Create Annual Price
      const annualPrice = await stripe.prices.create({
        product: product.id,
        unit_amount: plan.annualPrice,
        currency: "eur",
        recurring: {
          interval: "year",
          trial_period_days: 14,
        },
        metadata: {
          plan: plan.name.toLowerCase(),
          billing: "annual",
        },
      });

      console.log(`  Annual Price ID: ${annualPrice.id}`);
      annualPriceId = annualPrice.id;
    }

    // Store in Supabase platform_plans table (create if not exists)
    const { error } = await supabase.from("platform_plans").upsert({
      name: plan.name,
      description: plan.description,
      stripe_product_id: productId,
      monthly_price_id: monthlyPriceId,
      annual_price_id: annualPriceId,
      monthly_price: plan.monthlyPrice / 100,
      annual_price: plan.annualPrice / 100,
      features: plan.features,
      limits: plan.limits,
      is_active: true,
    });

    if (error) {
      console.error(`  Error storing in database: ${error.message}`);
    } else {
      console.log(`  ✓ Stored in database`);
    }

    console.log();
  }

  console.log("✅ Setup complete!");
}

main().catch(console.error);
