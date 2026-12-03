"use client";
/** News: the Win8.1 Bing News panorama, fed by public/news.json (built hourly from RSS by scripts/fetch-news.mjs). */
import { useOS, useOpenLink } from "@/lib/os";
import { pick } from "@/lib/i18n";
import type { L, Lang, Motif } from "@/lib/types";
import { useNews, type NewsItem } from "@/lib/live";
import { CoverArt } from "../CoverArt";
import { Hub, type Section } from "../AppHost";
import "./live.css";

const S = {
  title: { tr: "Haberler", en: "News" },
  top: { tr: "Manşet", en: "Top story" },
  latest: { tr: "Son haberler", en: "Latest" },
  loading: { tr: "Haberler yükleniyor…", en: "Loading the news…" },
  empty: {
    tr: "Şu an gösterilecek haber yok. Akış her saat yenileniyor; biraz sonra tekrar bak.",
    en: "No stories right now. The feed refreshes every hour; check back soon.",
  },
  updated: { tr: "Güncellendi", en: "Updated" },
  retry: { tr: "Yeniden dene", en: "Try again" },
} satisfies Record<string, L>;

const MOTIFS: Motif[] = ["city", "waves", "grid", "shards", "rings", "circuit", "dunes", "orbit"];
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Feed images can be missing or broken; fall back to generated cover art in the source's color. */
function Art({ item, color, animated }: { item: NewsItem; color: string; animated?: boolean }) {
  const h = hash(item.link);
  const fallback = (
    <CoverArt
      seed={item.link}
      motif={MOTIFS[h % MOTIFS.length]}
      palette={["#111", color, "#fff"]}
      animated={animated}
    />
  );
  if (!item.image) return fallback;
  return (
    <>
      {fallback}
      {/* eslint-disable-next-line @next/next/no-img-element -- remote feed images, static export has no optimizer */}
      <img
        className="nw-img"
        src={item.image}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={(e) => e.currentTarget.remove()}
      />
    </>
  );
}

export function ago(lang: Lang, iso: string | null) {
  if (!iso) return "";
  const min = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 60_000));
  if (min < 60) return lang === "tr" ? `${min} dk önce` : `${min} min ago`;
  const h = Math.round(min / 60);
  if (h < 24) return lang === "tr" ? `${h} sa önce` : `${h} h ago`;
  const d = Math.round(h / 24);
  return lang === "tr" ? `${d} gün önce` : `${d} d ago`;
}

export function NewsApp() {
  const { lang } = useOS();
  const link = useOpenLink();
  const { data, error, refresh } = useNews();
  const l = (v: L) => pick(lang, v);
  const src = (id: string) => data?.sources.find((s) => s.id === id);
  const color = (id: string) => src(id)?.color ?? "#ac193d";

  const card = (item: NewsItem, big?: boolean) => (
    <button key={item.link} className={`news-card ${big ? "big" : ""}`} onClick={() => link(item.link)} data-nav>
      <span className="news-art">
        <Art item={item} color={color(item.source)} />
      </span>
      <span className="news-text">
        <strong>{item.title}</strong>
        <small>
          {src(item.source)?.name} · {ago(lang, item.date)}
        </small>
      </span>
    </button>
  );

  const items = data?.items ?? [];
  if (!items.length)
    return (
      <Hub
        title={l(S.title)}
        sections={[
          {
            id: "empty",
            title: data ? l(S.latest) : "",
            content: (
              <div className="nw-empty">
                <p>{l(data ? S.empty : S.loading)}</p>
                {(error || data) && (
                  <button className="btn" onClick={refresh}>
                    {l(S.retry)}
                  </button>
                )}
              </div>
            ),
          },
        ]}
      />
    );

  const [top, ...rest] = items;
  const sections: Section[] = [
    {
      id: "latest",
      title: l(S.latest),
      content: <div className="news-col">{rest.slice(0, 6).map((it, i) => card(it, i === 0))}</div>,
    },
    ...(data?.sources ?? [])
      .map((s) => ({ s, list: items.filter((it) => it.source === s.id && it !== top) }))
      .filter((x) => x.list.length)
      .map(({ s, list }) => ({
        id: s.id,
        title: s.name,
        content: <div className="news-col">{list.map((it, i) => card(it, i === 0))}</div>,
      })),
  ];

  return (
    <Hub
      title={l(S.title)}
      hero={
        <button className="news-hero" onClick={() => link(top.link)} style={{ ["--app" as string]: color(top.source) }}>
          <Art item={top} color={color(top.source)} animated />
          <span className="news-hero-text">
            <small>
              {l(S.top)} · {src(top.source)?.name}
            </small>
            <strong>{top.title}</strong>
            {top.summary && <span>{top.summary}</span>}
            <span className="nw-updated">
              {l(S.updated)} {ago(lang, data!.updated)}
            </span>
          </span>
        </button>
      }
      sections={sections}
    />
  );
}
