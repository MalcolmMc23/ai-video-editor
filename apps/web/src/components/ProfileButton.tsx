'use client';

import { useUser, SignOutButton } from "@clerk/nextjs";
import { useState } from "react";
import Button from "./Button";

export default function ProfileButton() {
  const { user } = useUser();
  const [isOpen, setIsOpen] = useState(false);

  if (!user) {
    return null;
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg transition-colors duration-150 ease-in-out hover:bg-accent/10 dark:hover:bg-accent/20 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
        aria-label="Profile menu"
        aria-expanded={isOpen}
      >
        {user.imageUrl && (
          <img
            src={user.imageUrl}
            alt={user.fullName || "Profile"}
            className="w-8 h-8 rounded-full"
          />
        )}
        <span className="text-sm font-medium text-foreground">
          {user.fullName || user.emailAddresses[0]?.emailAddress || "Profile"}
        </span>
        <svg
          className={`w-4 h-4 text-muted-foreground transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-48 bg-card border border-border rounded-lg shadow-lg z-20">
            <div className="p-2">
              <div className="px-3 py-2 text-sm text-muted-foreground border-b border-border">
                <div className="font-medium text-foreground">
                  {user.fullName || "User"}
                </div>
                <div className="text-xs mt-1">
                  {user.emailAddresses[0]?.emailAddress}
                </div>
              </div>
              <SignOutButton redirectUrl="/">
                <Button
                  variant="destructive"
                  size="sm"
                  className="w-full mt-2"
                >
                  Sign out
                </Button>
              </SignOutButton>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
