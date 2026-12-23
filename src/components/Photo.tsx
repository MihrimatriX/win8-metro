"use client";
/** A photograph from public/photos, and the credit line its license asks for. */
import { hasPhoto, photoUrl } from "@/lib/photos";
import { PHOTOS } from "@/content/photos";
import { useOS } from "@/lib/os";

type Props = { id: string; small?: boolean; className?: string; alt?: string };

export function Photo({ id, small, className = "", alt = "" }: Props) {
  if (!hasPhoto(id)) return <span className={`art-img ${className}`} />;
  const { at, tint } = PHOTOS[id];
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static export; the files are already sized
    <img
      className={`art-img ${className}`}
      src={photoUrl(id, small)}
      alt={alt}
      loading={small ? "lazy" : undefined}
      decoding="async"
      draggable={false}
      style={{ objectPosition: at, backgroundColor: tint }}
    />
  );
}

/** "Photo: name · license", linked to the source page. Rendered art has no credit. */
export function PhotoCredit({ id, poster, className = "" }: { id: string; poster?: boolean; className?: string }) {
  const { lang } = useOS();
  const p = PHOTOS[id];
  if (!p?.by) return null;
  return (
    <a className={`photo-credit ${className}`} href={p.url} target="_blank" rel="noreferrer">
      {lang === "tr" ? (poster ? "Afiş" : "Fotoğraf") : poster ? "Poster" : "Photo"}: {p.by} ·{" "}
      {p.license === "Public domain" && lang === "tr" ? "Kamu malı" : p.license}
    </a>
  );
}
