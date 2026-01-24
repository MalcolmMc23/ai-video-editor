"use server";

import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

import { getApiBaseUrl } from "@/lib/api";

type AuthPayload = {
  userId: string;
  email: string | null;
};

async function requireUser(): Promise<AuthPayload> {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  const user = await currentUser();
  const email = user?.emailAddresses?.[0]?.emailAddress ?? null;

  return { userId, email };
}

export async function createCheckoutSession() {
  const { userId, email } = await requireUser();

  const response = await fetch(`${getApiBaseUrl()}/checkout-session`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      clerkUserId: userId,
      email,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to create checkout session.");
  }

  const data = (await response.json()) as { url?: string | null };

  if (!data.url) {
    throw new Error("Missing checkout session URL.");
  }

  redirect(data.url);
}

export async function openBillingPortal() {
  const { userId } = await requireUser();

  const response = await fetch(`${getApiBaseUrl()}/billing-portal`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      clerkUserId: userId,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to create billing portal session.");
  }

  const data = (await response.json()) as { url?: string | null };

  if (!data.url) {
    throw new Error("Missing billing portal URL.");
  }

  redirect(data.url);
}
