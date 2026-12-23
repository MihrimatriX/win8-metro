"use client";
/** Tile faces: what every tile shows at each size, including the live (flipping / peeking) content. */
import { useEffect, useState, type ReactNode } from "react";
import { useOS, useTick, type View } from "@/lib/os";
import { dayName, monthName, pick } from "@/lib/i18n";
import { VISITOR_ACHIEVEMENTS, app, parseKey, type AppId, type IconName, type TileSize } from "@/lib/model";
import { TRACKS } from "@/lib/sound";
import { media, projects } from "@/content/portfolio";
import { inbox } from "@/content/mailbox";
import { ALBUMS } from "@/content/albums";
import { HABITS } from "@/content/habits";
import { PHOTOS } from "@/content/photos";
import { PIONEERS } from "@/content/people";
import { SPOTS } from "@/content/places";
import { RECIPES } from "@/content/recipes";
import { CoverArt } from "./CoverArt";
import { Icon } from "./Icons";
import { Photo } from "./Photo";
import { ShellIcon } from "./icons/ShellIcons";
import { Wallpaper } from "./desktop/Wallpaper";
import { FinanceTile, NewsTile, WeatherTile } from "./LiveTiles";

export type TileMeta = { title: string; color: string; icon: IconName; view?: View; url?: string; app?: AppId };

export function useTileMeta() {
  const { t } = useOS();
  return (key: string): TileMeta => {
    const ref = parseKey(key);
    if (ref.kind === "app") {
      const a = app(ref.id);
      return { title: t(a.title), color: a.color, icon: a.icon, view: { kind: "app", app: ref.id }, app: a.id };
    }
    const p = projects.find((x) => x.id === ref.id);
    return {
      title: p?.title ?? ref.id,
      color: p?.palette[1] ?? "#333",
      icon: p?.icon ?? "projects",
      view: { kind: "app", app: "projects", param: ref.id },
    };
  };
}

/** Cycles 0..n-1 on a per-tile rhythm so tiles don't all flip at once. */
function useCycle(n: number, on: boolean, seed: string) {
  const [i, setI] = useState(0);
  const { motion } = useOS();
  useEffect(() => {
    if (!on || n < 2 || motion === "reduced") return;
    let h = 0;
    for (const c of seed) h = (h * 31 + c.charCodeAt(0)) % 9973;
    const period = 5200 + (h % 7) * 900;
    let timer = 0;
    const startId = window.setTimeout(
      () => {
        setI((x) => (x + 1) % n);
        timer = window.setInterval(() => setI((x) => (x + 1) % n), period);
      },
      1500 + (h % 13) * 420,
    );
    return () => {
      window.clearTimeout(startId);
      window.clearInterval(timer);
    };
  }, [n, on, seed, motion]);
  return i;
}

/** Vertical "peek" strip: faces slide up one after another. */
function Peek({ faces, index }: { faces: ReactNode[]; index: number }) {
  return (
    <div className="peek" style={{ transform: `translateY(${-index * 100}%)` }}>
      {faces.map((f, k) => (
        <div className="peek-face" key={k}>
          {f}
        </div>
      ))}
    </div>
  );
}

/** Peek strip that runs its own cycle, for live tiles whose face count is only known once their data arrives. */
function LivePeek({ faces, on, seed }: { faces: ReactNode[]; on: boolean; seed: string }) {
  const i = useCycle(faces.length, on, seed);
  return <Peek faces={faces} index={i % Math.max(1, faces.length)} />;
}

/** 3D flip between faces around the horizontal axis. */
function Flip({ faces, index }: { faces: ReactNode[]; index: number }) {
  return (
    <div className="flip">
      {faces.map((f, k) => (
        <div
          className={`flip-face ${k === index ? "on" : ""} ${k === (index + faces.length - 1) % faces.length ? "was" : ""}`}
          key={k}
        >
          {f}
        </div>
      ))}
    </div>
  );
}

const IconFace = ({ icon, size }: { icon: IconName; size: TileSize }) => (
  <div className="tile-icon">
    <Icon name={icon} size={size === "small" ? 40 : 76} />
  </div>
);

/** Desktop programs on Start: their colorful icon centered on the tile, like Windows 8 does. */
const ShellFace = ({ id, size }: { id: AppId; size: TileSize }) => {
  const a = app(id);
  return (
    <div className="tile-icon tile-shell">
      {a.shell && <ShellIcon name={a.shell} size={size === "small" ? 32 : 48} />}
    </div>
  );
};

type PhotoItem = { photo: string; title: string; note?: string };

/** The Bing apps' tile: a photo with a headline, then the next one slides up. */
function PhotoTile({ icon, size, live, items }: { icon: IconName; size: TileSize; live: boolean; items: PhotoItem[] }) {
  // Start on a different item each day; only the first few take turns, so a tile loads a handful of pictures.
  const [from] = useState(() => Math.floor(Date.now() / 86_400_000) % items.length);
  const turn = [...items.slice(from), ...items.slice(0, from)].slice(0, 4);
  if (!live || size === "small") return <IconFace icon={icon} size={size} />;
  return (
    <LivePeek
      on={live}
      seed={icon}
      faces={turn.map((x) => (
        <div className="tile-fill" key={x.photo}>
          <Photo className="tile-art" id={x.photo} small />
          <div className="tile-headline">
            {x.title}
            {x.note && size !== "medium" && <small className="lt-sub">{x.note}</small>}
          </div>
        </div>
      ))}
    />
  );
}

/** People: a mosaic of faces that swaps one picture at a time. */
function PeopleFace({ size, live }: { size: TileSize; live: boolean }) {
  const cols = size === "wide" ? 4 : size === "large" ? 4 : 2;
  const cells = size === "large" ? 16 : cols * 2;
  const step = useCycle(PIONEERS.length * cells, live && size !== "small", "people");
  if (!live || size === "small") return <IconFace icon="people" size={size} />;
  return (
    <div className="tile-faces" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
      {Array.from({ length: cells }, (_, k) => {
        // Cell k has changed once for every full round of the mosaic, plus once if this round has reached it.
        const turns = Math.floor(step / cells) + (step % cells > (k * 5) % cells ? 1 : 0);
        const at = (k * 3 + turns * (cells > PIONEERS.length ? 5 : 4)) % (PIONEERS.length + 2);
        const p = PIONEERS[at];
        return (
          <span key={`${k}-${turns}`} style={{ background: ["#d24726", "#b83a1c", "#e2603f"][(k + turns) % 3] }}>
            {p ? <Photo id={`pp-${p.id}`} small /> : <Icon name="user" size={34} />}
          </span>
        );
      })}
    </div>
  );
}

export function TileFace({ tileKey, size, live }: { tileKey: string; size: TileSize; live: boolean }) {
  const { lang } = useOS();
  const ref = parseKey(tileKey);
  if (ref.kind === "project") return <ProjectFace id={ref.id} size={size} live={live} />;
  if (app(ref.id).kind === "desktop" && app(ref.id).icon === "desktop") return <ShellFace id={ref.id} size={size} />;
  switch (ref.id) {
    case "mail":
      return <MailFace size={size} live={live} />;
    case "calendar":
      return <CalendarFace size={size} live={live} />;
    case "achievements":
      return <AchievementsFace size={size} live={live} />;
    case "desktop":
      return <DesktopFace size={size} />;
    case "music":
      return <MusicFace size={size} live={live} />;
    case "projects":
      return <ProjectsFace size={size} live={live} />;
    case "reader":
      return <ReaderFace size={size} live={live} />;
    case "photos":
      return <PhotosFace size={size} live={live} />;
    case "weather":
      return <WeatherTile size={size} live={live} peek={(f) => <LivePeek faces={f} on={live} seed="weather" />} />;
    case "news":
      return <NewsTile size={size} live={live} peek={(f) => <LivePeek faces={f} on={live} seed="news" />} />;
    case "sports":
      return (
        <NewsTile
          size={size}
          live={live}
          section="sports"
          peek={(f) => <LivePeek faces={f} on={live} seed="sports" />}
        />
      );
    case "finance":
      return <FinanceTile size={size} live={live} peek={(f) => <LivePeek faces={f} on={live} seed="finance" />} />;
    case "travel":
      return (
        <PhotoTile
          icon="travel"
          size={size}
          live={live}
          items={SPOTS.map((s) => ({ photo: `tv-${s.id}`, title: s.name, note: pick(lang, s.region) }))}
        />
      );
    case "food":
      return (
        <PhotoTile
          icon="food"
          size={size}
          live={live}
          items={RECIPES.map((r) => ({ photo: `fd-${r.id}`, title: pick(lang, r.name), note: pick(lang, r.note) }))}
        />
      );
    case "health":
      return (
        <PhotoTile
          icon="health"
          size={size}
          live={live}
          items={HABITS.map((h) => ({ photo: h.photo, title: pick(lang, h.name) }))}
        />
      );
    case "people":
      return <PeopleFace size={size} live={live} />;
    default:
      return <IconFace icon={app(ref.id).icon} size={size} />;
  }
}

function ProjectFace({ id, size, live }: { id: string; size: TileSize; live: boolean }) {
  const { lang, t } = useOS();
  const p = projects.find((x) => x.id === id);
  const i = useCycle(2, live && size !== "small", id);
  if (!p) return null;
  const art = (
    <CoverArt className="tile-art" seed={p.id} motif={p.motif} palette={p.palette} small={size !== "large"} />
  );
  if (size === "small")
    return (
      <div className="tile-fill" style={{ background: p.palette[1] }}>
        <IconFace icon={p.icon} size={size} />
      </div>
    );
  return (
    <Peek
      index={i}
      faces={[
        <div className="tile-fill" key="a">
          {art}
          <div
            className={`tile-logo font-${p.logo.font}`}
            style={
              p.logo.gradient
                ? { backgroundImage: `linear-gradient(90deg, ${p.logo.gradient[0]}, ${p.logo.gradient[1]})` }
                : undefined
            }
          >
            <span className={p.logo.caps ? "caps" : undefined}>{p.title}</span>
          </div>
        </div>,
        <div className="tile-fill tile-text" key="b" style={{ background: p.palette[1] }}>
          <strong>{pick(lang, p.tagline)}</strong>
          {size !== "medium" && <p>{pick(lang, p.description)}</p>}
          <span className={`pill pill-${p.status}`}>{t(`status.${p.status}`)}</span>
        </div>,
      ]}
    />
  );
}

function MailFace({ size, live }: { size: TileSize; live: boolean }) {
  const { lang } = useOS();
  const i = useCycle(inbox.length, live && size !== "small", "mail");
  const unread = inbox.filter((m) => m.unread).length;
  if (size !== "wide" || !live)
    return (
      <>
        <IconFace icon="mail" size={size} />
        <span className="tile-count">{unread}</span>
      </>
    );
  return (
    <>
      <Flip
        index={i}
        faces={inbox.map((m) => (
          <div className="tile-text mail-face" key={m.id}>
            <strong>{m.from}</strong>
            <p>{pick(lang, m.subject)}</p>
            <p className="dim">{pick(lang, m.preview)}</p>
          </div>
        ))}
      />
      <span className="tile-count">
        <Icon name="mail" size={16} /> {unread}
      </span>
    </>
  );
}

function CalendarFace({ size, live }: { size: TileSize; live: boolean }) {
  const { lang } = useOS();
  const now = new Date(useTick(60_000));
  const next = [...media].sort((a, b) => b.date.localeCompare(a.date))[0];
  if (size === "small") return <div className="tile-cal-small">{now.getDate()}</div>;
  return (
    <div className="tile-cal">
      <div className="tile-cal-day">{now.getDate()}</div>
      <div className="tile-cal-name">{dayName(lang, now.getDay())}</div>
      {size === "wide" && live && next && (
        <div className="tile-cal-event">
          <strong>{pick(lang, next.title)}</strong>
          <span>{monthName(lang, Number(next.date.split("-")[1]) - 1)}</span>
        </div>
      )}
    </div>
  );
}

function AchievementsFace({ size, live }: { size: TileSize; live: boolean }) {
  const { earned, lang } = useOS();
  const i = useCycle(2, live && size !== "small", "ach");
  const got = VISITOR_ACHIEVEMENTS.filter((a) => earned[a.id]);
  const score = got.reduce((s, a) => s + a.points, 0);
  const last = [...got].sort((a, b) => earned[b.id] - earned[a.id])[0];
  if (size === "small") return <IconFace icon="achievements" size={size} />;
  return (
    <Flip
      index={last ? i : 0}
      faces={[
        <div className="tile-ach" key="a">
          <Icon name="achievements" size={size === "medium" ? 60 : 72} />
          <span>
            {got.length}/{VISITOR_ACHIEVEMENTS.length} · {score}G
          </span>
        </div>,
        <div className="tile-text" key="b">
          <strong>{last ? pick(lang, last.name) : ""}</strong>
          <p className="dim">{last ? pick(lang, last.detail) : ""}</p>
        </div>,
      ]}
    />
  );
}

function DesktopFace({ size }: { size: TileSize }) {
  const { wallpaper } = useOS();
  if (size === "small") return <IconFace icon="desktop" size={size} />;
  return (
    <div className="tile-fill">
      <Wallpaper value={wallpaper} className="tile-art" />
      <div className="tile-taskbar" />
    </div>
  );
}

function MusicFace({ size, live }: { size: TileSize; live: boolean }) {
  const { track } = useOS();
  const tr = TRACKS.find((x) => x.id === track);
  if (!tr || !live || size === "small") return <IconFace icon="music" size={size} />;
  return (
    <div className="tile-fill">
      <Photo className="tile-art" id={`mu-${tr.id}`} small />
      <div className="tile-text tile-text-over">
        <div className="eq">
          <i />
          <i />
          <i />
          <i />
        </div>
        <strong>{tr.title}</strong>
        {size !== "medium" && <p className="dim">{tr.artist}</p>}
      </div>
    </div>
  );
}

function ProjectsFace({ size, live }: { size: TileSize; live: boolean }) {
  const i = useCycle(projects.length, live && size !== "small" && size !== "medium", "store");
  if (size === "small" || size === "medium")
    return (
      <>
        <IconFace icon="projects" size={size} />
        {size === "medium" && <span className="tile-count">{projects.length}</span>}
      </>
    );
  const p = projects[i];
  return (
    <div className="tile-store">
      <Icon name="projects" size={72} />
      <div key={p.id} className="tile-store-card">
        <CoverArt className="tile-store-art" seed={p.id} motif={p.motif} palette={p.palette} small />
        <span>{p.title}</span>
      </div>
    </div>
  );
}

function ReaderFace({ size, live }: { size: TileSize; live: boolean }) {
  const { lang } = useOS();
  const items = [...media].sort((a, b) => b.date.localeCompare(a.date));
  const i = useCycle(items.length, live && size !== "small", "reader");
  if (size === "small") return <IconFace icon="reader" size={size} />;
  return (
    <Peek
      index={i}
      faces={items.map((m) => (
        <div className="tile-fill" key={m.id}>
          <CoverArt className="tile-art" seed={m.id} motif={m.motif} palette={m.palette} small />
          <div className="tile-headline">{pick(lang, m.title)}</div>
        </div>
      ))}
    />
  );
}

function PhotosFace({ size, live }: { size: TileSize; live: boolean }) {
  const { lang } = useOS();
  const pool = ALBUMS.flatMap((a) => (a.id === "lock" ? [] : a.photos.slice(0, 3)));
  const i = useCycle(pool.length, live && size !== "small", "photos");
  if (size === "small") return <IconFace icon="photos" size={size} />;
  return (
    <div className="tile-fill">
      {pool.map((it, k) =>
        k === i || k === (i + pool.length - 1) % pool.length ? (
          <div key={it} className={`kenburns ${k === i ? "on" : ""}`}>
            <Photo className="tile-art" id={it} small={size !== "large"} />
          </div>
        ) : null,
      )}
      <div className="tile-headline tile-photo-name">{pick(lang, PHOTOS[pool[i]].name!)}</div>
    </div>
  );
}
