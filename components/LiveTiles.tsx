"use client";
/** Live tiles fed by lib/live.ts: Weather, News and Finance. They share the apps' cache, so a tile never fetches twice. */
import { useOS } from "@/lib/os";
import {
  ago,
  lastRate,
  placeName,
  skyName,
  skyOf,
  useNews,
  useRates,
  useWeather,
  useWeatherPlace,
  type Currency,
} from "@/lib/live";
import type { TileSize } from "@/lib/model";
import { CoverArt } from "./CoverArt";
import { Icon } from "./Icons";
import { WeatherGlyph } from "./metro/WeatherGlyph";
import type { ReactNode } from "react";
import "./metro/live.css";

const iconFace = (icon: "weather" | "news" | "sports" | "finance", size: TileSize) => (
  <div className="tile-icon">
    <Icon name={icon} size={size === "small" ? 30 : size === "medium" ? 52 : 60} strokeWidth={1.4} />
  </div>
);
const deg = (n: number) => `${Math.round(n)}°`;

export function WeatherTile({
  size,
  live,
  peek,
}: {
  size: TileSize;
  live: boolean;
  peek: (faces: ReactNode[]) => ReactNode;
}) {
  const { lang } = useOS();
  const [place] = useWeatherPlace();
  const { data } = useWeather(place);
  if (!data || !live || size === "small") return iconFace("weather", size);
  const sky = skyOf(data.current.code);
  const today = data.daily[0];
  const now = (
    <div className="lt-wx">
      <WeatherGlyph sky={sky} day={data.current.day} size={size === "medium" ? 48 : 64} />
      <div>
        <span className="lt-wx-temp">{deg(data.current.temp)}</span>
        {size !== "medium" && (
          <>
            <strong>{placeName(lang, place)}</strong>
            <small>{skyName(lang, sky)}</small>
            <small>
              {deg(today.max)} / {deg(today.min)}
            </small>
          </>
        )}
      </div>
    </div>
  );
  if (size === "medium") return now;
  const days = (
    <ol className="lt-wx-days">
      {data.daily.slice(0, size === "large" ? 4 : 3).map((d) => (
        <li key={d.date}>
          <strong>{new Date(`${d.date}T12:00:00`).toLocaleDateString(lang, { weekday: "short" })}</strong>
          <WeatherGlyph sky={skyOf(d.code)} size={30} />
          <span>
            {deg(d.max)} <em>{deg(d.min)}</em>
          </span>
        </li>
      ))}
    </ol>
  );
  return <>{peek([<div key="n">{now}</div>, <div key="d">{days}</div>])}</>;
}

export function NewsTile({
  size,
  live,
  peek,
  section = "news",
}: {
  size: TileSize;
  live: boolean;
  peek: (faces: ReactNode[]) => ReactNode;
  section?: "news" | "sports";
}) {
  const { lang } = useOS();
  const { data } = useNews(section);
  const items = data?.items.slice(0, 6) ?? [];
  if (!items.length || !live || size === "small") return iconFace(section, size);
  const color = (id: string) => data!.sources.find((s) => s.id === id)?.color ?? "#ac193d";
  return (
    <>
      {peek(
        items.map((it) => (
          <div className="tile-fill" key={it.link}>
            <CoverArt
              className="tile-art"
              seed={it.link}
              motif={section === "sports" ? "grid" : "city"}
              palette={["#111", color(it.source), "#fff"]}
            />
            {it.image && (
              // eslint-disable-next-line @next/next/no-img-element -- remote feed image, static export
              <img
                className="tile-art nw-img"
                src={it.image}
                alt=""
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={(e) => e.currentTarget.remove()}
              />
            )}
            <div className="tile-headline">
              {it.title}
              {size !== "medium" && (
                <small className="lt-sub">
                  {data!.sources.find((s) => s.id === it.source)?.name} · {ago(lang, it.date)}
                </small>
              )}
            </div>
          </div>
        )),
      )}
    </>
  );
}

const PAIRS: Currency[] = ["USD", "EUR", "GBP"];

export function FinanceTile({
  size,
  live,
  peek,
}: {
  size: TileSize;
  live: boolean;
  peek: (faces: ReactNode[]) => ReactNode;
}) {
  const { data } = useRates();
  if (!data || !live || size === "small") return iconFace("finance", size);
  const row = (c: Currency) => {
    const r = lastRate(data, c);
    const up = r.change >= 0;
    return (
      <div className="lt-fx" key={c}>
        <strong>{c}/TRY</strong>
        <span className="lt-fx-val">{r.value.toFixed(r.value < 1 ? 4 : 2)}</span>
        <small className={up ? "up" : "down"}>
          {up ? "▲" : "▼"} %{Math.abs(r.change).toFixed(2)}
        </small>
      </div>
    );
  };
  if (size === "medium")
    return (
      <>
        {peek(
          PAIRS.map((c) => (
            <div className="lt-fx-one" key={c}>
              {row(c)}
            </div>
          )),
        )}
      </>
    );
  return <div className="lt-fx-list">{PAIRS.map(row)}</div>;
}
