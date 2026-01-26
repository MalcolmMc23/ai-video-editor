type VideoCanvasProps = {
  src?: string;
  title?: string;
  poster?: string;
  emptyState?: string;
};

export default function VideoCanvas({
  src,
  title = "Video preview",
  poster,
  emptyState = "Your live composition will render here.",
}: VideoCanvasProps) {
  if (!src) {
    return (
      <div className="flex h-full w-full items-center justify-center rounded-xl border border-border bg-background">
        <p className="text-sm text-muted-foreground">{emptyState}</p>
      </div>
    );
  }

  return (
    <div className="h-full w-full overflow-hidden rounded-xl border border-border bg-background">
      <video
        className="h-full w-full object-contain"
        controls
        playsInline
        preload="metadata"
        poster={poster}
        aria-label={title}
      >
        <source src={src} />
        Your browser does not support the video tag.
      </video>
    </div>
  );
}
