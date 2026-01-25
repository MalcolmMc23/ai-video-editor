import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Button from "@/components/Button";

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-text-primary">
      <Header />
      <main className="flex flex-col gap-32 pb-32">
        {/* Hero Section */}
        <section className="mx-auto w-full max-w-7xl px-6 pt-24 lg:px-8 lg:pt-32">
          <div className="mx-auto max-w-4xl text-center lg:text-left">
            <h1 className="text-5xl font-bold tracking-tight text-text-primary lg:text-7xl lg:leading-tight">
              Ship polished product videos in minutes
            </h1>
            <p className="mt-8 text-xl leading-relaxed text-text-secondary lg:max-w-2xl lg:text-2xl">
              Turn scripts and assets into ready-to-share product updates. No video editing skills required.
            </p>
            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row lg:justify-start">
              <Button href="/sign-up" size="lg">
                Get started
              </Button>
              <Button href="#how-it-works" variant="secondary" size="lg">
                How it works
              </Button>
            </div>
          </div>
          
          {/* Image Placeholder */}
          <div className="mt-20 w-full">
            <div className="aspect-video w-full overflow-hidden rounded-xl border border-neutral-border bg-neutral-bg/50 flex items-center justify-center">
               <p className="text-text-tertiary text-lg font-medium">Product Interface Image</p>
            </div>
          </div>
        </section>

        {/* Section 1: Workflow */}
        <section id="how-it-works" className="mx-auto w-full max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-3xl lg:mx-0">
            <h2 className="text-3xl font-semibold tracking-tight text-text-primary lg:text-4xl">
              How does it work?
            </h2>
            <p className="mt-6 text-xl leading-relaxed text-text-secondary">
              Write your script, upload your assets, and let AniMate handle the transitions and timing. It's like Google Docs for video.
            </p>
            <div className="mt-8">
              <Button href="/sign-up" variant="secondary">
                Try the editor
              </Button>
            </div>
          </div>
        </section>

        {/* Section 2: Collaboration */}
        <section className="mx-auto w-full max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-3xl lg:mx-0">
            <h2 className="text-3xl font-semibold tracking-tight text-text-primary lg:text-4xl">
              Can my team use it?
            </h2>
            <p className="mt-6 text-xl leading-relaxed text-text-secondary">
              Built for collaboration. Comment on frames, approve drafts, and lock brand assets so every video looks professional.
            </p>
          </div>
        </section>

        {/* Section 3: Speed */}
        <section className="mx-auto w-full max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-3xl lg:mx-0">
            <h2 className="text-3xl font-semibold tracking-tight text-text-primary lg:text-4xl">
              Is it fast enough?
            </h2>
            <p className="mt-6 text-xl leading-relaxed text-text-secondary">
              Stop waiting for renders. Export 4K videos in seconds and publish directly to your channels.
            </p>
          </div>
        </section>

        {/* CTA Section */}
        <section className="mx-auto w-full max-w-7xl px-6 lg:px-8">
          <div className="rounded-2xl bg-neutral-bg px-6 py-24 text-center lg:px-8">
            <h2 className="text-3xl font-semibold tracking-tight text-text-primary lg:text-4xl">
              Ready to ship?
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-lg text-text-secondary">
              Join thousands of product teams shipping updates faster.
            </p>
            <div className="mt-10 flex justify-center">
              <Button href="/sign-up" size="lg">
                Get started for free
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
