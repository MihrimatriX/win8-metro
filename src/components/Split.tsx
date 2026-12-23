"use client";
/** Two Store apps side by side, like Windows 8.1: the snapped app's half and the divider you drag to share the screen. */
import { useRef, useState, type ReactNode } from "react";
import { SideOS, useOS, type AppView } from "@/lib/os";
import { AppHost } from "./AppHost";

/** Width of the divider bar, also in globals.css. */
const BAR = 20;
/** A side dropped narrower than this closes. */
const MIN = 0.22;

/** Where the two halves are, as CSS offsets. `size` is the snapped side's share of the screen. */
export function halves(snap: { side: "left" | "right"; size: number }) {
  const cut = `calc(${(snap.side === "left" ? snap.size : 1 - snap.size) * 100}% - ${BAR / 2}px)`;
  const left = { left: 0, width: cut };
  const right = {
    right: 0,
    width: `calc(${(snap.side === "left" ? 1 - snap.size : snap.size) * 100}% - ${BAR / 2}px)`,
  };
  return snap.side === "left" ? { snapped: left, main: right, cut } : { snapped: right, main: left, cut };
}

/** The main app's box: the whole screen, or what the snapped app leaves. */
export function MainHalf({ children }: { children: ReactNode }) {
  const { snap, view } = useOS();
  const split = snap && view.kind === "app";
  return (
    <div className={`half ${split ? "split" : ""}`} style={split ? halves(snap).main : undefined}>
      {children}
    </div>
  );
}

export function SnappedHalf() {
  const { snap, setSnap, unsnapMain, view, t } = useOS();
  const [dragging, setDragging] = useState(false);
  const moved = useRef(false);
  if (!snap) return null;
  const box = halves(snap);
  // Start and the Apps view take the whole screen; the pair is still there when you come back.
  const hidden = view.kind !== "app";
  const share = (x: number) => {
    const s = x / window.innerWidth;
    return snap.side === "left" ? s : 1 - s;
  };
  return (
    <>
      <div className="half split" style={box.snapped} hidden={hidden}>
        <SideOS key={snap.view.app}>
          <Side />
        </SideOS>
      </div>
      <div
        className={`divider ${dragging ? "on" : ""}`}
        style={{ left: box.cut }}
        hidden={hidden}
        role="separator"
        aria-orientation="vertical"
        aria-label={t("snap.divider")}
        aria-valuenow={Math.round(snap.size * 100)}
        tabIndex={0}
        onKeyDown={(e) => {
          const step = e.key === "ArrowLeft" ? -0.05 : e.key === "ArrowRight" ? 0.05 : 0;
          if (!step) return;
          e.preventDefault();
          const size = snap.size + (snap.side === "left" ? step : -step);
          setSnap({ ...snap, size: Math.min(0.7, Math.max(0.3, size)) });
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          moved.current = false;
          setDragging(true);
        }}
        onPointerMove={(e) => {
          if (!dragging) return;
          moved.current = true;
          setSnap({ ...snap, size: Math.min(0.98, Math.max(0.02, share(e.clientX))) });
        }}
        onPointerUp={() => {
          setDragging(false);
          if (!moved.current) return;
          if (snap.size < MIN) setSnap(null);
          else if (snap.size > 1 - MIN) unsnapMain();
          else
            setSnap({
              ...snap,
              size: Math.abs(snap.size - 0.5) < 0.04 ? 0.5 : Math.min(0.7, Math.max(0.3, snap.size)),
            });
        }}
        onDoubleClick={() => setSnap({ ...snap, size: 0.5 })}
      >
        <i />
        <i />
        <i />
      </div>
    </>
  );
}

/** Inside SideOS, `view` is the snapped app's own page. */
function Side() {
  const { view } = useOS();
  return view.kind === "app" ? <AppHost view={view as AppView} /> : null;
}
