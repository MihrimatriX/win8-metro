/**
 * Ribbon and Quick Access Toolbar icons (File Explorer, Paint, WordPad) in the Windows 8.1 style, on a 32×32 canvas: white sheets with blue lines,
 * the brown clipboard, yellow folders with a blue arrow, the red cross and the orange check mark.
 * Folders, drives and computers come from ShellIcons, so they match the rest of the desktop.
 */
import type { ReactNode } from "react";
import type { ShellIconName } from "@/lib/model";
import { ShellIcon } from "../../icons/ShellIcons";

const EDGE = "#87909a";
const BLUE = "#2f7fc6";
const PALE = "#d9ebfb";

/** A white sheet with a folded corner and, optionally, text lines at the given heights. */
const sheet = (x: number, y: number, w: number, h: number, ys: number[] = [], ink = "#5b9bd5", fold = 5) => (
  <g strokeLinejoin="round">
    <path d={`M${x} ${y}h${w - fold}l${fold} ${fold}v${h - fold}h${-w}z`} fill="#fdfdfe" stroke={EDGE} />
    <path d={`M${x + w - fold} ${y}v${fold}h${fold}z`} fill="#dfe5ea" stroke={EDGE} />
    <path d={ys.map((l) => `M${x + 3} ${l}h${w - 6}`).join("")} stroke={ink} strokeWidth={1.6} />
  </g>
);
/** A desktop icon placed inside the glyph. */
const at = (name: ShellIconName, x = 0, y = 0, size = 32) => (
  <svg x={x} y={y} width={size} height={size} viewBox="0 0 32 32">
    <ShellIcon name={name} size={32} />
  </svg>
);
const board = (
  <>
    <rect x="4.5" y="4.5" width="23" height="25" rx="1.5" fill="#a9713c" stroke="#74481f" />
    <path d="M8.5 8.5h15v18h-15z" fill="#fff" stroke="#b9a58d" />
    <path d="M10.5 7.5v-3h3a2.5 2.5 0 0 1 5 0h3v3z" fill="#c9d0d6" stroke="#6c757d" />
  </>
);
const arrow = (d: string) => <path d={d} fill="#3f9ade" stroke="#1561a5" strokeLinejoin="round" />;
const check = (d: string, w = 4) => <path d={d} fill="none" stroke="#e2602a" strokeWidth={w} strokeLinejoin="round" />;
/** The green network cable under a shared drive or computer. */
const cable = (
  <>
    <path d="M1 27.5h30" stroke="#3aa53a" strokeWidth={2.6} />
    <path d="M1 26.8h30" stroke="#a5e39a" strokeWidth={0.8} />
    <rect x="11.5" y="24.5" width="9" height="6" rx="1" fill="#d5dade" stroke="#6c757d" />
  </>
);
const square = (x: number, y: number, on: boolean) => (
  <g key={`${x}${y}`}>
    <rect
      x={x + 0.5}
      y={y + 0.5}
      width="12"
      height="12"
      fill={on ? "#4ba3ea" : "#fff"}
      stroke={on ? "#1f6fb5" : "#9aa3ab"}
      strokeWidth={on ? 1.6 : 1.4}
      strokeDasharray={on ? undefined : "3 1.6"}
    />
    {on && <rect x={x + 3} y={y + 3} width="7" height="7" fill="#9fd0f7" />}
  </g>
);
/** Four check squares: all on, all off, or a mix (Select all / none / Invert selection). */
const squares = (on: [boolean, boolean, boolean, boolean]) => (
  <>
    {square(2, 2, on[0])}
    {square(17, 2, on[1])}
    {square(2, 17, on[2])}
    {square(17, 17, on[3])}
  </>
);
const frame = <rect x="2.5" y="4.5" width="27" height="23" fill="#fff" stroke={EDGE} />;
const cells = (n: number, step: number, s: number, x0: number) =>
  Array.from({ length: n * n }, (_, i) => (
    <rect
      key={i}
      x={x0 + (i % n) * step}
      y={x0 + Math.floor(i / n) * step}
      width={s}
      height={s}
      fill={PALE}
      stroke={BLUE}
      strokeWidth={1.4}
    />
  ));
const rows = (x: number, w: number) => (
  <>
    {[4, 13.5, 23].map((y) => (
      <g key={y}>
        <rect x="2.5" y={y} width="5" height="5" fill={PALE} stroke={BLUE} />
        <path d={`M${x} ${y + 2.5}h${w}`} stroke="#6b757f" strokeWidth={1.8} />
      </g>
    ))}
  </>
);

const GLYPHS = {
  copy: (
    <>
      {sheet(3.5, 2.5, 16, 20, [10, 14, 18])}
      {sheet(12.5, 9.5, 16, 20, [17, 21, 25])}
    </>
  ),
  paste: (
    <>
      {board}
      <path d="M11 13h10M11 17h10M11 21h7" stroke="#b9c1c8" strokeWidth={1.4} />
    </>
  ),
  cut: (
    <g fill="none">
      <path d="M9 2.5l10.5 18M23 2.5l-10.5 18" stroke="#8aa3b8" strokeWidth={3} />
      <path d="M9.6 2.5l10 17.4" stroke="#dfe8ef" strokeWidth={1} />
      <ellipse cx="9" cy="24.5" rx="4.2" ry="4.8" stroke={BLUE} strokeWidth={2.8} />
      <ellipse cx="23" cy="24.5" rx="4.2" ry="4.8" stroke={BLUE} strokeWidth={2.8} />
    </g>
  ),
  path: (
    <>
      <rect x="1.5" y="7.5" width="29" height="17" rx="1.5" fill={PALE} stroke={BLUE} strokeWidth={1.8} />
      <path d="M6 11.5l2.4 9 2.6-8 2.6 8 2.4-9" fill="none" stroke="#1b5c98" strokeWidth={2} />
      <path d="M18.5 19.5h2M22.5 19.5h2M26 19.5h1.6" stroke="#1b5c98" strokeWidth={2} />
    </>
  ),
  lnk: (
    <>
      {board}
      <path d="M11.5 12.5h13v13h-13z" fill="#fff" stroke={BLUE} strokeWidth={1.4} />
      <path d="M14 23.5c0-4 1.6-6 5-6.2V14.4l4 4.4-4 4.2v-2.8c-2.2 0-3.8 1-5 3.3z" fill={BLUE} />
    </>
  ),
  easy: (
    <>
      {sheet(9.5, 4.5, 18, 24, [14, 18.5, 23])}
      {arrow("M2.5 11V6.5A4 4 0 0 1 6.5 2.5H12V.8l5 3.7-5 3.7V6.5H7V11z")}
    </>
  ),
  move: (
    <>
      {at("folder")}
      {arrow("M13.5 22.5l8.5-7.5v4.4h8.5v6.2H22V30z")}
    </>
  ),
  copyto: (
    <>
      {at("folder")}
      {sheet(12.5, 7.5, 11, 14, [14, 17], "#5b9bd5", 3.5)}
      {sheet(18.5, 13.5, 11, 14, [20, 23], "#5b9bd5", 3.5)}
    </>
  ),
  del: (
    <path
      d="M4.5 4.5C8 4 10 7 15.6 12.6C19.5 8 23 4.6 27.5 2.5C24.8 6.6 21.8 10.6 18.8 15.6C22.6 19.6 26 23.6 28.5 28.5C24.6 28.6 21 25 15.8 20C12.6 24 10 27.4 7.5 30C6 29.8 4.8 29 4 27.5C6.6 24.6 9.4 21 12.4 16.6C9.6 13 6.6 9 4.5 4.5Z"
      fill="#dc2f1e"
      stroke="#a31a0e"
      strokeLinejoin="round"
    />
  ),
  rename: (
    <>
      <rect x="1.5" y="9.5" width="27" height="13" fill="#eef6fd" stroke={BLUE} strokeWidth={1.6} />
      <rect x="4.5" y="12.5" width="13" height="7" fill={BLUE} />
      <path
        d="M18.5 3.5q3 0 4 2q1-2 4-2M18.5 28.5q3 0 4-2q1 2 4 2M22.5 5.5v21"
        fill="none"
        stroke="#fff"
        strokeWidth={4}
      />
      <path
        d="M18.5 3.5q3 0 4 2q1-2 4-2M18.5 28.5q3 0 4-2q1 2 4 2M22.5 5.5v21"
        fill="none"
        stroke="#54687a"
        strokeWidth={2}
      />
    </>
  ),
  newfolder: at("folder"),
  newitem: (
    <>
      <path d="M2.5 2.5h23v20h-23z" fill="#c7e1f7" stroke={BLUE} strokeWidth={1.6} />
      <path d="M2.5 7h23M8 7v15.5" stroke={BLUE} strokeWidth={1.6} />
      {sheet(11.5, 9.5, 17, 20, [17, 21, 25])}
    </>
  ),
  props: (
    <>
      {sheet(4.5, 2.5, 19, 26)}
      {check("M12 18.5l6 8.5L30 11")}
    </>
  ),
  open: at("explorer"),
  openfile: (
    <>
      {sheet(4.5, 2.5, 19, 26, [9, 13])}
      {arrow("M20.5 11.5l8.5 9h-4.6v10h-7.8v-10H12z")}
    </>
  ),
  edit: (
    <>
      {sheet(3.5, 3.5, 20, 25, [12, 16.5, 21])}
      <path d="M13 26l1.6-5.6L26.4 8.6l4 4L18.6 24.4z" fill="#58a6e4" stroke="#1b5c98" strokeLinejoin="round" />
      <path d="M13 26l1.6-5.6 4 4z" fill="#f3dcb4" stroke="#1b5c98" strokeLinejoin="round" />
    </>
  ),
  history: (
    <>
      {at("folder", -2, -1, 26)}
      <circle cx="20.5" cy="20.5" r="9" fill="#f4fbf1" stroke="#3b9c2c" strokeWidth={3} />
      <path d="M20.5 15v6h4.5" fill="none" stroke="#2c5d23" strokeWidth={2} />
      <path d="M7.6 17.5l3.6 6.5 5-5z" fill="#3b9c2c" />
    </>
  ),
  selall: squares([true, true, true, true]),
  selnone: squares([false, false, false, false]),
  invert: squares([false, true, true, false]),
  nav: (
    <>
      {frame}
      <path d="M3 5h9.5v22H3z" fill="#8ec4f0" />
      <path d="M12.5 5v22" stroke={BLUE} />
      <path d="M5 9h5M5 13h5M5 17h5M5 21h5" stroke="#fff" strokeWidth={1.6} />
      <path d="M16 10h10M16 15h10M16 20h10" stroke="#c3cad0" strokeWidth={1.6} />
    </>
  ),
  preview: (
    <>
      {frame}
      <path d="M18 5h11v22H18z" fill="#8ec4f0" />
      <path d="M18 5v22" stroke={BLUE} />
      <path d="M5.5 10h9M5.5 15h9M5.5 20h9" stroke="#c3cad0" strokeWidth={1.8} />
      <path d="M20 21l3.2-5 2 2.6 1.2-1.6L28 21z" fill="#fff" />
    </>
  ),
  dpane: (
    <>
      {frame}
      <path d="M18 5h11v22H18z" fill={PALE} />
      <path d="M18 5v22" stroke={BLUE} />
      <path d="M5.5 10h9M5.5 15h9M5.5 20h9" stroke="#c3cad0" strokeWidth={1.8} />
      <path d="M20.5 10h6M20.5 14h6M20.5 18h6M20.5 22h4" stroke={BLUE} strokeWidth={1.8} />
    </>
  ),
  large: cells(2, 15, 11.5, 2.5),
  medium: cells(3, 10, 6.5, 2.5),
  small: (
    <>
      {[4, 13.5, 23].flatMap((y) =>
        [2.5, 17.5].map((x) => (
          <g key={`${x}${y}`}>
            <rect x={x} y={y} width="5" height="5" fill={PALE} stroke={BLUE} />
            <path d={`M${x + 7} ${y + 2.5}h5.5`} stroke="#6b757f" strokeWidth={1.8} />
          </g>
        )),
      )}
    </>
  ),
  list: rows(10, 11),
  details: rows(10, 20),
  tiles: (
    <>
      {[3.5, 18.5].map((y) => (
        <g key={y}>
          <rect x="2.5" y={y} width="10" height="10" fill={PALE} stroke={BLUE} strokeWidth={1.4} />
          <path d={`M15.5 ${y + 3}h14`} stroke="#4a545e" strokeWidth={1.8} />
          <path d={`M15.5 ${y + 7.5}h9`} stroke="#a5aeb6" strokeWidth={1.8} />
        </g>
      ))}
    </>
  ),
  sort: (
    <>
      {arrow("M6.5 3.5h5v17h4L9 29 2.5 20.5h4z")}
      <path d="M18.5 6h11M18.5 12.5h8.5M18.5 19h6M18.5 25.5h3.5" stroke="#6b757f" strokeWidth={2.4} />
    </>
  ),
  restore: (
    <>
      {at("recycle-empty", 5, 5, 27)}
      <path
        d="M4 15C4 7.5 9 3.8 15.5 4V.8l7 5.6-7 5.6V8.6C11.5 8.4 9 10.4 9 15z"
        fill="#5cbb3f"
        stroke="#2d7a1b"
        strokeLinejoin="round"
      />
    </>
  ),
  mail: (
    <>
      <rect x="2.5" y="7.5" width="27" height="18" fill="#fdfdfe" stroke={EDGE} />
      <path d="M2.5 25.5L13 16M29.5 25.5L19 16" stroke="#b7bfc6" />
      <path d="M2.5 7.5L16 19 29.5 7.5z" fill={PALE} stroke={BLUE} strokeLinejoin="round" />
    </>
  ),
  zip: (
    <>
      {at("folder")}
      <path d="M17 5v23" stroke="#7b848c" strokeWidth={4} />
      <path d="M17 5v23" stroke="#e6eaed" strokeWidth={3} strokeDasharray="1.6 1.6" />
      <rect x="14.5" y="15.5" width="5" height="7" rx="1" fill="#c9d0d6" stroke="#5a646d" />
    </>
  ),
  disc: at("dvd"),
  print: (
    <g strokeLinejoin="round">
      <path d="M8.5 2.5h15v10h-15z" fill="#fff" stroke={EDGE} />
      <path d="M2.5 12.5h27v11h-27z" fill="#c5ccd3" stroke="#5f6972" />
      <path d="M3 13h26v3H3z" fill="#eef1f3" />
      <path d="M8.5 19.5h15v10h-15z" fill="#fff" stroke={EDGE} />
      <path d="M11 23h10M11 26h7" stroke="#5b9bd5" strokeWidth={1.4} />
      <circle cx="25.8" cy="18.8" r="1.3" fill="#3fae2e" />
    </g>
  ),
  shield: at("shield"),
  save: (
    <g strokeLinejoin="round">
      <path d="M3.5 3.5h22l3 3v22h-25z" fill="#6f7fc4" stroke="#3b4a92" />
      <path d="M8.5 4h15v10.5h-15z" fill="#fff" stroke="#3b4a92" />
      <path d="M11 7.5h10M11 10.8h10" stroke="#a9b4dc" strokeWidth={1.6} />
      <path d="M9.5 19.5h13v9h-13z" fill="#dfe4f4" stroke="#3b4a92" />
      <path d="M12 21.5h3.5v5H12z" fill="#3b4a92" />
    </g>
  ),
  undo: (
    <path
      d="M3 12.5L13.5 3v6C23 9 29 14 29 21.5c0 3-1 5.600-3 7.500C26 20.500 21.500 16.500 13.500 16.500V22z"
      fill="#3f8ad6"
      stroke="#1b5599"
      strokeLinejoin="round"
    />
  ),
  redo: (
    <path
      d="M29 12.5L18.500 3v6C9 9 3 14 3 21.500c0 3 1 5.600 3 7.500C6 20.500 10.500 16.500 18.500 16.500V22z"
      fill="#3f8ad6"
      stroke="#1b5599"
      strokeLinejoin="round"
    />
  ),
  media: (
    <g strokeLinejoin="round">
      <path d="M3.5 6.5l3-4h13v25l-3 2h-13z" fill="#aab3bb" stroke="#525c65" />
      <path d="M3.5 6.5h13v23h-13z" fill="#d6dce1" stroke="#525c65" />
      <path d="M6 10.5h8M6 13.5h8" stroke="#6b757f" strokeWidth={1.4} />
      <circle cx="10" cy="24.5" r="1.8" fill="#5fcf49" stroke="#2f8a22" />
      <path d="M13.5 5.5h11v11h-11z" fill="#22292f" />
      <path d="M16.5 5.5h5v5h-5zM16.5 11.5h5v5h-5z" fill="#6fbcee" />
      <path d="M14.8 6v10.5M23.2 6v10.5" stroke="#fff" strokeWidth={1.2} strokeDasharray="1.4 1.4" />
      <path d="M26.5 21V9.5q3 1 4 4.5" fill="none" stroke="#1f7fd0" strokeWidth={2} />
      <ellipse cx="24.4" cy="21.4" rx="2.9" ry="2.2" fill="#1f7fd0" />
    </g>
  ),
  netdrive: (
    <>
      {cable}
      {at("drive", 2, -5, 28)}
    </>
  ),
  netplace: (
    <>
      {cable}
      {at("thispc", 3, -1, 26)}
    </>
  ),
  sysprops: (
    <>
      {at("thispc")}
      <path d="M15 12.5l4 5L27 7.5" fill="none" stroke="#fff" strokeWidth={3.4} />
    </>
  ),
  manage: (
    <>
      {at("thispc", 4, -1, 26)}
      <path d="M2.5 20.5h27v10h-27z" fill="#8f9aa4" stroke="#475059" />
      <path d="M3 21h26v2.5H3z" fill="#d3d9de" />
      <path d="M12.5 20v-2.5h7V20M13.5 24.5h5v3h-5z" fill="#e8b33a" stroke="#475059" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export function RibbonGlyph({ name, size = 16 }: { name: keyof typeof GLYPHS; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
      {GLYPHS[name]}
    </svg>
  );
}
