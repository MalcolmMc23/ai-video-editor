export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-6 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <p>© {year} AniMate. All rights reserved.</p>
        <p className="text-muted-foreground">Built for fast product launches.</p>
      </div>
    </footer>
  );
}
