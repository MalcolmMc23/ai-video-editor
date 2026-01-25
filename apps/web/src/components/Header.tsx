import Link from "next/link";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import Button from "./Button";

export default function Header() {
  return (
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
  );
}
