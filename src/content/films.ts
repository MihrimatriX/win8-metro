/**
 * The films of the Video app: Blender Foundation open movies under Creative Commons licenses.
 * Posters: vd-<id> in src/content/photos.ts. The films play from Wikimedia Commons, only when the visitor presses play.
 */
import type { L } from "@/lib/types";

export type Film = { id: string; title: string; year: number; minutes: number; about: L; src: string };

const commons = (dir: string, file: string) =>
  `https://upload.wikimedia.org/wikipedia/commons/transcoded/${dir}/${file}/${file}.1080p.vp9.webm`;

export const FILMS: Film[] = [
  {
    id: "spring",
    title: "Spring",
    year: 2019,
    minutes: 8,
    about: {
      tr: "Bir çoban kız ve köpeği, yaşam döngüsünü sürdürmek için kadim ruhlarla yüzleşir.",
      en: "A shepherd girl and her dog face ancient spirits in order to continue the cycle of life.",
    },
    src: commons("a/a5", "Spring_-_Blender_Open_Movie.webm"),
  },
  {
    id: "bunny",
    title: "Big Buck Bunny",
    year: 2008,
    minutes: 10,
    about: {
      tr: "İri ve iyi huylu bir tavşan, kelebekleri rahat bırakmayan üç küçük zorbaya dersini verir.",
      en: "A big, gentle rabbit gets even with three little bullies who won't leave the butterflies alone.",
    },
    src: commons("c/c0", "Big_Buck_Bunny_4K.webm"),
  },
  {
    id: "sintel",
    title: "Sintel",
    year: 2010,
    minutes: 15,
    about: {
      tr: "Yalnız bir kız, dost edindiği ejderha yavrusunu bulmak için uzun bir yolculuğa çıkar.",
      en: "A lonely girl sets out on a long journey to find the baby dragon she befriended.",
    },
    src: commons("f/f1", "Sintel_movie_4K.webm"),
  },
  {
    id: "tears",
    title: "Tears of Steel",
    year: 2012,
    minutes: 12,
    about: {
      tr: "Amsterdam'da bir grup savaşçı ve bilim insanı, dünyayı robotlardan kurtarmak için geçmişten bir anı canlandırır.",
      en: "In Amsterdam, a group of warriors and scientists stage a moment from the past to save the world from robots.",
    },
    src: commons("1/10", "Tears_of_Steel_in_4k_-_Official_Blender_Foundation_release.webm"),
  },
  {
    id: "cosmos",
    title: "Cosmos Laundromat",
    year: 2015,
    minutes: 12,
    about: {
      tr: "Issız bir adadaki dertli koyun Franck, ona dilediği hayatı sunan tuhaf bir satıcıyla tanışır.",
      en: "On a desolate island, Franck, a despairing sheep, meets a quirky salesman who offers him any life he wants.",
    },
    src: commons("3/36", "Cosmos_Laundromat_-_First_Cycle_-_Official_Blender_Foundation_release.webm"),
  },
];
