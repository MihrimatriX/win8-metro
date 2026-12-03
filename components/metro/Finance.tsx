"use client";
/** Finance: the Win8.1 Bing Finance panorama for the Turkish lira, fed by Frankfurter (ECB reference rates, no key). */
import { useState } from "react";
import { useOS } from "@/lib/os";
import { pick } from "@/lib/i18n";
import type { L } from "@/lib/types";
import { CURRENCIES, lastRate, useRates, type Currency, type Rates } from "@/lib/live";
import { Hub, type Section } from "../AppHost";
import "./apps.css";

const S = {
  title: { tr: "Finans", en: "Finance" },
  rates: { tr: "Döviz kurları", en: "Exchange rates" },
  convert: { tr: "Çevirici", en: "Converter" },
  loading: { tr: "Kurlar alınıyor…", en: "Getting rates…" },
  failed: { tr: "Kurlar alınamadı. İnternet bağlantını kontrol et.", en: "Couldn't get rates. Check your connection." },
  retry: { tr: "Yeniden dene", en: "Try again" },
  day: { tr: "Günlük", en: "Day" },
  month: { tr: "30 gün", en: "30 days" },
  range: { tr: "3 ay", en: "3 months" },
  source: {
    tr: "Avrupa Merkez Bankası referans kurları (Frankfurter). İş günlerinde TSİ 17:00–18:00 civarı güncellenir.",
    en: "European Central Bank reference rates (Frankfurter). Updated on working days around 16:00 CET.",
  },
  amount: { tr: "Tutar", en: "Amount" },
} satisfies Record<string, L>;

const NAMES: Record<Currency | "TRY", L> = {
  USD: { tr: "ABD doları", en: "US dollar" },
  EUR: { tr: "Euro", en: "Euro" },
  GBP: { tr: "İngiliz sterlini", en: "British pound" },
  CHF: { tr: "İsviçre frangı", en: "Swiss franc" },
  JPY: { tr: "Japon yeni", en: "Japanese yen" },
  TRY: { tr: "Türk lirası", en: "Turkish lira" },
};

const nf = (lang: string, n: number, d = 4) =>
  n.toLocaleString(lang === "tr" ? "tr-TR" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: d });
const pct = (lang: string, n: number) => `${n >= 0 ? "▲" : "▼"} %${nf(lang, Math.abs(n), 2)}`;

function change(r: Rates, c: Currency, days: number) {
  const d = r.days;
  const now = d[d.length - 1].tl[c];
  const then = d[Math.max(0, d.length - 1 - days)].tl[c];
  return ((now - then) / then) * 100;
}

/** Line chart of a currency's TRY price over the loaded range. */
function Chart({ r, c }: { r: Rates; c: Currency }) {
  const w = 600;
  const h = 220;
  const vals = r.days.map((d) => d.tl[c]);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = max - min || 1;
  const pts = vals.map((v, i) => [(i / Math.max(1, vals.length - 1)) * w, h - 10 - ((v - min) / span) * (h - 30)]);
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <svg className="fx-chart" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden>
      <polygon points={`0,${h} ${line} ${w},${h}`} className="fx-area" />
      <polyline points={line} className="fx-line" />
    </svg>
  );
}

export function FinanceApp() {
  const { lang } = useOS();
  const l = (v: L) => pick(lang, v);
  const { data, error, refresh } = useRates();
  const [cur, setCur] = useState<Currency>("USD");

  if (!data)
    return (
      <Hub
        title={l(S.title)}
        sections={[
          {
            id: "wait",
            title: "",
            content: (
              <div className="nw-empty">
                <p>{l(error ? S.failed : S.loading)}</p>
                {error && (
                  <button className="btn" onClick={refresh}>
                    {l(S.retry)}
                  </button>
                )}
              </div>
            ),
          },
        ]}
      />
    );

  const now = lastRate(data, cur);
  const first = data.days[0].date;
  const hero = (
    <div className="fx-hero">
      <div className="fx-hero-in">
        <div className="fx-picks">
          {CURRENCIES.map((c) => (
            <button key={c} className={c === cur ? "on" : ""} onClick={() => setCur(c)}>
              {c}
            </button>
          ))}
        </div>
        <h2>
          {cur}/TRY <small>{l(NAMES[cur])}</small>
        </h2>
        <div className="fx-now">
          <span>{nf(lang, now.value)}</span>
          <small className={now.change >= 0 ? "up" : "down"}>{pct(lang, now.change)}</small>
        </div>
        <Chart r={data} c={cur} />
        <p className="fx-range">
          {first} → {now.date} · {l(S.range)} {pct(lang, change(data, cur, data.days.length - 1))}
        </p>
      </div>
    </div>
  );

  const sections: Section[] = [
    {
      id: "rates",
      title: l(S.rates),
      content: (
        <>
          <table className="fx-table">
            <thead>
              <tr>
                <th />
                <th>TRY</th>
                <th>{l(S.day)}</th>
                <th>{l(S.month)}</th>
              </tr>
            </thead>
            <tbody>
              {CURRENCIES.map((c) => {
                const r = lastRate(data, c);
                const m = change(data, c, 21);
                return (
                  <tr key={c} onClick={() => setCur(c)} className={c === cur ? "on" : ""}>
                    <th>
                      {c}
                      <small>{l(NAMES[c])}</small>
                    </th>
                    <td>{nf(lang, r.value)}</td>
                    <td className={r.change >= 0 ? "up" : "down"}>{pct(lang, r.change)}</td>
                    <td className={m >= 0 ? "up" : "down"}>{pct(lang, m)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="dim fx-src">{l(S.source)}</p>
        </>
      ),
    },
    { id: "convert", title: l(S.convert), content: <Converter r={data} /> },
  ];

  return <Hub title={l(S.title)} hero={hero} sections={sections} />;
}

function Converter({ r }: { r: Rates }) {
  const { lang } = useOS();
  const l = (v: L) => pick(lang, v);
  const [amount, setAmount] = useState("100");
  const [from, setFrom] = useState<Currency | "TRY">("USD");
  const [to, setTo] = useState<Currency | "TRY">("TRY");
  const tl = (c: Currency | "TRY") => (c === "TRY" ? 1 : lastRate(r, c).value);
  const n = Number(amount.replace(",", ".")) || 0;
  const out = (n * tl(from)) / tl(to);
  const opts = (["TRY", ...CURRENCIES] as const).map((c) => (
    <option key={c} value={c}>
      {c} · {l(NAMES[c])}
    </option>
  ));
  return (
    <div className="fx-conv">
      <label>
        {l(S.amount)}
        <input className="w8-input" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
      </label>
      <select className="w8-select" value={from} onChange={(e) => setFrom(e.target.value as Currency)}>
        {opts}
      </select>
      <button
        className="btn fx-swap"
        onClick={() => {
          setFrom(to);
          setTo(from);
        }}
        aria-label="swap"
      >
        ⇅
      </button>
      <select className="w8-select" value={to} onChange={(e) => setTo(e.target.value as Currency)}>
        {opts}
      </select>
      <p className="fx-out">
        {nf(lang, out, 2)} <small>{to}</small>
      </p>
    </div>
  );
}
