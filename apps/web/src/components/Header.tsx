import Link from "next/link";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";

interface HeaderProps {
  variant?: "default" | "green";
}

export default function Header({ variant = "default" }: HeaderProps) {
  const isGreen = variant === "green";
  
  return (
    <nav className="w-full max-w-screen-md mx-auto flex flex-wrap justify-center sm:justify-between items-center px-4 sm:px-8 py-4 text-sm">
      <Link
        href="/"
        className={`text-xl font-semibold transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:rounded ${
          isGreen 
            ? "text-white focus-visible:outline-white/50" 
            : "text-foreground focus-visible:outline-ring"
        }`}
      >
        Anni Video
      </Link>
      <div className="flex items-center gap-2">
        <SignedOut>
          <Link
            href="/sign-in"
            className={`py-2 px-3 sm:px-4 rounded-md transition-colors duration-150 ease-in-out whitespace-nowrap focus:outline-none focus:ring-2 ${
              isGreen
                ? "text-white/80 hover:text-white hover:bg-white/10 focus:ring-white/50"
                : "text-muted-foreground hover:text-foreground hover:bg-accent/10 dark:hover:bg-accent/20 focus:ring-ring"
            }`}
          >
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className={`py-2 px-3 sm:px-4 rounded-md transition-colors duration-150 ease-in-out whitespace-nowrap focus:outline-none focus:ring-2 ${
              isGreen
                ? "text-white/80 hover:text-white hover:bg-white/10 focus:ring-white/50"
                : "text-muted-foreground hover:text-foreground hover:bg-accent/10 dark:hover:bg-accent/20 focus:ring-ring"
            }`}
          >
            Get started
          </Link>
        </SignedOut>
        <SignedIn>
          <Link
            href="/app"
            className={`py-2 px-3 sm:px-4 rounded-md transition-colors duration-150 ease-in-out whitespace-nowrap focus:outline-none focus:ring-2 ${
              isGreen
                ? "text-white/80 hover:text-white hover:bg-white/10 focus:ring-white/50"
                : "text-muted-foreground hover:text-foreground hover:bg-accent/10 dark:hover:bg-accent/20 focus:ring-ring"
            }`}
          >
            Dashboard
          </Link>
          <div className="py-2 px-1">
            <UserButton afterSignOutUrl="/" />
          </div>
        </SignedIn>
      </div>
    </nav>
  );
}
