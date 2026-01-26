'use client';

import { SignIn } from "@clerk/nextjs";
import { useEffect } from "react";
import { isLocalhost } from "@/lib/utils";

export function ClerkModal() {
  useEffect(() => {
    // Hide Clerk modal elements by default
    const hideModal = () => {
      const backdrop = document.querySelector('.cl-modalBackdrop');
      const content = document.querySelector('.cl-modalContent');
      const rootBox = document.querySelector('.cl-rootBox');
      
      if (backdrop && !backdrop.getAttribute('style')?.includes('display')) {
        backdrop.setAttribute('style', 'display: none !important;');
      }
      if (content && !content.getAttribute('style')?.includes('display')) {
        content.setAttribute('style', 'display: none !important;');
      }
      if (rootBox && !rootBox.getAttribute('style')?.includes('display')) {
        rootBox.setAttribute('style', 'display: none !important;');
      }
    };

    // Hide initially
    hideModal();
    
    // Watch for changes and hide if not explicitly shown
    const observer = new MutationObserver(() => {
      const backdrop = document.querySelector('.cl-modalBackdrop');
      const content = document.querySelector('.cl-modalContent');
      
      if (backdrop && content) {
        const backdropStyle = backdrop.getAttribute('style') || '';
        const contentStyle = content.getAttribute('style') || '';
        
        // Only show if both have display: block or display: flex
        if (!backdropStyle.includes('display: block') && 
            !backdropStyle.includes('display: flex') &&
            !contentStyle.includes('display: block') && 
            !contentStyle.includes('display: flex')) {
          hideModal();
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'class'],
    });

    return () => observer.disconnect();
  }, []);

  return (
    <SignIn 
      routing="virtual" 
      fallbackRedirectUrl={isLocalhost() ? "/" : "/waitlist"}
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
