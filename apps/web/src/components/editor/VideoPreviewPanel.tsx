import VideoCanvas from "./VideoCanvas";

export default function VideoPreviewPanel() {
  return (
    <section className="rounded-2xl border border-border bg-card p-4 lg:p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            Preview
          </p>
          <h3 className="text-sm font-medium text-foreground">Main Canvas</h3>
        </div>
        <span className="text-xs text-muted-foreground">1920 x 1080</span>
      </div>
      <div className="mt-4 aspect-video w-full">
        <VideoCanvas src="/SkillsAnnouncement.mp4" />
      </div>
    </section>
  );
}
