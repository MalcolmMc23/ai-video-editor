import AiChatPanel from "@/components/editor/AiChatPanel";

import DemoTimelinePanel from "./DemoTimelinePanel";
import DemoTopBar from "./DemoTopBar";
import DemoVideoPanel from "./DemoVideoPanel";

export default function DemoEditorShell() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <DemoTopBar />
      <div className="flex flex-1 flex-col gap-4 p-4 lg:flex-row lg:gap-6 lg:p-6">
        <aside className="flex min-h-0 flex-col lg:w-[360px]">
          <AiChatPanel className="min-h-0 flex-1" />
        </aside>
        <section className="flex min-h-0 flex-1 flex-col gap-4 lg:gap-6">
          <DemoVideoPanel />
          <DemoTimelinePanel />
        </section>
      </div>
    </div>
  );
}
