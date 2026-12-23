"use client";
/**
 * The Windows 8 app launch: the tile you press turns over and grows until it fills the screen, landing on the app's
 * splash screen. Start asks for it with flyTile(); the overlay lives outside Start so it survives the switch.
 */
import { useEffect, useRef, useState } from "react";
import type { AppId } from "@/lib/model";
import { AppIcon } from "./icons/AppIcon";

const EVENT = "metro:launch";
export const FLIGHT = 420;

type Flight = { rect: DOMRect; color: string; app: AppId };

let landedAt = 0;
/** True right after a flight: the splash screen is already in place and must not fade in again. */
export const justLanded = () => Date.now() - landedAt < 400;

export function flyTile(flight: Flight) {
  landedAt = Date.now() + FLIGHT;
  window.dispatchEvent(new CustomEvent<Flight>(EVENT, { detail: flight }));
}

export function LaunchFx() {
  const [flight, setFlight] = useState<Flight | null>(null);
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const on = (e: Event) => setFlight((e as CustomEvent<Flight>).detail);
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);

  useEffect(() => {
    const node = el.current;
    if (!flight || !node) return;
    const { rect } = flight;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dx = rect.left + rect.width / 2 - w / 2;
    const dy = rect.top + rect.height / 2 - h / 2;
    const at = (x: number, y: number, sx: number, sy: number, turn: number) =>
      `translate(${x}px, ${y}px) perspective(1800px) rotateY(${turn}deg) scale(${sx}, ${sy})`;
    const run = node.animate(
      [{ transform: at(dx, dy, rect.width / w, rect.height / h, -180) }, { transform: at(0, 0, 1, 1, 0) }],
      { duration: FLIGHT, easing: "cubic-bezier(0.3, 0.1, 0.2, 1)", fill: "both" },
    );
    // Stay a moment longer than the flight so the splash screen underneath is already painted.
    const id = window.setTimeout(() => setFlight(null), FLIGHT + 90);
    return () => {
      run.cancel();
      window.clearTimeout(id);
    };
  }, [flight]);

  if (!flight) return null;
  return (
    <div ref={el} className="launch-fx" style={{ background: flight.color }} aria-hidden="true">
      <AppIcon id={flight.app} size={150} plate />
    </div>
  );
}
