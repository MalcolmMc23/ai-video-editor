import type { ReactNode } from "react";
import Link from "next/link";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";

import Button from "@/components/Button";

type PageLayoutProps = {
  title?: string;
  subtitle?: string;
  children: ReactNode;
};

export default function PageLayout({
  title,
  subtitle,
  children,
}: PageLayoutProps) {
  const year = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-neutral-bg text-text-primary">
      <header className="sticky top-0 z-50 border-b border-neutral-border bg-white/95 backdrop-blur-sm shadow-sm">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-5 lg:px-8">
          <Link
            href="/"
            className="text-xl font-semibold text-text-primary transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 focus-visible:rounded"
          >
            AniMate
          </Link>
          <nav className="flex items-center gap-3">
            <SignedOut>
              <Button href="/sign-in" variant="secondary" size="sm">
                Sign in
              </Button>
              <Button href="/sign-up" size="sm">
                Get started
              </Button>
            </SignedOut>
            <SignedIn>
              <Button href="/app" variant="secondary" size="sm">
                Dashboard
              </Button>
              <UserButton afterSignOutUrl="/" />
            </SignedIn>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl px-6 py-20 lg:px-8 lg:py-24">
        {(title || subtitle) && (
          <div className="mb-16 space-y-5 lg:mb-20">
            {title && (
              <h1 className="text-4xl font-semibold leading-tight tracking-tight text-text-primary lg:text-5xl lg:leading-tight">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="max-w-2xl text-lg leading-relaxed text-text-secondary lg:text-xl lg:leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
        )}
        {children}
      </main>
      <footer className="border-t border-neutral-border bg-white">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-6 py-10 text-sm text-text-tertiary sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p>© {year} AniMate. All rights reserved.</p>
          <p className="text-text-secondary">Built for fast product launches.</p>
        </div>
      </footer>
    </div>
  );
}
