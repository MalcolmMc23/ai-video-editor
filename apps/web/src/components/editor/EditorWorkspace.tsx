import TimelinePanel from "./TimelinePanel";
import VideoPreviewPanel from "./VideoPreviewPanel";

export default function EditorWorkspace() {
  return (
    <div className="flex min-h-0 flex-col gap-4 lg:gap-6">
      <VideoPreviewPanel />
      <TimelinePanel />
    </div>
  );
}
