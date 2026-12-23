"use client";
import { useEffect, useState } from "react";
import { fs, useFS, type ArtSpec } from "@/lib/fs";
import { useOS } from "@/lib/os";
import { photoArt } from "@/lib/photos";
import { CoverArt } from "../CoverArt";

const DEFAULT_ART: ArtSpec = photoArt("wp-daisy");

/** The desktop background for a wallpaper setting: a solid color, a saved picture or one that comes with Windows. */
export function Wallpaper({ value, className, small }: { value: string; className?: string; small?: boolean }) {
  useFS();
  if (value.startsWith("color:")) return <div className={className} style={{ background: value.slice(6) }} />;
  const n = fs.get(value);
  if (n?.data)
    return (
      <div className={className}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={n.data} alt="" style={{ width: "100%", height: "100%" }} />
      </div>
    );
  const art = n?.art ?? DEFAULT_ART;
  return (
    <CoverArt
      className={className}
      seed={art.seed}
      motif={art.motif}
      palette={art.palette}
      variant={art.variant}
      small={small}
    />
  );
}

/** The desktop's own background: a new picture fades in over the old one, like Windows does. */
export function DesktopBackground() {
  const { wallpaper, wallFit } = useOS();
  const [shown, setShown] = useState([wallpaper]);
  if (shown[shown.length - 1] !== wallpaper) setShown([shown[shown.length - 1], wallpaper]);
  return (
    <div className="w8-walls" data-fit={wallFit}>
      {shown.map((w, i) => (
        <div key={w} className={i ? "w8-wall-in" : undefined}>
          <Wallpaper value={w} className="w8-wallpaper" />
        </div>
      ))}
    </div>
  );
}

export function nextSlide(slides: string[], now: string) {
  return slides[(slides.findIndex((s) => s.toLowerCase() === now.toLowerCase()) + 1) % slides.length];
}

/** Desktop slide show: with two or more pictures chosen in Personalization, the background moves on by itself. */
export function useSlideShow() {
  const { slides, slideEvery, wallpaper, setPref } = useOS();
  useEffect(() => {
    if (slides.length < 2) return;
    const id = window.setTimeout(() => setPref("wallpaper", nextSlide(slides, wallpaper)), slideEvery * 60_000);
    return () => window.clearTimeout(id);
  }, [slides, slideEvery, wallpaper, setPref]);
}
