"use client";
/** The six quick settings at the foot of the Settings charm, and the screen-brightness layer they control. */
import { useEffect, useState, type ReactNode } from "react";
import { useOS } from "@/lib/os";
import { sound } from "@/lib/sound";
import { Icon } from "./Icons";

/** The system volume, kept in step with the taskbar's speaker flyout. */
export function useVolume() {
  const [vol, setVol] = useState(() => ({ level: sound.volume, muted: sound.muted }));
  useEffect(() => {
    const sync = () => setVol({ level: sound.volume, muted: sound.muted });
    sync();
    sound.onVolume.add(sync);
    return () => {
      sound.onVolume.delete(sync);
    };
  }, []);
  return vol;
}

/** A black sheet over the whole screen: the darker it is, the "dimmer" the display. */
export function Brightness() {
  const { brightness } = useOS();
  if (brightness >= 100) return null;
  return <div className="brightness" style={{ opacity: ((100 - brightness) / 100) * 0.85 }} aria-hidden="true" />;
}

type Fly = null | "volume" | "brightness" | "quiet" | "power" | "keyboard";
const HOUR = 3_600_000;

export function QuickSettings() {
  const { t, lang, setPref, brightness, quietUntil, power, setCharm } = useOS();
  const [fly, setFly] = useState<Fly>(null);
  const [now] = useState(() => Date.now());
  const vol = useVolume();
  const silent = vol.muted || vol.level === 0;
  const quiet = quietUntil > now;
  const online = typeof navigator === "undefined" || navigator.onLine;
  const toggle = (f: Fly) => setFly((x) => (x === f ? null : f));

  const slider = (value: number, min: number, onChange: (v: number) => void, label: string, foot: ReactNode) => (
    <div className="quick-slider">
      <span>{value}</span>
      <input
        type="range"
        min={min}
        max={100}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
      />
      {foot}
    </div>
  );
  const menu = (items: [string, () => void, boolean?][]) => (
    <div className="flyout">
      {items.map(([label, fn, on]) => (
        <button
          key={label}
          className={on ? "on" : undefined}
          onClick={() => {
            setFly(null);
            fn();
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
  const hide = (hours: number) => () => setPref("quietUntil", hours ? Date.now() + hours * HOUR : 0);

  return (
    <div className="quick-grid">
      {fly && <div className="quick-scrim" onClick={() => setFly(null)} />}
      <button className="quick" onClick={() => setCharm("network")}>
        <Icon name="wifi" size={34} />
        <span>{t(online ? "settings.network" : "settings.offline")}</span>
      </button>
      <div className="quick-wrap">
        <button className="quick" onClick={() => toggle("volume")} aria-label={t("settings.volume")}>
          <Icon name={silent ? "mute" : "volume"} size={34} />
          <span>{silent ? t("settings.volume") : Math.round(vol.level * 100)}</span>
        </button>
        {fly === "volume" &&
          slider(
            Math.round(vol.level * 100),
            0,
            (v) => sound.setVolume(v / 100, false),
            t("settings.volume"),
            <button onClick={() => sound.setVolume(vol.level, !vol.muted)} aria-label={t("settings.volume")}>
              <Icon name={silent ? "mute" : "volume"} size={20} />
            </button>,
          )}
      </div>
      <div className="quick-wrap">
        <button className="quick" onClick={() => toggle("brightness")}>
          <Icon name="brightness" size={34} />
          <span>{t("settings.brightness")}</span>
        </button>
        {fly === "brightness" &&
          slider(
            brightness,
            20,
            (v) => setPref("brightness", v),
            t("settings.brightness"),
            <Icon name="brightness" size={20} />,
          )}
      </div>
      <div className="quick-wrap">
        <button className={`quick ${quiet ? "off" : ""}`} onClick={() => toggle("quiet")}>
          <Icon name="bell" size={34} />
          <span>{t("settings.notifications")}</span>
        </button>
        {fly === "quiet" &&
          menu([
            ...(quiet ? [[t("quiet.off"), hide(0)] as [string, () => void]] : []),
            [t("quiet.8"), hide(8)],
            [t("quiet.3"), hide(3)],
            [t("quiet.1"), hide(1)],
          ])}
      </div>
      <div className="quick-wrap">
        <button className="quick" onClick={() => toggle("power")}>
          <Icon name="power" size={34} />
          <span>{t("settings.power")}</span>
        </button>
        {fly === "power" &&
          menu([
            [t("power.sleep"), () => power("sleep")],
            [t("power.off"), () => power("shutdown")],
            [t("power.restart"), () => power("restart")],
          ])}
      </div>
      <div className="quick-wrap right">
        <button className="quick" onClick={() => toggle("keyboard")}>
          <span className="quick-lang">{lang === "tr" ? "TUR" : "ENG"}</span>
          <span>{t("settings.keyboard")}</span>
        </button>
        {fly === "keyboard" &&
          menu([
            ["TUR  Türkçe Q", () => setPref("lang", "tr"), lang === "tr"],
            ["ENG  US", () => setPref("lang", "en"), lang === "en"],
          ])}
      </div>
    </div>
  );
}
