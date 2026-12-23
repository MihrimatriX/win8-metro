/** The photo sets that come with Windows 8: the Earth and Flowers themes, the lock screens, and photographs of Türkiye. */
import type { L } from "@/lib/types";

export type Album = { id: "earth" | "flowers" | "turkiye" | "lock"; name: L; photos: string[] };

export const ALBUMS: Album[] = [
  {
    id: "earth",
    name: { tr: "Dünya", en: "Earth" },
    photos: ["ea-lake", "ea-beach", "ea-aurora", "ea-desert", "ea-lavender", "ea-canyon"],
  },
  {
    id: "flowers",
    name: { tr: "Çiçekler", en: "Flowers" },
    photos: ["fl-aster", "fl-tulip", "fl-gerbera", "fl-cape", "fl-dandelion", "wp-daisy"],
  },
  {
    id: "turkiye",
    name: { tr: "Türkiye", en: "Türkiye" },
    photos: [
      "tv-balloons",
      "tv-istanbul",
      "tv-pamukkale",
      "tv-efes",
      "tv-antalya",
      "tv-mardin",
      "tv-uzungol",
      "tv-nemrut",
      "tv-kapadokya",
    ],
  },
  {
    id: "lock",
    name: { tr: "Kilit ekranı", en: "Lock screen" },
    photos: ["lk-honeycomb", "lk-nautilus", "lk-train", "lk-dawn"],
  },
];

export const album = (id: Album["id"]) => ALBUMS.find((a) => a.id === id)!;
