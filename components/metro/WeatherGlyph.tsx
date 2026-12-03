/** Line-art weather glyphs in the Metro style, drawn in currentColor. Shared by the Weather app and its live tile. */
import type { Sky } from "@/lib/live";

const sun = (cx: number, cy: number, r: number) => (
  <g>
    <circle cx={cx} cy={cy} r={r} />
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4;
      return (
        <line
          key={i}
          x1={cx + Math.cos(a) * (r + 4)}
          y1={cy + Math.sin(a) * (r + 4)}
          x2={cx + Math.cos(a) * (r + 9)}
          y2={cy + Math.sin(a) * (r + 9)}
        />
      );
    })}
  </g>
);
const moon = (cx: number, cy: number, r: number) => (
  <path
    d={`M${cx + r * 0.3} ${cy - r} a${r} ${r} 0 1 0 ${r * 0.7} ${r * 1.55} a${r * 0.8} ${r * 0.8} 0 0 1 ${-r * 0.7} ${-r * 1.55}z`}
  />
);
const cloud = "M16 46h30a10 10 0 0 0 0-20 14 14 0 0 0-27-3A11.5 11.5 0 0 0 16 46z";
const drops = (n: number, long: boolean) =>
  Array.from({ length: n }, (_, i) => {
    const x = 20 + i * (24 / Math.max(1, n - 1));
    return <line key={i} x1={x} y1={52} x2={x - 3} y2={long ? 61 : 56} />;
  });

export function WeatherGlyph({ sky, day = true, size = 64 }: { sky: Sky; day?: boolean; size?: number }) {
  let art;
  switch (sky) {
    case "clear":
      art = day ? sun(32, 32, 11) : moon(30, 32, 13);
      break;
    case "partly":
      art = (
        <>
          <g transform="translate(10 -8) scale(0.7)">{day ? sun(32, 32, 11) : moon(30, 32, 13)}</g>
          <path d={cloud} fill="var(--glyph-bg, transparent)" />
        </>
      );
      break;
    case "fog":
      art = (
        <>
          <path d={cloud} />
          <line x1={12} y1={53} x2={50} y2={53} />
          <line x1={18} y1={59} x2={56} y2={59} />
        </>
      );
      break;
    case "drizzle":
      art = (
        <>
          <path d={cloud} />
          {drops(3, false)}
        </>
      );
      break;
    case "rain":
      art = (
        <>
          <path d={cloud} />
          {drops(4, true)}
        </>
      );
      break;
    case "snow":
      art = (
        <>
          <path d={cloud} />
          {[20, 32, 44].map((x) => (
            <g key={x}>
              <line x1={x - 3} y1={56} x2={x + 3} y2={56} />
              <line x1={x} y1={53} x2={x} y2={59} />
            </g>
          ))}
        </>
      );
      break;
    case "storm":
      art = (
        <>
          <path d={cloud} />
          <path d="M33 47l-6 9h7l-5 8" />
        </>
      );
      break;
    default:
      art = (
        <>
          <path d="M26 22a12 12 0 0 1 21 6 8 8 0 0 1 3 15" opacity={0.6} />
          <path d={cloud} />
        </>
      );
  }
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {art}
    </svg>
  );
}

/** Background for a sky: the Win8 Weather app painted the whole panorama by the current conditions. */
export function skyColors(sky: Sky, day: boolean): [string, string] {
  if (!day) return ["#0b1f3a", "#1c3b63"];
  switch (sky) {
    case "clear":
      return ["#1b8ad3", "#5cb6ea"];
    case "partly":
      return ["#2a7ab8", "#6fa9d4"];
    case "fog":
      return ["#6d7a86", "#9aa5ae"];
    case "drizzle":
    case "rain":
      return ["#3e5566", "#647d8f"];
    case "snow":
      return ["#7a8fa3", "#b5c4d1"];
    case "storm":
      return ["#2b3340", "#4a5566"];
    default:
      return ["#56718a", "#86a0b6"];
  }
}
