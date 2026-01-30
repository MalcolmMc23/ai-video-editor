'use client';

import { SignIn, SignedOut } from "@clerk/nextjs";
import { useEffect, useState, useCallback } from "react";

export function ClerkModal() {
  const [isOpen, setIsOpen] = useState(false);

  const close = useCallback(() => {
    setIsOpen(false);
  }, []);

  const open = useCallback(() => {
    setIsOpen(true);
  }, []);

  // Listen for open event from HeroSection / other triggers
  useEffect(() => {
    const handleOpen = () => open();
    window.addEventListener("clerk:open-signin", handleOpen);
    return () => window.removeEventListener("clerk:open-signin", handleOpen);
  }, [open]);

  // Broadcast modal state changes so HeroSection can react
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("clerk:modal-state", { detail: { isOpen } })
    );
  }, [isOpen]);

  // Handle Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, close]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <SignedOut>
      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center"
        role="dialog"
        aria-modal="true"
      >
        {/* Backdrop - click to close */}
        <div
          className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          onClick={close}
          aria-hidden="true"
        />
        {/* Close button */}
        <button
          onClick={close}
          className="absolute top-4 right-4 p-2 text-white/60 hover:text-white transition-colors z-[10001] cursor-pointer"
          aria-label="Close sign-in"
        >
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
        {/* Centered content - stop click propagation */}
        <div
          className="relative z-[10000] w-full max-w-md px-4"
          onClick={(e) => e.stopPropagation()}
        >
          <SignIn
            routing="hash"
            fallbackRedirectUrl="/app"
            appearance={{
              elements: {
                rootBox: "w-full",
                card: "bg-card border border-border rounded-[1.75rem] shadow-lg",
              },
            }}
          />
        </div>
      </div>
    </SignedOut>
  );
}
