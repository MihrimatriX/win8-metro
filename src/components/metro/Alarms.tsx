"use client";
/**
 * Alarms: the Win8.1 Alarms app with its three pages: Alarm, Timer and Stopwatch. Every alarm is a dial whose outer
 * ring is the minute and inner ring the hour; the editor lets you drag both. Alarms are kept in localStorage.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useOS, useTick } from "@/lib/os";
import { pick } from "@/lib/i18n";
import type { IconName } from "@/lib/model";
import { ALARM_SOUNDS, sound, type AlarmSound } from "@/lib/sound";
import type { L, Lang } from "@/lib/types";
import { BackButton } from "../AppHost";
import { Icon } from "../Icons";
import "./apps.css";

type Alarm = {
  id: string;
  time: string;
  label: string;
  on: boolean;
  /** Weekdays it repeats on (0 = Sunday). Empty: rings once, then turns itself off. Missing (older data): every day. */
  days?: number[];
  sound?: AlarmSound;
  /** The day it last rang, so it rings once per day. */
  fired?: string;
  /** Rings again at this time (the toast's Snooze). */
  snooze?: number;
};

const KEY = "w8.alarms";
const SNOOZE_MIN = 10;
/** Windows ships with one alarm that is switched off. */
const DEFAULTS: Alarm[] = [{ id: "morning", time: "07:00", label: "", on: false, days: [] }];
const listeners = new Set<() => void>();
let cache: { raw: string | null; list: Alarm[] } = { raw: null, list: DEFAULTS };

function readAlarms(): Alarm[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    /* storage blocked */
  }
  if (raw !== cache.raw) {
    try {
      cache = { raw, list: raw ? (JSON.parse(raw) as Alarm[]) : DEFAULTS };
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
  morning: { tr: "Günaydın", en: "Good morning" },
  fresh: { tr: "Yeni alarm", en: "New alarm" },
  add: { tr: "Yeni", en: "New" },
  save: { tr: "Kaydet", en: "Save" },
  remove: { tr: "Sil", en: "Delete" },
  time: { tr: "Saat", en: "Time" },
  hour: { tr: "Saat halkası", en: "Hour ring" },
  minute: { tr: "Dakika halkası", en: "Minute ring" },
  label: { tr: "Ad", en: "Name" },
  repeat: { tr: "Yinele", en: "Repeats" },
  once: { tr: "Yalnızca bir kez", en: "Only once" },
  daily: { tr: "Her gün", en: "Every day" },
  weekdays: { tr: "Hafta içi", en: "Weekdays" },
  sound: { tr: "Ses", en: "Sound" },
  on: { tr: "Alarm açık", en: "Alarm on" },
  off: { tr: "Kapalı", en: "Off" },
  snooze: { tr: "Ertele", en: "Snooze" },
  dismiss: { tr: "Kapat", en: "Dismiss" },
  none: { tr: "Alarm eklemek için + düğmesine bas.", en: "Press + to add an alarm." },
  note: {
    tr: "Alarmlar yalnızca bu sekme açıkken çalar.",
    en: "Alarms only ring while this tab is open.",
  },
  start: { tr: "Başlat", en: "Start" },
  pause: { tr: "Duraklat", en: "Pause" },
  reset: { tr: "Sıfırla", en: "Reset" },
  lap: { tr: "Tur", en: "Lap" },
  done: { tr: "Süre doldu", en: "Time's up" },
  min: { tr: "dk", en: "min" },
  sec: { tr: "sn", en: "sec" },
} satisfies Record<string, L>;

const p2 = (n: number) => String(n).padStart(2, "0");
const today = (d = new Date()) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const nowHM = (d = new Date()) => `${p2(d.getHours())}:${p2(d.getMinutes())}`;

/** When the alarm rings next, counted from now. */
function nextRing(a: Alarm, now = new Date()): Date {
  const [h, m] = a.time.split(":").map(Number);
  for (let i = 0; i < 8; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, h, m);
    if (d > now && (!a.days?.length || a.days.includes(d.getDay()))) return d;
  }
  return now;
}

/** "in 8 hours, 20 minutes" */
function until(a: Alarm, tr: boolean) {
  const min = Math.max(1, Math.ceil((nextRing(a).getTime() - Date.now()) / 60_000));
  const [d, h, m] = [Math.floor(min / 1440), Math.floor((min % 1440) / 60), min % 60];
  const part = (n: number, one: string, many: string) => (n ? `${n} ${n === 1 ? one : many}` : "");
  const parts = tr
    ? [part(d, "gün", "gün"), part(h, "saat", "saat"), part(d ? 0 : m, "dakika", "dakika")]
    : [part(d, "day", "days"), part(h, "hour", "hours"), part(d ? 0 : m, "minute", "minutes")];
  const text = parts.filter(Boolean).join(tr ? " " : ", ");
  return tr ? `${text} sonra` : `in ${text}`;
}

/** Weekdays in the order of the user's calendar: Monday first in Turkish, Sunday first in English. */
const weekOrder = (tr: boolean) => (tr ? [1, 2, 3, 4, 5, 6, 0] : [0, 1, 2, 3, 4, 5, 6]);
const dayName = (day: number, tr: boolean, width: "short" | "long") =>
  new Date(2023, 0, 1 + day).toLocaleDateString(tr ? "tr-TR" : "en-US", { weekday: width });

function repeatText(days: number[] | undefined, lang: Lang) {
  const tr = lang === "tr";
  if (!days || days.length === 7) return pick(lang, S.daily);
  if (!days.length) return pick(lang, S.once);
  if (days.length === 5 && !days.includes(0) && !days.includes(6)) return pick(lang, S.weekdays);
  return weekOrder(tr)
    .filter((d) => days.includes(d))
    .map((d) => dayName(d, tr, "short"))
    .join(", ");
}

const alarmName = (a: Alarm, lang: Lang) => a.label || pick(lang, a.id === "morning" ? S.morning : S.alarm);

/** Rings due alarms from anywhere in the OS (mounted once by the shell). */
export function AlarmWatcher() {
  const { toast, lang } = useOS();
  const alarms = useAlarms();
  const tick = useTick(5_000);
  useEffect(() => {
    const now = new Date();
    // Read the list fresh: the effect can run twice for one render, and an alarm must ring only once.
    const list = readAlarms();
    const due = list.filter((a) =>
      a.snooze
        ? now.getTime() >= a.snooze
        : a.on && a.time === nowHM(now) && a.fired !== today(now) && (!a.days?.length || a.days.includes(now.getDay())),
    );
    if (!due.length) return;
    saveAlarms(
      list.map((a) =>
        due.includes(a) ? { ...a, fired: today(now), snooze: undefined, on: a.days?.length === 0 ? false : a.on } : a,
      ),
    );
    for (const a of due) {
      const stop = sound.alarm(a.sound);
      const name = alarmName(a, lang);
      toast({
        title: name,
        body: `${pick(lang, S.alarm)} · ${a.time}`,
        color: "#a20025",
        icon: "alarms",
        stay: 60_000,
        onClose: stop,
        buttons: [
          {
            label: `${pick(lang, S.snooze)} (${SNOOZE_MIN} ${pick(lang, S.min)})`,
            run: () =>
              saveAlarms(
                readAlarms().map((x) => (x.id === a.id ? { ...x, snooze: Date.now() + SNOOZE_MIN * 60_000 } : x)),
              ),
          },
          { label: pick(lang, S.dismiss), run: () => {} },
        ],
      });
      if (typeof Notification !== "undefined" && Notification.permission === "granted")
        new Notification(name, { body: a.time });
    }
  }, [tick, alarms, toast, lang]);
  return null;
}

type Tab = "alarm" | "timer" | "stopwatch";

export function AlarmsApp() {
  const { lang } = useOS();
  const [tab, setTab] = useState<Tab>("alarm");
  const [edit, setEdit] = useState<Alarm | null>(null);
  const alarms = useAlarms();
  const l = (v: L) => pick(lang, v);

  if (edit)
    return (
      <AlarmEditor
        alarm={edit}
        isNew={!alarms.some((a) => a.id === edit.id)}
        onChange={setEdit}
        onClose={() => setEdit(null)}
      />
    );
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
      {tab === "alarm" && (
        <div className="al-cmds">
          <Cmd icon="plus" label={l(S.add)} onClick={() => setEdit(blankAlarm())} />
        </div>
      )}
      <div className="mx-body al-body">
        {tab === "alarm" && <AlarmList onEdit={setEdit} />}
        {tab === "timer" && <Timer />}
        {tab === "stopwatch" && <Stopwatch />}
      </div>
    </div>
  );
}

const blankAlarm = (): Alarm => ({ id: Date.now().toString(36), time: "07:00", label: "", on: true, days: [] });

/** A round command with its name under it, top right like in the original app. */
function Cmd({ icon, label, onClick }: { icon: IconName; label: string; onClick: () => void }) {
  return (
    <button className="al-cmd" onClick={onClick}>
      <span className="circle-btn">
        <Icon name={icon} size={18} />
      </span>
      {label}
    </button>
  );
}

const MIN_R = 134;
const HOUR_R = 112;

/** The dial of an alarm. With `onSet` the rings can be dragged (or moved with the arrow keys). */
function AlarmFace({ time, on, onSet }: { time: string; on: boolean; onSet?: (time: string) => void }) {
  const { lang } = useOS();
  const [h, m] = time.split(":").map(Number);
  const ring = useRef<"hour" | "minute" | null>(null);
  const put = (hh: number, mm: number) => onSet?.(`${p2((hh + 24) % 24)}:${p2((mm + 60) % 60)}`);

  const drag = (e: React.PointerEvent<SVGSVGElement>, first = false) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 300 - 150;
    const y = ((e.clientY - box.top) / box.height) * 300 - 150;
    if (first) {
      const r = Math.hypot(x, y);
      if (r < HOUR_R - 16) return;
      ring.current = r > (MIN_R + HOUR_R) / 2 ? "minute" : "hour";
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (!ring.current) return;
    const turn = (Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1;
    if (ring.current === "minute") return put(h, Math.round(turn * 60) % 60);
    // The ring shows 12 hours: of the two hours at this spot take the nearer one, so passing 12 flips AM and PM.
    const near = Math.round(turn * 12) % 12;
    const gap = (v: number) => Math.min(Math.abs(v - h), 24 - Math.abs(v - h));
    put(gap(near) <= gap(near + 12) ? near : near + 12, m);
  };

  const arc = (r: number, frac: number, cls: string) => (
    <>
      <circle cx="150" cy="150" r={r} className={`${cls} al-ring`} />
      <circle
        cx="150"
        cy="150"
        r={r}
        className={`${cls} al-arc`}
        pathLength={1}
        strokeDasharray={`${frac} 1`}
        transform="rotate(-90 150 150)"
      />
    </>
  );
  const knob = (which: "hour" | "minute") => {
    const [r, frac] = which === "hour" ? [HOUR_R, (h % 12) / 12] : [MIN_R, m / 60];
    const at = { cx: 150 + r * Math.sin(frac * 2 * Math.PI), cy: 150 - r * Math.cos(frac * 2 * Math.PI) };
    if (!onSet) return <circle {...at} r={6} className="al-knob" />;
    return (
      <circle
        {...at}
        r={11}
        className="al-knob"
        role="slider"
        tabIndex={0}
        aria-label={pick(lang, S[which])}
        aria-valuemin={0}
        aria-valuemax={which === "hour" ? 23 : 59}
        aria-valuenow={which === "hour" ? h : m}
        onKeyDown={(e) => {
          const step = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
          if (!step) return;
          e.preventDefault();
          if (which === "hour") put(h + step, m);
          else put(h, m + step);
        }}
      />
    );
  };

  return (
    <svg
      viewBox="0 0 300 300"
      className={`al-face ${on ? "on" : ""} ${onSet ? "set" : ""}`}
      onPointerDown={onSet && ((e) => drag(e, true))}
      onPointerMove={onSet && ((e) => drag(e))}
      onPointerUp={onSet && (() => (ring.current = null))}
      onPointerCancel={onSet && (() => (ring.current = null))}
    >
      {arc(MIN_R, m / 60, "al-min")}
      {arc(HOUR_R, (h % 12) / 12, "al-hour")}
      <text x="150" y="160" textAnchor="middle" className="al-face-time">
        {time}
      </text>
      {knob("hour")}
      {knob("minute")}
    </svg>
  );
}

function AlarmList({ onEdit }: { onEdit: (a: Alarm) => void }) {
  const { lang } = useOS();
  const l = (v: L) => pick(lang, v);
  const alarms = useAlarms();
  useTick(15_000); // keeps "in 8 hours" current

  const toggle = (a: Alarm) => {
    askToNotify(!a.on);
    sound.tap();
    saveAlarms(alarms.map((x) => (x.id === a.id ? { ...x, on: !x.on, fired: undefined, snooze: undefined } : x)));
  };

  return (
    <>
      {alarms.length === 0 && <p className="lead">{l(S.none)}</p>}
      <ul className="al-items">
        {alarms.map((a) => (
          <li key={a.id} className={a.on ? "on" : ""}>
            <button className="al-open" onClick={() => onEdit(a)} aria-label={`${alarmName(a, lang)}, ${a.time}`}>
              <AlarmFace time={a.time} on={a.on} />
            </button>
            <button
              className="al-bell"
              role="switch"
              aria-checked={a.on}
              aria-label={l(S.on)}
              title={l(a.on ? S.on : S.off)}
              onClick={() => toggle(a)}
            >
              <Icon name="bell" size={26} />
            </button>
            <strong>{alarmName(a, lang)}</strong>
            <span>{repeatText(a.days, lang)}</span>
            <small>{a.on ? until(a, lang === "tr") : l(S.off)}</small>
          </li>
        ))}
      </ul>
      <p className="dim small">{l(S.note)}</p>
    </>
  );
}

/** Ask once, so alarms can also notify while another tab is in front. */
function askToNotify(on: boolean) {
  if (on && typeof Notification !== "undefined" && Notification.permission === "default")
    Notification.requestPermission().catch(() => {});
}

function AlarmEditor({
  alarm,
  isNew,
  onChange,
  onClose,
}: {
  alarm: Alarm;
  isNew: boolean;
  onChange: (a: Alarm) => void;
  onClose: () => void;
}) {
  const { lang } = useOS();
  const tr = lang === "tr";
  const l = (v: L) => pick(lang, v);
  const set = (patch: Partial<Alarm>) => onChange({ ...alarm, ...patch });
  const days = alarm.days ?? weekOrder(tr);
  const preview = useRef<() => void>(undefined);
  useEffect(() => () => preview.current?.(), []);

  const save = () => {
    // Editing an alarm arms it again: it may ring today even if it already did at its old time.
    const next: Alarm = { ...alarm, label: alarm.label.trim(), on: true, fired: undefined, snooze: undefined };
    saveAlarms([...readAlarms().filter((a) => a.id !== alarm.id), next].sort((a, b) => a.time.localeCompare(b.time)));
    askToNotify(true);
    onClose();
  };

  return (
    <div className="mx-page al">
      <header className="page-head">
        <BackButton onClick={onClose} />
        <h1>{isNew ? l(S.fresh) : alarmName(alarm, lang)}</h1>
      </header>
      <div className="al-cmds">
        <Cmd icon="save" label={l(S.save)} onClick={save} />
        {!isNew && (
          <Cmd
            icon="trash"
            label={l(S.remove)}
            onClick={() => {
              saveAlarms(readAlarms().filter((a) => a.id !== alarm.id));
              onClose();
            }}
          />
        )}
      </div>
      <div className="mx-body al-edit">
        <div className="al-edit-dial">
          <AlarmFace time={alarm.time} on onSet={(time) => set({ time })} />
          <p>{until({ ...alarm, days }, tr)}</p>
        </div>
        <div className="al-form">
          <label>
            {l(S.label)}
            <input
              className="mx-input"
              value={alarm.label}
              placeholder={alarmName({ ...alarm, label: "" }, lang)}
              maxLength={40}
              onChange={(e) => set({ label: e.target.value })}
            />
          </label>
          <label>
            {l(S.time)}
            <input
              className="mx-input"
              type="time"
              value={alarm.time}
              onChange={(e) => e.target.value && set({ time: e.target.value })}
            />
          </label>
          <fieldset>
            <legend>{l(S.repeat)}</legend>
            {weekOrder(tr).map((d) => (
              <label key={d} className="al-day">
                <input
                  type="checkbox"
                  checked={days.includes(d)}
                  onChange={(e) => set({ days: e.target.checked ? [...days, d] : days.filter((x) => x !== d) })}
                />
                {dayName(d, tr, "long")}
              </label>
            ))}
          </fieldset>
          <label>
            {l(S.sound)}
            <span className="al-sound">
              <select
                className="mx-input"
                value={alarm.sound ?? "chimes"}
                onChange={(e) => {
                  const kind = e.target.value as AlarmSound;
                  set({ sound: kind });
                  preview.current?.();
                  preview.current = sound.alarm(kind, 1);
                }}
              >
                {ALARM_SOUNDS.map((x) => (
                  <option key={x.id} value={x.id}>
                    {l(x.name)}
                  </option>
                ))}
              </select>
            </span>
          </label>
        </div>
      </div>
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
  const dismiss = pick(lang, S.dismiss);
  useEffect(() => {
    if (end === null) return;
    const id = window.setTimeout(
      () => {
        toast({
          title,
          body,
          color: "#a20025",
          icon: "alarms",
          stay: 30_000,
          onClose: sound.alarm("xylophone"),
          buttons: [{ label: dismiss, run: () => {} }],
        });
        setEnd(null);
        setLeft(null);
      },
      Math.max(0, end - Date.now()),
    );
    return () => clearTimeout(id);
  }, [end, toast, title, body, dismiss]);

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
