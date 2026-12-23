/**
 * Picture files in public/photos: photographs under free licenses (credits in src/content/photos.ts) and the rendered
 * key art of the projects and posts. Every picture comes in two sizes: full (up to 1920px) and small (640px, in s/).
 */
import { PHOTOS } from "@/content/photos";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** The single-file preview has no public folder: scripts/build-preview.mjs puts the small pictures in this global. */
const inlined = () => (globalThis as { __photos?: Record<string, string> }).__photos;

export const hasPhoto = (id: string) => id in PHOTOS;

export function photoUrl(id: string, small = false) {
  return inlined()?.[id] ?? `${BASE}/photos/${small ? "s/" : ""}${id}.webp`;
}

/** A photograph as cover art, so it can go wherever pictures go: the disk, the wallpaper, the lock screen. */
export function photoArt(id: string) {
  const tint = PHOTOS[id]?.tint ?? "#444444";
  return { seed: id, motif: "photo" as const, palette: [tint, tint, "#ffffff"] as [string, string, string] };
}

type Art = { seed: string; motif: string; variant?: number };

/** The picture file behind a piece of cover art, or null when the art is drawn (CoverArt's SVG scenes). */
export function artPhoto({ seed, motif, variant = 0 }: Art): string | null {
  if (motif === "photo") return hasPhoto(seed) ? seed : null;
  if (motif === "daisy") return "wp-daisy";
  const id = `art-${seed}`;
  return [variant ? `${id}-${variant}` : id, id].find(hasPhoto) ?? null;
}
