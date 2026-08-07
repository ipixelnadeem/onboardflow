import Stripe from "stripe";

const stripeApiKey = (process.env.STRIPE_SECRET_KEY || "sk_test_mock_onboardflow_key").replace(/['"“]/g, "");

export const stripe = new Stripe(stripeApiKey, {
  apiVersion: "2025-01-27.acacia" as any,
  typescript: true,
});

export const STRIPE_PLANS = {
  STARTER: {
    name: "Starter",
    priceMonthly: 19,
    priceAnnual: 15,
    priceIdMonthly: process.env.STRIPE_PRICE_STARTER_MONTHLY || "price_mock_starter_monthly",
    priceIdAnnual: process.env.STRIPE_PRICE_STARTER_ANNUAL || "price_mock_starter_annual",
  },
  PRO: {
    name: "Pro Agency",
    priceMonthly: 49,
    priceAnnual: 39,
    priceIdMonthly: process.env.STRIPE_PRICE_PRO_MONTHLY || "price_mock_pro_monthly",
    priceIdAnnual: process.env.STRIPE_PRICE_PRO_ANNUAL || "price_mock_pro_annual",
  },
  AGENCY: {
    name: "Enterprise Agency",
    priceMonthly: 99,
    priceAnnual: 79,
    priceIdMonthly: process.env.STRIPE_PRICE_AGENCY_MONTHLY || "price_mock_agency_monthly",
    priceIdAnnual: process.env.STRIPE_PRICE_AGENCY_ANNUAL || "price_mock_agency_annual",
  },
};
