'use client';

import { SignIn } from "@clerk/nextjs";

export function ClerkModal() {
  return <SignIn routing="virtual" fallbackRedirectUrl="/app" />;
}
