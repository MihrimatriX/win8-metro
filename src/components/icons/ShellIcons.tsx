"use client";
/**
 * Colorful desktop (Win32) icons in the Windows 8 style: folders, drives, programs and file types.
 * All original SVG drawings on a 48×48 canvas, in the Windows 7/8 manner: soft vertical gradients,
 * a crisp 1px darker outline (drawn inside the shape, so edges on the 3-unit grid stay sharp at 16px),
 * a light top highlight. Busy icons draw a simplified version at 16–20px.
 * Gradient/clip ids are made unique per instance with useId.
 */
import { useId, type ReactNode } from "react";
import type { ShellIconName } from "@/lib/model";
import { WIN_PANES } from "./logos";

/** Drawing context handed to every drawer. */
type Ctx = {
  /** Unique id for a gradient or clip path in this icon instance. */
  id: (k: string) => string;
  /** `url(#…)` reference to that id. */
  url: (k: string) => string;
  /** Small rendering (≤ 20px): drop fine detail. */
  sm: boolean;
  /** Outline width in viewBox units: one device pixel up to 48px, 1.5px above. */
  o: number;
};

type Stop = string | [number, string] | [number, string, number];

/** Linear gradient; `v` = x1 y1 x2 y2 (bounding-box fractions, or user units when `user`). */
function lg(c: Ctx, k: string, stops: Stop[], v: [number, number, number, number] = [0, 0, 0, 1], user = false) {
  return (
    <linearGradient
      id={c.id(k)}
      x1={v[0]}
      y1={v[1]}
      x2={v[2]}
      y2={v[3]}
      gradientUnits={user ? "userSpaceOnUse" : undefined}
    >
      {stopsOf(stops)}
    </linearGradient>
  );
}

/** Radial gradient centered at (cx, cy) with radius r and focus (fx, fy), in bounding-box fractions. */
function rg(c: Ctx, k: string, stops: Stop[], cx = 0.5, cy = 0.5, r = 0.5, fx = cx, fy = cy) {
  return (
    <radialGradient id={c.id(k)} cx={cx} cy={cy} r={r} fx={fx} fy={fy}>
      {stopsOf(stops)}
    </radialGradient>
  );
}

function stopsOf(stops: Stop[]) {
  return stops.map((s, i) => {
    const [off, col, op] = typeof s === "string" ? [stops.length === 1 ? 0 : i / (stops.length - 1), s, undefined] : s;
    return <stop key={i} offset={off} stopColor={col} stopOpacity={op} />;
  });
}

/** A filled shape with its outline drawn on the inside (clipped double-width stroke). */
function sh(c: Ctx, k: string, d: string, fill: string, stroke: string, w = c.o) {
  return (
    <>
      <clipPath id={c.id(k)}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={fill} />
      <path d={d} fill="none" stroke={stroke} strokeWidth={w * 2} clipPath={c.url(k)} />
    </>
  );
}

/** Rounded-rectangle path. */
function rr(x: number, y: number, w: number, h: number, r = 0) {
  if (!r) return `M${x} ${y}h${w}v${h}h${-w}Z`;
  return `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
}

/** Circle path (so circles can use the inner-outline helper and even-odd holes). */
function cp(cx: number, cy: number, r: number) {
  return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
}

/** Ellipse path. */
function ep(cx: number, cy: number, rx: number, ry: number) {
  return `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
}

/** A one-pixel light line just inside the top edge of a shape (the glassy Win7/8 highlight). */
function hi(c: Ctx, x1: number, x2: number, y: number, color = "#fff", op = 0.8) {
  return <path d={`M${x1} ${y + c.o * 1.5}H${x2}`} stroke={color} strokeWidth={c.o} opacity={op} />;
}

/** Five-pointed star polygon points. */
function star(cx: number, cy: number, R: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r : R;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ");
}

// ───────────────────────────── shared parts ─────────────────────────────

/** A context for a part drawn scaled by `s` (own id namespace, outline kept at one pixel). */
function sub(c: Ctx, k: string, s: number): Ctx {
  return { id: (x) => c.id(k + x), url: (x) => c.url(k + x), sm: c.sm, o: c.o / s };
}

/** The Windows 8 logo (four panes in perspective) in a `s`-unit square at (x, y). */
function winLogo(x: number, y: number, s: number, fill: string) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s / 100})`}>
      {WIN_PANES.map((pts) => (
        <polygon key={pts} points={pts} fill={fill} />
      ))}
    </g>
  );
}

/** Things in a folder stand parallel to its back cover: right-hand edges sit lower. */
const LEAN = "matrix(1 0.17 0 1 17.6 0)";

/**
 * The Windows 7/8 folder: standing upright with the front cover swung open to the left. `inner` leans on the back
 * cover, partly behind the front one; without it the folder is empty, opened wider and in the middle of the box.
 */
function folder(c: Ctx, opt: { inner?: ReactNode; open?: boolean } = {}) {
  const back = c.sm
    ? "M7.5 4.5H33Q34.5 4.5 34.5 6V39L18 42V10.5Z"
    : "M7 3L31.7 6.7Q33 6.9 33 8.2V38Q33 39.2 31.9 39.5L16.5 43.5V10Z";
  const front = c.sm
    ? "M7.5 4.5L19.5 10.5V46L7.5 38Z"
    : "M6.5 3.9Q6.5 2.5 7.7 3.3L16.5 9.5Q17.3 10.1 17.3 11.2V29.3Q17.3 30.3 17.9 30.9Q18.5 31.5 18.5 32.4V37.5Q18.5 38.5 17.8 39.1Q17.1 39.7 17 40.7L16.6 45.4Q16.4 47.2 15.1 46L7.3 38.7Q6.5 38 6.5 36.9Z";
  return (
    <g transform={opt.inner ? undefined : c.sm ? "translate(-2.5 0) scale(1.22 1)" : "translate(-1.5 0) scale(1.28 1)"}>
      {!c.sm && (
        <>
          {rg(c, "fs", [
            [0, "#000", 0.28],
            [1, "#000", 0],
          ])}
          <ellipse cx={opt.inner ? 31 : 26} cy={43.5} rx={16} ry={3.6} fill={c.url("fs")} />
        </>
      )}
      {lg(
        c,
        "fb",
        [
          [0, "#d2ae4c"],
          [0.4, "#ecd07a"],
          [1, "#f8e9ae"],
        ],
        [0, 0, 1, 0.2],
      )}
      {sh(c, "fbc", back, c.url("fb"), "#c19c3c")}
      {opt.open && !c.sm && (
        <g transform={LEAN}>
          <path d="M0 7H12.5V36.5H0Z" fill="#fff" stroke="#b9bfc7" strokeWidth={c.o * 0.7} />
        </g>
      )}
      {opt.inner}
      {lg(c, "ff", [
        [0, "#fef6d2"],
        [0.45, "#f8e59f"],
        [1, "#ecc864"],
      ])}
      {sh(c, "ffc", front, c.url("ff"), "#c39d3e")}
      {!c.sm && <path d="M7.7 5V37.5" stroke="#fffdf0" strokeWidth={c.o} opacity={0.9} />}
    </g>
  );
}

/** A sheet, photo or screen leaning in a folder, `w`×`h` with its top-left corner at `y` on the fold. */
function leaning(c: Ctx, k: string, y: number, w: number, h: number, fill: string, edge: string, rest?: ReactNode) {
  return (
    <g transform={LEAN}>
      <g transform={`translate(0 ${y})`}>
        {sh(c, k, rr(0, 0, w, h, 0.8), fill, edge)}
        {rest}
      </g>
    </g>
  );
}

/** Blank page with a folded top-right corner. */
function page(c: Ctx) {
  return (
    <>
      {lg(c, "pg", ["#ffffff", "#eef0f3"])}
      {sh(c, "pgc", "M9 3H30L39 12V45H9Z", c.url("pg"), "#8c949d")}
      {lg(c, "pgf", ["#ffffff", "#d7dce2"], [1, 0, 0, 1])}
      <path d="M30 3V12H39Z" fill={c.url("pgf")} stroke="#8c949d" strokeWidth={c.o} strokeLinejoin="round" />
    </>
  );
}

/** Horizontal text lines (snapped to whole pixels when small). */
function lines(c: Ctx, x1: number, x2: number | number[], ys: number[], color: string, w = 1.5) {
  return ys.map((y, i) => {
    const xe = Array.isArray(x2) ? x2[i % x2.length] : x2;
    return <path key={i} d={`M${x1} ${y}H${xe}`} stroke={color} strokeWidth={c.sm ? c.o : w} />;
  });
}

/** Flat monitor with a glossy screen: bezel 3..45 × 6..36, screen 6..42 × 9..33, silver stand. */
function monitor(c: Ctx, screen: ReactNode, glare = true) {
  return (
    <>
      {lg(c, "mn", ["#d5dadf", "#8b939b"])}
      <path d="M20 35H28L29 40H19Z" fill={c.url("mn")} />
      {lg(c, "mb", ["#f3f5f7", "#b2b9c0"])}
      {sh(c, "mbc", c.sm ? rr(12, 39, 24, 4.5, 1.5) : rr(12.5, 39, 23, 5, 2.5), c.url("mb"), "#6f7780")}
      {lg(c, "mz", ["#4b525a", "#1b1f23"])}
      {sh(c, "mzc", rr(3, 6, 42, 30, 1.5), c.url("mz"), "#0d0f11")}
      <clipPath id={c.id("ms")}>
        <rect x={6} y={9} width={36} height={24} />
      </clipPath>
      <g clipPath={c.url("ms")}>
        {screen}
        {glare && <path d="M6 9H33L19 33H6Z" fill="#fff" opacity={0.13} />}
      </g>
    </>
  );
}

/** The standard blue Windows screen. */
function blueScreen(c: Ctx) {
  return (
    <>
      {lg(c, "sc", [
        [0, "#5bc2fb"],
        [0.5, "#1e90ff"],
        [1, "#0a56bf"],
      ])}
      <rect x={6} y={9} width={36} height={24} fill={c.url("sc")} />
    </>
  );
}

/** Internet Explorer: the light blue "e" with its gold orbit passing in front. Same outline as the Start logo. */
function ieLogo(c: Ctx, k = "ie") {
  const letter =
    "M22.6 12.5A9.5 9.5 0 1 0 22.1 15.7H17A4.3 4.3 0 0 1 8.9 13.7H22.5Q22.6 13.1 22.6 12.5ZM8.9 11.1C9 8.9 10.9 7.2 13.2 7.2S17.4 8.9 17.5 11.1Z";
  const ring =
    "M1.7 16C-1.2 26 7.7 21.9 9 21.1L8.2 20.5C7.3 21 4.9 22 3.7 20.8C3 20.1 3.1 18.5 4.5 15.7C7 10.8 11.5 6 16.7 4C17.6 3.6 19.4 2.9 20.5 3.6C21.3 4.1 21.7 5 20.9 7.3L21.6 8.1C25 0 17.9 1.2 17.5 1.3C10.9 2.6 4.7 9.3 1.7 16Z";
  return (
    <g transform="translate(-0.4 0.2) scale(2)">
      {lg(
        c,
        k + "e",
        [
          [0, "#d8f6ff"],
          [0.28, "#7fdcfa"],
          [0.56, "#35b3ec"],
          [1, "#1a83cf"],
        ],
        [0, 3, 0, 22],
        true,
      )}
      <path
        d={letter}
        fillRule="evenodd"
        fill={c.url(k + "e")}
        stroke="#156fb4"
        strokeWidth={c.o * 0.4}
        strokeLinejoin="round"
      />
      {!c.sm && (
        <path
          d="M5.2 9.8C6.7 6 9.6 4.2 13.1 4.2C16.6 4.2 19.5 6 20.9 9.5C17.2 5.6 9.9 5.6 5.2 9.8Z"
          fill="#fff"
          opacity={0.5}
        />
      )}
      {lg(
        c,
        k + "r",
        [
          [0, "#fff0a0"],
          [0.4, "#ffd02e"],
          [1, "#ee9a05"],
        ],
        [18, 1, 3, 22],
        true,
      )}
      <path d={ring} fill={c.url(k + "r")} stroke="#b97a05" strokeWidth={c.o * 0.35} strokeLinejoin="round" />
    </g>
  );
}

/** A globe (oceans, two continents, meridians) of radius r. */
function globe(c: Ctx, k: string, cx: number, cy: number, r: number) {
  return (
    <>
      {rg(
        c,
        k,
        [
          [0, "#c7eeff"],
          [0.45, "#47aef2"],
          [1, "#0f56b3"],
        ],
        0.4,
        0.38,
        0.65,
        0.35,
        0.28,
      )}
      <path d={cp(cx, cy, r)} fill={c.url(k)} />
      <clipPath id={c.id(k + "c")}>
        <path d={cp(cx, cy, r)} />
      </clipPath>
      <g clipPath={c.url(k + "c")}>
        <g transform={`translate(${cx} ${cy}) scale(${r / 16})`}>
          {lg(c, k + "l", ["#9be06a", "#3d9a24"])}
          <path
            d="M-10 -12C-5 -14 -1 -11 -3 -6C-5 -3 -2 0 -4 3C-6 7 -5 11 -8 14C-10 9 -12 4 -11 0C-15 -2 -14 -8 -10 -12ZM4 -13C8 -14 13 -11 14 -6C16 -2 12 2 9 1C7 4 8 8 5 12C3 8 2 4 3 0C0 -2 1 -9 4 -13Z"
            fill={c.url(k + "l")}
          />
          {!c.sm && (
            <g fill="none" stroke="#fff" strokeWidth={0.8} opacity={0.35}>
              <ellipse cx={0} cy={0} rx={7} ry={16} />
              <path d="M0 -16V16M-16 0H16M-14 -7.5H14M-14 7.5H14" />
            </g>
          )}
        </g>
        <ellipse cx={cx - r * 0.25} cy={cy - r * 0.5} rx={r * 0.7} ry={r * 0.42} fill="#fff" opacity={0.22} />
      </g>
      <path d={cp(cx, cy, r)} fill="none" stroke="#0c4a93" strokeWidth={c.o} />
    </>
  );
}

/** A person (head and shoulders), 30·s units tall, top-center at (cx, top). */
function person(c: Ctx, k: string, cx: number, top: number, s: number, shirt: [string, string], edge: string) {
  return (
    <g transform={`translate(${cx} ${top}) scale(${s})`}>
      {lg(c, k + "s", shirt)}
      <path
        d="M-11.5 30C-11.5 21 -6.5 16.5 0 16.5C6.5 16.5 11.5 21 11.5 30Z"
        fill={c.url(k + "s")}
        stroke={edge}
        strokeWidth={c.o / s}
      />
      {lg(c, k + "h", ["#ffe2c2", "#e9b17f"])}
      <circle cx={0} cy={8.5} r={7} fill={c.url(k + "h")} stroke="#a86f45" strokeWidth={c.o / s} />
      <path
        d="M-7.2 8.2C-7.6 2.6 -3.6 1.2 0 1.2C4.3 1.2 7.7 3.4 7.2 8.6C5.6 6 2.4 5.2 -0.6 4.6C-2.6 6.2 -4.8 7.4 -7.2 8.2Z"
        fill="#6b4425"
      />
    </g>
  );
}

/** A grey silhouette (the default account picture). */
function silhouette(c: Ctx, k: string) {
  return (
    <>
      {lg(c, k, ["#a9b6c3", "#6e8093"])}
      <circle cx={24} cy={17.5} r={7.5} fill={c.url(k)} />
      <path d="M9.5 45C9.5 33 15.5 27.5 24 27.5C32.5 27.5 38.5 33 38.5 45Z" fill={c.url(k)} />
    </>
  );
}

/** An optical disc with a rainbow sheen. */
function disc(c: Ctx, k: string, cx: number, cy: number, r: number) {
  return (
    <>
      {lg(
        c,
        k,
        [
          [0, "#f4f6f9"],
          [0.25, "#cfe9ff"],
          [0.45, "#f7d5f2"],
          [0.6, "#fff2c4"],
          [0.75, "#d3f3dc"],
          [1, "#aab4bf"],
        ],
        [0, 0, 1, 1],
      )}
      <path
        d={`${cp(cx, cy, r)}${cp(cx, cy, r * 0.16)}`}
        fillRule="evenodd"
        fill={c.url(k)}
        stroke="#7f8b97"
        strokeWidth={c.o}
      />
      {!c.sm && (
        <path
          d={`${cp(cx, cy, r * 0.36)}${cp(cx, cy, r * 0.16)}`}
          fillRule="evenodd"
          fill="#e9edf1"
          stroke="#a3adb7"
          strokeWidth={c.o * 0.6}
          opacity={0.9}
        />
      )}
    </>
  );
}

/** Two beamed eighth notes. */
function notes(c: Ctx, k: string, fill: [string, string], edge: string) {
  return (
    <>
      {lg(c, k, fill)}
      <path
        d="M17 13.5L36 9V33.5A5 4 0 1 1 32.5 29.6V17.4L20.5 20.2V37.5A5 4 0 1 1 17 33.6Z"
        fill={c.url(k)}
        stroke={edge}
        strokeWidth={c.o}
        strokeLinejoin="round"
      />
    </>
  );
}

/** A film strip with two blue frames, in a 30×20 box at (x, y). */
function film(c: Ctx, k: string, x: number, y: number) {
  const holes = [];
  for (let i = 0; i < 6; i++)
    holes.push(
      <rect key={i} x={x + 2 + i * 4.8} y={y + 1.3} width={2.4} height={2} rx={0.4} fill="#d8dde2" />,
      <rect key={`b${i}`} x={x + 2 + i * 4.8} y={y + 16.7} width={2.4} height={2} rx={0.4} fill="#d8dde2" />,
    );
  return (
    <>
      <rect x={x} y={y} width={30} height={20} rx={1} fill="#25292e" stroke="#0e1012" strokeWidth={c.o} />
      {!c.sm && holes}
      {lg(c, k, ["#8fd5ff", "#1b74d1"])}
      <rect x={x + 2} y={y + 4.5} width={12} height={11} fill={c.url(k)} />
      <rect x={x + 16} y={y + 4.5} width={12} height={11} fill={c.url(k)} />
    </>
  );
}

/** A landscape picture (sky, sun, two hills) filling the given rectangle. */
function landscape(c: Ctx, k: string, x: number, y: number, w: number, h: number) {
  return (
    <>
      <clipPath id={c.id(k + "c")}>
        <rect x={x} y={y} width={w} height={h} />
      </clipPath>
      <g clipPath={c.url(k + "c")}>
        {lg(c, k + "s", ["#3c9ff0", "#bfe6ff"])}
        <rect x={x} y={y} width={w} height={h} fill={c.url(k + "s")} />
        <circle cx={x + w * 0.74} cy={y + h * 0.3} r={h * 0.14} fill="#fff4b0" />
        {lg(c, k + "g", ["#8ad44e", "#2f8a1f"])}
        <path
          d={`M${x} ${y + h * 0.62}Q${x + w * 0.3} ${y + h * 0.32} ${x + w * 0.62} ${y + h * 0.7}Q${x + w * 0.82} ${y + h * 0.5} ${x + w} ${y + h * 0.58}V${y + h}H${x}Z`}
          fill={c.url(k + "g")}
        />
        <path
          d={`M${x} ${y + h * 0.86}Q${x + w * 0.5} ${y + h * 0.66} ${x + w} ${y + h * 0.84}V${y + h}H${x}Z`}
          fill="#3e9a26"
          opacity={0.85}
        />
      </g>
    </>
  );
}

/** A hard disk seen from above at an angle: a flat silver slab with a green light. */
function driveBox(c: Ctx) {
  if (c.sm)
    return (
      <>
        {lg(c, "dt", ["#fbfcfd", "#cdd3d9"])}
        {sh(c, "dtc", "M10.5 24H37.5L45 33H3Z", c.url("dt"), "#6b737c")}
        {lg(c, "df", ["#aeb6be", "#6c747d"])}
        {sh(c, "dfc", rr(3, 33, 42, 9), c.url("df"), "#4f565e")}
        <rect x={36} y={36} width={3} height={3} fill="#5df04a" />
      </>
    );
  return (
    <g strokeLinejoin="round">
      {rg(c, "ds", [
        [0, "#000", 0.3],
        [1, "#000", 0],
      ])}
      <ellipse cx={26} cy={42.5} rx={21} ry={4} fill={c.url("ds")} />
      {lg(c, "dl", ["#c9ced4", "#7b838c"])}
      <path d="M2.5 28.5L27 35.5V44L4 36.8Q2.5 36.3 2.5 34.8Z" fill={c.url("dl")} stroke="#5a626b" strokeWidth={c.o} />
      {lg(c, "dr", ["#9da5ad", "#5f676f"])}
      <path d="M27 35.5L45.5 27V34Q45.5 35.3 44.4 35.9L27 44Z" fill={c.url("dr")} stroke="#50575f" strokeWidth={c.o} />
      {lg(c, "dt", ["#ffffff", "#c3cad1"], [0, 0, 0.6, 1])}
      <path
        d="M4 27L20.5 19.7Q21.8 19.1 23.2 19.4L44.3 25.7Q46.5 26.5 44.7 27.5L28.5 35Q27.2 35.6 25.8 35.2L4 29.2Q1.7 28.2 4 27Z"
        fill={c.url("dt")}
        stroke="#7b848d"
        strokeWidth={c.o}
      />
      <path d="M9.5 27.6L21.5 22.3L38 26.9L26.5 32.2Z" fill="#fff" opacity={0.55} />
      <path d="M6 33.5L15 36.1" stroke="#59616a" strokeWidth={1.3} />
      <ellipse cx={22.5} cy={38} rx={1.7} ry={1.3} fill="#6cf04e" stroke="#2f8a22" strokeWidth={0.6} />
    </g>
  );
}

/** Round message-box badge (info/error/question). */
function badge(c: Ctx, top: string, bottom: string, edge: string, glyph: ReactNode) {
  return (
    <>
      {lg(c, "bd", [top, bottom])}
      {sh(c, "bdc", cp(24, 24, 21), c.url("bd"), edge)}
      {!c.sm && <ellipse cx={24} cy={14} rx={15} ry={9} fill="#fff" opacity={0.18} />}
      {glyph}
    </>
  );
}

/** A small analog clock face. */
function clockFace(c: Ctx, k: string, cx: number, cy: number, r: number) {
  const ticks = [];
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const big = i % 3 === 0;
    const r1 = r * (big ? 0.68 : 0.76);
    const r2 = r * 0.86;
    if (c.sm && !big) continue;
    ticks.push(
      <path
        key={i}
        d={`M${(cx + r1 * Math.sin(a)).toFixed(2)} ${(cy - r1 * Math.cos(a)).toFixed(2)}L${(cx + r2 * Math.sin(a)).toFixed(2)} ${(cy - r2 * Math.cos(a)).toFixed(2)}`}
        stroke="#4a525b"
        strokeWidth={big ? r * 0.09 : r * 0.05}
      />,
    );
  }
  return (
    <>
      {lg(c, k + "r", ["#f4f6f8", "#8e98a3"])}
      <path d={cp(cx, cy, r)} fill={c.url(k + "r")} stroke="#56606a" strokeWidth={c.o} />
      {rg(c, k + "f", [
        [0, "#ffffff"],
        [0.8, "#f4f7fa"],
        [1, "#d5dde5"],
      ])}
      <circle cx={cx} cy={cy} r={r * 0.88} fill={c.url(k + "f")} stroke="#9aa4ae" strokeWidth={c.o * 0.6} />
      {ticks}
      <path
        d={`M${cx} ${cy}L${cx - r * 0.42} ${cy - r * 0.26}`}
        stroke="#1f2328"
        strokeWidth={r * 0.11}
        strokeLinecap="round"
      />
      <path
        d={`M${cx} ${cy}L${cx + r * 0.36} ${cy - r * 0.56}`}
        stroke="#1f2328"
        strokeWidth={r * 0.08}
        strokeLinecap="round"
      />
      {!c.sm && (
        <path
          d={`M${cx - r * 0.12} ${cy + r * 0.2}L${cx + r * 0.3} ${cy - r * 0.5}`}
          stroke="#d83b2b"
          strokeWidth={r * 0.035}
        />
      )}
      <circle cx={cx} cy={cy} r={r * 0.08} fill="#1f2328" />
    </>
  );
}

// ───────────────────────────── the icons ─────────────────────────────

const DRAW: Record<ShellIconName, (c: Ctx) => ReactNode> = {
  // ── Folders ──
  folder: (c) => folder(c),
  "folder-open": (c) => folder(c, { open: true }),
  "folder-documents": (c) =>
    folder(c, {
      inner: leaning(
        c,
        "d1",
        c.sm ? 15 : 13,
        c.sm ? 24 : 20,
        c.sm ? 24 : 27.5,
        "#fdfdff",
        "#8f9db0",
        c.sm ? (
          <path d="M6 7.5H20M6 13.5H20" stroke="#7f9fc4" strokeWidth={c.o} />
        ) : (
          <>
            {lines(c, 3.5, [10, 10, 16.5, 14, 16.5, 11], [4.5, 7.5, 12.5, 15.5, 18.5, 21.5], "#9fb1c9", 1.1)}
            <rect x={11.5} y={3.5} width={5.5} height={5.5} fill="#3f86d6" />
            <path d="M11.5 9L14 6.2L17 9Z" fill="#7fc267" />
          </>
        ),
      ),
    }),
  "folder-pictures": (c) =>
    folder(c, {
      inner: leaning(
        c,
        "pf",
        c.sm ? 18 : 17,
        c.sm ? 24 : 22,
        c.sm ? 21 : 23,
        "#fff",
        "#8f9db0",
        c.sm ? landscape(c, "pl", 3, 3, 18, 15) : landscape(c, "pl", 1.8, 1.8, 18.4, 19.4),
      ),
    }),
  "folder-music": (c) =>
    folder(c, {
      inner: (
        <>
          {lg(c, "mn", ["#8fd3fb", "#1868c4"])}
          <path
            d="M30.5 14.5L33 14.3C33.5 19.5 41 21.5 41 29C41 32 40 34 38.7 35.5C39.5 30 36 27.5 33.5 27V39.5C33.5 43.3 30.3 46 26.3 46C22.7 46 20.3 44 20.3 41.3C20.3 38 23.5 35.5 27.3 35.5C28.5 35.5 29.6 35.7 30.5 36.1Z"
            fill={c.url("mn")}
            stroke="#0d4f97"
            strokeWidth={c.o}
            strokeLinejoin="round"
          />
          {!c.sm && <path d="M31.7 17V37" stroke="#dff3ff" strokeWidth={0.9} opacity={0.8} />}
        </>
      ),
    }),
  "folder-videos": (c) =>
    folder(c, {
      inner: leaning(
        c,
        "vf",
        c.sm ? 15 : 14,
        c.sm ? 24 : 20,
        c.sm ? 24 : 27,
        "#1c2024",
        "#0b0d0f",
        <>
          {lg(c, "v1", ["#7fd0fb", "#1f7fd6"])}
          <rect
            x={c.sm ? 3 : 3}
            y={c.sm ? 3 : 2}
            width={c.sm ? 15 : 12.5}
            height={c.sm ? 9 : 10.8}
            fill={c.url("v1")}
          />
          <rect
            x={c.sm ? 3 : 3}
            y={c.sm ? 15 : 14.3}
            width={c.sm ? 15 : 12.5}
            height={c.sm ? 6 : 10.8}
            fill="#e8892a"
          />
          {!c.sm && (
            <>
              <path d="M3 12.8L7.5 7.5L11 10.5L15.5 6V12.8Z" fill="#2f8a3a" />
              <circle cx={9} cy={19} r={3.2} fill="#ffe08a" />
              <path d="M17.8 1.5V26" stroke="#e7ebef" strokeWidth={1.6} strokeDasharray="1.7 1.7" />
              <path d="M1.5 1.5V26" stroke="#e7ebef" strokeWidth={1.2} strokeDasharray="1.7 1.7" />
            </>
          )}
        </>,
      ),
    }),
  "folder-downloads": (c) =>
    folder(c, {
      inner: (
        <>
          {lg(c, "ar", ["#8fd3fb", "#1868c4"])}
          <path
            d="M26.5 19.5Q26.5 18.3 27.7 18.4L33.8 19.3Q35 19.5 35 20.7V31L41.5 32L31.5 46.5L20.5 28.8L26.5 29.7Z"
            fill={c.url("ar")}
            stroke="#0d4f97"
            strokeWidth={c.o}
            strokeLinejoin="round"
          />
          {!c.sm && <path d="M28 20.5V31.5L24 30.9" fill="none" stroke="#dff3ff" strokeWidth={0.9} opacity={0.8} />}
        </>
      ),
    }),
  "folder-desktop": (c) => {
    const w = 24;
    const h = c.sm ? 21 : 22;
    return folder(c, {
      inner: (
        <>
          {lg(c, "dk", ["#6fa8f5", "#1a49c4"], [0, 0, 0.7, 1])}
          {leaning(
            c,
            "dkc",
            17,
            w,
            h,
            "#c3ccd6",
            "#5f6b78",
            <>
              <rect x={1.5} y={1.5} width={w - 3} height={h - 5.5} fill={c.url("dk")} />
              <rect x={1.5} y={h - 4} width={w - 3} height={2.5} fill="#1b2430" />
              {!c.sm && <path d={`M1.5 1.5H15L7 ${h - 4}H1.5Z`} fill="#fff" opacity={0.2} />}
            </>,
          )}
        </>
      ),
    });
  },
  "folder-user": (c) =>
    folder(c, {
      inner: <>{person(c, "pu", 30.5, 16.5, 0.98, ["#a5dd7c", "#3f9a2a"], "#2a7016")}</>,
    }),
  libraries: (c) => explorer(c),
  favorites: (c) => (
    <>
      {lg(c, "st", [
        [0, "#fff09a"],
        [0.5, "#fcc419"],
        [1, "#e58e00"],
      ])}
      {sh(c, "stc", `M${star(24, 25.5, 22.5, 9.5).replace(/ /g, "L")}Z`, c.url("st"), "#ad6a00")}
      {!c.sm && (
        <path
          d={`M${star(24, 25.5, 22.5, 9.5).split(" ").slice(0, 2).join("L")}L24 25.5Z`}
          fill="#fff"
          opacity={0.25}
        />
      )}
    </>
  ),

  // ── Computer, drives, network ──
  thispc: (c) => pcTower(c),
  drive: (c) => driveBox(c),
  "drive-system": (c) => (
    <>
      {driveBox(c)}
      {lg(c, "wl", ["#3ccbff", "#0a74d4"], [0, 0, 1, 1])}
      {winLogo(c.sm ? 13.5 : 13, c.sm ? 3 : 2, c.sm ? 21 : 21, c.url("wl"))}
    </>
  ),
  dvd: (c) => (
    <>
      <clipPath id={c.id("dvc")}>
        <rect x={0} y={0} width={48} height={30} />
      </clipPath>
      <g clipPath={c.url("dvc")}>{disc(c, "dv", 24, 21, 17)}</g>
      {driveBox(c)}
    </>
  ),
  network: (c) => (
    <>
      <g transform="translate(-1 -1) scale(0.78)">{pcTower(sub(c, "np", 0.78))}</g>
      {globe(c, "ng", 33.5, 32.5, 13)}
    </>
  ),
  homegroup: (c) => {
    const ball = (k: string, x: number, y: number, r: number, a: string, b: string, edge: string) => (
      <>
        {rg(c, k, [a, b], 0.4, 0.35, 0.7, 0.35, 0.25)}
        <circle cx={x} cy={y} r={r} fill={c.url(k)} stroke={edge} strokeWidth={c.o} />
        {!c.sm && <ellipse cx={x - r * 0.2} cy={y - r * 0.5} rx={r * 0.55} ry={r * 0.3} fill="#fff" opacity={0.45} />}
      </>
    );
    return (
      <>
        {ball("h1", 29, 14, 11, "#aee9ff", "#1b86d6", "#0f5a9c")}
        {ball("h2", 13.5, 25, 10, "#c9f59a", "#3f9f1e", "#2a7016")}
        {ball("h3", 34.5, 33, 11, "#9ff0e2", "#128f8a", "#0b6460")}
      </>
    );
  },
  "recycle-empty": (c) => recycle(c, false),
  "recycle-full": (c) => recycle(c, true),

  // ── Programs ──
  explorer: (c) => explorer(c),
  ie: (c) => ieLogo(c),
  notepad: (c) => {
    // A spiral pad standing on its brown back, turned to the right, with a glassy blue-green cover.
    const rings = [];
    const n = c.sm ? 5 : 11;
    for (let i = 0; i < n; i++) {
      const x = 19 + (i * 23.4) / (n - 1);
      const y = 4.4 + (i * 3.4) / (n - 1);
      rings.push(<path key={i} d={`M${x.toFixed(1)} ${(y + 1.6).toFixed(1)}l.7 -3.6`} />);
    }
    return (
      <g strokeLinejoin="round">
        <path d="M43 7.5L46.6 9L47.4 37.5L44.5 40Z" fill="#8d6b48" stroke="#5f4529" strokeWidth={c.o * 0.6} />
        {lg(c, "nw", ["#ffffff", "#c3cdd4"], [0, 0, 1, 1])}
        <path
          d="M43.8 8.2L45.8 38.6L36 46L1 35L34.4 40.5Z"
          fill={c.url("nw")}
          stroke="#76848e"
          strokeWidth={c.o * 0.7}
        />
        {!c.sm && (
          <path
            d="M44.2 15L35.2 43.6M44.7 23L36 44.8M2.5 34.9L35.6 43"
            fill="none"
            stroke="#a9b5bd"
            strokeWidth={0.6}
          />
        )}
        {lg(
          c,
          "np",
          [
            [0, "#dff5f9"],
            [0.4, "#8fd0dd"],
            [1, "#3a90a8"],
          ],
          [0.9, 0, 0.35, 1],
        )}
        {sh(c, "npc", "M18 4.6L44 8.4L34.6 41L0.8 34.4Z", c.url("np"), "#2f7489", c.o * 0.8)}
        {lg(c, "ng", [
          [0, "#fff", 0.75],
          [1, "#fff", 0.05],
        ])}
        <path d="M19 6L36 8.4C31 17 19 24 7.5 26.5Z" fill={c.url("ng")} />
        <g fill="none" stroke="#4a545c" strokeWidth={c.sm ? 2 : 1}>
          {rings}
        </g>
      </g>
    );
  },
  wordpad: (c) => {
    // A pad of blue-white sheets under a blue binding, with a big orange serif A.
    return (
      <g strokeLinejoin="round">
        {!c.sm && (
          <>
            {lg(c, "wt", ["#b9d9ee", "#5b8fb8"])}
            {[46.4, 45, 43.6, 42.2].map((y, i) => (
              <path
                key={y}
                d={`M${7 - i * 0.2} ${y - 3}L${7.4 - i * 0.2} ${y}H${40 + i * 0.2}L${40.4 + i * 0.3} ${y - 3}Z`}
                fill={c.url("wt")}
                stroke="#4c7ea6"
                strokeWidth={0.5}
              />
            ))}
          </>
        )}
        {lg(c, "wp", ["#e3f3fc", "#fbfeff", "#d3e8f6"])}
        {sh(
          c,
          "wpc",
          "M7 8L6.9 28C6.8 34 6.5 38 5.6 42.4H42C40.9 38 40.4 34 40.2 28L40 8Z",
          c.url("wp"),
          "#6fa3c6",
          c.o * 0.8,
        )}
        {lg(c, "wb", ["#7db4dc", "#3f7cad"])}
        {sh(c, "wbc", rr(7, 3.5, 33, 6, 0.8), c.url("wb"), "#2e658f", c.o * 0.8)}
        {!c.sm && <path d="M8 4.6H39" stroke="#fff" strokeWidth={0.8} opacity={0.6} />}
        {lg(c, "wa", ["#ffb35c", "#ee7a12"])}
        {c.sm ? (
          <path
            d="M9 30L16.5 13H19.5L27 30H22.5L21 26H15L13.5 30ZM16.2 22.5H19.8L18 18Z"
            fill={c.url("wa")}
            fillRule="evenodd"
          />
        ) : (
          <path
            d="M17 12h2.6l5.4 14.4 1.9.6v1.2h-7.8V27l1.9-.6-1.2-3.4h-5.9l-1.2 3.3 2 .7v1.2H9.3V27l1.9-.6ZM16.8 15.8l-2.2 5.8h4.5Z"
            fill={c.url("wa")}
            fillRule="evenodd"
          />
        )}
        <g stroke="#3d78b4" strokeWidth={c.sm ? c.o : 1.5}>
          <path d={c.sm ? "M28.5 16.5H36M28.5 22.5H36" : "M27 14H36.6M27 16.8H36.6M27 19.6H36.6M27 22.4H36.6"} />
        </g>
        <g stroke="#9aa3ab" strokeWidth={c.sm ? c.o : 1.3}>
          <path d={c.sm ? "M10.5 34.5H36" : "M9.6 31.4H36.8M9.6 33.9H27M9.6 36.4H36.8M9.2 38.9H33"} />
        </g>
      </g>
    );
  },
  paint: (c) => (
    <g strokeLinejoin="round">
      {lg(c, "pp", ["#fbfdff", "#cfe5f4", "#9cc8e6"], [0.2, 0, 0.7, 1])}
      {sh(
        c,
        "ppc",
        "M1.5 27.5C1.5 16 12.5 8.4 24.5 8.4C36 8.4 43.5 14.6 43.5 23.6C43.5 33.6 34 41 22 41C15.6 41 10.6 39.6 10.8 36.6C11 34.2 15 34 14.4 31.4C13.7 28.6 9.8 29.8 7.2 32.2C4.4 34.6 1.5 32.6 1.5 27.5ZM17 28.8A3.3 3 0 1 0 23.6 28.8A3.3 3 0 1 0 17 28.8Z",
        c.url("pp"),
        "#4f86ad",
        c.o * 0.9,
      )}
      {(
        [
          ["pr", 8.6, 24.8, "#ff8a76", "#c81e12"],
          ["pg", 16, 17.4, "#a4e37e", "#3c9a26"],
          ["po", 26, 13.8, "#ffd878", "#ee9412"],
        ] as const
      ).map(([k, x, y, a, b]) => (
        <g key={k}>
          {rg(c, k, [a, b], 0.5, 0.5, 0.6, 0.35, 0.3)}
          <ellipse cx={x} cy={y} rx={3.9} ry={3.5} fill={c.url(k)} />
        </g>
      ))}
      {lg(c, "ph", ["#ffb768", "#cf5f10"], [0, 0, 1, 0.4])}
      <path
        d="M33 18.4L37.6 20.4L25.4 45.6C24.6 47.2 22.4 46.4 22.9 44.6Z"
        fill={c.url("ph")}
        stroke="#9c480c"
        strokeWidth={c.o * 0.6}
      />
      {lg(c, "pf", ["#7f8a94", "#f4f7f9", "#7f8a94"], [0, 0, 1, 0.3])}
      <path d="M33 18.4L35.9 11.8L40.5 13.8L37.6 20.4Z" fill={c.url("pf")} stroke="#59646e" strokeWidth={c.o * 0.6} />
      {lg(c, "pb", ["#e9b98b", "#8e5327"], [0, 0, 0.8, 1])}
      <path
        d="M35.9 11.8C35.4 7.4 39.8 4.6 46.6 1.2C48.2 7 45.6 12 40.5 13.8Z"
        fill={c.url("pb")}
        stroke="#6f3f1c"
        strokeWidth={c.o * 0.6}
      />
    </g>
  ),
  calc: (c) => {
    // Light blue body, orange strip over the display, white keys and a tall orange equals key.
    const cols = c.sm ? [12, 21] : [10.6, 17.6, 24.6];
    const rows = c.sm ? [25.5, 34.5] : [29.2, 34.6, 40];
    const kw = c.sm ? 6 : 5.2;
    return (
      <>
        {lg(c, "cb", ["#e9f6fd", "#b4daf0", "#78b2d8"], [0, 0, 0.6, 1])}
        {sh(c, "cbc", rr(6.5, 1.5, 35, 45, 2.4), c.url("cb"), "#3f7ba3")}
        {!c.sm && <path d={rr(7.8, 2.8, 32.4, 42.4, 1.4)} fill="none" stroke="#fff" strokeWidth={0.9} opacity={0.75} />}
        {lg(c, "co", ["#ffbd62", "#f08a14"])}
        <rect x={10.5} y={c.sm ? 4.5 : 5} width={27} height={c.sm ? 3 : 3.2} fill={c.url("co")} />
        {lg(c, "cl", ["#ffffff", "#c5dcf3"], [0, 0, 1, 1])}
        {sh(c, "clc", rr(10.5, c.sm ? 7.5 : 8.2, 27, c.sm ? 12 : 11.6), c.url("cl"), "#7ba6c6", c.o * 0.6)}
        {!c.sm && (
          <g fill="#4b8fbd">
            {[10.6, 17.6, 24.6, 31.6].map((x) => (
              <rect key={x} x={x} y={23.4} width={5.8} height={3.4} rx={0.6} />
            ))}
          </g>
        )}
        {lg(c, "ck", ["#ffffff", "#dbe9f3"])}
        {rows.flatMap((y) =>
          cols.map((x) => (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={kw}
              height={c.sm ? 6 : 3.8}
              rx={c.sm ? 0 : 0.6}
              fill={c.url("ck")}
              stroke="#5c94ba"
              strokeWidth={c.sm ? 0 : 0.6}
            />
          )),
        )}
        {c.sm ? (
          <rect x={30} y={25.5} width={6} height={15} fill={c.url("co")} />
        ) : (
          <>
            <rect
              x={31.6}
              y={29.2}
              width={5.8}
              height={3.8}
              rx={0.6}
              fill={c.url("ck")}
              stroke="#5c94ba"
              strokeWidth={0.6}
            />
            <rect
              x={31.6}
              y={34.6}
              width={5.8}
              height={9.2}
              rx={0.6}
              fill={c.url("co")}
              stroke="#b9630a"
              strokeWidth={0.6}
            />
          </>
        )}
      </>
    );
  },
  cmd: (c) => (
    <>
      {lg(c, "ct", ["#f0f2f6", "#b3bac7"])}
      {sh(c, "ctc", rr(2.2, 5.5, 43.6, 37.5, 1.2), c.url("ct"), "#6d7686", c.o * 0.8)}
      <rect x={4.5} y={9} width={39} height={31.5} fill="#000" />
      {lg(
        c,
        "cc",
        [
          [0, "#6a6a6a"],
          [0.85, "#1c1c1c"],
          [1, "#000"],
        ],
        [0, 0, 1, 0],
      )}
      <path d="M4.5 9H42V17C26 17 12 21 4.5 28Z" fill={c.url("cc")} />
      {!c.sm && <path d="M33 7.2h2M37 7.2h2M41 7.2h2" stroke="#5a6480" strokeWidth={1.4} />}
      {c.sm ? (
        <path d="M13.5 15H9V24H13.5M18 15L22.5 24M25.5 24H33" fill="none" stroke="#fff" strokeWidth={3} />
      ) : (
        <g fill="none" stroke="#fff" strokeWidth={1.5}>
          <path d="M12.6 13.2H9V19.8H12.6" />
          <path d="M15.4 14.4V15.9M15.4 17.8V19.3" />
          <path d="M18 12.4L22 20.4" />
          <path d="M23.4 20.4H30" />
        </g>
      )}
    </>
  ),
  taskmgr: (c) => (
    // A pale tower and monitor with a blue usage graph.
    <g strokeLinejoin="round">
      {lg(c, "tt", ["#f4f2ec", "#a9a69c"], [0, 0, 1, 0.6])}
      <path d="M2 19.5L13 17.5V42H2Z" fill={c.url("tt")} stroke="#78756b" strokeWidth={c.o * 0.8} />
      <rect x={3.6} y={22} width={6.6} height={c.sm ? 4 : 3} fill="#5fc043" />
      {!c.sm && <path d="M3.8 28.4H9.8M3.8 31.4H9.8" stroke="#8b887e" strokeWidth={1.1} />}
      {lg(c, "ts", ["#b7b4aa", "#eceae4"])}
      <path d="M24.5 35H33.5L35 41H23Z" fill={c.url("ts")} stroke="#8b887e" strokeWidth={c.o * 0.6} />
      {lg(c, "tb", ["#fbfaf7", "#b6b3a9"])}
      <path d={rr(18, 40.4, 22, 3.6, 1.6)} fill={c.url("tb")} stroke="#78756b" strokeWidth={c.o * 0.7} />
      {lg(c, "tm", ["#fdfcfa", "#c3c0b6"])}
      {sh(c, "tmc", rr(9.5, 5, 37, 31, 2), c.url("tm"), "#78756b", c.o * 0.8)}
      {lg(c, "tc", ["#f6fcff", "#cdeaf8"])}
      <path d={rr(13, 8.5, 30, 24)} fill={c.url("tc")} stroke="#7fa9bd" strokeWidth={c.o * 0.6} />
      {!c.sm && (
        <path
          d="M13 14.5H43M13 20.5H43M13 26.5H43M20.5 8.5V32.5M28 8.5V32.5M35.5 8.5V32.5"
          stroke="#b9dcec"
          strokeWidth={0.6}
        />
      )}
      {lg(c, "tg", [
        [0, "#38a8de", 0.75],
        [1, "#7fcdf0", 0.35],
      ])}
      <path d="M13 22L17 24.5L21 15.5L25.5 21.5L30 18.5L35 25L39 20.5L43 23V32.5H13Z" fill={c.url("tg")} />
      <path
        d="M13 22L17 24.5L21 15.5L25.5 21.5L30 18.5L35 25L39 20.5L43 23"
        fill="none"
        stroke="#1b86c2"
        strokeWidth={c.sm ? 2.6 : 1.5}
      />
    </g>
  ),
  control: (c) => (
    <>
      {rg(c, "ks", ["#ffffff", "#8d969f"], 0.4, 0.3, 0.8)}
      <path
        d="M13.5 44C13.5 37 18 33.5 24 33.5S34.5 37 34.5 44Z"
        fill={c.url("ks")}
        stroke="#66707a"
        strokeWidth={c.o}
      />
      {lg(c, "kp", ["#7cc7f2", "#2a80c6"])}
      {sh(c, "kpc", rr(3, 5, 42, 32, 2), c.url("kp"), "#1d5f99")}
      {hi(c, 5, 43, 5, "#d9f2ff", 0.9)}
      <circle cx={16} cy={18} r={6} fill="none" stroke="#fff" strokeWidth={3.6} />
      <path d="M16 12A6 6 0 0 1 22 18" fill="none" stroke="#ff9a1f" strokeWidth={3.6} />
      {[12, 20].flatMap((y) =>
        [27, 35].map((x) => (
          <rect key={`${x}${y}`} x={x} y={y} width={5.5} height={4.5} fill="#fff" opacity={x === 27 ? 1 : 0.75} />
        )),
      )}
      {!c.sm && (
        <>
          <circle cx={10.5} cy={30} r={1.7} fill="#ffd34a" />
          <circle cx={16} cy={30} r={1.7} fill="#8ee06a" />
          <path d="M27 30H40.5" stroke="#fff" strokeWidth={1.6} opacity={0.8} />
        </>
      )}
    </>
  ),
  minesweeper: (c) => {
    // A steel mine covered in blunt horns, lit from the upper left.
    const n = c.sm ? 10 : 14;
    const rim = Array.from({ length: n }, (_, i) => {
      const a = (i * 2 * Math.PI) / n;
      const [x, y] = [Math.cos(a), Math.sin(a)];
      const p = (r: number, side: number) =>
        `${(24 + x * r - y * side).toFixed(2)} ${(24 + y * r + x * side).toFixed(2)}`;
      const g = Math.round(78 + 130 * Math.max(0, Math.min(1, 0.5 - (x + y) * 0.42)));
      return (
        <path
          key={i}
          d={`M${p(16, -3.4)}L${p(22.4, -1.1)}L${p(22.4, 1.1)}L${p(16, 3.4)}Z`}
          fill={`rgb(${g} ${g} ${g + 4})`}
          stroke="#34373b"
          strokeWidth={c.sm ? 0 : 0.6}
        />
      );
    });
    const knobs: [number, number][] = c.sm
      ? []
      : [
          [24, 24],
          ...[0, 1, 2, 3, 4, 5].map((i): [number, number] => {
            const a = (i * Math.PI) / 3 + 0.3;
            return [24 + 8.4 * Math.cos(a), 24 + 8.4 * Math.sin(a)];
          }),
          ...Array.from({ length: 11 }, (_, i): [number, number] => {
            const a = (i * 2 * Math.PI) / 11;
            return [24 + 14.6 * Math.cos(a), 24 + 14.6 * Math.sin(a)];
          }),
        ];
    return (
      <g strokeLinejoin="round">
        {rim}
        {rg(
          c,
          "mb",
          [
            [0, "#f4f5f6"],
            [0.4, "#b3b6ba"],
            [0.8, "#5f6367"],
            [1, "#2c2e31"],
          ],
          0.5,
          0.5,
          0.62,
          0.3,
          0.26,
        )}
        <circle cx={24} cy={24} r={18} fill={c.url("mb")} stroke="#34373b" strokeWidth={c.o * 0.5} />
        {rg(c, "mk", ["#ffffff", "#c2c5c9", "#7b7f84"], 0.5, 0.5, 0.6, 0.32, 0.28)}
        {knobs.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x + 1} cy={y + 1.1} r={2.7} fill="#17191b" opacity={0.55} />
            <circle cx={x} cy={y} r={2.2} fill={c.url("mk")} />
          </g>
        ))}
        {c.sm && <circle cx={18} cy={18} r={4} fill="#fff" opacity={0.9} />}
      </g>
    );
  },
  run: (c) => (
    // A slanted blue window rushing to the right.
    <g strokeLinejoin="round">
      {lg(
        c,
        "rl",
        [
          [0, "#9fdcf8", 0.1],
          [1, "#5fc0ee", 0.95],
        ],
        [0, 0, 11, 0],
        true,
      )}
      <path
        d={c.sm ? "M0 15H9M0 24H7.5M0 33H6" : "M2 13.6H9.5M0 18.2H8.6M1 22.8H7.6M0 27.4H6.6M1.4 32H5.6"}
        stroke={c.url("rl")}
        strokeWidth={c.sm ? 3 : 2}
      />
      {lg(c, "rb", ["#3cc4f5", "#1583da"])}
      <path d="M10.4 9.5H46.5L40.6 38.5H4.5Z" fill={c.url("rb")} stroke="#1878bd" strokeWidth={c.o * 0.5} />
      {lg(c, "ri", ["#e4f5fd", "#a9d9f5"])}
      <path d="M12.8 12.5H42.9L38.2 35.5H8.1Z" fill={c.url("ri")} />
      {lg(c, "rn", ["#36b8f0", "#1a86d8"])}
      <path d="M16.2 16.6H37.8L34.9 31.2H13.3Z" fill={c.url("rn")} />
      <path d="M18.4 20H33.4L32 27H17Z" fill="#fff" />
    </g>
  ),
  windows: (c) => (
    <>
      {lg(c, "wn", ["#42ccff", "#0a78d6"], [0, 0, 1, 1])}
      {winLogo(5, 5, 38, c.url("wn"))}
    </>
  ),

  // ── Files ──
  file: (c) => page(c),
  "file-txt": (c) => (
    <>
      {page(c)}
      {lines(
        c,
        13.5,
        [34.5, 34.5, 28.5, 34.5, 31.5, 25.5],
        c.sm ? [16.5, 22.5, 28.5, 34.5, 40.5] : [16.5, 21, 25.5, 30, 34.5, 39],
        "#9aa3ac",
        1.3,
      )}
    </>
  ),
  "file-rtf": (c) => (
    <>
      {page(c)}
      {lg(c, "ra", ["#ffb35c", "#ee7a12"])}
      {c.sm ? (
        <path d="M12 27L17 15H20L25 27H21.5L20.5 24H16.5L15.5 27Z" fill={c.url("ra")} />
      ) : (
        <path
          d="M18.4 14h2.2l4 10.4 1.4.5v1.1h-6.2v-1.1l1.4-.4-.8-2.3h-4.2l-.8 2.2 1.5.5v1.1h-4.9v-1.1l1.4-.5ZM18.2 17l-1.5 4h3Z"
          fill={c.url("ra")}
          fillRule="evenodd"
        />
      )}
      {lines(c, 28.5, 34.5, c.sm ? [19.5, 25.5] : [17.5, 20.5, 23.5], "#3d78b4", 1.4)}
      {lines(c, 13.5, [34.5, 30, 34.5, 27], c.sm ? [31.5, 37.5] : [29.5, 33, 36.5, 40], "#9aa3ab", 1.4)}
    </>
  ),
  "file-img": (c) => (
    <>
      {!c.sm && <rect x={4.5} y={10.5} width={42} height={33} fill="#000" opacity={0.12} />}
      {sh(c, "if", rr(3, 9, 42, 33), "#fff", "#7c8690")}
      {landscape(c, "il", c.sm ? 6 : 6, 12, 36, 27)}
      {!c.sm && <rect x={6} y={12} width={36} height={27} fill="none" stroke="#9aa4ae" strokeWidth={0.6} />}
    </>
  ),
  "file-url": (c) => (
    <>
      {page(c)}
      <g transform={c.sm ? "translate(6 9) scale(0.76)" : "translate(9 12) scale(0.68)"}>{ieLogo(c)}</g>
    </>
  ),
  "file-exe": (c) => (
    <>
      {lg(c, "xw", ["#ffffff", "#e9edf1"])}
      {sh(c, "xwc", rr(3, 6, 42, 36, 1.5), c.url("xw"), "#5d6a77")}
      {lg(c, "xt", ["#4ea4f2", "#1b5fbf"])}
      <rect x={3 + c.o} y={6 + c.o} width={42 - c.o * 2} height={7.5 - c.o} fill={c.url("xt")} />
      {!c.sm && <rect x={37.5} y={8.25} width={4.5} height={3} rx={0.5} fill="#e04a3f" />}
      {!c.sm && <rect x={6} y={13.5} width={36} height={0.8} fill="#c5ccd3" />}
    </>
  ),
  "file-html": (c) => (
    <>
      {page(c)}
      {!c.sm && lines(c, 13.5, [27, 22.5], [15, 19.5], "#b0b8c0", 1.3)}
      <g transform={c.sm ? "translate(12 15) scale(0.62)" : "translate(13.5 18) scale(0.56)"}>{ieLogo(c)}</g>
    </>
  ),
  "file-audio": (c) => (
    <>
      {page(c)}
      <g transform={c.sm ? "translate(5 9) scale(0.85)" : "translate(6 9) scale(0.8)"}>
        {notes(c, "an", ["#ffb24a", "#e0590e"], "#9c3c06")}
      </g>
    </>
  ),
  "file-video": (c) => (
    <>
      {page(c)}
      <g transform={c.sm ? "translate(9 18) scale(0.9)" : "translate(10.5 21) scale(0.8)"}>
        {film(sub(c, "fv", c.sm ? 0.9 : 0.8), "f", 0, 0)}
      </g>
    </>
  ),
  "file-lnk": (c) => (
    <>
      {page(c)}
      {!c.sm && lines(c, 13.5, [27, 22.5], [15, 19.5], "#b0b8c0", 1.3)}
    </>
  ),

  // ── Message boxes, security ──
  "msg-info": (c) =>
    badge(
      c,
      "#5fb6f6",
      "#1a62c4",
      "#11498f",
      <>
        <circle cx={24} cy={13.5} r={3.4} fill="#fff" />
        <path d="M19.5 20.5H27V33.5H29.5V36.5H18.5V33.5H21V23.5H19.5Z" fill="#fff" />
      </>,
    ),
  "msg-warning": (c) => (
    <>
      {lg(c, "wt", [
        [0, "#ffe679"],
        [0.6, "#ffcb2b"],
        [1, "#f2ad00"],
      ])}
      {sh(
        c,
        "wtc",
        "M20.9 5.6C22.4 2.6 25.6 2.6 27.1 5.6L45.4 39.2C46.8 41.8 45.6 43.5 42.8 43.5H5.2C2.4 43.5 1.2 41.8 2.6 39.2Z",
        c.url("wt"),
        "#b07c06",
      )}
      <path d="M21.2 14.5H26.8L25.6 30.5H22.4Z" fill="#1d1d1d" />
      <circle cx={24} cy={36} r={2.8} fill="#1d1d1d" />
    </>
  ),
  "msg-error": (c) =>
    badge(
      c,
      "#f7695e",
      "#c8261a",
      "#8f160d",
      <path d="M16.5 16.5L31.5 31.5M31.5 16.5L16.5 31.5" stroke="#fff" strokeWidth={4.6} strokeLinecap="round" />,
    ),
  "msg-question": (c) =>
    badge(
      c,
      "#5fb6f6",
      "#1a62c4",
      "#11498f",
      <>
        <path
          d="M18.2 18C18.2 13.6 21 11.3 24.3 11.3C28.2 11.3 30.4 13.8 30.4 16.8C30.4 20.4 27.1 21.5 25.6 23C24.6 24 24.4 25.2 24.4 27.6"
          fill="none"
          stroke="#fff"
          strokeWidth={4.4}
          strokeLinecap="round"
        />
        <circle cx={24.4} cy={34.2} r={2.9} fill="#fff" />
      </>,
    ),
  shield: (c) => {
    const d = "M24 2.5C30 6 36.5 7.5 43.5 7.5V21.5C43.5 33 35 41 24 46C13 41 4.5 33 4.5 21.5V7.5C11.5 7.5 18 6 24 2.5Z";
    return (
      <>
        <clipPath id={c.id("sc")}>
          <path d={d} />
        </clipPath>
        {lg(c, "sb", ["#4a9bf0", "#1550ad"])}
        {lg(c, "sy", ["#ffe47a", "#f2ad0a"])}
        <g clipPath={c.url("sc")}>
          <rect x={0} y={0} width={24} height={24} fill={c.url("sb")} />
          <rect x={24} y={0} width={24} height={24} fill={c.url("sy")} />
          <rect x={0} y={24} width={24} height={24} fill={c.url("sy")} />
          <rect x={24} y={24} width={24} height={24} fill={c.url("sb")} />
          {!c.sm && <path d="M4 4H44V16C30 13 18 16 4 22Z" fill="#fff" opacity={0.18} />}
        </g>
        <path d={d} fill="none" stroke="#33404d" strokeWidth={c.o * 2} clipPath={c.url("sc")} />
      </>
    );
  },

  // ── Control Panel ──
  user: (c) => (
    <>
      {!c.sm && <rect x={8} y={5} width={36} height={42} fill="#000" opacity={0.12} />}
      {sh(c, "uf", rr(6, 3, 36, 42), "#fff", "#7c8690")}
      {lg(c, "ub", ["#eef2f6", "#c3ced9"])}
      <rect x={9} y={6} width={30} height={36} fill={c.url("ub")} />
      <clipPath id={c.id("uc")}>
        <rect x={9} y={6} width={30} height={36} />
      </clipPath>
      <g clipPath={c.url("uc")}>{silhouette(c, "us")}</g>
    </>
  ),
  accounts: (c) => (
    <>
      {person(c, "a2", 31.5, 6, 1, ["#9be36b", "#2f8f1c"], "#22691a")}
      {person(c, "a1", 18, 15, 1.08, ["#69b8f7", "#1658bd"], "#0f438f")}
    </>
  ),
  display: (c) =>
    monitor(
      c,
      <>
        {blueScreen(c)}
        {!c.sm && (
          <>
            <rect x={6} y={30} width={36} height={3} fill="#0a2a55" opacity={0.75} />
            {sh(c, "dw", rr(15, 13.5, 18, 12), "#fff", "#3d5f86", c.o * 0.6)}
            <rect x={15.5} y={14} width={17} height={2.5} fill="#2e86e0" />
          </>
        )}
      </>,
    ),
  personalize: (c) => (
    <>
      {monitor(
        c,
        <>
          {lg(
            c,
            "pw",
            [
              [0, "#5c2d91"],
              [0.45, "#d0347a"],
              [1, "#ffb43a"],
            ],
            [0, 0, 1, 1],
          )}
          <rect x={6} y={9} width={36} height={24} fill={c.url("pw")} />
          {!c.sm && <path d="M6 28Q18 17 30 24T42 18V33H6Z" fill="#ffd36b" opacity={0.6} />}
        </>,
      )}
      {!c.sm && (
        <>
          {sh(c, "s1", rr(30, 27, 7.5, 7.5, 1), "#e8392c", "#8f1c13")}
          {sh(c, "s2", rr(34.5, 31.5, 7.5, 7.5, 1), "#2ba344", "#176026")}
          {sh(c, "s3", rr(39, 36, 7.5, 7.5, 1), "#2a74d8", "#164a96")}
        </>
      )}
    </>
  ),
  clock: (c) => clockFace(c, "ck", 24, 24, 21),
  programs: (c) => (
    <>
      {disc(c, "pd", 27, 17, 14)}
      {lg(c, "pb", ["#e7bf86", "#c08443"])}
      {sh(c, "pbc", "M4.5 24H34.5V45H4.5Z", c.url("pb"), "#83561f")}
      {lg(c, "ps", ["#c99a5d", "#93622a"])}
      {sh(c, "psc", "M34.5 24L43.5 19.5V39L34.5 45Z", c.url("ps"), "#6f4719")}
      <path
        d="M4.5 24L12 18H42L34.5 24Z"
        fill="#dcb47c"
        stroke="#83561f"
        strokeWidth={c.o}
        strokeLinejoin="round"
        opacity={0.95}
      />
      {!c.sm && (
        <rect x={8} y={30} width={14} height={8} fill="#fff" opacity={0.85} stroke="#a0763c" strokeWidth={0.6} />
      )}
    </>
  ),
  sound: (c) => (
    <>
      {lg(c, "sp", ["#7a838d", "#33393f"])}
      {sh(c, "spc", rr(9, 3, 30, 42, 3), c.url("sp"), "#1c2024")}
      {hi(c, 12, 36, 3, "#c9d0d6", 0.6)}
      {rg(c, "sw", [
        [0, "#9aa3ad"],
        [0.55, "#2b3035"],
        [0.8, "#4d555d"],
        [1, "#c5ccd3"],
      ])}
      <circle cx={24} cy={30} r={10.5} fill={c.url("sw")} stroke="#15181b" strokeWidth={c.o} />
      <circle cx={24} cy={30} r={3.2} fill="#1b1e21" />
      <circle cx={24} cy={12.5} r={4.5} fill={c.url("sw")} stroke="#15181b" strokeWidth={c.o} />
    </>
  ),
  mouse: (c) => (
    <>
      {!c.sm && <path d="M24 13.5C24 8 27 5 33 4.5S42 3 44 1" fill="none" stroke="#3b4148" strokeWidth={1.4} />}
      {lg(c, "mo", ["#ffffff", "#c9d0d7"], [0, 0, 1, 1])}
      {sh(
        c,
        "moc",
        "M24 12C31.5 12 36 17 36 25.5V33C36 40.5 31 45 24 45C17 45 12 40.5 12 33V25.5C12 17 16.5 12 24 12Z",
        c.url("mo"),
        "#5c6670",
      )}
      <path d="M12.5 25.5H35.5M24 12.5V25.5" stroke="#8a949e" strokeWidth={c.o * 0.8} />
      <rect x={22.5} y={16} width={3} height={6} rx={1.5} fill="#3b4148" />
    </>
  ),
  keyboard: (c) => {
    const keys = [];
    if (!c.sm) {
      for (let r = 0; r < 3; r++)
        for (let k = 0; k < 10; k++)
          keys.push(
            <rect
              key={`${r}-${k}`}
              x={5.4 + k * 3.9 + r * 0.9}
              y={19.5 + r * 4.2}
              width={3.1}
              height={3.2}
              rx={0.5}
              fill="#fff"
              stroke="#8f99a3"
              strokeWidth={0.5}
            />,
          );
      keys.push(
        <rect
          key="sp"
          x={13.5}
          y={32.1}
          width={21}
          height={3.2}
          rx={0.5}
          fill="#fff"
          stroke="#8f99a3"
          strokeWidth={0.5}
        />,
      );
    }
    return (
      <>
        {lg(c, "kb", ["#e9edf1", "#a6afb8"])}
        {sh(c, "kbc", rr(1.5, 16.5, 45, 22.5, 3), c.url("kb"), "#4f5862")}
        {hi(c, 4.5, 43.5, 16.5, "#fff", 0.9)}
        {c.sm ? (
          <g fill="#fff">
            <rect x={6} y={21} width={36} height={3} />
            <rect x={6} y={27} width={36} height={3} />
            <rect x={12} y={33} width={24} height={2} />
          </g>
        ) : (
          keys
        )}
      </>
    );
  },
  power: (c) => (
    <>
      {lg(c, "pb", ["#f1f3f5", "#a9b2bb"])}
      {sh(c, "pbc", rr(3, 9, 36, 24, 3), c.url("pb"), "#4f5862")}
      <rect x={39} y={16.5} width={4.5} height={9} rx={1} fill="#7d8792" stroke="#4f5862" strokeWidth={c.o} />
      {lg(c, "pg", ["#a6ef6e", "#2f9a1e"])}
      <rect x={6} y={12} width={22.5} height={18} rx={1} fill={c.url("pg")} />
      {hi(c, 7, 27, 12, "#e4ffd2", 0.8)}
      {!c.sm && (
        <>
          <path d="M37.5 37.5C42 37.5 45 40 46 46" fill="none" stroke="#2c3238" strokeWidth={2.4} />
          <path d="M22.5 35.2H27M22.5 39.8H27" stroke="#b9c0c7" strokeWidth={1.8} />
          {lg(c, "pl", ["#5c646c", "#22272c"])}
          {sh(c, "plc", rr(26, 32, 12, 11, 2.5), c.url("pl"), "#121518")}
        </>
      )}
    </>
  ),
  fonts: (c) => (
    <>
      {lg(c, "fa", ["#ffb24a", "#e0590e"])}
      <path
        d="M30 42L36.5 21H40.5L47 42H43.2L41.8 37.5H35.2L33.8 42ZM36.2 34.2H40.8L38.5 26.6Z"
        fillRule="evenodd"
        fill={c.url("fa")}
        stroke="#9c3c06"
        strokeWidth={c.o * 0.7}
      />
      {lg(c, "fb", ["#5aa8f4", "#1347a8"])}
      <path
        d="M2 42L14.5 5H21.5L34 42H27L24.3 33.5H11.7L9 42ZM13.7 27.5H22.3L18 14Z"
        fillRule="evenodd"
        fill={c.url("fb")}
        stroke="#0d377f"
        strokeWidth={c.o}
        strokeLinejoin="round"
      />
    </>
  ),
  region: (c) => (
    <>
      {globe(c, "rg", 21, 21, 18)}
      {clockFace(c, "rc", 35, 35, 12)}
    </>
  ),
  ease: (c) =>
    badge(
      c,
      "#56b1f4",
      "#145cbf",
      "#0e448c",
      <>
        <circle cx={24} cy={12.5} r={3.4} fill="#fff" />
        <path
          d="M12.5 18.5L24 20.5L35.5 18.5M24 20.5V28M24 28L18.5 37.5M24 28L29.5 37.5"
          fill="none"
          stroke="#fff"
          strokeWidth={3.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>,
    ),
  devices: (c) => (
    <>
      <g transform="translate(15 0) scale(0.68)">{monitor(c, blueScreen(c))}</g>
      {lg(c, "pr", ["#f0f2f4", "#a3acb5"])}
      <rect x={9} y={18} width={18} height={10} fill="#fff" stroke="#8a939c" strokeWidth={c.o} />
      {!c.sm && lines(c, 12, [22.5, 19.5], [21, 24], "#9aa3ac", 1)}
      {sh(c, "prc", rr(3, 25.5, 30, 15, 2.5), c.url("pr"), "#4f5862")}
      {hi(c, 5, 31, 25.5, "#fff", 0.9)}
      <rect x={7.5} y={36} width={21} height={6} fill="#fff" stroke="#8a939c" strokeWidth={c.o} />
      {!c.sm && <rect x={27} y={29} width={3} height={2} rx={0.5} fill="#57e244" />}
    </>
  ),
  update: (c) => (
    <>
      {lg(c, "ua", ["#7fdc4a", "#2a8a17"])}
      {lg(c, "ub", ["#4aa8f2", "#1555b7"])}
      <path
        d="M8.2 21A16.5 16.5 0 0 1 37.5 12.5L41 9V22.5H27.5L32.4 17.6A10 10 0 0 0 15.1 21Z"
        fill={c.url("ua")}
        stroke="#22691a"
        strokeWidth={c.o}
        strokeLinejoin="round"
      />
      <path
        d="M39.8 27A16.5 16.5 0 0 1 10.5 35.5L7 39V25.5H20.5L15.6 30.4A10 10 0 0 0 32.9 27Z"
        fill={c.url("ub")}
        stroke="#0f438f"
        strokeWidth={c.o}
        strokeLinejoin="round"
      />
    </>
  ),
};

/** This PC: a tower with a monitor turned toward it. */
function pcTower(c: Ctx) {
  return (
    <g strokeLinejoin="round">
      {!c.sm && (
        <>
          {rg(c, "ps", [
            [0, "#000", 0.3],
            [1, "#000", 0],
          ])}
          <ellipse cx={27} cy={43} rx={20} ry={3.8} fill={c.url("ps")} />
        </>
      )}
      {lg(c, "pt", ["#f3f5f7", "#a4adb6"], [0, 0, 1, 0])}
      <path d="M2.5 10.5L12.5 8V41L2.5 37.5Z" fill={c.url("pt")} stroke="#5f6972" strokeWidth={c.o} />
      {c.sm ? (
        <rect x={4.5} y={27} width={3} height={3} fill="#3fc42c" />
      ) : (
        <>
          <path d="M4.3 14L9 13M4.3 17.5L9 16.6" stroke="#6b757f" strokeWidth={1.2} />
          <circle cx={5.6} cy={25} r={1.5} fill="#62e24a" stroke="#2f8a22" strokeWidth={0.6} />
        </>
      )}
      {lg(c, "pn", ["#aab3bc", "#e6eaee"])}
      <path d="M24.5 33.5L32.5 33L33 40H24Z" fill={c.url("pn")} stroke="#6b757f" strokeWidth={c.o * 0.7} />
      {lg(c, "pb", ["#ffffff", "#aab3bc"])}
      <ellipse cx={28.5} cy={40.8} rx={10} ry={3.2} fill={c.url("pb")} stroke="#6b757f" strokeWidth={c.o} />
      {lg(c, "pz", ["#eef1f4", "#8d97a1"])}
      <path d="M9.5 9L45.5 4.5L44 35.5L11.5 34.5Z" fill={c.url("pz")} stroke="#4f5963" strokeWidth={c.o} />
      {lg(
        c,
        "pc",
        [
          [0, "#0a1a8c"],
          [0.55, "#1f46d6"],
          [1, "#5b9df8"],
        ],
        [0, 0, 1, 1],
      )}
      <path d="M12.5 11.4L42.8 7.6L41.6 32.3L14.1 31.5Z" fill={c.url("pc")} stroke="#0a1558" strokeWidth={c.o * 0.7} />
      {!c.sm && <path d="M29 9.3L42.8 7.6L41.6 32.3L20 31.7Z" fill="#cfe6ff" opacity={0.28} />}
    </g>
  );
}

/** File Explorer (and Libraries): tabbed folders in a light blue stand. */
function explorer(c: Ctx) {
  const tab = (k: string, x: number, y: number, color: string) => (
    <>
      <path
        d={`M${x} ${y + 12}V${y + 1.2}Q${x} ${y} ${x + 1.2} ${y}H${x + 13.5}L${x + 16} ${y + 3}V${y + 12}Z`}
        fill="#fffdf4"
        stroke="#c2a24c"
        strokeWidth={c.o * 0.8}
      />
      <rect x={x + 3} y={y + (c.sm ? 1.5 : 1.4)} width={c.sm ? 6 : 5} height={c.sm ? 3 : 2.6} rx={0.5} fill={color} />
    </>
  );
  return (
    <g strokeLinejoin="round">
      {lg(c, "xk", ["#f3dc8c", "#dcb652"])}
      <path d="M3.5 40V8Q3.5 6.5 5 6.5H43Q44.5 6.5 44.5 8V40Z" fill={c.url("xk")} stroke="#bf993a" strokeWidth={c.o} />
      {tab("t1", 4.5, 3, "#2fa638")}
      {tab("t2", 15.5, 6, "#d8402c")}
      {tab("t3", 27.5, 9, "#2f86dc")}
      {lg(c, "xf", [
        [0, "#fdf0b8"],
        [0.5, "#f8df8c"],
        [1, "#eec65a"],
      ])}
      <path
        d="M3 14.5Q3 13 4.5 13H15L18 15.5H44Q45.5 15.5 45.5 17V41Q45.5 42.5 44 42.5H4.5Q3 42.5 3 41Z"
        fill={c.url("xf")}
        stroke="#c39d3e"
        strokeWidth={c.o}
      />
      {!c.sm && <path d="M4.5 14.6H14.5L17.5 17H44" fill="none" stroke="#fffbe2" strokeWidth={c.o} />}
      {lg(c, "xs", [
        [0, "#d9f4ff", 0.95],
        [0.5, "#7fcdf2", 0.9],
        [1, "#3a9ad8", 0.95],
      ])}
      <path
        d="M8 46V31.5Q8 26 13.5 26H34.5Q40 26 40 31.5V46H31V37.5Q31 35 28.5 35H19.5Q17 35 17 37.5V46Z"
        fill={c.url("xs")}
        stroke="#2d7fb8"
        strokeWidth={c.o}
      />
      {!c.sm && (
        <>
          <path
            d="M9.8 44V31.8Q9.8 27.7 13.8 27.7H34.2Q38.2 27.7 38.2 31.8"
            fill="none"
            stroke="#fff"
            strokeWidth={0.9}
            opacity={0.85}
          />
          <path d="M14 22.5L15 28L20.5 29L15 30L14 35.5L13 30L7.5 29L13 28Z" fill="#fff" opacity={0.9} />
        </>
      )}
    </g>
  );
}

/** Recycle Bin: a clear plastic bin with a silver rim and the recycling arrows, optionally with crumpled paper. */
function recycle(c: Ctx, full: boolean) {
  const body = "M8.5 9L39.5 9L35.5 40.5Q35 45.5 24 45.5T12.5 40.5Z";
  // One of the three bent arrows; the others are turned copies.
  const arrow = "M-3.2 -7.2L0.2 -9.3Q1.3 -9.9 2 -8.8L4.3 -5L6.3 -6.2L5.3 -0.3L-0.5 -2.3L1.5 -3.4L-0.3 -6.3L-1.8 -5.3Z";
  return (
    <g strokeLinejoin="round">
      {!c.sm && (
        <>
          {rg(c, "rs", [
            [0, "#000", 0.35],
            [1, "#000", 0],
          ])}
          <ellipse cx={27} cy={44} rx={16} ry={3.5} fill={c.url("rs")} />
        </>
      )}
      <path d={ep(24, 9, 15.5, 4.5)} fill="#8fa3b5" opacity={0.55} />
      {full && (
        <g stroke="#8b96a1" strokeWidth={c.o * 0.8}>
          {lg(c, "rp", ["#ffffff", "#d3dae1"])}
          <path d="M11.5 14L15 20L12.5 27L17 34L15.5 41H33L31.5 33L35.5 25L34 18L36.5 13Z" fill="#edf1f5" />
          <path
            d="M10.5 11L10 6L15.5 4.5L19 6.5L21 2L27 1.5L29 5L33.5 3L38 6.5L37.5 11.5L31 15L24 13L16.5 15.5Z"
            fill={c.url("rp")}
          />
          {!c.sm && (
            <path d="M15.5 4.5L17.5 10L24 13M21 2L23.5 8.5M29 5L28 10.5L31 15M12.5 27L22 25L31.5 33" fill="none" />
          )}
        </g>
      )}
      {lg(
        c,
        "rb",
        [
          [0, "#8fb0cc", 0.8],
          [0.18, "#e6f1fa", 0.62],
          [0.45, "#ffffff", 0.42],
          [0.78, "#cfe0ee", 0.58],
          [1, "#7d9cb8", 0.85],
        ],
        [0, 0, 1, 0],
      )}
      <path d={body} fill={c.url("rb")} stroke="#6b8aa5" strokeWidth={c.o} />
      {!c.sm && (
        <>
          {lg(c, "rf", ["#f5f7f9", "#a7b1bb"])}
          <path d="M12.4 38.5Q24 42 35.7 38.5L35.4 41Q34.5 45 24 45T12.7 41Z" fill={c.url("rf")} opacity={0.95} />
          <path d="M13 12.5L16 38" stroke="#fff" strokeWidth={1.6} opacity={0.75} />
        </>
      )}
      <g transform="translate(24 27) scale(1.05 1.08)" fill="#2c7fd0" stroke="#1b5ea3" strokeWidth={c.sm ? 0 : 0.4}>
        <path d={arrow} />
        <path d={arrow} transform="rotate(120)" />
        <path d={arrow} transform="rotate(240)" />
      </g>
      {lg(c, "rr", ["#ffffff", "#8995a0"])}
      <path d={ep(24, 9, 15.5, 4.5)} fill="none" stroke="#5f6d7a" strokeWidth={c.o * 1.2 + 1.7} />
      <path d={ep(24, 9, 15.5, 4.5)} fill="none" stroke={c.url("rr")} strokeWidth={1.7} />
    </g>
  );
}

/** Every icon name, in drawing order (for pickers and review sheets). */
export const SHELL_ICON_NAMES = Object.keys(DRAW) as ShellIconName[];

/** A picture from the folder, leaning in it. */
const Snapshot = ({ href }: { href: string }) => (
  <g transform={LEAN}>
    <rect x={0} y={14} width={23} height={25} fill="#fff" stroke="#8f9db0" strokeWidth={0.7} />
    <image href={href} x={1.5} y={15.5} width={20} height={22} preserveAspectRatio="xMidYMid slice" />
  </g>
);

type IconProps = {
  name: ShellIconName;
  size?: number;
  className?: string;
  /** Folders: a picture that looks out from between the covers. */
  picture?: string;
};

/** A colorful Windows 8 desktop icon. */
export function ShellIcon({ name, size = 32, className, picture }: IconProps) {
  const uid = "si" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const c: Ctx = {
    id: (k) => uid + k,
    url: (k) => `url(#${uid}${k})`,
    sm: size <= 20,
    o: (size > 48 ? 72 : 48) / size,
  };
  const draw = DRAW[name] ?? DRAW.file;
  return (
    <svg
      className={className}
      width={size}
      height={size}
      // Windows icons fill their box edge to edge; the drawings keep a small margin, trimmed above 20px.
      viewBox={size > 20 ? "1.5 1.5 45 45" : "0 0 48 48"}
      style={{ overflow: "visible" }}
      aria-hidden="true"
    >
      {picture ? folder(c, { inner: <Snapshot href={picture} /> }) : draw(c)}
    </svg>
  );
}
