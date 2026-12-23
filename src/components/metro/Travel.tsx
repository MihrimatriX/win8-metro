"use client";
/** Travel: a Win8.1 Bing Travel style guide to a few places in Türkiye. Static content, linked to Maps and Weather. */
import { useState } from "react";
import { useOS } from "@/lib/os";
import { pick } from "@/lib/i18n";
import { useWeatherPlace } from "@/lib/live";
import { hasPhoto } from "@/lib/photos";
import { SPOTS, type Spot } from "@/content/places";
import type { L } from "@/lib/types";
import { BackButton, Hub, type Section } from "../AppHost";
import { Photo, PhotoCredit } from "../Photo";
import { Icon } from "../Icons";
import "./apps.css";

const S = {
  title: { tr: "Seyahat", en: "Travel" },
  featured: { tr: "Öne çıkan", en: "Featured" },
  city: { tr: "Şehirler", en: "Cities" },
  nature: { tr: "Doğa", en: "Nature" },
  history: { tr: "Tarih", en: "History" },
  map: { tr: "Haritada göster", en: "Show on map" },
  weather: { tr: "Hava durumu", en: "Weather" },
  see: { tr: "Görülecek yerler", en: "Things to see" },
} satisfies Record<string, L>;

export function TravelApp({ param }: { param?: string }) {
  const spot = SPOTS.find((s) => s.id === param);
  return spot ? <Detail s={spot} /> : <TravelHub />;
}

function TravelHub() {
  const { lang, openApp } = useOS();
  const l = (v: L) => pick(lang, v);
  // A different featured place each day.
  const [day] = useState(() => Math.floor(Date.now() / 86_400_000));
  const top = SPOTS[day % SPOTS.length];
  const card = (s: Spot) => (
    <button key={s.id} className="tv-card" onClick={() => openApp("travel", s.id)}>
      <span className="tv-art">
        <Photo id={`tv-${s.id}`} small />
      </span>
      <strong>{s.name}</strong>
      <small>{l(s.region)}</small>
    </button>
  );
  const sections: Section[] = (["city", "nature", "history"] as const).map((tag) => ({
    id: tag,
    title: l(S[tag]),
    wide: true,
    content: <div className="tv-grid">{SPOTS.filter((s) => s.tag === tag).map(card)}</div>,
  }));
  return (
    <Hub
      title={l(S.title)}
      hero={
        <button className="news-hero" onClick={() => openApp("travel", top.id)}>
          <Photo id={`tv-${top.id}`} />
          <span className="news-hero-text">
            <small>{l(S.featured)}</small>
            <strong>{top.name}</strong>
            <span>{l(top.text)}</span>
          </span>
        </button>
      }
      sections={sections}
    />
  );
}

function Detail({ s }: { s: Spot }) {
  const { lang, openApp, phone } = useOS();
  const l = (v: L) => pick(lang, v);
  const [, setPlace] = useWeatherPlace();
  return (
    <div className="article">
      {!phone && (
        <header className="page-head">
          <BackButton />
          <h1>{l(S.title)}</h1>
        </header>
      )}
      <div className="article-scroll">
        <div className="article-art">
          <Photo id={`tv-${s.id}`} />
          <PhotoCredit id={`tv-${s.id}`} />
        </div>
        <div className="article-text">
          {phone && <BackButton />}
          <small className="accent-text">{l(s.region).toLocaleUpperCase(lang)}</small>
          <h1>{s.name}</h1>
          <p className="lead">{l(s.text)}</p>
          <h3>{l(S.see)}</h3>
          <ul className="tv-see">
            {s.see.map((x, i) => {
              const photo = `tv-${s.id}-${i + 1}`;
              return (
                <li key={x.en}>
                  {hasPhoto(photo) && (
                    <span>
                      <Photo id={photo} small />
                      <PhotoCredit id={photo} />
                    </span>
                  )}
                  {l(x)}
                </li>
              );
            })}
          </ul>
          <div className="p-actions">
            <button className="btn primary" onClick={() => openApp("maps", `${s.lat},${s.lon},12`)}>
              <Icon name="maps" size={16} /> {l(S.map)}
            </button>
            <button
              className="btn"
              onClick={() => {
                setPlace({ name: s.name, detail: l(s.region), lat: s.lat, lon: s.lon });
                openApp("weather");
              }}
            >
              <Icon name="weather" size={16} /> {l(S.weather)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
