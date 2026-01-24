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
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-lg font-semibold text-white">
            AniMate
          </Link>
          <div className="flex items-center gap-3">
            <SignedOut>
              <Button href="/sign-in" variant="ghost" size="sm">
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
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-6 py-12">
        {(title || subtitle) && (
          <div className="mb-10 space-y-3">
            {title && (
              <h1 className="text-4xl font-semibold text-white">{title}</h1>
            )}
            {subtitle && (
              <p className="max-w-2xl text-base text-slate-400">{subtitle}</p>
            )}
          </div>
        )}
        {children}
      </main>
      <footer className="border-t border-slate-800">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-6 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} AniMate. All rights reserved.</p>
          <p>Built for fast product launches.</p>
        </div>
      </footer>
    </div>
  );
}
