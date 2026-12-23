/** Static definitions: apps, default Start layout, colors and visitor achievements. */
import type { Key } from "./i18n";
import type { L, Tier } from "./types";
import { projects } from "@/content/portfolio";

export type MetroAppId =
  | "projects"
  | "mail"
  | "reader"
  | "photos"
  | "music"
  | "achievements"
  | "calendar"
  | "desktop"
  | "settings"
  | "weather"
  | "news"
  | "sports"
  | "finance"
  | "travel"
  | "maps"
  | "camera"
  | "alarms"
  | "soundrec"
  | "video"
  | "skydrive"
  | "people"
  | "food"
  | "health"
  | "help";
export type DesktopAppId =
  | "explorer"
  | "ie"
  | "notepad"
  | "wordpad"
  | "paint"
  | "calc"
  | "cmd"
  | "taskmgr"
  | "control"
  | "minesweeper"
  | "run"
  | "winver";
export type AppId = MetroAppId | DesktopAppId;

export type IconName =
  | "projects"
  | "mail"
  | "reader"
  | "photos"
  | "music"
  | "achievements"
  | "calendar"
  | "desktop"
  | "settings"
  | "weather"
  | "news"
  | "sports"
  | "finance"
  | "travel"
  | "maps"
  | "camera"
  | "alarms"
  | "soundrec"
  | "video"
  | "skydrive"
  | "people"
  | "food"
  | "health"
  | "ie"
  | "calculator"
  | "help"
  | "search"
  | "share"
  | "start"
  | "devices"
  | "power"
  | "back"
  | "forward"
  | "down"
  | "up"
  | "play"
  | "pause"
  | "next"
  | "prev"
  | "github"
  | "linkedin"
  | "x"
  | "blog"
  | "cv"
  | "close"
  | "minus"
  | "plus"
  | "check"
  | "folder"
  | "file"
  | "image"
  | "pc"
  | "keyboard"
  | "mouse"
  | "touch"
  | "print"
  | "link"
  | "bell"
  | "globe"
  | "volume"
  | "mute"
  | "motion"
  | "brush"
  | "pin"
  | "unpin"
  | "resize"
  | "lock"
  | "user"
  | "wifi"
  | "battery"
  | "brightness"
  | "eye"
  | "star"
  | "new"
  | "send"
  | "reply"
  | "trash"
  | "maximize"
  | "restore"
  | "refresh"
  | "record"
  | "stop"
  | "location"
  | "camera-switch"
  | "timer"
  | "stopwatch"
  | "edit"
  | "save"
  | "list"
  | "grid"
  | "flag"
  | "ease"
  | "p-blog"
  | "p-console"
  | "p-metro"
  | "p-drift"
  | "p-atlas"
  | "p-echo"
  | "p-dune"
  | "p-shard";

/** Colorful desktop (Win32) icon names, drawn in src/components/icons/ShellIcons.tsx. */
export type ShellIconName =
  | "folder"
  | "folder-open"
  | "folder-documents"
  | "folder-pictures"
  | "folder-music"
  | "folder-videos"
  | "folder-downloads"
  | "folder-desktop"
  | "folder-user"
  | "thispc"
  | "drive"
  | "drive-system"
  | "dvd"
  | "network"
  | "recycle-empty"
  | "recycle-full"
  | "libraries"
  | "favorites"
  | "homegroup"
  | "explorer"
  | "ie"
  | "notepad"
  | "wordpad"
  | "paint"
  | "calc"
  | "cmd"
  | "taskmgr"
  | "control"
  | "minesweeper"
  | "run"
  | "windows"
  | "file"
  | "file-txt"
  | "file-rtf"
  | "file-img"
  | "file-url"
  | "file-exe"
  | "file-html"
  | "file-audio"
  | "file-video"
  | "file-lnk"
  | "msg-info"
  | "msg-warning"
  | "msg-error"
  | "msg-question"
  | "shield"
  | "user"
  | "display"
  | "personalize"
  | "clock"
  | "programs"
  | "sound"
  | "mouse"
  | "keyboard"
  | "power"
  | "fonts"
  | "region"
  | "ease"
  | "devices"
  | "accounts"
  | "update";

export type AppDef = {
  id: AppId;
  title: Key;
  color: string;
  icon: IconName;
  /** Metro (full screen, Windows Store) apps run in AppHost; desktop apps open in a window on the desktop. */
  kind: "metro" | "desktop";
  /** Desktop apps draw a colorful Win32 icon instead of a Metro glyph. */
  shell?: ShellIconName;
  /** Program name for Run / Command Prompt / Task Manager. */
  exe?: string;
  phone?: boolean;
  /** Not listed in the Apps view (dialogs such as Run). */
  hidden?: boolean;
  /** Apps view "by category" group. */
  cat?: "apps" | "accessories" | "system" | "games";
};

const m = (id: MetroAppId, title: Key, color: string, icon: IconName, extra: Partial<AppDef> = {}): AppDef => ({
  id,
  title,
  color,
  icon,
  kind: "metro",
  cat: "apps",
  ...extra,
});
const d = (
  id: DesktopAppId,
  title: Key,
  color: string,
  shell: ShellIconName,
  exe: string,
  cat: AppDef["cat"],
  extra: Partial<AppDef> = {},
): AppDef => ({
  id,
  title,
  color,
  icon: "desktop",
  kind: "desktop",
  shell,
  exe,
  cat,
  phone: false,
  ...extra,
});

export const APPS: AppDef[] = [
  // Tile colors are the darker half of Windows 8's tile gradients; the tile's CSS lightens them to the right.
  m("mail", "app.mail", "#0072c6", "mail"),
  m("calendar", "app.calendar", "#5133ab", "calendar"),
  m("photos", "app.photos", "#008299", "photos"),
  m("projects", "app.projects", "#008a00", "projects"),
  m("people", "app.people", "#d24726", "people"),
  m("weather", "app.weather", "#2672ec", "weather"),
  m("news", "app.news", "#ac193d", "news"),
  m("sports", "app.sports", "#603cba", "sports"),
  m("finance", "app.finance", "#008a00", "finance"),
  m("travel", "app.travel", "#008299", "travel"),
  m("food", "app.food", "#008299", "food"),
  m("health", "app.health", "#d24726", "health"),
  m("maps", "app.maps", "#8c0095", "maps"),
  m("skydrive", "app.skydrive", "#094ab2", "skydrive"),
  m("music", "app.music", "#d24726", "music"),
  m("video", "app.video", "#ac193d", "video"),
  m("achievements", "app.achievements", "#008a00", "achievements", { cat: "games" }),
  m("camera", "app.camera", "#8c0095", "camera"),
  m("alarms", "app.alarms", "#da532c", "alarms"),
  m("soundrec", "app.soundrec", "#b91d47", "soundrec"),
  m("reader", "app.reader", "#ac193d", "reader"),
  m("help", "app.help", "#d24726", "help"),
  m("desktop", "app.desktop", "#2d89ef", "desktop", { phone: false }),
  m("settings", "app.settings", "var(--accent)", "settings"),
  // IE is a desktop program here, but its Start tile is the Metro one: the blue "e" glyph.
  d("ie", "app.ie", "#2672ec", "ie", "iexplore.exe", "apps", { icon: "ie" }),
  d("explorer", "app.explorer", "#d39d09", "explorer", "explorer.exe", "system"),
  d("notepad", "app.notepad", "#2d89ef", "notepad", "notepad.exe", "accessories"),
  d("wordpad", "app.wordpad", "#2b5797", "wordpad", "write.exe", "accessories"),
  d("paint", "app.paint", "#da532c", "paint", "mspaint.exe", "accessories"),
  d("calc", "app.calc", "#4b4b4b", "calc", "calc.exe", "accessories"),
  d("cmd", "app.cmd", "#1d1d1d", "cmd", "cmd.exe", "system"),
  d("taskmgr", "app.taskmgr", "#00a300", "taskmgr", "taskmgr.exe", "system"),
  d("control", "app.control", "#2d89ef", "control", "control.exe", "system"),
  d("minesweeper", "app.minesweeper", "#1e7145", "minesweeper", "minesweeper.exe", "games"),
  d("run", "app.run", "#2d89ef", "run", "run", "system"),
  d("winver", "app.winver", "#2d89ef", "windows", "winver.exe", "system", { hidden: true }),
];

export const app = (id: AppId) => APPS.find((a) => a.id === id) ?? APPS[0];
export const isDesktopApp = (id: string): id is DesktopAppId => APPS.some((a) => a.id === id && a.kind === "desktop");
/** Find an app by its program name ("notepad", "notepad.exe", "mspaint"…), for Run and the Command Prompt. */
export function appByExe(name: string): AppDef | undefined {
  const n = name.trim().toLowerCase().replace(/^"|"$/g, "").split(/[\\/]/).pop() ?? "";
  const base = n.replace(/\.exe$/, "");
  const alias: Record<string, string> = {
    iexplore: "ie",
    mspaint: "paint",
    write: "wordpad",
    explorer: "explorer",
    control: "control",
    calc: "calc",
    taskmgr: "taskmgr",
  };
  return APPS.find((a) => a.exe?.replace(/\.exe$/, "") === base || a.id === (alias[base] ?? base));
}

export type TileSize = "small" | "medium" | "wide" | "large";
export const SPAN: Record<TileSize, [number, number]> = { small: [1, 1], medium: [2, 2], wide: [4, 2], large: [4, 4] };

export type TileRef = { kind: "app"; id: AppId } | { kind: "project"; id: string };
export type TileState = { key: string; size: TileSize; live: boolean; pinned: boolean; group: GroupId };
export type GroupId = "main" | "info" | "projects" | "tools";
/** Start groups. The first two are unnamed, like a fresh Windows 8.1 Start screen. */
export const GROUPS: { id: GroupId; title: Key }[] = [
  { id: "main", title: "group.main" },
  { id: "info", title: "group.info" },
  { id: "projects", title: "group.projects" },
  { id: "tools", title: "group.tools" },
];

export function parseKey(key: string): TileRef {
  const [kind, id] = key.split(":");
  return { kind, id } as TileRef;
}

/** Which sizes each tile supports (apps with rich live content allow large; desktop programs only small and medium). */
export function sizesFor(key: string): TileSize[] {
  const ref = parseKey(key);
  if (ref.kind === "project") return ["small", "medium", "wide", "large"];
  if (isDesktopApp(ref.id)) return ["small", "medium"];
  if (
    [
      "photos",
      "reader",
      "desktop",
      "music",
      "projects",
      "news",
      "weather",
      "travel",
      "food",
      "calendar",
      "mail",
      "people",
    ].includes(ref.id)
  )
    return ["small", "medium", "wide", "large"];
  if (["ie", "settings", "camera", "alarms", "soundrec", "help"].includes(ref.id)) return ["small", "medium"];
  return ["small", "medium", "wide"];
}

export function defaultTiles(): TileState[] {
  const t = (key: string, size: TileSize, group: GroupId, pinned = true): TileState => ({
    key,
    size,
    group,
    live: true,
    pinned,
  });
  return [
    // The Windows 8.1 out-of-box layout. packTiles() fills each group block by block (a block is one wide tile across).
    t("app:mail", "wide", "main"),
    t("app:calendar", "medium", "main"),
    t("app:people", "medium", "main"),
    t("app:ie", "medium", "main"),
    t("app:projects", "medium", "main"),
    t("app:photos", "wide", "main"),
    t("app:weather", "wide", "main"),
    t("app:desktop", "wide", "main"),
    t("app:maps", "medium", "main"),
    t("app:skydrive", "medium", "main"),
    t("app:help", "medium", "main"),
    t("app:music", "small", "main"),
    t("app:video", "small", "main"),
    t("app:achievements", "small", "main"),
    t("app:camera", "small", "main"),
    t("app:news", "large", "info"),
    t("app:sports", "wide", "info"),
    t("app:finance", "wide", "info"),
    t("app:travel", "wide", "info"),
    t("app:food", "medium", "info"),
    t("app:health", "medium", "info"),
    t("app:reader", "medium", "info"),
    t("app:alarms", "medium", "info"),
    // Sample projects live in the Store and the Apps view; like any new app, they aren't pinned until you pin them.
    ...projects.map((p, i) =>
      t(`project:${p.id}`, i === 0 ? "large" : p.sample ? "medium" : "wide", "projects", !p.sample),
    ),
    t("app:explorer", "medium", "tools"),
    t("app:control", "medium", "tools"),
    t("app:settings", "medium", "tools"),
    t("app:notepad", "medium", "tools"),
    t("app:paint", "medium", "tools"),
    t("app:cmd", "small", "tools"),
    t("app:calc", "small", "tools"),
    t("app:taskmgr", "small", "tools"),
    t("app:soundrec", "small", "tools"),
    t("app:minesweeper", "medium", "tools"),
    t("app:wordpad", "medium", "tools"),
  ];
}

/** A block of Start is one wide tile across: four small columns. */
const BLOCK = 4;
export type Placed = { tile: TileState; col: number; row: number };

/**
 * Lay a group's tiles out the way Windows 8 does: the group is a run of blocks, each as wide as a wide tile, and
 * every block fills left to right, then down, before the next one starts. Small tiles share a medium tile's square.
 * `rows` is the number of small rows that fit on screen (always even). Columns and rows are zero-based.
 */
export function packTiles(list: TileState[], rows: number): Placed[] {
  const out: Placed[] = [];
  const height = Math.max(4, rows);
  let block = 0;
  let used = new Set<string>();
  /** Squares (2×2 cells) that hold small tiles; only more small tiles may join them. */
  let smallSquares = new Set<string>();
  const free = (c: number, r: number, w: number, h: number) => {
    if (c + w > BLOCK || r + h > height) return false;
    for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) if (used.has(`${x},${y}`)) return false;
    return true;
  };
  const find = (size: TileSize): { c: number; r: number } | null => {
    const [w, h] = SPAN[size];
    for (let r = 0; r < height; r += 2)
      for (let c = 0; c < BLOCK; c += 2) {
        if (size !== "small") {
          if (free(c, r, w, h)) return { c, r };
          continue;
        }
        if (!smallSquares.has(`${c},${r}`) && !free(c, r, 2, 2)) continue;
        for (const [dx, dy] of [
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 1],
        ])
          if (free(c + dx, r + dy, 1, 1)) return { c: c + dx, r: r + dy };
      }
    return null;
  };
  for (const tile of list) {
    let at = find(tile.size);
    if (!at) {
      block++;
      used = new Set();
      smallSquares = new Set();
      at = find(tile.size) ?? { c: 0, r: 0 };
    }
    const [w, h] = SPAN[tile.size];
    for (let y = at.r; y < at.r + h; y++) for (let x = at.c; x < at.c + w; x++) used.add(`${x},${y}`);
    if (tile.size === "small") smallSquares.add(`${at.c - (at.c % 2)},${at.r - (at.r % 2)}`);
    out.push({ tile, col: block * BLOCK + at.c, row: at.r });
  }
  return out;
}

/** Where a dragged tile is dropped: onto another tile, or onto a group's empty space. */
export type DropTarget = { key: string } | { group: GroupId };

/**
 * Move the tile `key` to `to` and return the new list (Start renders each group's tiles in list order).
 * Called repeatedly while a tile is dragged, so the other tiles make room live.
 * Over another tile: a tile coming from earlier in the same group lands after it, otherwise before it,
 * so dragging across a neighbour always swaps the two. Over a group's empty space: it joins the end of that group.
 */
export function moveTile(tiles: TileState[], key: string, to: DropTarget): TileState[] {
  const from = tiles.findIndex((x) => x.key === key);
  if (from < 0) return tiles;
  const item = tiles[from];
  const rest = tiles.filter((x) => x.key !== key);
  if ("key" in to) {
    if (to.key === key) return tiles;
    const at = rest.findIndex((x) => x.key === to.key);
    if (at < 0) return tiles;
    const target = rest[at];
    const after = target.group === item.group && from < tiles.indexOf(target);
    rest.splice(after ? at + 1 : at, 0, { ...item, group: target.group });
    return rest;
  }
  let last = -1;
  rest.forEach((x, i) => {
    if (x.group === to.group) last = i;
  });
  if (item.group === to.group && last === from - 1) return tiles; // already the last one there
  const moved = { ...item, group: to.group };
  if (last < 0) rest.push(moved);
  else rest.splice(last + 1, 0, moved);
  return rest;
}

/** The 25 color pairs Windows 8 ships with (Start background + accent), in Personalize order. */
export const COLORS: { bg: string; accent: string }[] = [
  { bg: "#252525", accent: "#f3b200" },
  { bg: "#252525", accent: "#77b900" },
  { bg: "#252525", accent: "#2572eb" },
  { bg: "#252525", accent: "#ad103c" },
  { bg: "#2e1700", accent: "#632f00" },
  { bg: "#4e0000", accent: "#b01e00" },
  { bg: "#4e0038", accent: "#c1004f" },
  { bg: "#2d004e", accent: "#7200ac" },
  { bg: "#1f0068", accent: "#4617b4" },
  { bg: "#001e4e", accent: "#006ac1" },
  { bg: "#004d60", accent: "#008287" },
  { bg: "#004a00", accent: "#199900" },
  { bg: "#15992a", accent: "#00c13f" },
  { bg: "#e56c19", accent: "#ff981d" },
  { bg: "#b81b1b", accent: "#ff2e12" },
  { bg: "#b81b6c", accent: "#ff1d77" },
  { bg: "#691bb8", accent: "#aa40ff" },
  { bg: "#1b58b8", accent: "#1faeff" },
  { bg: "#569ce3", accent: "#56c5ff" },
  { bg: "#00aaaa", accent: "#00d8cc" },
  { bg: "#83ba1f", accent: "#91d100" },
  { bg: "#d39d09", accent: "#e1b700" },
  { bg: "#e064b7", accent: "#ff76bc" },
  { bg: "#696969", accent: "#00a4a4" },
  { bg: "#696969", accent: "#ff7d23" },
];
export const DEFAULT_COLOR = 8;
/** Preferences saved before the palette became Windows 8's own used ten other pairs; this is their closest match. */
export const OLD_COLORS = [8, 7, 9, 10, 11, 5, 4, 6, 2, 9];

/** Start backgrounds; "desktop" shows the desktop wallpaper behind the tiles, like Windows 8.1. */
export const PATTERNS = ["none", "waves", "geo", "circuit", "bubbles", "desktop"] as const;
export type Pattern = (typeof PATTERNS)[number];

export type VisitorAchievement = { id: string; name: L; detail: L; tier: Tier; points: number };
export const VISITOR_ACHIEVEMENTS: VisitorAchievement[] = [
  {
    id: "signin",
    name: { tr: "Merhaba", en: "Hello" },
    detail: { tr: "İlk kez oturum aç", en: "Sign in for the first time" },
    tier: "bronze",
    points: 10,
  },
  {
    id: "unlock",
    name: { tr: "Perdeyi kaldır", en: "Raise the curtain" },
    detail: { tr: "Kilit ekranını sürükleyerek aç", en: "Drag the lock screen open" },
    tier: "bronze",
    points: 10,
  },
  {
    id: "charms",
    name: { tr: "Köşe avcısı", en: "Corner hunter" },
    detail: { tr: "Charm çubuğunu aç", en: "Open the charms bar" },
    tier: "silver",
    points: 20,
  },
  {
    id: "explorer",
    name: { tr: "Kâşif", en: "Explorer" },
    detail: { tr: "Üç farklı proje aç", en: "Open three different projects" },
    tier: "silver",
    points: 20,
  },
  {
    id: "zoom",
    name: { tr: "Kuş bakışı", en: "Bird's eye" },
    detail: { tr: "Başlangıç ekranını uzaklaştır", en: "Zoom out the Start screen" },
    tier: "bronze",
    points: 10,
  },
  {
    id: "painter",
    name: { tr: "Ressam", en: "Painter" },
    detail: { tr: "Renkleri ya da deseni değiştir", en: "Change the colors or the pattern" },
    tier: "bronze",
    points: 10,
  },
  {
    id: "architect",
    name: { tr: "Mimar", en: "Architect" },
    detail: { tr: "Bir kutucuğu yeniden boyutlandır", en: "Resize a tile" },
    tier: "silver",
    points: 20,
  },
  {
    id: "desktop",
    name: { tr: "Eski dostlar", en: "Old friends" },
    detail: { tr: "Masaüstüne geç", en: "Visit the desktop" },
    tier: "bronze",
    points: 10,
  },
  {
    id: "dj",
    name: { tr: "DJ", en: "DJ" },
    detail: { tr: "Bir parça çal", en: "Play a track" },
    tier: "bronze",
    points: 10,
  },
  {
    id: "letter",
    name: { tr: "Mektup arkadaşı", en: "Pen pal" },
    detail: { tr: "Yeni bir e-posta başlat", en: "Start a new email" },
    tier: "silver",
    points: 20,
  },
  {
    id: "bookworm",
    name: { tr: "Kitap kurdu", en: "Bookworm" },
    detail: { tr: "İki yazı aç", en: "Open two articles" },
    tier: "silver",
    points: 20,
  },
  {
    id: "completionist",
    name: { tr: "Tamamlayıcı", en: "Completionist" },
    detail: { tr: "Diğer tüm başarıları kazan", en: "Earn every other achievement" },
    tier: "platinum",
    points: 100,
  },
];

export const TIER_COLOR: Record<Tier, string> = {
  bronze: "#c8834a",
  silver: "#c9d1d9",
  gold: "#f4c542",
  platinum: "#9fd8ff",
};
