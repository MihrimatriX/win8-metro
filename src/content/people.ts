/** The people that come with the People app. Portraits: pp-<id> in src/content/photos.ts. */
import type { L } from "@/lib/types";

export type Person = {
  id: string;
  name: string;
  /** "MM-DD" */
  birthday?: string;
  years?: string;
  about?: L;
  email?: string;
  phone?: string;
  mine?: boolean;
};

export const PIONEERS: Person[] = [
  {
    id: "lovelace",
    name: "Ada Lovelace",
    birthday: "12-10",
    years: "1815–1852",
    about: {
      tr: "Analitik Makine için yazdığı notlar, yayımlanmış ilk bilgisayar programı sayılır.",
      en: "Her notes on the Analytical Engine are regarded as the first published computer program.",
    },
  },
  {
    id: "turing",
    name: "Alan Turing",
    birthday: "06-23",
    years: "1912–1954",
    about: {
      tr: "Hesaplanabilirliğin matematiğini kurdu; bugün bilgisayar biliminin en büyük ödülü onun adını taşır.",
      en: "Laid the mathematical groundwork of computability; the field's highest award carries his name.",
    },
  },
  {
    id: "hopper",
    name: "Grace Hopper",
    birthday: "12-09",
    years: "1906–1992",
    about: {
      tr: "İlk derleyicilerden birini yazdı; çalışmaları COBOL dilinin temelini oluşturdu.",
      en: "Wrote one of the first compilers; her work became the basis of COBOL.",
    },
  },
  {
    id: "arf",
    name: "Cahit Arf",
    birthday: "10-11",
    years: "1910–1997",
    about: {
      tr: "Arf değişmezi ve Arf halkalarıyla tanınan matematikçi; portresi 10 liralık banknotlardadır.",
      en: "The mathematician behind the Arf invariant and Arf rings; his portrait is on Turkey's 10 lira note.",
    },
  },
  {
    id: "ritchie",
    name: "Dennis Ritchie",
    birthday: "09-09",
    years: "1941–2011",
    about: {
      tr: "C dilini tasarladı ve Ken Thompson ile birlikte Unix'i geliştirdi.",
      en: "Designed the C language and developed Unix together with Ken Thompson.",
    },
  },
  {
    id: "dijkstra",
    name: "Edsger Dijkstra",
    birthday: "05-11",
    years: "1930–2002",
    about: {
      tr: "En kısa yol algoritması onun adıyla anılır; yapısal programlamanın öncülerindendir.",
      en: "The shortest-path algorithm bears his name; a pioneer of structured programming.",
    },
  },
  {
    id: "shannon",
    name: "Claude Shannon",
    birthday: "04-30",
    years: "1916–2001",
    about: {
      tr: "Bilgi kuramını kurdu; “bit” sözcüğünü yaygınlaştıran 1948 tarihli makalenin yazarı.",
      en: "Founded information theory; author of the 1948 paper that made the word “bit” common.",
    },
  },
  {
    id: "johnson",
    name: "Katherine Johnson",
    birthday: "08-26",
    years: "1918–2020",
    about: {
      tr: "Yörünge hesaplarıyla ilk insanlı Amerikan uzay uçuşlarını mümkün kılan NASA matematikçisi.",
      en: "The NASA mathematician whose orbital calculations made the first crewed American spaceflights possible.",
    },
  },
];

/** Square color and letters for people without a picture. */
const TINT = ["#d24726", "#008299", "#603cba", "#008a00", "#2672ec", "#8c0095", "#c27c0e", "#ac193d"];
export const tint = (id: string) => TINT[[...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 997, 7) % TINT.length];
export const initials = (n: string) =>
  n
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toLocaleUpperCase("tr"))
    .join("");
