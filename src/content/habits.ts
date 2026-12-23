/** Good habits: the cards of the Health app and its live tile. */
import type { L } from "@/lib/types";

const l = (tr: string, en: string): L => ({ tr, en });

export const HABITS: { photo: string; name: L; text: L }[] = [
  {
    photo: "hf-bike",
    name: l("Haftada 150 dakika", "150 minutes a week"),
    text: l(
      "Dünya Sağlık Örgütü yetişkinlere haftada en az 150 dakika orta tempolu hareket öneriyor: bisiklet, tempolu yürüyüş, yüzme.",
      "The World Health Organization recommends at least 150 minutes of moderate activity a week for adults: cycling, brisk walking, swimming.",
    ),
  },
  {
    photo: "hf-fruit",
    name: l("Günde beş porsiyon", "Five a day"),
    text: l(
      "Günde en az 400 gram meyve ve sebze. Ne kadar çok renk, o kadar çeşitli besin.",
      "At least 400 grams of fruit and vegetables a day. The more colors, the more varied the nutrients.",
    ),
  },
  {
    photo: "hf-yoga",
    name: l("Esne ve nefes al", "Stretch and breathe"),
    text: l(
      "Uzun süre oturduysan kalk, birkaç dakika esne ve yavaş nefes al.",
      "If you've been sitting for a while, get up, stretch for a few minutes and breathe slowly.",
    ),
  },
];
