import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

import PageLayout from "@/components/PageLayout";

export default async function AppPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <PageLayout
      title="Your workspace"
      subtitle="Welcome to AniMate. Your video editor is coming soon."
    >
      <div className="grid gap-6 lg:gap-8">
        <section className="rounded-lg border border-neutral-border bg-white p-8 shadow-md lg:p-10">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold tracking-tight text-text-primary lg:text-3xl">
              Hello
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary lg:text-base">
              You're all set up and ready to go. The AniMate editor will be available soon.
            </p>
          </div>
        </section>

        <section className="rounded-lg border border-neutral-border bg-white p-8 shadow-sm lg:p-10">
          <h3 className="text-lg font-semibold text-text-primary lg:text-xl">
            What happens next
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-text-secondary lg:text-base lg:mt-4">
            We are assembling your workspace. You will get an email when your
            first editor project is ready.
          </p>
        </section>
      </div>
    </PageLayout>
  );
}
