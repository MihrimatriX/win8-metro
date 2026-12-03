"use client";
/** Weather: the Win8.1 Bing Weather panorama, fed live by Open-Meteo (no key). */
import { useState } from "react";
import { useOS } from "@/lib/os";
import { dayName, pick } from "@/lib/i18n";
import type { L, Lang } from "@/lib/types";
import {
  locateMe,
  searchPlaces,
  skyOf,
  useSavedPlaces,
  useWeather,
  useWeatherPlace,
  type Place,
  type Sky,
} from "@/lib/live";
import { Hub, type Section } from "../AppHost";
import { Icon } from "../Icons";
import { WeatherGlyph, skyColors } from "./WeatherGlyph";
import "./live.css";

const SKY: Record<Sky, L> = {
  clear: { tr: "Açık", en: "Clear" },
  partly: { tr: "Parçalı bulutlu", en: "Partly cloudy" },
  cloudy: { tr: "Bulutlu", en: "Cloudy" },
  fog: { tr: "Sisli", en: "Fog" },
  drizzle: { tr: "Çisenti", en: "Drizzle" },
  rain: { tr: "Yağmurlu", en: "Rain" },
  snow: { tr: "Karlı", en: "Snow" },
  storm: { tr: "Gök gürültülü fırtına", en: "Thunderstorm" },
};

const S = {
  feels: { tr: "Hissedilen", en: "Feels like" },
  humidity: { tr: "Nem", en: "Humidity" },
  wind: { tr: "Rüzgâr", en: "Wind" },
  hourly: { tr: "Saatlik tahmin", en: "Hourly forecast" },
  daily: { tr: "7 günlük tahmin", en: "7-day forecast" },
  places: { tr: "Yerler", en: "Places" },
  search: { tr: "Şehir ara", en: "Search for a city" },
  mine: { tr: "Konumum", en: "My location" },
  useMine: { tr: "Konumumu kullan", en: "Use my location" },
  noMine: { tr: "Konum alınamadı", en: "Couldn't get your location" },
  save: { tr: "Sık kullanılanlara ekle", en: "Add to favorites" },
  remove: { tr: "Kaldır", en: "Remove" },
  loading: { tr: "Hava durumu alınıyor…", en: "Getting the weather…" },
  failed: {
    tr: "Hava durumu alınamadı. İnternet bağlantını kontrol et.",
    en: "Couldn't get the weather. Check your connection.",
  },
  stale: { tr: "Çevrimdışı · son bilgi", en: "Offline · last update" },
  retry: { tr: "Yeniden dene", en: "Try again" },
  today: { tr: "Bugün", en: "Today" },
  none: { tr: "Sonuç yok", en: "No results" },
  source: { tr: "Veriler: Open-Meteo", en: "Data: Open-Meteo" },
} satisfies Record<string, L>;

export const skyName = (lang: Lang, sky: Sky) => pick(lang, SKY[sky]);
export const placeName = (lang: Lang, p: Place) => (p.mine ? pick(lang, S.mine) : p.name);
const deg = (n: number) => `${Math.round(n)}°`;
const hhmm = (iso: string) => iso.slice(11, 16);
const clock = (at: number) => new Date(at).toTimeString().slice(0, 5);

export function WeatherApp() {
  const { lang } = useOS();
  const [place, setPlace] = useWeatherPlace();
  const [saved, setSaved] = useSavedPlaces();
  const { data, error, busy, at, refresh } = useWeather(place);
  const l = (v: L) => pick(lang, v);

  const sky = data ? skyOf(data.current.code) : "partly";
  const day = data?.current.day ?? true;
  const [c1, c2] = skyColors(sky, day);

  const hero = (
    <div className="wx-hero" style={{ background: `linear-gradient(160deg, ${c1}, ${c2})` }}>
      {!data ? (
        <div className="wx-empty">
          <p>{l(error ? S.failed : S.loading)}</p>
          {error && (
            <button className="btn" onClick={refresh}>
              {l(S.retry)}
            </button>
          )}
        </div>
      ) : (
        <div className="wx-now">
          <div className="wx-place">
            <h2>{placeName(lang, place)}</h2>
            {place.detail && <small>{place.detail}</small>}
          </div>
          <div className="wx-main">
            <WeatherGlyph sky={sky} day={day} size={120} />
            <span className="wx-temp">{deg(data.current.temp)}</span>
            <span className="wx-unit">C</span>
          </div>
          <p className="wx-cond">{skyName(lang, sky)}</p>
          <p className="wx-meta">
            {l(S.feels)} {deg(data.current.feels)} · {l(S.humidity)} %{Math.round(data.current.humidity)} · {l(S.wind)}{" "}
            {Math.round(data.current.wind)} {lang === "tr" ? "km/sa" : "km/h"}
          </p>
          <ol className="wx-days">
            {data.daily.map((d, i) => {
              const date = new Date(`${d.date}T12:00:00`);
              return (
                <li key={d.date}>
                  <strong>{i === 0 ? l(S.today) : dayName(lang, date.getDay()).slice(0, 3)}</strong>
                  <small>{date.getDate()}</small>
                  <WeatherGlyph sky={skyOf(d.code)} size={40} />
                  <span>
                    {deg(d.max)} <em>{deg(d.min)}</em>
                  </span>
                  <small>☂ %{d.rain}</small>
                </li>
              );
            })}
          </ol>
          <p className="wx-foot">
            {error && at ? `${l(S.stale)} ${clock(at)} · ` : busy ? "… · " : ""}
            {l(S.source)}
          </p>
        </div>
      )}
    </div>
  );

  const sections: Section[] = [];
  if (data)
    sections.push({
      id: "hourly",
      title: l(S.hourly),
      content: (
        <ol className="wx-hours">
          {data.hourly.map((h) => (
            <li key={h.time}>
              <span>{hhmm(h.time)}</span>
              <WeatherGlyph sky={skyOf(h.code)} day={h.day} size={30} />
              <strong>{deg(h.temp)}</strong>
              <small>{skyName(lang, skyOf(h.code))}</small>
              <small className="wx-rain">☂ %{h.rain}</small>
            </li>
          ))}
        </ol>
      ),
    });
  sections.push({
    id: "places",
    title: l(S.places),
    content: <Places place={place} setPlace={setPlace} saved={saved} setSaved={setSaved} />,
  });

  return <Hub title={l({ tr: "Hava Durumu", en: "Weather" })} hero={hero} sections={sections} />;
}

const same = (a: Place, b: Place) => Math.abs(a.lat - b.lat) < 0.01 && Math.abs(a.lon - b.lon) < 0.01;

function Places({
  place,
  setPlace,
  saved,
  setSaved,
}: {
  place: Place;
  setPlace: (p: Place) => void;
  saved: Place[];
  setSaved: (p: Place[]) => void;
}) {
  const { lang } = useOS();
  const l = (v: L) => pick(lang, v);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Place[] | null>(null);
  const [note, setNote] = useState("");

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    setNote("");
    try {
      setResults(await searchPlaces(q.trim(), lang));
    } catch {
      setResults([]);
      setNote(l(S.failed));
    }
  };
  const mine = async () => {
    setNote("");
    try {
      setPlace(await locateMe());
    } catch {
      setNote(l(S.noMine));
    }
  };
  const isSaved = saved.some((p) => same(p, place));

  return (
    <div className="wx-places">
      <form onSubmit={search} className="wx-search">
        <input
          className="w8-input"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={l(S.search)}
          aria-label={l(S.search)}
        />
        <button className="btn" type="submit" aria-label={l(S.search)}>
          <Icon name="search" size={16} />
        </button>
      </form>
      {results && (
        <ul className="wx-list">
          {results.length === 0 && <li className="dim">{note || l(S.none)}</li>}
          {results.map((p) => (
            <li key={`${p.lat},${p.lon}`}>
              <button
                onClick={() => {
                  setPlace(p);
                  setResults(null);
                  setQ("");
                }}
              >
                <strong>{p.name}</strong>
                <small>{p.detail}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="wx-actions">
        <button className="btn" onClick={mine}>
          {l(S.useMine)}
        </button>
        {!place.mine && !isSaved && (
          <button className="btn" onClick={() => setSaved([...saved, place])}>
            {l(S.save)}
          </button>
        )}
      </div>
      {note && !results && <p className="dim">{note}</p>}
      <ul className="wx-list">
        {saved.map((p) => (
          <li key={`${p.lat},${p.lon}`} className={same(p, place) ? "on" : ""}>
            <button onClick={() => setPlace(p)}>
              <strong>{p.name}</strong>
              <small>{p.detail}</small>
            </button>
            <button
              className="wx-x"
              aria-label={l(S.remove)}
              onClick={() => setSaved(saved.filter((x) => !same(x, p)))}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
