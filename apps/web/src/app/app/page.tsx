import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import Header from "@/components/Header";
import EditorShell from "@/components/editor/EditorShell";
import ProfileButton from "@/components/ProfileButton";
import { isDeveloperUser } from "@/lib/developer";

export default async function AppPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  const user = await currentUser();
  if (!user) {
    redirect("/");
  }

  const headersList = await headers();
  const hostname = headersList.get("host") || "";
  const isLocalhost =
    hostname === "localhost" ||
    hostname.startsWith("localhost:") ||
    hostname === "127.0.0.1" ||
    hostname.startsWith("127.0.0.1:") ||
    process.env.NODE_ENV === "development";

  const isDeveloper = isLocalhost || isDeveloperUser(user);
  if (!isDeveloper) {
    redirect("/waitlist");
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex justify-end items-center p-4">
        <ProfileButton />
      </div>
      <Header />
      <EditorShell />
    </div>
  );
}
