import { timelineTracks } from "./editorData";

export default function TimelinePanel() {
  return (
    <section className="rounded-2xl border border-border bg-card p-4 lg:p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            Timeline
          </p>
          <h3 className="text-sm font-medium text-foreground">Sequence 01</h3>
        </div>
        <span className="text-xs text-muted-foreground">00:00 - 00:30</span>
      </div>
      <div className="space-y-3">
        {timelineTracks.map((track) => (
          <div key={track.label} className="flex items-center gap-3">
            <span className="w-16 text-xs text-muted-foreground">
              {track.label}
            </span>
            <div className="relative h-3 flex-1 rounded-full border border-border bg-background">
              <div
                className={`absolute inset-y-0 left-0 rounded-full bg-accent/10 ${track.fill}`}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
