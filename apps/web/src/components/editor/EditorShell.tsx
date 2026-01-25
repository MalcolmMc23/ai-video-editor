import AiChatPanel from "./AiChatPanel";
import EditorWorkspace from "./EditorWorkspace";
import ProjectsPanel from "./ProjectsPanel";

export default function EditorShell() {
  return (
    <main className="grid min-h-[calc(100vh-4rem)] grid-cols-1 gap-4 p-4 lg:grid-cols-[260px_minmax(0,1fr)_360px] lg:gap-6 lg:p-6">
      <ProjectsPanel />
      <EditorWorkspace />
      <AiChatPanel />
    </main>
  );
}
