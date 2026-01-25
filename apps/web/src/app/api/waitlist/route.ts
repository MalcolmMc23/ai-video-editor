import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl:
    process.env.DATABASE_SSL === "true"
      ? { rejectUnauthorized: false }
      : undefined,
});

export async function POST() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Get user email from Clerk
    const user = await currentUser();
    const email = user?.emailAddresses?.[0]?.emailAddress || null;

    // Ensure waitlist table exists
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

    // Add to waitlist
    const result = await pool.query(
      `
        INSERT INTO waitlist (clerk_user_id, email)
        VALUES ($1, $2)
        ON CONFLICT (clerk_user_id)
        DO NOTHING
        RETURNING id, clerk_user_id, email, created_at;
      `,
      [userId, email]
    );

    if (result.rows.length === 0) {
      // User is already on the waitlist
      return NextResponse.json({
        message: "Already on waitlist",
        alreadyExists: true,
      });
    }

    return NextResponse.json({
      message: "Successfully added to waitlist",
      waitlistEntry: result.rows[0],
    });
  } catch (error) {
    console.error("Error adding to waitlist:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to add to waitlist" },
      { status: 500 }
    );
  }
}
