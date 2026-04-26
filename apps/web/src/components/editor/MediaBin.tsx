"use client";

import { useCallback, useRef, useState } from "react";
import { Upload, Film, Music, ImageIcon, Trash2 } from "lucide-react";
import { useEditorStore, createClip } from "@animate/core";
import type { MediaAsset } from "@animate/core";
import { cn } from "@/lib/utils";

function probeMedia(url: string, type: string): Promise<{ durationMs: number; width: number; height: number }> {
  return new Promise((resolve) => {
    if (type === "video") {
      const video = document.createElement("video");
      video.preload = "metadata";
      video.onloadedmetadata = () => {
        resolve({
          durationMs: video.duration * 1000,
          width: video.videoWidth,
          height: video.videoHeight,
        });
      };
      video.onerror = () => resolve({ durationMs: 0, width: 0, height: 0 });
      video.src = url;
    } else if (type === "audio") {
      const audio = document.createElement("audio");
      audio.preload = "metadata";
      audio.onloadedmetadata = () => {
        resolve({ durationMs: audio.duration * 1000, width: 0, height: 0 });
      };
      audio.onerror = () => resolve({ durationMs: 0, width: 0, height: 0 });
      audio.src = url;
    } else if (type === "image") {
      const img = new Image();
      img.onload = () => {
        resolve({ durationMs: 5000, width: img.naturalWidth, height: img.naturalHeight });
      };
      img.onerror = () => resolve({ durationMs: 5000, width: 0, height: 0 });
      img.src = url;
    } else {
      resolve({ durationMs: 0, width: 0, height: 0 });
    }
  });
}

const typeIcons = {
  video: Film,
  audio: Music,
  image: ImageIcon,
};

export default function MediaBin() {
  const assets = useEditorStore((s) => s.assets);
  const addAsset = useEditorStore((s) => s.addAsset);
  const removeAsset = useEditorStore((s) => s.removeAsset);
  const addClipAction = useEditorStore((s) => s.addClip);
  const composition = useEditorStore((s) => s.composition);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const assetList = Object.values(assets);

  const handleUpload = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return;
      setUploading(true);

      for (const file of Array.from(files)) {
        try {
          const formData = new FormData();
          formData.append("file", file);

          const res = await fetch("/api/upload", { method: "POST", body: formData });
          if (!res.ok) {
            console.error("Upload failed:", await res.text());
            continue;
          }

          const asset: MediaAsset = await res.json();

          // Probe the media for duration/dimensions
          const meta = await probeMedia(asset.url, asset.type);
          asset.durationMs = meta.durationMs;
          asset.width = meta.width;
          asset.height = meta.height;

          addAsset(asset);
        } catch (err) {
          console.error("Upload error:", err);
        }
      }

      setUploading(false);
    },
    [addAsset],
  );

  const handleDragToTimeline = (asset: MediaAsset) => {
    // Find the first matching track type, or first video track
    const trackType = asset.type === "audio" ? "audio" : "video";
    const track =
      composition.tracks.find((t) => t.type === trackType) ??
      composition.tracks[0];
    if (!track) return;

    const fps = composition.fps;
    const durationFrames = Math.max(
      1,
      Math.round((asset.durationMs / 1000) * fps),
    );

    // Place after the last clip on this track
    const lastClip = track.clips[track.clips.length - 1];
    const startFrame = lastClip
      ? lastClip.startFrame + lastClip.durationFrames
      : 0;

    addClipAction(
      track.id,
      createClip({
        id: `clip-${asset.id}-${Date.now()}`,
        assetId: asset.id,
        startFrame,
        durationFrames,
      }),
    );
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      handleUpload(e.dataTransfer.files);
    },
    [handleUpload],
  );

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 py-2">
        <span className="text-xs font-medium text-white/70">Media</span>
        <button
          type="button"
          className="flex h-7 items-center gap-1 rounded bg-[#1C1C1C] px-2 text-xs text-white transition-colors hover:bg-white/10"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
        >
          <Upload size={12} />
          {uploading ? "Uploading..." : "Import"}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept="video/*,audio/*,image/*"
          multiple
          onChange={(e) => handleUpload(e.target.files)}
        />
      </div>

      <div
        className="flex-1 overflow-y-auto px-3 pb-3"
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
      >
        {assetList.length === 0 ? (
          <div className="flex h-32 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-white/10 text-center">
            <Upload size={20} className="text-white/30" />
            <p className="text-xs text-white/30">
              Drop files here or click Import
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {assetList.map((asset) => {
              const Icon = typeIcons[asset.type] ?? Film;
              const duration = asset.durationMs
                ? `${(asset.durationMs / 1000).toFixed(1)}s`
                : "";

              return (
                <div
                  key={asset.id}
                  className="group flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-white/70 transition-colors hover:bg-white/5 cursor-pointer"
                  onClick={() => handleDragToTimeline(asset)}
                  title="Click to add to timeline"
                >
                  <Icon size={14} className="shrink-0 text-white/40" />
                  <span className="min-w-0 flex-1 truncate">{asset.name}</span>
                  {duration && (
                    <span className="shrink-0 text-white/40">{duration}</span>
                  )}
                  <button
                    type="button"
                    className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeAsset(asset.id);
                    }}
                  >
                    <Trash2 size={12} className="text-red-400/70" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
