import { cn } from "@/lib/utils";

import { projectItems } from "./editorData";

type ProjectRowProps = {
  name: string;
  status: string;
  isActive: boolean;
};

function ProjectRow({ name, status, isActive }: ProjectRowProps) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-border px-3 py-2">
      <div className="flex items-center gap-2">
        <span
          className={cn(
            "h-2.5 w-2.5 rounded-full border border-border",
            isActive ? "bg-accent/10" : "bg-background"
          )}
        />
        <span className="text-sm text-foreground">{name}</span>
      </div>
      <span className="text-xs text-muted-foreground">{status}</span>
    </div>
  );
}

export default function ProjectsPanel() {
  return (
    <section className="flex h-full min-h-[220px] flex-col rounded-2xl border border-border bg-card p-4 lg:p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-medium text-foreground">Projects</h2>
        <span className="text-xs text-muted-foreground">
          {projectItems.length} items
        </span>
      </div>
      <div className="space-y-3">
        {projectItems.map((project) => (
          <ProjectRow key={project.name} {...project} />
        ))}
      </div>
    </section>
  );
}
