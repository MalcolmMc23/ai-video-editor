"use client";

import VideoCanvas from "@/components/editor/VideoCanvas";

type DemoVideoPanelProps = {
  isPlaying?: boolean;
};

export default function DemoVideoPanel({ isPlaying }: DemoVideoPanelProps) {
  return (
    <section className="flex h-full flex-col bg-card p-4 lg:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="rounded-full border border-border bg-white px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Video Player
          </span>
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Preview
            </p>
            <h3 className="text-sm font-medium text-foreground">Main Canvas</h3>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>{isPlaying ? "Playing" : "Paused"}</span>
        </div>
      </div>
      <div className="mt-4 flex flex-1 items-center overflow-hidden rounded-xl border border-border bg-background">
        <div className="aspect-video w-full">
          <VideoCanvas
            src="/SkillsAnnouncement.mp4"
            emptyState="Your demo preview will render here."
          />
        </div>
      </div>
    </section>
  );
}
