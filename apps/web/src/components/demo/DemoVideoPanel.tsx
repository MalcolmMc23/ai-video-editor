"use client";

import VideoCanvas from "@/components/editor/VideoCanvas";

type DemoVideoPanelProps = {
  isPlaying?: boolean;
};

export default function DemoVideoPanel({ isPlaying }: DemoVideoPanelProps) {
  return (
    <section className="flex h-full w-full flex-col p-4 lg:p-6">
      <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-xl bg-[#1C1C1C]">
        <VideoCanvas
          src="/SkillsAnnouncement.mp4"
          emptyState="Your demo preview will render here."
        />
      </div>
    </section>
  );
}
