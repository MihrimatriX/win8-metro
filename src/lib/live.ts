"use client";
/**
 * Live data for the Metro apps and their tiles. The site is a static export, so everything comes from
 * keyless, CORS-friendly APIs (Open-Meteo) or from files the build writes into public/ (news.json).
 * Responses are cached in localStorage so the Start screen doesn't hit the network on every visit.
 */
import { useCallback, useEffect, useState } from "react";
import type { L, Lang } from "./types";

import { requireSensor } from "./privacy";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type Entry<T> = { at: number; data: T };

function read<T>(key: string): Entry<T> | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Entry<T>) : null;
  } catch {
    return null;
  }
}
function write<T>(key: string, data: T) {
  try {
    localStorage.setItem(key, JSON.stringify({ at: Date.now(), data }));
  } catch {
    /* storage full or blocked: the data still shows, it just isn't cached */
  }
}

/** Forget everything the live tiles show (Settings charm → Tiles → Clear); they fetch afresh on the next visit. */
export function clearLive() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith("w8.live."))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    /* nothing stored */
  }
  listeners.forEach((set) => set.forEach((f) => f()));
}

// One in-flight request per key, shared by an app and its tile.
const inflight = new Map<string, Promise<unknown>>();
const listeners = new Map<string, Set<() => void>>();

/**
 * Cached fetch: shows the last good copy at once, refreshes it when older than `ttl` ms,
 * and keeps showing it (with `error` set) if the refresh fails.
 */
export function useLive<T>(key: string | null, ttl: number, load: () => Promise<T>) {
  const [entry, setEntry] = useState<Entry<T> | null>(null);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  const run = useCallback(
    (force: boolean) => {
      if (!key) return;
      const cached = read<T>(key);
      if (cached) setEntry(cached);
      if (!force && cached && Date.now() - cached.at < ttl) return;
      let p = inflight.get(key) as Promise<T> | undefined;
      if (!p) {
        p = load().then((data) => {
          write(key, data);
          listeners.get(key)?.forEach((f) => f());
          return data;
        });
        inflight.set(key, p);
        p.finally(() => inflight.delete(key)).catch(() => {});
      }
      setBusy(true);
      p.then(
        () => setError(false),
        () => setError(true),
      ).finally(() => setBusy(false));
    },
    // `load` is rebuilt every render; the key already names what it loads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key, ttl],
  );

  useEffect(() => {
    if (!key) return;
    const sync = () => setEntry(read<T>(key));
    const set = listeners.get(key) ?? new Set();
    set.add(sync);
    listeners.set(key, set);
    // Read the cache (and maybe refresh) once the component is on screen; this is the external system it syncs with.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    run(false);
    return () => {
      set.delete(sync);
    };
  }, [key, run]);

  return { data: entry?.data ?? null, at: entry?.at ?? null, error, busy, refresh: () => run(true) };
}

async function getJSON<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as T;
}

/** A tiny pub/sub for a small persisted setting (the chosen weather place). */
export function usePersisted<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(fallback);
  useEffect(() => {
    const load = () => {
      try {
        const raw = localStorage.getItem(key);
        setValue(raw ? (JSON.parse(raw) as T) : fallback);
      } catch {
        setValue(fallback);
      }
    };
    load();
    const set = listeners.get(key) ?? new Set();
    set.add(load);
    listeners.set(key, set);
    return () => {
      set.delete(load);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const update = (v: T) => {
    try {
      localStorage.setItem(key, JSON.stringify(v));
    } catch {
      /* ignore */
    }
    setValue(v);
    listeners.get(key)?.forEach((f) => f());
  };
  return [value, update] as const;
}

// ---------------------------------------------------------------- Weather (Open-Meteo)

export type Place = { name: string; detail?: string; lat: number; lon: number; mine?: boolean };

export const DEFAULT_PLACE: Place = { name: "İstanbul", detail: "Türkiye", lat: 41.0082, lon: 28.9784 };

export type Weather = {
  current: {
    temp: number;
    feels: number;
    code: number;
    day: boolean;
    humidity: number;
    wind: number;
  };
  hourly: { time: string; temp: number; code: number; rain: number; day: boolean }[];
  daily: { date: string; code: number; max: number; min: number; rain: number }[];
};

type MeteoResponse = {
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    weather_code: number;
    is_day: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    weather_code: number[];
    precipitation_probability: number[];
    is_day: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
  };
};

async function loadWeather(p: Place): Promise<Weather> {
  const q = new URLSearchParams({
    latitude: p.lat.toFixed(3),
    longitude: p.lon.toFixed(3),
    current: "temperature_2m,apparent_temperature,weather_code,is_day,relative_humidity_2m,wind_speed_10m",
    hourly: "temperature_2m,weather_code,precipitation_probability,is_day",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    timezone: "auto",
    forecast_days: "7",
  });
  const r = await getJSON<MeteoResponse>(`https://api.open-meteo.com/v1/forecast?${q}`);
  // Times are the place's local time ("2026-12-03T14:00"); hourly starts at its midnight, keep the next 24 hours.
  const nowHour = r.current.time.slice(0, 13);
  const startAt = Math.max(
    0,
    r.hourly.time.findIndex((t) => t.slice(0, 13) >= nowHour),
  );
  return {
    current: {
      temp: r.current.temperature_2m,
      feels: r.current.apparent_temperature,
      code: r.current.weather_code,
      day: r.current.is_day === 1,
      humidity: r.current.relative_humidity_2m,
      wind: r.current.wind_speed_10m,
    },
    hourly: r.hourly.time.slice(startAt, startAt + 24).map((time, j) => {
      const i = startAt + j;
      return {
        time,
        temp: r.hourly.temperature_2m[i],
        code: r.hourly.weather_code[i],
        rain: r.hourly.precipitation_probability[i] ?? 0,
        day: r.hourly.is_day[i] === 1,
      };
    }),
    daily: r.daily.time.map((date, i) => ({
      date,
      code: r.daily.weather_code[i],
      max: r.daily.temperature_2m_max[i],
      min: r.daily.temperature_2m_min[i],
      rain: r.daily.precipitation_probability_max[i] ?? 0,
    })),
  };
}

export function useWeatherPlace() {
  return usePersisted<Place>("w8.weather.place", DEFAULT_PLACE);
}

export function useSavedPlaces() {
  return usePersisted<Place[]>("w8.weather.saved", []);
}

export function useWeather(place: Place) {
  const key = `w8.live.weather.${place.lat.toFixed(2)},${place.lon.toFixed(2)}`;
  return useLive(key, 30 * 60_000, () => loadWeather(place));
}

export async function searchPlaces(name: string, lang: string): Promise<Place[]> {
  const q = new URLSearchParams({ name, count: "6", language: lang, format: "json" });
  const r = await getJSON<{
    results?: { name: string; latitude: number; longitude: number; country?: string; admin1?: string }[];
  }>(`https://geocoding-api.open-meteo.com/v1/search?${q}`);
  return (r.results ?? []).map((x) => ({
    name: x.name,
    detail: [x.admin1, x.country].filter(Boolean).join(", "),
    lat: x.latitude,
    lon: x.longitude,
  }));
}

export function locateMe(): Promise<Place> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("unsupported"));
    requireSensor("location");
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ name: "", lat: pos.coords.latitude, lon: pos.coords.longitude, mine: true }),
      reject,
      { maximumAge: 30 * 60_000, timeout: 15000 },
    );
  });
}

/** WMO weather codes grouped into the handful of looks the app draws. */
export type Sky = "clear" | "partly" | "cloudy" | "fog" | "drizzle" | "rain" | "snow" | "storm";

export function skyOf(code: number): Sky {
  if (code === 0 || code === 1) return "clear";
  if (code === 2) return "partly";
  if (code === 3) return "cloudy";
  if (code === 45 || code === 48) return "fog";
  if (code >= 51 && code <= 57) return "drizzle";
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 95) return "storm";
  return "cloudy";
}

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

export const skyName = (lang: Lang, sky: Sky) => SKY[sky][lang];
export const placeName = (lang: Lang, p: Place) => (p.mine ? (lang === "tr" ? "Konumum" : "My location") : p.name);

// ---------------------------------------------------------------- News (public/news.json)

export type NewsItem = {
  title: string;
  link: string;
  source: string;
  date: string | null;
  summary: string;
  image: string | null;
};
export type NewsFeed = {
  updated: string;
  sources: { id: string; name: string; color: string; section?: "news" | "sports" }[];
  items: NewsItem[];
};

export function ago(lang: Lang, iso: string | null) {
  if (!iso) return "";
  const min = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 60_000));
  if (min < 60) return lang === "tr" ? `${min} dk önce` : `${min} min ago`;
  const h = Math.round(min / 60);
  if (h < 24) return lang === "tr" ? `${h} sa önce` : `${h} h ago`;
  const d = Math.round(h / 24);
  return lang === "tr" ? `${d} gün önce` : `${d} d ago`;
}

/** The feed, narrowed to one section: the News app shows "news", the Sports app "sports". */
export function useNews(section: "news" | "sports" = "news") {
  const live = useLive<NewsFeed>("w8.live.news", 15 * 60_000, () => getJSON(`${BASE}/news.json`));
  const feed = live.data;
  if (!feed) return live;
  const sources = feed.sources.filter((s) => (s.section ?? "news") === section);
  const ids = new Set(sources.map((s) => s.id));
  return { ...live, data: { ...feed, sources, items: feed.items.filter((i) => ids.has(i.source)) } };
}

// ---------------------------------------------------------------- Exchange rates (Frankfurter, ECB data)
// api.frankfurter.app now redirects here without CORS headers, which browsers refuse to follow.

export const CURRENCIES = ["USD", "EUR", "GBP", "CHF", "JPY"] as const;
export type Currency = (typeof CURRENCIES)[number];

/** Daily TRY price of each currency for the last ~3 months, oldest first. */
export type Rates = { days: { date: string; tl: Record<Currency, number> }[] };

async function loadRates(): Promise<Rates> {
  const start = new Date(Date.now() - 92 * 86_400_000).toISOString().slice(0, 10);
  const r = await getJSON<{ rates: Record<string, Record<string, number>> }>(
    `https://api.frankfurter.dev/v1/${start}..?base=EUR&symbols=TRY,${CURRENCIES.filter((c) => c !== "EUR").join(",")}`,
  );
  const days = Object.entries(r.rates)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, x]) => ({
      date,
      // EUR-based rates → how many lira one unit of each currency buys.
      tl: Object.fromEntries(CURRENCIES.map((c) => [c, c === "EUR" ? x.TRY : x.TRY / x[c]])) as Record<
        Currency,
        number
      >,
    }));
  if (!days.length) throw new Error("no rates");
  return { days };
}

export function useRates() {
  return useLive<Rates>("w8.live.rates", 60 * 60_000, loadRates);
}

/** Latest TRY price and the change from the previous business day, in percent. */
export function lastRate(r: Rates, c: Currency) {
  const d = r.days;
  const now = d[d.length - 1].tl[c];
  const prev = d.length > 1 ? d[d.length - 2].tl[c] : now;
  return { value: now, change: ((now - prev) / prev) * 100, date: d[d.length - 1].date };
}
