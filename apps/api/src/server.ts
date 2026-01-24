import "dotenv/config";

import cors from "cors";
import express from "express";
import Stripe from "stripe";

import {
  ensureSchema,
  getUserByClerkId,
  upsertUser,
  updateSubscriptionStatusByStripeCustomerId,
} from "./db";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

if (!stripeSecretKey) {
  throw new Error("Missing STRIPE_SECRET_KEY");
}

const stripe = new Stripe(stripeSecretKey, {
  apiVersion: "2025-12-15.clover",
});

const webAppUrl = process.env.WEB_APP_URL ?? "http://localhost:3000";
const priceId = process.env.STRIPE_PRICE_ID;

const app = express();

app.post(
  "/webhooks/stripe",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const signatureHeader = req.headers["stripe-signature"];
    const signature = Array.isArray(signatureHeader)
      ? signatureHeader[0]
      : signatureHeader;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!signature || !webhookSecret) {
      return res
        .status(400)
        .send("Missing Stripe webhook signature or secret.");
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        signature,
        webhookSecret
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Webhook error";
      return res.status(400).send(`Webhook Error: ${message}`);
    }

    try {
      switch (event.type) {
        case "checkout.session.completed": {
          const session = event.data.object as Stripe.Checkout.Session;
          const customerId = session.customer as string | null;
          const clerkUserId = session.client_reference_id ?? null;

          if (clerkUserId && customerId) {
            await upsertUser({
              clerkUserId,
              stripeCustomerId: customerId,
            });
          }

          if (customerId && session.subscription) {
            const subscription = await stripe.subscriptions.retrieve(
              session.subscription as string
            );
            await updateSubscriptionStatusByStripeCustomerId(
              customerId,
              subscription.status
            );
          }
          break;
        }
        case "customer.subscription.updated":
        case "customer.subscription.deleted": {
          const subscription = event.data.object as Stripe.Subscription;
          const customerId = subscription.customer as string;
          await updateSubscriptionStatusByStripeCustomerId(
            customerId,
            subscription.status
          );
          break;
        }
        default:
          break;
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Webhook handler error";
      return res.status(500).send(`Webhook handler error: ${message}`);
    }

    return res.json({ received: true });
  }
);

app.use(
  cors({
    origin: webAppUrl,
    credentials: true,
  })
);
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/subscription", async (req, res) => {
  const clerkUserId =
    typeof req.query.clerkUserId === "string" ? req.query.clerkUserId : null;
  const email = typeof req.query.email === "string" ? req.query.email : null;

  if (!clerkUserId) {
    return res.status(400).json({ error: "Missing clerkUserId" });
  }

  const user = await upsertUser({ clerkUserId, email });

  return res.json({
    subscriptionStatus: user?.subscription_status ?? null,
  });
});

app.post("/checkout-session", async (req, res) => {
  const { clerkUserId, email } = req.body as {
    clerkUserId?: string;
    email?: string;
  };

  if (!clerkUserId) {
    return res.status(400).json({ error: "Missing clerkUserId" });
  }

  if (!priceId) {
    return res.status(500).json({ error: "Missing STRIPE_PRICE_ID" });
  }

  let user = await getUserByClerkId(clerkUserId);
  let customerId = user?.stripe_customer_id ?? null;

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: email ?? undefined,
      metadata: {
        clerk_user_id: clerkUserId,
      },
    });
    customerId = customer.id;
    user = await upsertUser({
      clerkUserId,
      email: email ?? null,
      stripeCustomerId: customerId,
    });
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId ?? undefined,
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    success_url: `${webAppUrl}/app?checkout=success`,
    cancel_url: `${webAppUrl}/app?checkout=cancel`,
    allow_promotion_codes: true,
    client_reference_id: clerkUserId,
    subscription_data: {
      metadata: {
        clerk_user_id: clerkUserId,
      },
    },
  });

  return res.json({ url: session.url });
});

app.post("/billing-portal", async (req, res) => {
  const { clerkUserId } = req.body as { clerkUserId?: string };

  if (!clerkUserId) {
    return res.status(400).json({ error: "Missing clerkUserId" });
  }

  const user = await getUserByClerkId(clerkUserId);

  if (!user?.stripe_customer_id) {
    return res.status(404).json({ error: "Missing Stripe customer" });
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: user.stripe_customer_id,
    return_url: `${webAppUrl}/app`,
  });

  return res.json({ url: session.url });
});

const port = Number(process.env.PORT) || 4000;

ensureSchema()
  .then(() => {
    app.listen(port, () => {
      console.log(`API listening on :${port}`);
    });
  })
  .catch((error) => {
    console.error("Failed to start API", error);
    process.exit(1);
  });
