"use client";
/**
 * Maps: a small slippy map over OpenStreetMap tiles (no library, no key), with place search (Open-Meteo geocoding)
 * and "my location". `param` can be "lat,lon[,zoom]" so other apps (Travel) can open a spot.
 */
import { useEffect, useRef, useState } from "react";
import { useOS } from "@/lib/os";
import { pick } from "@/lib/i18n";
import { DEFAULT_PLACE, locateMe, searchPlaces, type Place } from "@/lib/live";
import type { L } from "@/lib/types";
import { BackButton } from "../AppHost";
import { Icon } from "../Icons";
import "./apps.css";

const S = {
  title: { tr: "Haritalar", en: "Maps" },
  search: { tr: "Yer ara", en: "Search for a place" },
  mine: { tr: "Konumum", en: "My location" },
  noMine: { tr: "Konum alınamadı", en: "Couldn't get your location" },
  none: { tr: "Sonuç yok", en: "No results" },
  zoomIn: { tr: "Yakınlaştır", en: "Zoom in" },
  zoomOut: { tr: "Uzaklaştır", en: "Zoom out" },
} satisfies Record<string, L>;

const TILE = 256;
const MIN_Z = 2;
const MAX_Z = 18;
const clampLat = (lat: number) => Math.max(-85, Math.min(85, lat));

// Web Mercator: lat/lon ↔ world pixels at zoom z.
const toPx = (lat: number, lon: number, z: number) => {
  const n = TILE * 2 ** z;
  const s = Math.sin((clampLat(lat) * Math.PI) / 180);
  return { x: ((lon + 180) / 360) * n, y: (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n };
};
const toLatLon = (x: number, y: number, z: number) => {
  const n = TILE * 2 ** z;
  const lon = (x / n) * 360 - 180;
  const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n))) * 180) / Math.PI;
  return { lat, lon: ((((lon + 180) % 360) + 360) % 360) - 180 };
};

type View = { lat: number; lon: number; z: number };

function parseParam(p?: string): (View & { pin: boolean }) | null {
  const m = p?.split(",").map(Number);
  if (!m || m.length < 2 || m.some((x) => Number.isNaN(x))) return null;
  return { lat: m[0], lon: m[1], z: Math.round(m[2] ?? 12), pin: true };
}

export function MapsApp({ param }: { param?: string }) {
  const { lang } = useOS();
  const l = (v: L) => pick(lang, v);
  const start = parseParam(param);
  const [view, setView] = useState<View>(start ?? { lat: DEFAULT_PLACE.lat, lon: DEFAULT_PLACE.lon, z: 11 });
  const [pin, setPin] = useState<{ lat: number; lon: number; label?: string } | null>(
    start ? { lat: start.lat, lon: start.lon } : null,
  );
  const [size, setSize] = useState({ w: 0, h: 0 });
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; cx: number; cy: number; id: number } | null>(null);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Place[] | null>(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const zoomTo = (z: number, at?: { x: number; y: number }) => {
    setView((v) => {
      const nz = Math.max(MIN_Z, Math.min(MAX_Z, z));
      if (nz === v.z) return v;
      if (!at) return { ...v, z: nz };
      // Keep the point under the cursor still.
      const c = toPx(v.lat, v.lon, v.z);
      const px = c.x + at.x - size.w / 2;
      const py = c.y + at.y - size.h / 2;
      const k = 2 ** (nz - v.z);
      const ll = toLatLon(px * k - (at.x - size.w / 2), py * k - (at.y - size.h / 2), nz);
      return { lat: ll.lat, lon: ll.lon, z: nz };
    });
  };

  // Wheel zoom (non-passive so the page doesn't scroll).
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let acc = 0;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      acc += e.deltaY;
      if (Math.abs(acc) < 60) return;
      const r = el.getBoundingClientRect();
      zoomTo(view.z + (acc < 0 ? 1 : -1), { x: e.clientX - r.left, y: e.clientY - r.top });
      acc = 0;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  });

  const center = toPx(view.lat, view.lon, view.z);
  const left = center.x - size.w / 2;
  const top = center.y - size.h / 2;
  const n = 2 ** view.z;
  const tiles: { key: string; x: number; y: number; url: string }[] = [];
  if (size.w)
    for (let ty = Math.floor(top / TILE); ty <= Math.floor((top + size.h) / TILE); ty++) {
      if (ty < 0 || ty >= n) continue;
      for (let tx = Math.floor(left / TILE); tx <= Math.floor((left + size.w) / TILE); tx++) {
        const wx = ((tx % n) + n) % n;
        tiles.push({
          key: `${view.z}/${tx}/${ty}`,
          x: tx * TILE - left,
          y: ty * TILE - top,
          url: `https://tile.openstreetmap.org/${view.z}/${wx}/${ty}.png`,
        });
      }
    }
  const pinPx = pin ? toPx(pin.lat, pin.lon, view.z) : null;

  const onDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button, input, form")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, cx: center.x, cy: center.y, id: e.pointerId };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const ll = toLatLon(d.cx - (e.clientX - d.x), d.cy - (e.clientY - d.y), view.z);
    setView((v) => ({ ...v, lat: clampLat(ll.lat), lon: ll.lon }));
  };
  const onUp = () => (drag.current = null);

  const go = (p: Place, label?: string) => {
    setView({ lat: p.lat, lon: p.lon, z: 13 });
    setPin({ lat: p.lat, lon: p.lon, label });
  };
  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    setNote("");
    try {
      const r = await searchPlaces(q.trim(), lang);
      setResults(r);
      if (r.length === 1) go(r[0], r[0].name);
    } catch {
      setResults([]);
    }
  };
  const mine = async () => {
    setNote("");
    try {
      go(await locateMe(), l(S.mine));
    } catch {
      setNote(l(S.noMine));
    }
  };

  return (
    <div className="mx-page mp">
      <div
        className="mp-map"
        ref={box}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onDoubleClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          zoomTo(view.z + 1, { x: e.clientX - r.left, y: e.clientY - r.top });
        }}
      >
        {tiles.map((t) => (
          // eslint-disable-next-line @next/next/no-img-element -- map tiles, static export
          <img
            key={t.key}
            src={t.url}
            alt=""
            draggable={false}
            className="mp-tile"
            onError={(e) => (e.currentTarget.style.visibility = "hidden")}
            style={{ transform: `translate(${t.x}px, ${t.y}px)` }}
          />
        ))}
        {pinPx && (
          <div className="mp-pin" style={{ transform: `translate(${pinPx.x - left}px, ${pinPx.y - top}px)` }}>
            <span />
            {pin?.label && <b>{pin.label}</b>}
          </div>
        )}
      </div>
      <header className="page-head mp-head">
        <BackButton />
        <h1>{l(S.title)}</h1>
      </header>
      <div className="mp-panel">
        <form className="wx-search" onSubmit={search}>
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
            {results.length === 0 && <li className="dim">{l(S.none)}</li>}
            {results.map((p) => (
              <li key={`${p.lat},${p.lon}`}>
                <button
                  onClick={() => {
                    go(p, p.name);
                    setResults(null);
                  }}
                >
                  <strong>{p.name}</strong>
                  <small>{p.detail}</small>
                </button>
              </li>
            ))}
          </ul>
        )}
        {note && <p className="mp-note">{note}</p>}
      </div>
      <div className="mp-ctrl">
        <button onClick={mine} aria-label={l(S.mine)} title={l(S.mine)}>
          ◎
        </button>
        <button onClick={() => zoomTo(view.z + 1)} aria-label={l(S.zoomIn)}>
          +
        </button>
        <button onClick={() => zoomTo(view.z - 1)} aria-label={l(S.zoomOut)}>
          −
        </button>
      </div>
      <a className="mp-attr" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
        © OpenStreetMap
      </a>
    </div>
  );
}
