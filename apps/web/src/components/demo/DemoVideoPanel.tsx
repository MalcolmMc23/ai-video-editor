"use client";

import VideoCanvas from "@/components/editor/VideoCanvas";

type DemoVideoPanelProps = {
  isPlaying?: boolean;
};

export default function DemoVideoPanel({ isPlaying }: DemoVideoPanelProps) {
  return (
    <section className="flex h-full flex-col p-4 lg:p-6">
      <div className="flex flex-1 items-center overflow-hidden rounded-xl border border-border bg-background">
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
