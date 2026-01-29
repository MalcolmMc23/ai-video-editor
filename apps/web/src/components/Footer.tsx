export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#1C1C1C]">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-6 py-10 text-sm text-white/50 sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <p>© {year} Anni Video. All rights reserved.</p>
        <p className="text-white/40">Built for fast product launches.</p>
      </div>
    </footer>
  );
}
