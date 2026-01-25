import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl:
    process.env.DATABASE_SSL === "true"
      ? { rejectUnauthorized: false }
      : undefined,
});

export type UserRecord = {
  clerk_user_id: string;
  email: string | null;
  stripe_customer_id: string | null;
  subscription_status: string | null;
};

export async function ensureSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      clerk_user_id TEXT UNIQUE NOT NULL,
      email TEXT,
      stripe_customer_id TEXT,
      subscription_status TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_users_stripe_customer_id
    ON users (stripe_customer_id);
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS waitlist (
      id SERIAL PRIMARY KEY,
      clerk_user_id TEXT UNIQUE NOT NULL,
      email TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_waitlist_clerk_user_id
    ON waitlist (clerk_user_id);
  `);
}

type UpsertUserInput = {
  clerkUserId: string;
  email?: string | null;
  stripeCustomerId?: string | null;
  subscriptionStatus?: string | null;
};

export async function upsertUser({
  clerkUserId,
  email = null,
  stripeCustomerId = null,
  subscriptionStatus = null,
}: UpsertUserInput): Promise<UserRecord | null> {
  const result = await pool.query<UserRecord>(
    `
      INSERT INTO users (clerk_user_id, email, stripe_customer_id, subscription_status)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (clerk_user_id)
      DO UPDATE SET
        email = COALESCE(EXCLUDED.email, users.email),
        stripe_customer_id = COALESCE(
          EXCLUDED.stripe_customer_id,
          users.stripe_customer_id
        ),
        subscription_status = COALESCE(
          EXCLUDED.subscription_status,
          users.subscription_status
        ),
        updated_at = NOW()
      RETURNING clerk_user_id, email, stripe_customer_id, subscription_status;
    `,
    [clerkUserId, email, stripeCustomerId, subscriptionStatus]
  );

  return result.rows[0] ?? null;
}

export async function getUserByClerkId(
  clerkUserId: string
): Promise<UserRecord | null> {
  const result = await pool.query<UserRecord>(
    `
      SELECT clerk_user_id, email, stripe_customer_id, subscription_status
      FROM users
      WHERE clerk_user_id = $1;
    `,
    [clerkUserId]
  );

  return result.rows[0] ?? null;
}

export async function updateSubscriptionStatusByStripeCustomerId(
  stripeCustomerId: string,
  subscriptionStatus: string | null
): Promise<UserRecord | null> {
  const result = await pool.query<UserRecord>(
    `
      UPDATE users
      SET subscription_status = $2, updated_at = NOW()
      WHERE stripe_customer_id = $1
      RETURNING clerk_user_id, email, stripe_customer_id, subscription_status;
    `,
    [stripeCustomerId, subscriptionStatus]
  );

  return result.rows[0] ?? null;
}

export type WaitlistRecord = {
  id: number;
  clerk_user_id: string;
  email: string | null;
  created_at: Date;
};

type AddToWaitlistInput = {
  clerkUserId: string;
  email?: string | null;
};

export async function addToWaitlist({
  clerkUserId,
  email = null,
}: AddToWaitlistInput): Promise<WaitlistRecord | null> {
  const result = await pool.query<WaitlistRecord>(
    `
      INSERT INTO waitlist (clerk_user_id, email)
      VALUES ($1, $2)
      ON CONFLICT (clerk_user_id)
      DO NOTHING
      RETURNING id, clerk_user_id, email, created_at;
    `,
    [clerkUserId, email]
  );

  return result.rows[0] ?? null;
}
