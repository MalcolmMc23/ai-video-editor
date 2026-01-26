'use client';

import { SignIn, SignedOut } from "@clerk/nextjs";
import { useEffect, useRef } from "react";

export function ClerkModal() {
  const shouldShowRef = useRef(false);

  useEffect(() => {
    const showEventName = "clerk:open-signin";
    const selectors = [
      ".cl-modalBackdrop",
      ".cl-modalContent",
      ".cl-rootBox",
      '[class*="cl-modal"]',
      '[class*="cl-root"]',
    ];

    const hideModal = () => {
      if (shouldShowRef.current) {
        return;
      }

      selectors.forEach((selector) => {
        const elements = document.querySelectorAll(selector);
        elements.forEach((el) => {
          const htmlEl = el as HTMLElement;
          htmlEl.style.setProperty("display", "none", "important");
          htmlEl.style.setProperty("visibility", "hidden", "important");
          htmlEl.style.setProperty("opacity", "0", "important");
        });
      });
    };

    const clearHiddenStyles = () => {
      selectors.forEach((selector) => {
        const elements = document.querySelectorAll(selector);
        elements.forEach((el) => {
          const htmlEl = el as HTMLElement;
          htmlEl.style.removeProperty("display");
          htmlEl.style.removeProperty("visibility");
          htmlEl.style.removeProperty("opacity");
        });
      });
    };

    const isElementHidden = (element: Element): boolean => {
      const computedStyle = window.getComputedStyle(element);
      return (
        computedStyle.display === "none" ||
        computedStyle.visibility === "hidden" ||
        parseFloat(computedStyle.opacity) === 0
      );
    };

    const handleOpenSignIn = () => {
      shouldShowRef.current = true;
      clearHiddenStyles();
    };

    const handleCloseSignIn = () => {
      if (!shouldShowRef.current) {
        return;
      }

      shouldShowRef.current = false;
      hideModal();
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (!shouldShowRef.current) {
        return;
      }

      const target = event.target as HTMLElement | null;
      if (!target) {
        return;
      }

      const content = target.closest(".cl-modalContent, .cl-rootBox");
      if (content) {
        return;
      }

      handleCloseSignIn();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleCloseSignIn();
      }
    };

    hideModal();

    const observer = new MutationObserver(() => {
      if (!shouldShowRef.current) {
        hideModal();
        return;
      }

      const backdrop = document.querySelector(".cl-modalBackdrop");
      const content = document.querySelector(".cl-modalContent");
      const rootBox = document.querySelector(".cl-rootBox");

      const elements = [backdrop, content, rootBox].filter(Boolean) as Element[];
      if (elements.length === 0) {
        shouldShowRef.current = false;
        hideModal();
        return;
      }

      const allHidden = elements.every(isElementHidden);
      if (allHidden) {
        shouldShowRef.current = false;
        hideModal();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["style", "class"],
    });

    window.addEventListener(showEventName, handleOpenSignIn);
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      observer.disconnect();
      window.removeEventListener(showEventName, handleOpenSignIn);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <SignedOut>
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
    </SignedOut>
  );
}
