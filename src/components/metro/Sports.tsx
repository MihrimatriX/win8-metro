"use client";
/** Sports: the Win8.1 Bing Sports panorama. Headlines come from the sports section of public/news.json; links are static. */
import { useOS, useOpenLink } from "@/lib/os";
import { pick } from "@/lib/i18n";
import { ago, useNews, type NewsItem } from "@/lib/live";
import type { L } from "@/lib/types";
import { CoverArt } from "../CoverArt";
import { Hub, type Section } from "../AppHost";
import "./apps.css";

const S = {
  title: { tr: "Spor", en: "Sports" },
  top: { tr: "Spor manşeti", en: "Top sports story" },
  latest: { tr: "Son spor haberleri", en: "Latest sports news" },
  links: { tr: "Fikstür ve puan durumu", en: "Fixtures and standings" },
  empty: {
    tr: "Spor haberleri her saat yenileniyor. Şimdilik aşağıdaki resmi kaynaklara göz atabilirsin.",
    en: "Sports headlines refresh every hour. Meanwhile, the official sources below have fixtures and tables.",
  },
} satisfies Record<string, L>;

/** Official sources: links rather than copied tables, so nothing here goes stale. */
const LINKS: { name: string; detail: L; url: string; color: string }[] = [
  {
    name: "TFF",
    detail: { tr: "Süper Lig fikstürü ve puan durumu", en: "Süper Lig fixtures and table" },
    url: "https://www.tff.org",
    color: "#e30a17",
  },
  {
    name: "TBF",
    detail: { tr: "Basketbol Süper Ligi", en: "Basketball Super League" },
    url: "https://www.tbf.org.tr",
    color: "#f39c12",
  },
  {
    name: "EuroLeague",
    detail: { tr: "Avrupa basketbolu", en: "European basketball" },
    url: "https://www.euroleaguebasketball.net",
    color: "#ff6b00",
  },
  {
    name: "UEFA",
    detail: { tr: "Şampiyonlar Ligi ve Avrupa kupaları", en: "Champions League and European cups" },
    url: "https://www.uefa.com",
    color: "#00336a",
  },
  {
    name: "TVF",
    detail: { tr: "Voleybol ligleri ve milli takımlar", en: "Volleyball leagues and national teams" },
    url: "https://www.tvf.org.tr",
    color: "#c0392b",
  },
  {
    name: "Formula 1",
    detail: { tr: "Yarış takvimi ve sıralamalar", en: "Race calendar and standings" },
    url: "https://www.formula1.com",
    color: "#e10600",
  },
];

export function SportsApp() {
  const { lang } = useOS();
  const l = (v: L) => pick(lang, v);
  const link = useOpenLink();
  const { data } = useNews("sports");
  const items = data?.items ?? [];
  const color = (id: string) => data?.sources.find((s) => s.id === id)?.color ?? "#008a00";
  const name = (id: string) => data?.sources.find((s) => s.id === id)?.name ?? "";

  const card = (it: NewsItem, big?: boolean) => (
    <button key={it.link} className={`news-card ${big ? "big" : ""}`} onClick={() => link(it.link)} data-nav>
      <span className="news-art">
        <CoverArt seed={it.link} motif="grid" palette={["#0b1f0b", color(it.source), "#fff"]} />
        {it.image && (
          // eslint-disable-next-line @next/next/no-img-element -- remote feed image, static export
          <img
            className="nw-img"
            src={it.image}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={(e) => e.currentTarget.remove()}
          />
        )}
      </span>
      <span className="news-text">
        <strong>{it.title}</strong>
        <small>
          {name(it.source)} · {ago(lang, it.date)}
        </small>
      </span>
    </button>
  );

  const links = (
    <div className="sp-links">
      {LINKS.map((x) => (
        <button key={x.name} className="sp-link" style={{ background: x.color }} onClick={() => link(x.url)}>
          <strong>{x.name}</strong>
          <small>{l(x.detail)}</small>
        </button>
      ))}
    </div>
  );

  const [top, ...rest] = items;
  const sections: Section[] = [];
  if (rest.length)
    sections.push({
      id: "latest",
      title: l(S.latest),
      content: <div className="news-col">{rest.slice(0, 10).map((it, i) => card(it, i === 0))}</div>,
    });
  sections.push({
    id: "links",
    title: l(S.links),
    content: (
      <>
        {!items.length && <p className="dim">{l(S.empty)}</p>}
        {links}
      </>
    ),
  });

  return (
    <Hub
      title={l(S.title)}
      hero={
        top ? (
          <button
            className="news-hero"
            onClick={() => link(top.link)}
            style={{ ["--app" as string]: color(top.source) }}
          >
            <CoverArt seed={top.link} motif="grid" palette={["#0b1f0b", color(top.source), "#fff"]} animated />
            {top.image && (
              // eslint-disable-next-line @next/next/no-img-element -- remote feed image, static export
              <img
                className="nw-img"
                src={top.image}
                alt=""
                referrerPolicy="no-referrer"
                onError={(e) => e.currentTarget.remove()}
              />
            )}
            <span className="news-hero-text">
              <small>
                {l(S.top)} · {name(top.source)}
              </small>
              <strong>{top.title}</strong>
              {top.summary && <span>{top.summary}</span>}
            </span>
          </button>
        ) : undefined
      }
      sections={sections}
    />
  );
}
