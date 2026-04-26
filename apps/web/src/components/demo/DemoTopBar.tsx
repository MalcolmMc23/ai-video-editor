"use client";

import Image from "next/image";
import { Download } from "lucide-react";

import ProfileButton from "@/components/ProfileButton";
import { useEditorStore } from "@animate/core";
import { useState } from "react";

const menuItems = ["File", "View", "Tools", "Packages", "Help"];

export default function DemoTopBar() {
  const [exporting, setExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState("");
  const composition = useEditorStore((s) => s.composition);
  const assets = useEditorStore((s) => s.assets);

  const totalClips = composition.tracks.reduce(
    (sum, track) => sum + track.clips.length,
    0,
  );

  const handleExport = async () => {
    if (totalClips === 0) {
      setExportMessage("No clips to render");
      setTimeout(() => setExportMessage(""), 3000);
      return;
    }

    setExporting(true);
    setExportMessage("");

    try {
      const res = await fetch("/api/render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ composition, assets }),
      });

      const data = await res.json();
      if (res.ok) {
        setExportMessage(data.message);
      } else {
        setExportMessage(data.error ?? "Export failed");
      }
    } catch {
      setExportMessage("Export request failed");
    } finally {
      setExporting(false);
      setTimeout(() => setExportMessage(""), 5000);
    }
  };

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
          {exportMessage && (
            <span className="max-w-xs truncate text-xs text-white/60">
              {exportMessage}
            </span>
          )}
          <button
            type="button"
            className="flex h-7 items-center gap-1.5 rounded-md bg-accent/20 px-3 text-xs text-white transition-colors hover:bg-accent/30 disabled:opacity-50"
            onClick={handleExport}
            disabled={exporting || totalClips === 0}
          >
            <Download size={12} />
            {exporting ? "Exporting..." : "Export"}
          </button>
          <ProfileButton />
        </div>
      </div>
    </header>
  );
}
