"use client";

import { useState } from "react";

import Button from "@/components/Button";
import VideoCanvas from "@/components/editor/VideoCanvas";

export default function DemoVideoPanel() {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <section className="rounded-2xl border border-border bg-card p-4 lg:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            Preview
          </p>
          <h3 className="text-sm font-medium text-foreground">Main Canvas</h3>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>{isPlaying ? "Playing" : "Paused"}</span>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant={isPlaying ? "secondary" : "primary"}
              onClick={() => setIsPlaying(true)}
            >
              Play
            </Button>
            <Button
              size="sm"
              variant={isPlaying ? "primary" : "secondary"}
              onClick={() => setIsPlaying(false)}
            >
              Pause
            </Button>
          </div>
        </div>
      </div>
      <div className="mt-4 aspect-video w-full">
        <VideoCanvas
          src="/SkillsAnnouncement.mp4"
          emptyState="Your demo preview will render here."
        />
      </div>
    </section>
  );
}
