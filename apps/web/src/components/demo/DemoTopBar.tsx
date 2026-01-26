const menuItems = ["File", "View", "Tools", "Packages", "Help"];

export default function DemoTopBar() {
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex h-12 items-center gap-6 px-4 text-sm lg:px-6">
        <span className="text-sm font-semibold text-foreground">AniMate</span>
        <nav className="flex items-center gap-4 text-xs text-muted-foreground">
          {menuItems.map((item) => (
            <button
              key={item}
              type="button"
              className="rounded-md px-2 py-1 transition-colors hover:bg-neutral-bg hover:text-foreground"
            >
              {item}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
