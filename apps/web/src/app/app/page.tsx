import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function AppPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  // Redirect all users to waitlist
  redirect("/waitlist");
}
