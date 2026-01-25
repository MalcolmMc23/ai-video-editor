export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-neutral-border bg-white">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-6 py-10 text-sm text-text-tertiary sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <p>© {year} AniMate. All rights reserved.</p>
        <p className="text-text-secondary">Built for fast product launches.</p>
      </div>
    </footer>
  );
}
