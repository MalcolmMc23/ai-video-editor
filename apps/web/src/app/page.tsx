import Button from "@/components/Button";
import Input from "@/components/Input";
import PageLayout from "@/components/PageLayout";

export default function Home() {
  return (
    <PageLayout
      title="Ship polished product videos in minutes."
      subtitle="AniMate is a web-first editor for teams that need fast, on-brand video updates."
    >
      <div className="space-y-20 lg:space-y-28">
        {/* Hero CTA Section */}
        <section className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-8 lg:space-y-10">
            <div className="space-y-5">
              <p className="text-lg leading-relaxed text-text-secondary lg:text-xl lg:leading-relaxed">
                Turn scripts and assets into ready-to-share product updates with
                templates, smart timelines, and painless approvals.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <Button href="/sign-up" size="lg">
                Start free
              </Button>
              <Button href="/app" variant="secondary" size="lg">
                View dashboard
              </Button>
            </div>
          </div>

          {/* Early Access Card */}
          <div className="rounded-lg border border-neutral-border bg-white p-8 shadow-md lg:p-10">
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-text-primary lg:text-2xl">
                Get early access
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-text-secondary lg:text-base">
                Join the list for the MVP launch and onboarding playbooks.
              </p>
            </div>
            <form className="flex flex-col gap-4 sm:flex-row">
              <div className="flex-1">
                <Input
                  type="email"
                  placeholder="you@company.com"
                  aria-label="Email address"
                  className="w-full"
                />
              </div>
              <Button type="submit" variant="secondary" className="sm:w-auto">
                Notify me
              </Button>
            </form>
          </div>
        </section>

        {/* Features Section */}
        <section className="rounded-lg border border-neutral-border bg-white p-8 shadow-md lg:p-12">
          <div className="mb-10 lg:mb-12">
            <p className="text-xs font-medium uppercase tracking-[0.15em] text-text-tertiary">
              MVP focus
            </p>
            <h2 className="mt-5 text-2xl font-semibold tracking-tight text-text-primary lg:text-3xl lg:mt-6">
              From brief to publish-ready.
            </h2>
          </div>
          <ul className="grid gap-6 lg:grid-cols-3">
            <li className="rounded-lg border border-neutral-border bg-neutral-bg p-6 shadow-sm transition-shadow hover:shadow-md lg:p-8">
              <p className="text-sm leading-relaxed text-text-secondary lg:text-base">
                Collaborative drafts with guardrails for brand compliance.
              </p>
            </li>
            <li className="rounded-lg border border-neutral-border bg-neutral-bg p-6 shadow-sm transition-shadow hover:shadow-md lg:p-8">
              <p className="text-sm leading-relaxed text-text-secondary lg:text-base">
                One-click exports for social, product, and launch teams.
              </p>
            </li>
            <li className="rounded-lg border border-neutral-border bg-neutral-bg p-6 shadow-sm transition-shadow hover:shadow-md lg:p-8">
              <p className="text-sm leading-relaxed text-text-secondary lg:text-base">
                Centralized review states so you ship faster every week.
              </p>
            </li>
          </ul>
        </section>
      </div>
    </PageLayout>
  );
}
