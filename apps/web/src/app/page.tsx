import Button from "@/components/Button";
import Input from "@/components/Input";
import PageLayout from "@/components/PageLayout";

export default function Home() {
  return (
    <PageLayout
      title="Ship polished product videos in minutes."
      subtitle="AniMate is a web-first editor for teams that need fast, on-brand video updates."
    >
      <section className="grid gap-10 lg:grid-cols-2">
        <div className="space-y-6">
          <p className="text-lg text-slate-300">
            Turn scripts and assets into ready-to-share product updates with
            templates, smart timelines, and painless approvals.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button href="/sign-up">Start free</Button>
            <Button href="/app" variant="secondary">
              View dashboard
            </Button>
          </div>
          <div className="grid gap-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
            <div>
              <h3 className="text-lg font-semibold text-white">
                Get early access
              </h3>
              <p className="text-sm text-slate-400">
                Join the list for the MVP launch and onboarding playbooks.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input
                type="email"
                placeholder="you@company.com"
                aria-label="Email address"
              />
              <Button type="button" variant="ghost">
                Notify me
              </Button>
            </div>
          </div>
        </div>
        <div className="grid gap-6 rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950 p-8">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
              MVP focus
            </p>
            <h2 className="mt-3 text-2xl font-semibold text-white">
              From brief to publish-ready.
            </h2>
          </div>
          <ul className="grid gap-4 text-sm text-slate-300">
            <li className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
              Collaborative drafts with guardrails for brand compliance.
            </li>
            <li className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
              One-click exports for social, product, and launch teams.
            </li>
            <li className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
              Centralized review states so you ship faster every week.
            </li>
          </ul>
        </div>
      </section>
    </PageLayout>
  );
}
