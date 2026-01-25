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

  try {
    const apiBaseUrl = getApiBaseUrl();
    if (!apiBaseUrl) {
      return null;
    }

    const url = new URL(`${apiBaseUrl}/subscription`);
    url.searchParams.set("clerkUserId", userId);
    if (email) {
      url.searchParams.set("email", email);
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

    const response = await fetch(url.toString(), {
      cache: "no-store",
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as { subscriptionStatus?: string | null };
    return data.subscriptionStatus ?? null;
  } catch (error) {
    // If the API server is not available, return null gracefully
    // This handles network errors, timeouts, and other fetch failures
    if (error instanceof Error && error.name !== "AbortError") {
      console.error("Failed to fetch subscription status:", error.message);
    }
    return null;
  }
}
