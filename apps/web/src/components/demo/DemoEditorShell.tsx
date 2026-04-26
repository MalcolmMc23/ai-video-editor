"use client";

import { useRef, useState } from "react";

import AiChatPanel from "@/components/editor/AiChatPanel";
import MediaBin from "@/components/editor/MediaBin";

import DemoTimelinePanel from "./DemoTimelinePanel";
import DemoTopBar from "./DemoTopBar";
import DemoVideoPanel from "./DemoVideoPanel";

export default function DemoEditorShell() {
  const [videoParams, setVideoParams] = useState({ heightPercent: 60 });
  const [chatWidth, setChatWidth] = useState(450);
  const [leftTab, setLeftTab] = useState<"chat" | "media">("media");
  const containerRef = useRef<HTMLDivElement>(null);
  const isResizingVertical = useRef(false);
  const isResizingHorizontal = useRef(false);

  const handleResizePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    isResizingVertical.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleResizePointerMove = (e: React.PointerEvent) => {
    if (!isResizingVertical.current || !containerRef.current) return;

    const containerRect = containerRef.current.getBoundingClientRect();
    const newHeight = e.clientY - containerRect.top;
    const percentage = (newHeight / containerRect.height) * 100;

    // Clamp between 20% and 80%
    const clamped = Math.min(Math.max(percentage, 20), 80);
    setVideoParams({ heightPercent: clamped });
  };

  const handleResizePointerUp = (e: React.PointerEvent) => {
    isResizingVertical.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const handleChatResizePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    isResizingHorizontal.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleChatResizePointerMove = (e: React.PointerEvent) => {
    if (!isResizingHorizontal.current) return;

    // Clamp between 260px and 480px
    const newWidth = Math.min(Math.max(e.clientX, 260), 480);
    setChatWidth(newWidth);
  };

  const handleChatResizePointerUp = (e: React.PointerEvent) => {
    isResizingHorizontal.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-[#1C1C1C] text-white">
      <div className="shrink-0">
        <DemoTopBar />
      </div>
      <div className="flex min-h-0 flex-1 lg:flex-row">
        {/* Chat Panel with Resizer */}
        <aside
          className="relative hidden min-h-0 flex-col lg:flex"
          style={{ width: chatWidth }}
        >
          <div className="flex h-full flex-col">
            {/* Tab switcher */}
            <div className="flex shrink-0 border-b border-white/10">
              <button
                type="button"
                className={`flex-1 px-3 py-2 text-xs transition-colors ${leftTab === "media" ? "text-white border-b border-white" : "text-white/50 hover:text-white/70"}`}
                onClick={() => setLeftTab("media")}
              >
                Media
              </button>
              <button
                type="button"
                className={`flex-1 px-3 py-2 text-xs transition-colors ${leftTab === "chat" ? "text-white border-b border-white" : "text-white/50 hover:text-white/70"}`}
                onClick={() => setLeftTab("chat")}
              >
                AI Chat
              </button>
            </div>
            {leftTab === "chat" ? (
              <AiChatPanel variant="embedded" className="min-h-0 flex-1" />
            ) : (
              <MediaBin />
            )}
          </div>
          {/* Horizontal Resize Handle */}
          <div
            className="absolute right-0 top-0 bottom-0 z-20 flex w-4 cursor-col-resize items-center justify-center hover:bg-accent/10"
            onPointerDown={handleChatResizePointerDown}
            onPointerMove={handleChatResizePointerMove}
            onPointerUp={handleChatResizePointerUp}
          >
            <div className="h-12 w-1 rounded-full bg-border" />
          </div>
        </aside>

        {/* Mobile View Chat (fallback) */}
        <div className="p-4 lg:hidden">
            <AiChatPanel variant="embedded" className="h-[400px]" />
        </div>

        {/* Main Content Area */}
        <div className="flex min-h-0 flex-1 flex-col p-4 lg:pr-3 lg:pb-3 lg:pt-3 lg:pl-3">
            <section
            ref={containerRef}
            className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl bg-[#282825]"
            >
            <div
                style={{ height: `${videoParams.heightPercent}%` }}
                className="min-h-0 w-full"
            >
                <DemoVideoPanel />
            </div>

            {/* Vertical Resize Handle */}
            <div
                className="z-10 flex h-3 w-full cursor-row-resize items-center justify-center bg-[#1C1C1C] hover:bg-accent/10"
                onPointerDown={handleResizePointerDown}
                onPointerMove={handleResizePointerMove}
                onPointerUp={handleResizePointerUp}
            >
                <div className="h-1 w-12 rounded-full bg-border" />
            </div>

            <div className="min-h-0 flex-1">
                <DemoTimelinePanel />
            </div>
            </section>
        </div>
      </div>
    </div>
  );
}
