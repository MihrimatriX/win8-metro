"use client";
/** The Windows 8 lock screen, redrawn from scratch as SVG in its spirit: a flat-color Seattle skyline. */
import { useId } from "react";

type Props = { className?: string; viewBox?: string };

/** Deterministic noise in 0..1, so server and browser light the same windows. */
const noise = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const f = (n: number) => n.toFixed(2);

/** Rows of windows on a flat building. */
const windows = (x: number, y: number, cols: number, rows: number, fill: string, dx = 2.2, dy = 3) =>
  Array.from({ length: cols * rows }, (_, i) => {
    const c = i % cols;
    const r = Math.floor(i / cols);
    return noise(x * 3 + i) > 0.24 ? (
      <rect key={`${x}-${i}`} x={f(x + c * dx)} y={f(y + r * dy)} width="1.1" height="1.7" fill={fill} />
    ) : null;
  });

export function Skyline({ className, viewBox = "0 0 160 90" }: Props) {
  const uid = useId().replace(/[:«»]/g, "");
  const u = (n: string) => `url(#${uid}-${n})`;
  const rays = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const w = Math.PI / 24 / 1.05;
    const p = (t: number) => `${f(112 + Math.cos(t) * 150)} ${f(44 + Math.sin(t) * 150)}`;
    return <path key={i} d={`M112 44L${p(a - w)}L${p(a + w)}Z`} fill="#fff" opacity={i % 2 ? 0.07 : 0.13} />;
  });
  const tree = (x: number, y: number, s: number, fill: string) => (
    <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
      <path d="M0-14L4-7H2.4L5.6-2H-5.6L-2.4-7H-4Z" />
      <rect x="-.7" y="-2" width="1.4" height="3" />
    </g>
  );
  return (
    <svg className={className} viewBox={viewBox} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b6e86" />
          <stop offset="0.5" stopColor="#2fa8a6" />
          <stop offset="0.82" stopColor="#f3d9a0" />
        </linearGradient>
        <linearGradient id={`${uid}-road`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#d6401f" />
          <stop offset="1" stopColor="#f58a1f" />
        </linearGradient>
        <linearGradient id={`${uid}-fade`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#06303f" stopOpacity="0.55" />
          <stop offset="0.55" stopColor="#06303f" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="160" height="90" fill={u("sky")} />
      {rays}
      <circle cx="112" cy="44" r="27" fill="#f9e7b9" opacity="0.5" />
      <circle cx="112" cy="44" r="20" fill="#fdf3d3" />
      {/* clouds: stacked flat pills */}
      <g fill="#fff" opacity="0.85">
        <rect x="58" y="15" width="24" height="2.6" rx="1.3" />
        <rect x="64" y="12" width="13" height="2.6" rx="1.3" />
        <rect x="132" y="22" width="21" height="2.4" rx="1.2" />
        <rect x="138" y="19.2" width="10" height="2.4" rx="1.2" />
      </g>
      {/* the mountain */}
      <path d="M10 70L38 38L45 43L52 33L60 41L88 70Z" fill="#3e7d95" />
      <path d="M38 38L45 43L52 33L60 41L64 45.2L58 44L54 49L50 43.5L44 51L40 46L32.4 44.4Z" fill="#f4fbfb" />
      <path d="M52 33L60 41L88 70H62L56 52Z" fill="#2c6880" opacity="0.6" />
      {/* far city */}
      <g fill="#1f6f80">
        <path d="M66 72V52H72V72ZM74 72V46H79V72ZM81 72V55H88V72ZM136 72V50H142V72ZM144 72V44L149 41V72ZM151 72V54H160V72Z" />
      </g>
      {/* near city */}
      <path d="M84 78V49H92V78Z" fill="#7a2f52" />
      {windows(85.3, 51.5, 3, 7, "#f3b34c")}
      <path d="M124 78V40H128V36.5H132V40H134V78Z" fill="#a63446" />
      {windows(125.4, 42.5, 4, 10, "#f9d28a", 2)}
      <path d="M136 80V56H146V80Z" fill="#e0662b" />
      {windows(137.5, 58.5, 4, 6, "#7a2f52")}
      <path d="M147 80V48L156 44V80Z" fill="#5a2a5e" />
      {windows(148.6, 50, 3, 8, "#f58a1f")}
      <path d="M72 80V60H83V80Z" fill="#d9902a" />
      {windows(73.6, 62.5, 4, 5, "#7a2f52")}
      {/* the needle */}
      <g>
        <path d="M112 9L112.5 20H111.5Z" fill="#c8401f" />
        <path d="M107 24.5L112 19.5L117 24.5Z" fill="#fff" />
        <path d="M101 26.5Q112 22.5 123 26.5L119 29.3H105Z" fill="#c8401f" />
        <path d="M105 29.3H119L116.4 31.8H107.6Z" fill="#7a1f14" />
        <path d="M110.4 31.8H113.6L112.9 52L117.2 80H113.8L112 58L110.2 80H106.8L111.1 52Z" fill="#fff" />
        <path d="M112 31.8H113.6L112.9 52L117.2 80H113.8L112 58Z" fill="#d7e3e2" />
        <path d="M108.6 63H115.4L115.7 65H108.3Z" fill="#c8401f" />
      </g>
      {/* hills, trees and the swooping monorail */}
      <path d="M0 76Q40 62 84 74T160 71V90H0Z" fill="#12525a" />
      {[
        [8, 76, 0.8],
        [15, 74.5, 1.05],
        [22, 74, 0.75],
        [48, 71.5, 0.9],
        [55, 71.8, 0.7],
        [94, 77.5, 0.8],
        [100, 78, 1],
        [128, 77, 0.8],
        [153, 75, 0.9],
      ].map(([x, y, s]) => tree(x, y, s, "#0b3b44"))}
      <path d="M-4 86C30 66 62 88 96 80S140 66 166 74V79.5C140 72 126 79.5 98 86S34 74-4 94Z" fill={u("road")} />
      <path d="M-4 88.4C30 69 62 90.6 96 82.4S140 68.6 166 76.6" fill="none" stroke="#ffe0a3" strokeWidth="0.7" />
      <g transform="rotate(-8 60 80)">
        <rect x="50" y="75.4" width="22" height="4.6" rx="2" fill="#fdf3d3" />
        <path
          d="M52 76.6H55V78.4H52ZM56.4 76.6H59.4V78.4H56.4ZM60.8 76.6H63.8V78.4H60.8ZM65.2 76.6H68.2V78.4H65.2Z"
          fill="#12525a"
        />
      </g>
      <path d="M0 88Q60 80 160 87V90H0Z" fill="#0b3b44" />
      <rect width="160" height="90" fill={u("fade")} />
    </svg>
  );
}
