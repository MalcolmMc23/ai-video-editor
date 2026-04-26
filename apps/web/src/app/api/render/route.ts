import { NextResponse } from "next/server";

/**
 * POST /api/render
 *
 * Accepts a Composition JSON and renders it to MP4 via @remotion/renderer.
 * For Phase 1, this is a placeholder that validates the composition and
 * returns a message. Full server-side rendering requires @remotion/renderer
 * and a bundled Remotion project, which needs additional setup (webpack bundle).
 *
 * Full implementation will:
 * 1. Bundle the Remotion composition
 * 2. Call renderMedia() with the composition as inputProps
 * 3. Return a download URL for the rendered file
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { composition, assets } = body;

    if (!composition) {
      return NextResponse.json(
        { error: "Missing composition" },
        { status: 400 },
      );
    }

    if (!composition.tracks || !Array.isArray(composition.tracks)) {
      return NextResponse.json(
        { error: "Invalid composition: missing tracks" },
        { status: 400 },
      );
    }

    const totalClips = composition.tracks.reduce(
      (sum: number, track: { clips?: unknown[] }) =>
        sum + (track.clips?.length ?? 0),
      0,
    );

    if (totalClips === 0) {
      return NextResponse.json(
        { error: "Composition has no clips to render" },
        { status: 400 },
      );
    }

    // Phase 1: Return render-ready status
    // Phase 2 will add actual @remotion/renderer call here
    return NextResponse.json({
      status: "render_ready",
      message: `Composition validated: ${totalClips} clips across ${composition.tracks.length} tracks, ${composition.durationFrames} frames at ${composition.fps}fps`,
      composition: {
        fps: composition.fps,
        width: composition.width,
        height: composition.height,
        durationFrames: composition.durationFrames,
        totalClips,
        trackCount: composition.tracks.length,
      },
    });
  } catch (error) {
    console.error("Render error:", error);
    return NextResponse.json(
      { error: "Render request failed" },
      { status: 500 },
    );
  }
}
