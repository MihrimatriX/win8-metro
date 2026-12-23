/**
 * The app, charm and project logos: solid white shapes like the ones on the Windows 8.1 Start screen, on a 24×24 grid.
 * Each one fills about 20 units, so they all look equally big on a tile. Parts that show the tile color are real holes
 * (even-odd or a mask), so a logo works on any background. Drawn for this site; no system glyph fonts are used.
 */
import type { ReactNode } from "react";
import type { IconName } from "@/lib/model";

export const F = { fill: "currentColor", stroke: "none" } as const;
const S = { fill: "none", stroke: "currentColor", strokeLinecap: "butt" } as const;

export const dot = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
const box = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;
const poly = (...pts: number[]) => `M${pts.map((v, i) => (i && i % 2 === 0 ? `L${v}` : v)).join(" ")}Z`;

/** The Windows 8 logo: a four-pane window seen in perspective, in percent of its box. */
export const WIN_PANES = [
  "0,14.2 40.9,8.6 40.9,47.9 0,48.1",
  "45.8,7.9 100,0 100,47.4 45.8,47.8",
  "0,52.2 40.9,52.4 40.9,91.8 0,86.2",
  "45.8,52.7 100,52.8 100,100 45.8,92.4",
];
const winLogo = (x: number, y: number, w: number, h: number) =>
  WIN_PANES.map((pane) =>
    poly(...pane.split(/[ ,]/).map((v, i) => +(i % 2 ? y + (+v / 100) * h : x + (+v / 100) * w).toFixed(2))),
  ).join("");

/** A gear with a wide hole; `turn` moves the teeth off the top, like the Settings charm. */
function gear(cx: number, cy: number, rOut: number, rIn: number, teeth: number, hole: number, turn = 0) {
  const pts: string[] = [];
  const pitch = (Math.PI * 2) / teeth;
  const at = (r: number, a: number) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  for (let k = 0; k < teeth; k++) {
    const a = (k + turn) * pitch - Math.PI / 2;
    const b = a + pitch / 2;
    pts.push(at(rIn, a - pitch * 0.24), at(rOut, a - pitch * 0.17), at(rOut, a + pitch * 0.17));
    pts.push(at(rIn, a + pitch * 0.24), at(rIn * 1.02, b));
  }
  return `M${pts.join("L")}Z${dot(cx, cy, hole)}`;
}

/** Rays around a point: [count, inner radius, outer radius, start in steps]. */
const rays = (cx: number, cy: number, n: number, r1: number, r2: number, from = 0, every = 1) =>
  Array.from({ length: Math.ceil(n / every) }, (_, i) => {
    const a = ((from + i * every) * 2 * Math.PI) / n;
    const at = (r: number) => `${(cx + r * Math.sin(a)).toFixed(2)} ${(cy - r * Math.cos(a)).toFixed(2)}`;
    return `M${at(r1)}L${at(r2)}`;
  }).join("");

/** An arc on a circle, angles in degrees clockwise from three o'clock. */
function arc(cx: number, cy: number, r: number, from: number, to: number) {
  const at = (d: number) =>
    `${(cx + r * Math.cos((d * Math.PI) / 180)).toFixed(2)} ${(cy + r * Math.sin((d * Math.PI) / 180)).toFixed(2)}`;
  return `M${at(from)}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${at(to)}`;
}

/** Everything in `children`, with `holes` (drawn in black) cut out of it. */
const Cut = ({ id, holes, children }: { id: string; holes: ReactNode; children: ReactNode }) => (
  <>
    <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
      <rect width="24" height="24" fill="#fff" stroke="none" />
      <g fill="none" stroke="#000" strokeLinecap="butt">
        {holes}
      </g>
    </mask>
    <g mask={`url(#${id})`}>{children}</g>
  </>
);

const CLOUD_BACK = `${dot(4, 14.6, 3)}${dot(7.6, 11.2, 4)}${dot(13, 9.4, 4.4)}M4 11.6v6h10v-8z`;
const CLOUD_FRONT = `${dot(8.8, 15.8, 2.9)}${dot(12.9, 13, 4.5)}${dot(17.4, 13.8, 3.3)}${dot(20.1, 15.8, 2.9)}M8.8 15v3.7h11.3V15z`;

/** The Internet Explorer "e": letter and orbit in one shape. */
export const IE_LETTER =
  "M22.6 12.5C22.6 10.8 22.2 9.2 21.4 7.9C24.6 .5 17.9 1.6 17.6 1.7C16.1 2 14.8 2.4 13.6 3H13.1C8.5 3 4.8 6.1 3.8 10.4C6.2 7.7 7.8 6.6 8.8 6.2C5.8 8.9 3.2 12.7 1.9 16C-.8 25.7 7.7 21.7 8.9 21C10.1 21.7 11.6 22 13.1 22C17.2 22 20.7 19.4 22.1 15.7H17A4.3 4.3 0 0 1 8.9 13.7H22.5Q22.6 13.1 22.6 12.5Z" +
  "M20.8 3.1C21.7 3.7 22.3 4.5 21.2 7.5C20.1 5.7 18.5 4.4 16.5 3.6C17.4 3.2 19.6 2.3 20.8 3.1Z" +
  "M3.4 21C2.7 20.3 2.6 18.7 4.1 15.6C4.8 17.8 6.3 19.6 8.2 20.7C7.3 21.2 4.7 22.4 3.4 21Z" +
  "M8.9 11.1C9 8.9 10.9 7.2 13.2 7.2S17.4 8.9 17.5 11.1Z";

const CALENDAR = [0, 1, 2, 3]
  .flatMap((r) => [0, 1, 2, 3, 4].map((c) => [r, c]))
  // The month starts on the second day and ends before the last one.
  .filter(([r, c]) => !(r === 0 && c === 0) && !(r === 3 && c === 4))
  .map(([r, c]) => box(+(4.6 + c * 3.1).toFixed(1), +(7.3 + r * 3.05).toFixed(2), 2.4, 2.35))
  .join("");

const BARS = [
  [16, 14.2],
  [13.4, 11.6],
  [10.8, 10.4],
  [11.6, 13.3],
  [13.4, 11.6],
  [10.8, 9],
  [9, 7.6],
]
  .map(([a, b], i) => {
    const x = +(2.1 + i * 2.95).toFixed(2);
    return poly(x, a, x + 2.05, b, x + 2.05, 21.4, x, 21.4);
  })
  .join("");

type Glyph = ReactNode | ((uid: string) => ReactNode);

export const LOGOS = {
  // ---- Store apps ----
  mail: <path {...F} d="M2 5h20v1.1L12.9 12.3q-.9.6-1.8 0L2 6.1zM2 7.7l8.6 5.9q1.4.9 2.8 0L22 7.7V19H2z" />,
  calendar: <path {...F} fillRule="evenodd" d={`${box(2, 3, 20, 18.5)}${box(3.7, 6.3, 16.6, 13.5)}${CALENDAR}`} />,
  photos: (
    <>
      <path {...F} fillRule="evenodd" d={`${box(2.5, 2.5, 19, 19)}${box(4.1, 4.1, 15.8, 13.2)}`} />
      <path {...F} d="M5 16.5v-3.3l2.5-2.7 2.7 1.5 1.7 2.2 2.8-.8 4.3 1.9v1.2z" />
      <path {...F} d={dot(15.1, 8, 1.35)} />
      <path {...S} strokeWidth="0.55" d={rays(15.1, 8, 8, 1.9, 2.8)} />
    </>
  ),
  people: (
    <g {...F}>
      <ellipse cx="7.7" cy="8.9" rx="3.2" ry="3.7" />
      <path d="M1.3 20c0-4.7 1.2-6.6 4.3-7.1 1.2.9 3 .9 4.2 0 3.1.5 4.3 2.4 4.3 7.1z" />
      <ellipse cx="16.7" cy="7" rx="3.1" ry="3.6" />
      <path d="M12.5 11.9c.6-.6 1.3-.9 2.1-1 1.2.9 3 .9 4.2 0 2.9.5 4 2.3 4 6.9h-7.4c-.2-3-.9-4.9-2.9-5.9z" />
    </g>
  ),
  user: (
    <g {...F}>
      <ellipse cx="12" cy="7.7" rx="4.1" ry="4.7" />
      <path d="M3.6 21.5c0-5.8 1.6-8.1 5.6-8.8 1.6 1.2 4 1.2 5.6 0 4 .7 5.6 3 5.6 8.8z" />
    </g>
  ),
  music: (
    <>
      <path {...S} strokeWidth="1.9" d="M4.6 17.4a9.2 9.2 0 1 1 14.8 0" />
      <path
        {...F}
        d="M7.3 12.9c1.3-.4 2.1 0 2.3 1l1 5.2c.2 1-.3 1.7-1.4 1.9-1.9.3-3.5-.9-3.9-3.2-.4-2.4.3-4.4 2-4.9zM16.7 12.9c-1.3-.4-2.1 0-2.3 1l-1 5.2c-.2 1 .3 1.7 1.4 1.9 1.9.3 3.5-.9 3.9-3.2.4-2.4-.3-4.4-2-4.9z"
      />
    </>
  ),
  video: (
    <>
      <path {...F} fillRule="evenodd" d={`${box(2, 4.5, 20, 15)}${box(3.7, 6.2, 16.6, 11.6)}`} />
      <path {...F} fillRule="evenodd" d={`${dot(12, 12, 3.5)}M11 10.2v3.6l2.9-1.8z`} />
    </>
  ),
  achievements: (
    <path
      {...F}
      fillRule="evenodd"
      d={`M7 5.9c1.5-.2 2.6.4 3.5 1.3h3C14.4 6.3 15.5 5.7 17 5.9c2.3.3 3.3 2.3 4.2 5.5.9 3.1 1.5 6.5 0 7.3-1.4.7-3.1-1-4.7-2.9-.7-.8-1.2-1.1-2-1.1h-5c-.8 0-1.3.3-2 1.1-1.6 1.9-3.3 3.6-4.7 2.9-1.5-.8-.9-4.2 0-7.3C3.7 8.2 4.7 6.2 7 5.9z${dot(12, 9.6, 1.15)}`}
    />
  ),
  camera: (
    <path
      {...F}
      fillRule="evenodd"
      d={`M2 7.2h1.5V5.7h3.2v1.5h1L8.9 4.9h5.9l1.2 2.3H22v12H2z${dot(11.9, 13, 4.9)}${dot(11.9, 13, 3.9)}${dot(11.9, 13, 2.5)}${box(17.9, 8.6, 2.4, 1.5)}`}
    />
  ),
  weather: (
    <>
      <path {...F} d={dot(12, 12, 5.6)} />
      <path {...S} strokeWidth="1.3" d={rays(12, 12, 16, 7.1, 10.6, 0, 2)} />
      <path {...S} strokeWidth="1" d={rays(12, 12, 16, 7.3, 9.2, 1, 2)} />
    </>
  ),
  news: (
    <path
      {...F}
      fillRule="evenodd"
      d={`${box(1.8, 4.2, 18.4, 15.8)}${box(3.6, 6.9, 14.8, 1.1)}${box(3.6, 9.9, 6.8, 7.2)}${box(12, 9.9, 5, 1.05)}${box(12, 12.95, 6.4, 1.05)}${box(12, 16, 6.4, 1.05)}${box(21, 6.3, 1.4, 13.7)}`}
    />
  ),
  sports: (
    <>
      <path
        {...F}
        d="M5.7 2h12.6c0 7.3-1.2 10.5-4.6 13.3v1.9h-3.4v-1.9C6.9 12.5 5.7 9.3 5.7 2zM8.5 18.1h7l1.1 4H7.4z"
      />
      <path
        {...S}
        strokeWidth="1.5"
        d="M6 4.3H4.3c-1 0-1.6.6-1.6 1.6 0 3.2 1.9 5.4 4.8 5.7M18 4.3h1.7c1 0 1.6.6 1.6 1.6 0 3.2-1.9 5.4-4.8 5.7"
      />
    </>
  ),
  finance: (
    <>
      <path {...F} d={BARS} />
      <path {...S} strokeWidth="2.2" d="M1.7 12.3 9 5.7l4.3 4L19.8 3.7" />
      <path {...F} d="M16.3 2H22v5.9z" />
    </>
  ),
  travel: (
    <>
      <path
        {...F}
        fillRule="evenodd"
        d={`M3.5 7.3h17q1.5 0 1.5 1.5v10.4q0 1.5-1.5 1.5h-17Q2 20.7 2 19.2V8.8q0-1.5 1.5-1.5z${box(5.7, 7.3, 1.1, 13.4)}${box(17.2, 7.3, 1.1, 13.4)}`}
      />
      <path {...S} strokeWidth="1.7" d="M8.3 7.5V4.2h7.4v3.3" />
    </>
  ),
  food: (
    <path
      {...F}
      fillRule="evenodd"
      d="M5.9 2h12.2q1 0 1 1v18q0 1-1 1H5.9q-1 0-1-1V3q0-1 1-1zM7 4.6v4.2q0 1.9 1.5 2.3v8.5h1.2v-8.5q1.5-.4 1.5-2.3V4.6h-.8v4h-.9v-4h-.8v4h-.9v-4zM14.9 4.5c-1.3 0-2.2 1.4-2.2 3.2 0 1.5.6 2.7 1.6 3.1v8.8h1.2v-8.8c1-.4 1.6-1.6 1.6-3.1 0-1.8-.9-3.2-2.2-3.2z"
    />
  ),
  health: (uid) => (
    <Cut
      id={`${uid}hf`}
      holes={
        <>
          <path strokeWidth="1.35" strokeLinejoin="miter" d="M0 11.7h5.3l1.9-4.8 2.9 9.2 2.3-6.4 1.5 2.9h3.5" />
          <circle cx="17.7" cy="12.6" r="1.15" fill="#000" stroke="none" />
        </>
      }
    >
      <path
        {...F}
        d="M12 21.5C8 18.6 1.5 14.3 1.5 8.9 1.5 5.5 4 3 7.1 3c2.1 0 3.9 1.1 4.9 2.9C13 4.1 14.8 3 16.9 3c3.1 0 5.6 2.5 5.6 5.9 0 5.4-6.5 9.7-10.5 12.6z"
      />
    </Cut>
  ),
  maps: (uid) => (
    <Cut
      id={`${uid}mp`}
      holes={
        <path
          strokeWidth="1.05"
          d="M1 16.3C3.6 12.6 6 10.2 8.3 9.5c2.6 1.9 5 2.6 7.6 2.5 2.7-1.7 4.8-3 7.1-4.1M8.3 14.1l7.6 2.7 7.1-4.5M12.3 11.3v10M19.3 9.9v10M1 20.9c2.2-4 4.6-6.5 7.3-7.6"
        />
      }
    >
      <path
        {...F}
        d={`${poly(1.7, 6.9, 7.9, 3.4, 7.9, 17.4, 1.7, 20.7)}${poly(8.7, 3.4, 15.5, 6.3, 15.5, 20.6, 8.7, 17.4)}${poly(16.3, 6.3, 22.4, 3.4, 22.4, 17.3, 16.3, 20.6)}`}
      />
    </Cut>
  ),
  alarms: (
    <>
      <circle {...S} cx="12" cy="13.2" r="7.4" strokeWidth="2.1" />
      <path {...S} strokeWidth="1.7" d="M12 8.9v4.9h3.7" />
      <path {...F} d="M1.9 8.7a4.9 4.9 0 0 1 6.6-6zM22.1 8.7a4.9 4.9 0 0 0-6.6-6z" />
      <path {...S} strokeWidth="2.1" d="m6.9 18.7-2.3 3M17.1 18.7l2.3 3" />
    </>
  ),
  soundrec: (
    <>
      <rect {...F} x="8.7" y="1.8" width="6.6" height="12.2" rx="3.3" />
      <path {...S} strokeWidth="1.8" d="M5.4 9.9v1.2a6.6 6.6 0 0 0 13.2 0V9.9" />
      <path {...F} d="M11.1 17.5h1.8v2.8h3.7v1.9H7.4v-1.9h3.7z" />
    </>
  ),
  calculator: (
    <path
      {...F}
      fillRule="evenodd"
      d={`M5.5 2h13q1 0 1 1v18q0 1-1 1h-13q-1 0-1-1V3q0-1 1-1z${box(6.7, 4.3, 10.6, 3.9)}${[10.3, 14, 17.7].flatMap((y) => [6.7, 10.7, 14.7].map((x) => box(x, y, 2.6, 2.2))).join("")}`}
    />
  ),
  // The curl on the left is the top of the scroll.
  reader: (
    <path
      {...S}
      strokeWidth="1.75"
      d="M8.8 5.9h13M20.3 9.2H4.7A2.35 2.35 0 1 1 7 6.9v.6M5.7 12.5h16.8M3.9 15.8h16.9M5.7 19.1h16.8"
    />
  ),
  // Two clouds; the back one is cut away around the front one so they read as separate shapes.
  skydrive: (uid) => (
    <>
      <Cut id={`${uid}sk`} holes={<path d={CLOUD_FRONT} fill="#000" strokeWidth="1.9" />}>
        <path {...F} d={CLOUD_BACK} />
      </Cut>
      <path {...F} d={CLOUD_FRONT} />
    </>
  ),
  // The Store's shopping bag, seen from the side.
  projects: (
    <>
      <path
        {...F}
        fillRule="evenodd"
        d={`${poly(3.2, 7.9, 16.4, 5.3, 20.8, 7.4, 20.8, 20.3, 17.2, 22, 3.2, 18.7)}${winLogo(6, 9.2, 8.3, 8.7)}`}
      />
      <path
        {...S}
        strokeWidth="1"
        d="M6.9 7.6c0-3.7 1.7-5.8 3.9-5.8 1.9 0 3.1 1.4 3.4 4M9.9 6.8c.2-3 1.6-5 3.5-5 1.8 0 3 1.5 3.3 3.8"
      />
    </>
  ),
  help: (
    <>
      <circle {...S} cx="12" cy="12" r="9.2" strokeWidth="1.9" />
      <path {...S} strokeWidth="2.3" d="M8.5 9.9c0-2 1.5-3.2 3.6-3.2s3.5 1.2 3.5 3c0 2.4-3.5 2.6-3.5 5.2" />
      <path {...F} d={box(10.9, 16, 2.4, 2.3)} />
    </>
  ),
  desktop: (
    <path
      {...F}
      fillRule="evenodd"
      d={`${box(2, 4, 20, 13.3)}${box(3.7, 5.7, 16.6, 9.9)}M10.8 17.3h2.4v2h3.2V21H7.6v-1.7h3.2z`}
    />
  ),
  settings: <path {...F} fillRule="evenodd" d={gear(12, 12, 10.6, 7.9, 8, 5.1, 0.5)} />,
  ie: <path {...F} fillRule="evenodd" d={IE_LETTER} />,

  // ---- Charms ----
  search: (
    <>
      <circle {...S} cx="14.9" cy="8.6" r="5.9" strokeWidth="2.1" />
      <path {...S} strokeWidth="3" strokeLinecap="round" d="m10 13.6-5.9 6" />
    </>
  ),
  share: (
    <>
      <path
        {...S}
        strokeWidth="2.3"
        d={`${arc(12.3, 12, 8.3, 205, 295)}${arc(12.3, 12, 8.3, 326, 420)}${arc(12.3, 12, 8.3, 85, 175)}`}
      />
      <path {...F} d={`${dot(16.5, 4.8, 2.9)}${dot(4, 12, 2.9)}${dot(16.5, 19.2, 2.9)}`} />
    </>
  ),
  start: <path {...F} d={winLogo(2, 2, 20, 20)} />,
  devices: (
    <>
      <path {...S} strokeWidth="2.4" d="M5.4 5.9h11a4 4 0 0 1 4 4v4.2a4 4 0 0 1-4 4h-11" />
      <path {...F} d={box(1.9, 8.7, 9, 6.6)} />
    </>
  ),

  // ---- The projects, which the Store lists as apps of their own ----
  // 3D Blog: the ringed planet of its intro.
  "p-blog": (uid) => (
    <>
      <Cut id={`${uid}pb`} holes={<path strokeWidth="3.6" d="M2.3 16.6C6.5 17.8 17.8 12.2 21.7 7.4" />}>
        <path {...F} d={dot(12, 12, 6.9)} />
      </Cut>
      <path
        {...S}
        strokeWidth="1.7"
        d="M7 7.3C3.4 10 .9 14.3 2.2 16.2c1.7 2.4 8.7.2 13.7-3.5C21 9 23.3 5.6 21.9 4.1c-.9-.9-3-.8-5.5 0"
      />
    </>
  ),
  // Console Showcase: a handheld with a screen between its sticks.
  "p-console": (
    <path
      {...F}
      fillRule="evenodd"
      d={`M5.5 6h13A4.5 4.5 0 0 1 23 10.5v3a4.5 4.5 0 0 1-4.5 4.5h-13A4.5 4.5 0 0 1 1 13.5v-3A4.5 4.5 0 0 1 5.5 6z${box(6.9, 7.6, 10.2, 8.8)}M3.5 9.5h1.2v1.2h1.2v1.2H4.7v1.2H3.5v-1.2H2.3v-1.2h1.2z${dot(20, 10, 0.9)}${dot(20, 13, 0.9)}`}
    />
  ),
  // Metro Showcase: a group of tiles.
  "p-metro": (
    <path
      {...F}
      d={`${box(2.5, 2.5, 12.3, 5.8)}${box(15.7, 2.5, 5.8, 5.8)}${box(2.5, 9.2, 5.8, 5.8)}${box(9.2, 9.2, 12.3, 12.3)}${box(2.5, 15.9, 2.5, 2.5)}${box(5.8, 15.9, 2.5, 2.5)}${box(2.5, 19, 2.5, 2.5)}${box(5.8, 19, 2.5, 2.5)}`}
    />
  ),
  // Neon Drift: a car against a striped sun.
  "p-drift": (uid) => (
    <>
      <Cut
        id={`${uid}nd`}
        holes={
          <>
            <path strokeWidth="0.9" d="M0 7.7h24M0 10.2h24" />
            <path fill="#000" strokeWidth="1.8" d="M7.6 12h8.8l2 3.4 1.9 1v5H3.7v-5l1.9-1z" />
          </>
        }
      >
        <path {...F} d="M2.6 13.5a9.4 9.4 0 1 1 18.8 0z" />
      </Cut>
      <path
        {...F}
        fillRule="evenodd"
        d={`M7.9 12.3h8.2l2 3.5 2.1 1.1V21.8h-3V20.3H6.8v1.5h-3V16.9l2.1-1.1zM8.7 13.5l-1.2 2.2h9L15.3 13.5z${box(5.3, 17.3, 2.7, 1.3)}${box(16, 17.3, 2.7, 1.3)}`}
      />
    </>
  ),
  // Atlas: a globe under a map pin.
  "p-atlas": (uid) => (
    <>
      <Cut
        id={`${uid}at`}
        holes={
          <path
            fill="#000"
            strokeWidth="1.8"
            d="M16.9 1.7a4.7 4.7 0 0 1 4.7 4.7c0 3.3-4.7 7.9-4.7 7.9s-4.7-4.6-4.7-7.9a4.7 4.7 0 0 1 4.7-4.7z"
          />
        }
      >
        <g {...S} strokeWidth="1.6">
          <circle cx="10.6" cy="13.4" r="8.3" />
          <ellipse cx="10.6" cy="13.4" rx="3.7" ry="8.3" />
          <path d="M2.3 13.4h16.6M3.6 9h14M3.6 17.8h14" />
        </g>
      </Cut>
      <path
        {...F}
        fillRule="evenodd"
        d={`M16.9 1.7a4.7 4.7 0 0 1 4.7 4.7c0 3.3-4.7 7.9-4.7 7.9s-4.7-4.6-4.7-7.9a4.7 4.7 0 0 1 4.7-4.7z${dot(16.9, 6.3, 1.8)}`}
      />
    </>
  ),
  // Echo: a speech bubble that carries a sound wave.
  "p-echo": (
    <path
      {...F}
      fillRule="evenodd"
      d={`M4 3.2h16a2 2 0 0 1 2 2v10.4a2 2 0 0 1-2 2h-8.3L6.6 21.8v-4.2H4a2 2 0 0 1-2-2V5.2a2 2 0 0 1 2-2z${box(5.3, 9, 1.4, 2.8)}${box(8.3, 7, 1.4, 6.8)}${box(11.3, 5.4, 1.4, 10)}${box(14.3, 7.6, 1.4, 5.6)}${box(17.3, 9, 1.4, 2.8)}`}
    />
  ),
  // Dune OS: dunes under a low sun.
  "p-dune": (
    <g {...F}>
      <path d={dot(16.2, 7, 3.5)} />
      <path d="M1.5 15.7C5 14.8 7 10.6 9.6 10.6c2 0 2.7 2.6 5.3 4.1-4.6-.3-8.7 1.7-13.4 3.3z" />
      <path d="M1.5 19.3c5.2-1.3 8.6-3.6 13.2-3.4 3.3.1 5.2 1.5 7.8 1.7v3.9h-21z" />
    </g>
  ),
  // Shardlight: a cut crystal.
  "p-shard": (
    <path
      {...F}
      d={`${poly(11.5, 1.8, 11.5, 8.3, 5.3, 9.7)}${poly(12.5, 1.8, 12.5, 8.3, 18.7, 9.7)}${poly(4.9, 10.8, 11.5, 9.3, 11.5, 22.2)}${poly(19.1, 10.8, 12.5, 9.3, 12.5, 22.2)}`}
    />
  ),
} satisfies Partial<Record<IconName, Glyph>>;
