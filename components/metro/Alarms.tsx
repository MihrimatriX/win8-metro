"use client";
/** Alarms: the Win8.1 Alarms app with its three pages: Alarm, Timer and Stopwatch. Alarms are kept in localStorage. */
import { useEffect, useState, useSyncExternalStore } from "react";
import { useOS, useTick } from "@/lib/os";
import { pick } from "@/lib/i18n";
import { sound } from "@/lib/sound";
import type { L } from "@/lib/types";
import { BackButton } from "../AppHost";
import { Icon } from "../Icons";
import "./apps.css";

type Alarm = { id: string; time: string; label: string; on: boolean; fired?: string };

const KEY = "w8.alarms";
const listeners = new Set<() => void>();
let cache: { raw: string | null; list: Alarm[] } = { raw: null, list: [] };

function readAlarms(): Alarm[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    /* storage blocked */
  }
  if (raw !== cache.raw) {
    try {
      cache = { raw, list: raw ? (JSON.parse(raw) as Alarm[]) : [] };
    } catch {
      cache = { raw, list: [] };
    }
  }
  return cache.list;
}
function saveAlarms(list: Alarm[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
  listeners.forEach((f) => f());
}
const EMPTY: Alarm[] = [];
function useAlarms() {
  return useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    readAlarms,
    () => EMPTY,
  );
}

const S = {
  title: { tr: "Alarmlar", en: "Alarms" },
  alarm: { tr: "Alarm", en: "Alarm" },
  timer: { tr: "Zamanlayıcı", en: "Timer" },
  stopwatch: { tr: "Kronometre", en: "Stopwatch" },
  add: { tr: "Alarm ekle", en: "Add alarm" },
  label: { tr: "Ad", en: "Name" },
  defaultLabel: { tr: "Alarm", en: "Alarm" },
  none: {
    tr: "Henüz alarm yok. Bu sekme açık kaldığı sürece alarmlar çalar.",
    en: "No alarms yet. Alarms ring while this tab stays open.",
  },
  remove: { tr: "Sil", en: "Delete" },
  start: { tr: "Başlat", en: "Start" },
  pause: { tr: "Duraklat", en: "Pause" },
  reset: { tr: "Sıfırla", en: "Reset" },
  lap: { tr: "Tur", en: "Lap" },
  done: { tr: "Süre doldu", en: "Time's up" },
  min: { tr: "dk", en: "min" },
  sec: { tr: "sn", en: "sec" },
} satisfies Record<string, L>;

const p2 = (n: number) => String(n).padStart(2, "0");
const today = () => new Date().toISOString().slice(0, 10);
const nowHM = () => {
  const d = new Date();
  return `${p2(d.getHours())}:${p2(d.getMinutes())}`;
};

/** Rings due alarms from anywhere in the OS (mounted once by the shell). */
export function AlarmWatcher() {
  const { toast, lang } = useOS();
  const alarms = useAlarms();
  const tick = useTick(15_000);
  useEffect(() => {
    const hm = nowHM();
    const due = alarms.filter((a) => a.on && a.time === hm && a.fired !== today());
    if (!due.length) return;
    saveAlarms(alarms.map((a) => (due.includes(a) ? { ...a, fired: today() } : a)));
    for (const a of due) {
      sound.ding();
      toast({ title: `${pick(lang, S.alarm)} · ${a.time}`, body: a.label, color: "#a20025", icon: "alarms" });
      if (typeof Notification !== "undefined" && Notification.permission === "granted")
        new Notification(a.label, { body: a.time });
    }
  }, [tick, alarms, toast, lang]);
  return null;
}

type Tab = "alarm" | "timer" | "stopwatch";

export function AlarmsApp() {
  const { lang } = useOS();
  const [tab, setTab] = useState<Tab>("alarm");
  const l = (v: L) => pick(lang, v);
  return (
    <div className="mx-page al">
      <header className="page-head">
        <BackButton />
        <h1>{l(S.title)}</h1>
      </header>
      <nav className="mx-tabs" role="tablist">
        {(["alarm", "timer", "stopwatch"] as Tab[]).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            className={tab === t ? "on" : ""}
            onClick={() => setTab(t)}
          >
            {l(S[t])}
          </button>
        ))}
      </nav>
      <div className="mx-body">
        {tab === "alarm" && <AlarmList />}
        {tab === "timer" && <Timer />}
        {tab === "stopwatch" && <Stopwatch />}
      </div>
    </div>
  );
}

function AlarmList() {
  const { lang } = useOS();
  const l = (v: L) => pick(lang, v);
  const alarms = useAlarms();
  const [time, setTime] = useState("07:30");
  const [label, setLabel] = useState("");

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const a: Alarm = { id: Date.now().toString(36), time, label: label.trim() || l(S.defaultLabel), on: true };
    saveAlarms([...alarms, a].sort((x, y) => x.time.localeCompare(y.time)));
    setLabel("");
    sound.tap();
    // Ask once, so alarms can also notify while another tab is in front.
    if (typeof Notification !== "undefined" && Notification.permission === "default")
      Notification.requestPermission().catch(() => {});
  };

  return (
    <div className="al-list">
      <form className="al-add" onSubmit={add}>
        <input
          className="w8-input al-time-input"
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          required
        />
        <input
          className="w8-input"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder={l(S.label)}
          maxLength={40}
        />
        <button className="btn primary" type="submit">
          {l(S.add)}
        </button>
      </form>
      {alarms.length === 0 && <p className="dim">{l(S.none)}</p>}
      <ul className="al-items">
        {alarms.map((a) => (
          <li key={a.id} className={a.on ? "on" : ""}>
            <span className="al-time">{a.time}</span>
            <span className="al-label">{a.label}</span>
            <label className="al-switch">
              <input
                type="checkbox"
                checked={a.on}
                onChange={() =>
                  saveAlarms(alarms.map((x) => (x.id === a.id ? { ...x, on: !x.on, fired: undefined } : x)))
                }
              />
              <i />
            </label>
            <button
              className="al-del"
              aria-label={l(S.remove)}
              onClick={() => saveAlarms(alarms.filter((x) => x.id !== a.id))}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A big round dial: the ring empties as the time runs out (timer) or loops each minute (stopwatch). */
function Dial({ frac, children }: { frac: number; children: React.ReactNode }) {
  const r = 120;
  const c = 2 * Math.PI * r;
  return (
    <div className="al-dial">
      <svg viewBox="0 0 280 280">
        <circle cx="140" cy="140" r={r} className="al-dial-bg" />
        <circle
          cx="140"
          cy="140"
          r={r}
          className="al-dial-fg"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.min(1, Math.max(0, frac)))}
          transform="rotate(-90 140 140)"
        />
      </svg>
      <div className="al-dial-text">{children}</div>
    </div>
  );
}

const fmt = (ms: number, cs = false) => {
  const s = Math.floor(ms / 1000);
  const base = `${s >= 3600 ? `${Math.floor(s / 3600)}:` : ""}${p2(Math.floor((s % 3600) / 60))}:${p2(s % 60)}`;
  return cs ? `${base}.${p2(Math.floor((ms % 1000) / 10))}` : base;
};

/** requestAnimationFrame clock while `on`. */
function useFrame(on: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!on) return;
    let id = 0;
    const loop = () => {
      setNow(Date.now());
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [on]);
  return now;
}

function Timer() {
  const { lang, toast } = useOS();
  const l = (v: L) => pick(lang, v);
  const [min, setMin] = useState(5);
  const [sec, setSec] = useState(0);
  const total = (min * 60 + sec) * 1000;
  // Running: ends at `end`. Paused: `left` ms remain.
  const [end, setEnd] = useState<number | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const now = useFrame(end !== null);
  const remaining = end !== null ? Math.max(0, end - now) : (left ?? total);
  // Ring when the countdown runs out (a timeout, so it fires even if frames are throttled in a background tab).
  const title = pick(lang, S.timer);
  const body = pick(lang, S.done);
  useEffect(() => {
    if (end === null) return;
    const id = window.setTimeout(
      () => {
        sound.ding();
        toast({ title, body, color: "#a20025", icon: "alarms" });
        setEnd(null);
        setLeft(null);
      },
      Math.max(0, end - Date.now()),
    );
    return () => clearTimeout(id);
  }, [end, toast, title, body]);

  const start = () => {
    setEnd(Date.now() + (left ?? total));
    setLeft(null);
  };
  const pause = () => {
    setLeft(remaining);
    setEnd(null);
  };
  const reset = () => {
    setEnd(null);
    setLeft(null);
  };
  const idle = end === null && left === null;

  return (
    <div className="al-clock">
      <Dial frac={total ? remaining / total : 0}>
        <span className="al-big">{fmt(remaining)}</span>
      </Dial>
      {idle && (
        <div className="al-set">
          <label>
            <input
              className="w8-input"
              type="number"
              min={0}
              max={600}
              value={min}
              onChange={(e) => setMin(Math.max(0, Math.min(600, Number(e.target.value) || 0)))}
            />
            {l(S.min)}
          </label>
          <label>
            <input
              className="w8-input"
              type="number"
              min={0}
              max={59}
              value={sec}
              onChange={(e) => setSec(Math.max(0, Math.min(59, Number(e.target.value) || 0)))}
            />
            {l(S.sec)}
          </label>
        </div>
      )}
      <div className="al-btns">
        {end === null ? (
          <button className="btn primary" onClick={start} disabled={!total}>
            {l(S.start)}
          </button>
        ) : (
          <button className="btn primary" onClick={pause}>
            {l(S.pause)}
          </button>
        )}
        <button className="btn" onClick={reset} disabled={idle}>
          {l(S.reset)}
        </button>
      </div>
    </div>
  );
}

function Stopwatch() {
  const { lang } = useOS();
  const l = (v: L) => pick(lang, v);
  // Elapsed = acc + (now - since) while running.
  const [since, setSince] = useState<number | null>(null);
  const [acc, setAcc] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);
  const now = useFrame(since !== null);
  const elapsed = acc + (since !== null ? now - since : 0);

  return (
    <div className="al-clock">
      <Dial frac={(elapsed % 60_000) / 60_000}>
        <span className="al-big">{fmt(elapsed, true)}</span>
      </Dial>
      <div className="al-btns">
        {since === null ? (
          <button className="btn primary" onClick={() => setSince(Date.now())}>
            {l(S.start)}
          </button>
        ) : (
          <button
            className="btn primary"
            onClick={() => {
              setAcc(elapsed);
              setSince(null);
            }}
          >
            {l(S.pause)}
          </button>
        )}
        <button className="btn" onClick={() => setLaps([elapsed, ...laps])} disabled={since === null}>
          <Icon name="alarms" size={14} /> {l(S.lap)}
        </button>
        <button
          className="btn"
          onClick={() => {
            setSince(null);
            setAcc(0);
            setLaps([]);
          }}
          disabled={!elapsed}
        >
          {l(S.reset)}
        </button>
      </div>
      {laps.length > 0 && (
        <ol className="al-laps">
          {laps.map((t, i) => (
            <li key={laps.length - i}>
              <span>
                {l(S.lap)} {laps.length - i}
              </span>
              <span>{fmt(t - (laps[i + 1] ?? 0), true)}</span>
              <strong>{fmt(t, true)}</strong>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
