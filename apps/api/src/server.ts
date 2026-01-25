import "dotenv/config";

import cors from "cors";
import express from "express";

import { ensureSchema, upsertUser, addToWaitlist } from "./db";

const webAppUrl = process.env.WEB_APP_URL ?? "http://localhost:3000";
const databaseUrl = process.env.DATABASE_URL;

// Validate required environment variables
if (!databaseUrl) {
  throw new Error(
    "Missing required environment variable: DATABASE_URL. " +
    "Please set this in your Railway service environment variables."
  );
}

const app = express();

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

app.post("/waitlist", async (req, res) => {
  const { clerkUserId, email } = req.body;

  if (!clerkUserId) {
    return res.status(400).json({ error: "Missing clerkUserId" });
  }

  try {
    const waitlistEntry = await addToWaitlist({
      clerkUserId,
      email: email || null,
    });

    if (!waitlistEntry) {
      // User is already on the waitlist
      return res.json({
        message: "Already on waitlist",
        alreadyExists: true,
      });
    }

    return res.json({
      message: "Successfully added to waitlist",
      waitlistEntry,
    });
  } catch (error) {
    console.error("Error adding to waitlist:", error);
    return res.status(500).json({
      error: "Failed to add to waitlist",
    });
  }
});

// API uses a fixed port (4000) when running alongside Next.js
// Next.js will use Railway's PORT env var automatically
const port = Number(process.env.API_PORT) || 4000;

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
