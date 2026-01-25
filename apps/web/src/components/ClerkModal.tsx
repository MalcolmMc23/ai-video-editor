'use client';

import { SignIn } from "@clerk/nextjs";

export function ClerkModal() {
  return (
    <SignIn 
      routing="virtual" 
      fallbackRedirectUrl="/app"
      appearance={{
        elements: {
          modalContent: "z-[100]",
          modalBackdrop: "z-[99] bg-black/50 backdrop-blur-sm",
          rootBox: "z-[100]",
          card: "bg-card border border-border rounded-[1.75rem] shadow-lg",
        },
      }}
    />
  );
}
