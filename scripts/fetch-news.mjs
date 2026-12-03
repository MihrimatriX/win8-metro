// Haberler uygulamasının akışı: RSS kaynaklarını çekip public/news.json'a yazar.
// Site statik (output: "export") olduğu için bu iş build sırasında yapılır; Pages iş akışı her saat yeniden build eder.
// Hiçbir zaman build'i düşürmez: bir kaynak çökerse atlanır, hepsi çökerse önceki dosya korunur.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "news.json");
const PER_SOURCE = 12;

// section: "news" → Haberler uygulaması, "sports" → Spor uygulaması.
export const SOURCES = [
  { id: "bbc", name: "BBC Türkçe", url: "https://feeds.bbci.co.uk/turkce/rss.xml", color: "#bb1919", section: "news" },
  { id: "ntv", name: "NTV", url: "https://www.ntv.com.tr/gundem.rss", color: "#00539f", section: "news" },
  { id: "webrazzi", name: "Webrazzi", url: "https://webrazzi.com/feed", color: "#e5322d", section: "news" },
  { id: "ntvspor", name: "NTV Spor", url: "https://www.ntv.com.tr/sporskor.rss", color: "#008a00", section: "sports" },
  {
    id: "aaspor",
    name: "AA Spor",
    url: "https://www.aa.com.tr/tr/rss/default?cat=spor",
    color: "#1f4e9a",
    section: "sports",
  },
];

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (s) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
const strip = (s) =>
  decode(decode(s).replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
const tag = (xml, name) => {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
  return m ? m[1] : "";
};
const attr = (xml, name, a, filter) => {
  for (const m of xml.matchAll(new RegExp(`<${name}\\s[^>]*>`, "gi"))) {
    const v = m[0].match(new RegExp(`\\s${a}=["']([^"']+)["']`, "i"));
    if (v && (!filter || filter(m[0]))) return decode(v[1]);
  }
  return "";
};
const httpUrl = (u, httpsOnly) => {
  try {
    const url = new URL(u.trim());
    return url.protocol === "https:" || (!httpsOnly && url.protocol === "http:") ? url.href : "";
  } catch {
    return "";
  }
};
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s);

export function parseFeed(xml, source) {
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) ?? [];
  return blocks.slice(0, PER_SOURCE).flatMap((b) => {
    const title = strip(tag(b, "title"));
    const link = httpUrl(strip(tag(b, "link")) || attr(b, "link", "href"));
    if (!title || !link) return [];
    const body = tag(b, "description") || tag(b, "summary") || tag(b, "content:encoded") || tag(b, "content");
    const rawDate = strip(tag(b, "pubDate") || tag(b, "published") || tag(b, "updated") || tag(b, "dc:date"));
    const date = rawDate && !Number.isNaN(Date.parse(rawDate)) ? new Date(rawDate).toISOString() : null;
    const image = httpUrl(
      attr(b, "media:thumbnail", "url") ||
        attr(b, "media:content", "url", (t) => !/medium=["'](?!image)/i.test(t)) ||
        attr(b, "enclosure", "url", (t) => /type=["']image\//i.test(t)) ||
        (decode(body).match(/<img[^>]+src=["']([^"']+)["']/i)?.[1] ?? ""),
      true,
    );
    return [{ title, link, source: source.id, date, summary: clip(strip(body), 240), image: image || null }];
  });
}

async function fetchSource(source) {
  const res = await fetch(source.url, {
    signal: AbortSignal.timeout(15000),
    headers: { "user-agent": "win8-metro-news/1.0 (+https://github.com/MihrimatriX/win8-metro)" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return parseFeed(await res.text(), source);
}

async function main() {
  const results = await Promise.allSettled(SOURCES.map(fetchSource));
  const items = [];
  results.forEach((r, i) => {
    if (r.status === "fulfilled") {
      items.push(...r.value);
      console.log(`news: ${SOURCES[i].name} → ${r.value.length}`);
    } else console.warn(`news: ${SOURCES[i].name} atlandı (${r.reason?.message ?? r.reason})`);
  });
  if (!items.length) {
    const kept = await readFile(OUT, "utf8").catch(() => null);
    if (kept) return console.warn("news: hiçbir kaynak yanıt vermedi, önceki news.json korunuyor");
  }
  items.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
  const sources = SOURCES.map(({ id, name, color, section }) => ({ id, name, color, section }));
  await mkdir(dirname(OUT), { recursive: true });
  await writeFile(OUT, JSON.stringify({ updated: new Date().toISOString(), sources, items }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch((e) => console.warn(`news: ${e.message}`));
