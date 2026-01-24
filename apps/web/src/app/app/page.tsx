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
      <div className="grid gap-6">
        {isActive ? (
          <section className="rounded-3xl border border-slate-800 bg-slate-900/40 p-8">
            <h2 className="text-2xl font-semibold text-white">Hello</h2>
            <p className="mt-2 text-sm text-slate-400">
              You are subscribed and ready to start editing.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <form action={openBillingPortal}>
                <Button type="submit" variant="secondary">
                  Manage billing
                </Button>
              </form>
              <span className="text-xs uppercase tracking-[0.2em] text-slate-500">
                Status: {subscriptionStatus ?? "active"}
              </span>
            </div>
          </section>
        ) : (
          <section className="rounded-3xl border border-slate-800 bg-slate-900/40 p-8">
            <h2 className="text-2xl font-semibold text-white">
              Unlock AniMate
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Start a subscription to access the editor and team review tools.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <form action={createCheckoutSession}>
                <Button type="submit">Start subscription</Button>
              </form>
              <span className="text-xs uppercase tracking-[0.2em] text-slate-500">
                Status: {subscriptionStatus ?? "inactive"}
              </span>
            </div>
          </section>
        )}

        <section className="rounded-3xl border border-slate-800 bg-slate-950 p-8">
          <h3 className="text-lg font-semibold text-white">
            What happens next
          </h3>
          <p className="mt-2 text-sm text-slate-400">
            We are assembling your workspace. You will get an email when your
            first editor project is ready.
          </p>
        </section>
      </div>
    </PageLayout>
  );
}
