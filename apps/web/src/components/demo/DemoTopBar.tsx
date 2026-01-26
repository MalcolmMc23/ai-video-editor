import Image from "next/image";

import ProfileButton from "@/components/ProfileButton";

const menuItems = ["File", "View", "Tools", "Packages", "Help"];

export default function DemoTopBar() {
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex h-14 items-center justify-between gap-4 px-4 text-sm lg:px-6">
        <div className="flex items-center gap-6">
          <Image
            src="/ani_logo.png"
            alt="AniMate"
            width={120}
            height={32}
            className="h-8 w-auto"
            priority
          />
          <nav className="flex items-center gap-2 text-xs text-muted-foreground">
            {menuItems.map((item) => (
              <button
                key={item}
                type="button"
                className="rounded-md px-2.5 py-1.5 transition-colors hover:bg-neutral-bg hover:text-foreground"
              >
                {item}
              </button>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <ProfileButton />
        </div>
      </div>
    </header>
  );
}
