"use client";
/** The whole "operating system" state: power phase, navigation, charms, toasts, preferences and achievements. */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { t, type Key } from "./i18n";
import {
  APPS,
  COLORS,
  DEFAULT_COLOR,
  OLD_COLORS,
  PATTERNS,
  VISITOR_ACHIEVEMENTS,
  app,
  defaultTiles,
  isDesktopApp,
  type AppId,
  type IconName,
  type Pattern,
  type TileState,
} from "./model";
import { wm } from "./wm";
import { sound } from "./sound";
import { ALLOW_ALL, setPrivacy, type Privacy } from "./privacy";
import type { L, Lang } from "./types";

export type Phase = "off" | "boot" | "lock" | "login" | "welcome" | "os" | "power";
export type User = "owner" | "guest";
export type AppView = { kind: "app"; app: AppId; param?: string };
export type View = { kind: "start" } | { kind: "apps" } | AppView;
/** A Store app holding one side of the screen next to the current view; `size` is its share of the width. */
export type Snap = { view: AppView; side: "left" | "right"; size: number };
export type Charm = null | "bar" | "search" | "share" | "devices" | "settings" | "personalize" | "tiles" | "network";
export type Toast = {
  id: number;
  title: string;
  body: string;
  color: string;
  icon: IconName;
  at: number;
  action?: View;
  /** How long it stays on screen (default 6.5 s). */
  stay?: number;
  /** Buttons under the text (an alarm's Snooze and Dismiss); each one also closes the toast. */
  buttons?: { label: string; run: () => void }[];
  /** Runs once when the toast goes away, whichever way. */
  onClose?: () => void;
};
export type PowerAction = "shutdown" | "restart" | "signout" | "sleep";

type Prefs = {
  lang: Lang;
  /** Start background and accent color, both indexes into COLORS (8.1 lets you pick them separately). */
  color: number;
  accent: number;
  /** Which palette `color` refers to; missing on preferences saved before the Windows 8 palette. */
  palette?: 2;
  /** Tiles pane: smaller tiles, so one more row fits. */
  moreTiles: boolean;
  /** Screen brightness, 20–100. */
  brightness: number;
  /** Hide toast notifications until this time (Settings charm → Notifications). */
  quietUntil: number;
  /** PC settings → Corners and edges. */
  cornerSwitch: boolean;
  cornerCharms: boolean;
  /** PC settings → Privacy: which sensors apps may use. */
  privacy: Privacy;
  pattern: Pattern;
  lockImage: string;
  sfx: boolean;
  motion: "full" | "reduced";
  phoneTheme: "dark" | "light";
  tiles: TileState[];
  /** Desktop background: a file path under C:\Windows\Web\Wallpaper, a picture path, or "color:#hex". */
  wallpaper: string;
  /** The pictures of the desktop slide show; it runs with two or more. */
  slides: string[];
  /** Minutes between two pictures of the slide show. */
  slideEvery: number;
  wallFit: WallFit;
  /** Window frame / taskbar color (Personalization → Color). */
  winColor: string;
  showDesktopIcons: boolean;
  /** Group names on Start (empty means unnamed, like a fresh Windows 8). */
  groupNames: Record<string, string>;
};

/** Picture position of the desktop background. */
export type WallFit = "fill" | "fit" | "stretch" | "center";

const DEFAULT_PREFS: Prefs = {
  lang: "tr",
  color: DEFAULT_COLOR,
  accent: DEFAULT_COLOR,
  palette: 2,
  moreTiles: false,
  brightness: 100,
  quietUntil: 0,
  cornerSwitch: true,
  cornerCharms: true,
  privacy: ALLOW_ALL,
  pattern: "waves",
  lockImage: "skyline",
  sfx: true,
  motion: "full",
  phoneTheme: "dark",
  tiles: defaultTiles(),
  wallpaper: "C:\\Windows\\Web\\Wallpaper\\Windows\\img0.jpg",
  slides: [],
  slideEvery: 30,
  wallFit: "fill",
  winColor: "#6badf6",
  showDesktopIcons: true,
  groupNames: {},
};

const STORE = "afu-metro:v2";

function load<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(`${STORE}:${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, value: unknown) {
  try {
    window.localStorage.setItem(`${STORE}:${key}`, JSON.stringify(value));
  } catch {
    /* storage can be unavailable (private mode, previews); the app just won't remember */
  }
}

/** Keep stored tiles in sync with content: new entries appear, removed ones disappear. */
function mergeTiles(stored: TileState[] | undefined): TileState[] {
  const defaults = defaultTiles();
  if (!stored?.length) return defaults;
  const known = new Set(defaults.map((d) => d.key));
  const kept = stored.filter((s) => known.has(s.key));
  const have = new Set(kept.map((k) => k.key));
  return [...kept, ...defaults.filter((d) => !have.has(d.key))];
}

/** Bring preferences saved by an older version up to date. */
function migrate(p: Partial<Prefs>): Partial<Prefs> {
  if (p.palette === 2 || p.color === undefined) return p;
  const color = OLD_COLORS[p.color] ?? DEFAULT_COLOR;
  return { ...p, color, accent: color, palette: 2 };
}

type OS = Prefs & {
  t: (k: Key) => string;
  phase: Phase;
  setPhase: (p: Phase) => void;
  powerAction: PowerAction | null;
  power: (a: PowerAction) => void;
  user: User;
  signIn: (u: User) => void;
  firstRun: boolean;
  view: View;
  open: (v: View) => void;
  openApp: (id: AppId, param?: string) => void;
  closeApp: (id: AppId) => void;
  back: () => void;
  canBack: boolean;
  recent: View[];
  snap: Snap | null;
  setSnap: (s: Snap | null) => void;
  /** Put an app on one side; whatever else is open takes the other. */
  snapApp: (v: AppView, side: Snap["side"]) => void;
  /** Close the main side and give the snapped app the whole screen. */
  unsnapMain: () => void;
  /** Store apps that have shown their splash screen already; coming back to them skips it. */
  running: Set<AppId>;
  charm: Charm;
  setCharm: (c: Charm) => void;
  toasts: Toast[];
  notifications: Toast[];
  toast: (t: Omit<Toast, "id" | "at">) => void;
  dismissToast: (id: number) => void;
  clearNotifications: () => void;
  earned: Record<string, number>;
  earn: (id: string) => void;
  resetAchievements: () => void;
  setPref: <K extends keyof Prefs>(k: K, v: Prefs[K]) => void;
  setTiles: (fn: (tiles: TileState[]) => TileState[]) => void;
  phone: boolean;
  track: string | null;
  trackStarted: number;
  playTrack: (id: string | null) => void;
  openedProjects: Set<string>;
  readArticles: Set<string>;
  sessionStart: number;
  /** What was typed on Start before the Search pane existed; the pane starts with it. */
  searchSeed: string;
  startSearch: (seed: string) => void;
};

const Ctx = createContext<OS | null>(null);

export function useOS() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useOS outside provider");
  return c;
}

export function OSProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [ready, setReady] = useState(false);
  const [phase, setPhaseState] = useState<Phase>("boot");
  const [powerAction, setPowerAction] = useState<PowerAction | null>(null);
  const [user, setUser] = useState<User>("owner");
  const [firstRun, setFirstRun] = useState(true);
  const [stack, setStack] = useState<View[]>([{ kind: "start" }]);
  const [recent, setRecent] = useState<View[]>([]);
  const [snap, setSnap] = useState<Snap | null>(null);
  const [running] = useState(() => new Set<AppId>());
  const [charm, setCharmState] = useState<Charm>(null);
  const [searchSeed, setSearchSeed] = useState("");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [notifications, setNotifications] = useState<Toast[]>([]);
  const [earned, setEarned] = useState<Record<string, number>>({});
  const [phone, setPhone] = useState(false);
  const [track, setTrack] = useState<string | null>(null);
  const [trackStarted, setTrackStarted] = useState(0);
  const [sessionStart] = useState(() => Date.now());
  const [openedProjects] = useState(() => new Set<string>());
  const [readArticles] = useState(() => new Set<string>());
  const toastId = useRef(1);
  const closers = useRef(new Map<number, () => void>());
  // Toasts go away in several ways (closed, timed out, pushed out by newer ones); their onClose runs here for all.
  useEffect(() => {
    for (const [id, done] of closers.current)
      if (!toasts.some((x) => x.id === id)) {
        closers.current.delete(id);
        done();
      }
  }, [toasts]);
  const deepLink = useRef<{ id: AppId; param?: string } | null>(null);
  // Mirrors `earned` synchronously so back-to-back earn() calls see each other.
  const earnedRef = useRef(earned);

  // Load what this browser remembers.
  useEffect(() => {
    const stored = migrate(load<Partial<Prefs>>("prefs", {}));
    const lang: Lang = stored.lang ?? (navigator.language?.toLowerCase().startsWith("tr") ? "tr" : "en");
    setPrefs({ ...DEFAULT_PREFS, ...stored, lang, tiles: mergeTiles(stored.tiles) });
    setEarned((earnedRef.current = load("earned", {})));
    setFirstRun(!load("seen", false));
    setReady(true);
    // Deep links for demos and screenshots: ?boot=start skips boot, lock and sign-in; &open=paint launches an app.
    const q = new URLSearchParams(window.location.search);
    if (q.get("boot")) {
      setFirstRun(false);
      setPhaseState("os");
      const target = q.get("open");
      if (target && APPS.some((a) => a.id === target))
        deepLink.current = { id: target as AppId, param: q.get("arg") ?? undefined };
    }
  }, []);

  useEffect(() => {
    if (ready) save("prefs", prefs);
  }, [prefs, ready]);

  useEffect(() => {
    sound.sfx = prefs.sfx;
  }, [prefs.sfx]);
  useEffect(() => setPrivacy(prefs.privacy), [prefs.privacy]);

  // Expose colors and modes to CSS.
  useEffect(() => {
    const el = document.documentElement;
    el.style.setProperty("--start-bg", (COLORS[prefs.color] ?? COLORS[DEFAULT_COLOR]).bg);
    el.style.setProperty("--accent", (COLORS[prefs.accent] ?? COLORS[DEFAULT_COLOR]).accent);
    el.lang = prefs.lang;
    el.dataset.motion = prefs.motion;
    el.dataset.phoneTheme = prefs.phoneTheme;
  }, [prefs.color, prefs.accent, prefs.lang, prefs.motion, prefs.phoneTheme]);

  // Phone layout below 700px, or a small touch screen in either orientation.
  useEffect(() => {
    const q = window.matchMedia("(max-width: 700px), (pointer: coarse) and (max-height: 500px) and (max-width: 950px)");
    const update = () => {
      setPhone(q.matches);
      document.documentElement.dataset.layout = q.matches ? "phone" : "tablet";
    };
    update();
    q.addEventListener("change", update);
    return () => q.removeEventListener("change", update);
  }, []);

  const tr = useCallback((k: Key) => t(prefs.lang, k), [prefs.lang]);

  // toast() is called from timers, so it reads the "hide notifications" time through a ref.
  const quiet = useRef(0);
  useEffect(() => {
    quiet.current = prefs.quietUntil;
  }, [prefs.quietUntil]);

  const toast = useCallback((input: Omit<Toast, "id" | "at">) => {
    const item: Toast = { ...input, id: toastId.current++, at: Date.now() };
    setNotifications((list) => [item, ...list].slice(0, 20));
    // Alarms come through during quiet hours, and they bring their own sound.
    const urgent = !!item.buttons;
    if (quiet.current > item.at && !urgent) return;
    if (item.onClose) closers.current.set(item.id, item.onClose);
    setToasts((list) => [...list.slice(-2), item]);
    if (!urgent) sound.notify();
    window.setTimeout(() => setToasts((list) => list.filter((x) => x.id !== item.id)), item.stay ?? 6500);
  }, []);

  const earn = useCallback(
    // Named so the delayed "completionist" call below refers to this function, not the outer const.
    function earn(id: string) {
      if (earnedRef.current[id]) return;
      const a = VISITOR_ACHIEVEMENTS.find((x) => x.id === id);
      if (!a) return;
      const next = { ...earnedRef.current, [id]: Date.now() };
      const others = VISITOR_ACHIEVEMENTS.filter((x) => x.id !== "completionist");
      const completes = id !== "completionist" && !next.completionist && others.every((x) => next[x.id]);
      earnedRef.current = next;
      setEarned(next);
      save("earned", next);
      toast({
        title: t(prefs.lang, "ach.unlocked"),
        body: `${a.name[prefs.lang]} · ${a.points}G`,
        color: app("achievements").color,
        icon: "achievements",
        action: { kind: "app", app: "achievements" },
      });
      if (completes) window.setTimeout(() => earn("completionist"), 1600);
    },
    [prefs.lang, toast],
  );

  const resetAchievements = useCallback(() => {
    earnedRef.current = {};
    setEarned({});
    save("earned", {});
  }, []);

  const setPhase = useCallback((p: Phase) => {
    setPhaseState(p);
    if (p !== "os") setCharmState(null);
  }, []);

  const signIn = useCallback(
    (u: User) => {
      setUser(u);
      sound.login();
      setStack([{ kind: "start" }]);
      setPhase("welcome");
    },
    [setPhase],
  );

  const power = useCallback(
    (a: PowerAction) => {
      setCharmState(null);
      sound.playTrack(null);
      setTrack(null);
      if (a === "sleep") {
        setPhase("lock");
        return;
      }
      setPowerAction(a);
      setPhase("power");
      sound.shutdown();
      window.setTimeout(
        () => {
          setPowerAction(null);
          if (a === "shutdown") setPhase("off");
          else if (a === "restart") setPhase("boot");
          else setPhase("lock");
          setStack([{ kind: "start" }]);
          setRecent([]);
          setSnap(null);
          running.clear();
          wm.closeAll();
        },
        a === "signout" ? 1600 : 2600,
      );
    },
    [setPhase, running],
  );

  const open = useCallback(
    (input: View) => {
      setCharmState(null);
      let v = input;
      // Desktop programs open in a window on the desktop.
      if (v.kind === "app" && isDesktopApp(v.app)) {
        wm.launch(v.app, { arg: v.param });
        v = { kind: "app", app: "desktop" };
      }
      if (v.kind === "app") {
        if (v.app === "projects" && v.param) {
          openedProjects.add(v.param);
          if (openedProjects.size >= 3) earn("explorer");
        }
        if (v.app === "reader" && v.param) {
          readArticles.add(v.param);
          if (readArticles.size >= 2) earn("bookworm");
        }
        if (v.app === "desktop") earn("desktop");
        // Opening the snapped app itself brings it back to full screen.
        const id = v.app;
        setSnap((s) => (s?.view.app === id ? null : s));
        setRecent((r) => [v, ...r.filter((x) => !(x.kind === "app" && x.app === v.app))].slice(0, 6));
      }
      setStack((s) => {
        const top = s[s.length - 1];
        if (JSON.stringify(top) === JSON.stringify(v)) return s;
        if (v.kind === "start") return [{ kind: "start" }];
        return [...s, v];
      });
    },
    [earn, openedProjects, readArticles],
  );

  const openApp = useCallback((id: AppId, param?: string) => open({ kind: "app", app: id, param }), [open]);

  /** Really close an app (drag from the top, or the title bar's X): it leaves the switcher too, not just the back stack. */
  const closeApp = useCallback(
    (id: AppId) => {
      running.delete(id);
      setRecent((r) => r.filter((x) => !(x.kind === "app" && x.app === id)));
      setStack(snap && snap.view.app !== id ? [{ kind: "start" }, snap.view] : [{ kind: "start" }]);
      setSnap(null);
      setCharmState(null);
    },
    [running, snap],
  );

  const view = stack[stack.length - 1];
  const snapApp = useCallback(
    (v: AppView, side: Snap["side"]) => {
      setCharmState(null);
      if (snap?.view.app === v.app) return setSnap({ ...snap, side });
      const isOther = (x: View): x is AppView => x.kind === "app" && x.app !== v.app;
      const other = isOther(view) ? view : recent.find(isOther);
      const home: View = { kind: "start" };
      if (v.app === "desktop") {
        // There is one desktop and it always is the main side, so its neighbour gets snapped instead.
        if (!other) return;
        setSnap({ view: other, side: side === "left" ? "right" : "left", size: 0.5 });
        setStack([home, v]);
        return;
      }
      setSnap({ view: v, side, size: 0.5 });
      // With nothing else open, Start comes up to pick the app for the other side.
      setStack(other ? [home, other] : [home]);
    },
    [snap, view, recent],
  );
  const unsnapMain = useCallback(() => {
    if (!snap) return;
    setStack([{ kind: "start" }, snap.view]);
    setSnap(null);
  }, [snap]);

  const back = useCallback(() => {
    setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
    sound.back();
  }, []);

  const setCharm = useCallback(
    (c: Charm) => {
      setCharmState(c);
      if (c !== "search") setSearchSeed("");
      if (c) earn("charms");
    },
    [earn],
  );
  const startSearch = useCallback(
    (seed: string) => {
      setSearchSeed((s) => s + seed);
      setCharmState("search");
      earn("charms");
    },
    [earn],
  );

  const setPref = useCallback(
    <K extends keyof Prefs>(k: K, v: Prefs[K]) => {
      setPrefs((p) => ({ ...p, [k]: v }));
      if (k === "color" || k === "accent" || k === "pattern") earn("painter");
    },
    [earn],
  );

  const setTiles = useCallback(
    (fn: (tiles: TileState[]) => TileState[]) => setPrefs((p) => ({ ...p, tiles: fn(p.tiles) })),
    [],
  );

  const playTrack = useCallback(
    (id: string | null) => {
      sound.playTrack(id);
      setTrack(id);
      setTrackStarted(Date.now());
      if (id) earn("dj");
    },
    [earn],
  );

  useEffect(() => {
    if (!ready || !deepLink.current) return;
    const { id, param } = deepLink.current;
    deepLink.current = null;
    window.setTimeout(() => open({ kind: "app", app: id, param }), 50);
  }, [ready, open]);

  // Mark the first-run "Hi" sequence as seen once someone reaches Start.
  useEffect(() => {
    if (phase === "os" && firstRun) {
      save("seen", true);
      setFirstRun(false);
    }
  }, [phase, firstRun]);

  const value = useMemo<OS>(
    () => ({
      ...prefs,
      t: tr,
      phase,
      setPhase,
      powerAction,
      power,
      user,
      signIn,
      firstRun,
      view,
      snap,
      setSnap,
      snapApp,
      unsnapMain,
      running,
      open,
      openApp,
      closeApp,
      back,
      canBack: stack.length > 1,
      recent,
      charm,
      setCharm,
      toasts,
      notifications,
      toast,
      dismissToast: (id) => setToasts((l) => l.filter((x) => x.id !== id)),
      clearNotifications: () => setNotifications([]),
      earned,
      earn,
      resetAchievements,
      setPref,
      setTiles,
      phone,
      track,
      trackStarted,
      playTrack,
      openedProjects,
      readArticles,
      sessionStart,
      searchSeed,
      startSearch,
    }),
    [
      prefs,
      tr,
      phase,
      setPhase,
      powerAction,
      power,
      user,
      signIn,
      firstRun,
      view,
      snap,
      snapApp,
      unsnapMain,
      running,
      stack,
      open,
      openApp,
      closeApp,
      back,
      recent,
      charm,
      setCharm,
      toasts,
      notifications,
      toast,
      earned,
      earn,
      resetAchievements,
      setPref,
      setTiles,
      phone,
      track,
      trackStarted,
      playTrack,
      openedProjects,
      readArticles,
      sessionStart,
      searchSeed,
      startSearch,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Pick the current language from an inline { tr, en } pair. */
export function useL() {
  const { lang } = useOS();
  return useCallback((l: L) => l[lang], [lang]);
}

/** Re-render every `ms` (clocks, live tiles). */
export function useTick(ms: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), ms);
    return () => window.clearInterval(id);
  }, [ms]);
  return now;
}

/** Open an external link, or say it isn't there yet. */
export function useOpenLink() {
  const { toast, t: tr } = useOS();
  return (url: string | undefined) => {
    if (!url || url === "#") {
      sound.error();
      toast({ title: tr("placeholderLink"), body: "src/content/portfolio.ts", color: "#555", icon: "link" });
      return;
    }
    if (url.startsWith("mailto:")) window.location.href = url;
    else window.open(url, "_blank", "noopener,noreferrer");
  };
}

export const ALL_APPS = APPS;
export const ALL_PATTERNS = PATTERNS;

/**
 * The OS as the snapped app sees it: its own pages and back stack. Anything else it opens (another app, Start) goes to
 * the main side.
 */
export function SideOS({ children }: { children: ReactNode }) {
  const os = useOS();
  const [stack, setStack] = useState<AppView[]>(() => (os.snap ? [os.snap.view] : []));
  const top = stack[stack.length - 1];
  const open = (v: View) => {
    if (v.kind === "app" && v.app === top.app) setStack((s) => [...s, v]);
    else os.open(v);
  };
  const value: OS = {
    ...os,
    view: top,
    canBack: stack.length > 1,
    open,
    openApp: (id, param) => open({ kind: "app", app: id, param }),
    back: () => (stack.length > 1 ? setStack((s) => s.slice(0, -1)) : os.open({ kind: "start" })),
    closeApp: (id) => {
      os.running.delete(id);
      os.setSnap(null);
    },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
