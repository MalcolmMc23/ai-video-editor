import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

import Button from "@/components/Button";
import PageLayout from "@/components/PageLayout";
import { createCheckoutSession, openBillingPortal } from "@/app/actions/stripe";
import { getSubscriptionStatus } from "@/lib/subscription";

export default async function AppPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  const subscriptionStatus = await getSubscriptionStatus();
  const isActive =
    subscriptionStatus === "active" || subscriptionStatus === "trialing";

  return (
    <PageLayout
      title="Your workspace"
      subtitle="Track your subscription and get ready for the AniMate editor."
    >
      <div className="grid gap-6 lg:gap-8">
        {isActive ? (
          <section className="rounded-lg border border-neutral-border bg-white p-8 shadow-md lg:p-10">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold tracking-tight text-text-primary lg:text-3xl">
                Hello
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-text-secondary lg:text-base">
                You are subscribed and ready to start editing.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <form action={openBillingPortal}>
                <Button type="submit" variant="secondary">
                  Manage billing
                </Button>
              </form>
              <div className="flex items-center gap-2">
                <span className="inline-flex h-2 w-2 rounded-full bg-accent"></span>
                <span className="text-xs font-medium uppercase tracking-[0.15em] text-text-secondary">
                  {subscriptionStatus ?? "active"}
                </span>
              </div>
            </div>
          </section>
        ) : (
          <section className="rounded-lg border border-neutral-border bg-white p-8 shadow-md lg:p-10">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold tracking-tight text-text-primary lg:text-3xl">
                Unlock AniMate
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-text-secondary lg:text-base">
                Start a subscription to access the editor and team review tools.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <form action={createCheckoutSession}>
                <Button type="submit">Start subscription</Button>
              </form>
              <div className="flex items-center gap-2">
                <span className="inline-flex h-2 w-2 rounded-full bg-neutral-border"></span>
                <span className="text-xs font-medium uppercase tracking-[0.15em] text-text-secondary">
                  {subscriptionStatus ?? "inactive"}
                </span>
              </div>
            </div>
          </section>
        )}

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
