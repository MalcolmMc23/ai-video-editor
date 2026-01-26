import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";

export default async function AppPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  // Check if on localhost - skip waitlist redirect if so
  const headersList = await headers();
  const hostname = headersList.get('host') || '';
  const isLocalhost = hostname === 'localhost' || hostname.startsWith('localhost:') || 
                      hostname === '127.0.0.1' || hostname.startsWith('127.0.0.1:') ||
                      process.env.NODE_ENV === 'development';

  // Redirect all logged-in users to waitlist (except on localhost)
  if (!isLocalhost) {
    redirect("/waitlist");
  } else {
    // On localhost, redirect to home page instead
    redirect("/");
  }
}
