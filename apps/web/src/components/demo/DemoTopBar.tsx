import Image from "next/image";

import ProfileButton from "@/components/ProfileButton";

const menuItems = ["File", "View", "Tools", "Packages", "Help"];

export default function DemoTopBar() {
  return (
    <header className="bg-transparent text-white">
      <div className="mx-auto flex h-10 items-center justify-between gap-3 px-4 text-sm lg:px-6">
        <div className="flex items-center gap-4">
          <Image
            src="/assets/anni_logo_white.png"
            alt="Anni Video"
            width={120}
            height={32}
            className="h-8 w-auto"
            priority
          />
          <nav className="flex items-center gap-1.5 text-xs text-white/70">
            {menuItems.map((item) => (
              <button
                key={item}
                type="button"
                className="rounded-md px-2 py-0.5 transition-colors hover:bg-white/10 hover:text-white"
              >
                {item}
              </button>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <ProfileButton />
        </div>
      </div>
    </header>
  );
}
