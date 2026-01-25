import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { UserButton } from "@clerk/nextjs";

const projects = [
  "Spring Launch Teaser",
  "Product Demo Cut",
  "Storyboard Draft",
  "Audio Mix Pass",
];

const timelineTracks = ["Video", "B-Roll", "Audio", "Titles"];

function ProjectsPanel() {
  return (
    <section className="flex h-full min-h-[220px] flex-col rounded-2xl border border-border bg-card p-4 lg:p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-medium text-foreground">Projects</h2>
        <span className="text-xs text-muted-foreground">4 items</span>
      </div>
      <div className="space-y-3">
        {projects.map((project, index) => (
          <div
            key={project}
            className="flex items-center justify-between rounded-xl border border-border px-3 py-2"
          >
            <div className="flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  index === 0 ? "bg-accent/10" : "bg-background"
                }`}
              />
              <span className="text-sm text-foreground">{project}</span>
            </div>
            <span className="text-xs text-muted-foreground">
              {index === 0 ? "Active" : "Draft"}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

function PreviewPanel() {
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
      <div className="mt-4 aspect-video w-full rounded-xl border border-border bg-background" />
    </section>
  );
}

function TimelinePanel() {
  return (
    <section className="rounded-2xl border border-border bg-card p-4 lg:p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            Timeline
          </p>
          <h3 className="text-sm font-medium text-foreground">
            Sequence 01
          </h3>
        </div>
        <span className="text-xs text-muted-foreground">00:00 - 00:30</span>
      </div>
      <div className="space-y-3">
        {timelineTracks.map((track, index) => (
          <div key={track} className="flex items-center gap-3">
            <span className="w-16 text-xs text-muted-foreground">{track}</span>
            <div className="relative h-3 flex-1 rounded-full border border-border bg-background">
              <div
                className={`absolute inset-y-0 left-0 rounded-full bg-accent/10 ${
                  index === 0
                    ? "w-3/4"
                    : index === 1
                      ? "w-2/3"
                      : index === 2
                        ? "w-1/2"
                        : "w-1/3"
                }`}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default async function AppPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 flex items-center justify-between border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 py-3 lg:px-6">
        <h1 className="text-lg font-semibold text-foreground">AniMate</h1>
        <div className="flex items-center">
          <UserButton afterSignOutUrl="/" />
        </div>
      </header>
      <main className="grid min-h-[calc(100vh-4rem)] grid-cols-1 gap-4 p-4 lg:grid-cols-[260px_1fr] lg:gap-6 lg:p-6">
        <ProjectsPanel />
        <div className="flex min-h-0 flex-col gap-4 lg:gap-6">
          <PreviewPanel />
          <TimelinePanel />
        </div>
      </main>
    </div>
  );
}
