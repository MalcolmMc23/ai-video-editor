import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function AppPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  // Redirect all logged-in users to waitlist
  redirect("/waitlist");
}
