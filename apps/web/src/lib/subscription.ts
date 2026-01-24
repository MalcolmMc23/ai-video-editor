import "server-only";

import { auth, currentUser } from "@clerk/nextjs/server";

import { getApiBaseUrl } from "@/lib/api";

export async function getSubscriptionStatus(): Promise<string | null> {
  const { userId } = await auth();

  if (!userId) {
    return null;
  }

  const user = await currentUser();
  const email = user?.emailAddresses?.[0]?.emailAddress ?? null;

  const url = new URL(`${getApiBaseUrl()}/subscription`);
  url.searchParams.set("clerkUserId", userId);
  if (email) {
    url.searchParams.set("email", email);
  }

  const response = await fetch(url.toString(), {
    cache: "no-store",
  });

  if (!response.ok) {
    return null;
  }

  const data = (await response.json()) as { subscriptionStatus?: string | null };
  return data.subscriptionStatus ?? null;
}
