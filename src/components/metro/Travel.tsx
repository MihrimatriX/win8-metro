"use client";
/** Travel: a Win8.1 Bing Travel style guide to a few places in Türkiye. Static content, linked to Maps and Weather. */
import { useState } from "react";
import { useOS } from "@/lib/os";
import { pick } from "@/lib/i18n";
import { useWeatherPlace } from "@/lib/live";
import type { L, Motif } from "@/lib/types";
import { BackButton, Hub, type Section } from "../AppHost";
import { CoverArt } from "../CoverArt";
import { Icon } from "../Icons";
import "./apps.css";

type Spot = {
  id: string;
  name: string;
  region: L;
  lat: number;
  lon: number;
  motif: Motif;
  palette: [string, string, string];
  tag: "city" | "nature" | "history";
  text: L;
  see: L[];
};

const SPOTS: Spot[] = [
  {
    id: "istanbul",
    name: "İstanbul",
    region: { tr: "Marmara", en: "Marmara" },
    lat: 41.0082,
    lon: 28.9784,
    motif: "city",
    palette: ["#1b1f3b", "#c0392b", "#f5d76e"],
    tag: "city",
    text: {
      tr: "İki kıtaya yayılan şehir; Bizans ve Osmanlı'nın başkenti. Tarihi yarımada, Boğaz kıyıları ve semt semt değişen mutfağıyla birkaç güne sığmaz.",
      en: "A city spread over two continents, capital of the Byzantine and Ottoman empires. The historic peninsula, the Bosphorus shores and a cuisine that changes from district to district won't fit in a few days.",
    },
    see: [
      { tr: "Ayasofya ve Sultanahmet", en: "Hagia Sophia and Sultanahmet" },
      { tr: "Topkapı Sarayı", en: "Topkapı Palace" },
      { tr: "Boğaz'da vapur yolculuğu", en: "A ferry ride on the Bosphorus" },
    ],
  },
  {
    id: "kapadokya",
    name: "Kapadokya",
    region: { tr: "Nevşehir", en: "Nevşehir" },
    lat: 38.6431,
    lon: 34.8289,
    motif: "dunes",
    palette: ["#3b1f2b", "#e67e22", "#fdebd0"],
    tag: "nature",
    text: {
      tr: "Volkanik tüflerin aşınmasıyla oluşan peri bacaları, kayaya oyulmuş kiliseler ve yeraltı şehirleri. Sabahları gökyüzü sıcak hava balonlarıyla dolar.",
      en: "Fairy chimneys carved by erosion from volcanic tuff, rock-cut churches and underground cities. In the mornings the sky fills with hot-air balloons.",
    },
    see: [
      { tr: "Göreme Açık Hava Müzesi", en: "Göreme Open-Air Museum" },
      { tr: "Derinkuyu yeraltı şehri", en: "Derinkuyu underground city" },
      { tr: "Uçhisar Kalesi", en: "Uçhisar Castle" },
    ],
  },
  {
    id: "pamukkale",
    name: "Pamukkale",
    region: { tr: "Denizli", en: "Denizli" },
    lat: 37.9204,
    lon: 29.1187,
    motif: "waves",
    palette: ["#0b3c5d", "#5dade2", "#ffffff"],
    tag: "nature",
    text: {
      tr: "Kalsiyumlu termal suların bıraktığı bembeyaz traverten basamakları ve hemen üstünde Hierapolis antik kenti. İkisi birlikte UNESCO Dünya Mirası listesinde.",
      en: "Snow-white travertine terraces left by calcium-rich thermal water, with the ancient city of Hierapolis right above. Together they are a UNESCO World Heritage site.",
    },
    see: [
      { tr: "Travertenler", en: "The travertines" },
      { tr: "Hierapolis tiyatrosu", en: "Hierapolis theatre" },
      { tr: "Antik havuz", en: "The Antique Pool" },
    ],
  },
  {
    id: "efes",
    name: "Efes",
    region: { tr: "İzmir, Selçuk", en: "İzmir, Selçuk" },
    lat: 37.9395,
    lon: 27.3417,
    motif: "rings",
    palette: ["#2c1e12", "#c49a6c", "#f3e5ab"],
    tag: "history",
    text: {
      tr: "Akdeniz'in en iyi korunmuş antik kentlerinden biri. Mermer caddeleri, Celsus Kütüphanesi'nin cephesi ve 24 bin kişilik büyük tiyatrosuyla bir Roma şehrinde yürür gibi gezilir.",
      en: "One of the best-preserved ancient cities in the Mediterranean. With its marble streets, the façade of the Library of Celsus and the great theatre, it feels like walking through a Roman city.",
    },
    see: [
      { tr: "Celsus Kütüphanesi", en: "Library of Celsus" },
      { tr: "Büyük Tiyatro", en: "The Great Theatre" },
      { tr: "Yamaç Evler", en: "Terrace Houses" },
    ],
  },
  {
    id: "antalya",
    name: "Antalya",
    region: { tr: "Akdeniz", en: "Mediterranean" },
    lat: 36.8841,
    lon: 30.7056,
    motif: "orbit",
    palette: ["#0e2f44", "#16a085", "#f9e79f"],
    tag: "city",
    text: {
      tr: "Toros Dağları'nın denize indiği kıyıda tarihi Kaleiçi, falezler ve uzun plajlar. Çevresinde Perge, Aspendos ve Olimpos gibi antik kentler var.",
      en: "Where the Taurus Mountains meet the sea: the old town of Kaleiçi, cliffs and long beaches, with ancient cities such as Perge, Aspendos and Olympos nearby.",
    },
    see: [
      { tr: "Kaleiçi ve Hadrian Kapısı", en: "Kaleiçi and Hadrian's Gate" },
      { tr: "Düden Şelalesi", en: "Düden Waterfalls" },
      { tr: "Aspendos Tiyatrosu", en: "Aspendos Theatre" },
    ],
  },
  {
    id: "mardin",
    name: "Mardin",
    region: { tr: "Güneydoğu Anadolu", en: "Southeastern Anatolia" },
    lat: 37.3122,
    lon: 40.7351,
    motif: "shards",
    palette: ["#3d2b1f", "#d4a373", "#faedcd"],
    tag: "history",
    text: {
      tr: "Mezopotamya ovasına bakan bir yamaca kurulmuş, sarı taştan evleri ve dar sokaklarıyla. Camiler, kiliseler ve medreseler aynı silüette yan yana durur.",
      en: "Built on a slope overlooking the Mesopotamian plain, with honey-coloured stone houses and narrow lanes. Mosques, churches and madrasas share one skyline.",
    },
    see: [
      { tr: "Zinciriye Medresesi", en: "Zinciriye Madrasa" },
      { tr: "Deyrulzafaran Manastırı", en: "Deyrulzafaran Monastery" },
      { tr: "Midyat", en: "Midyat" },
    ],
  },
  {
    id: "uzungol",
    name: "Uzungöl",
    region: { tr: "Trabzon", en: "Trabzon" },
    lat: 40.6197,
    lon: 40.2869,
    motif: "grid",
    palette: ["#0b2e1f", "#27ae60", "#d5f5e3"],
    tag: "nature",
    text: {
      tr: "Doğu Karadeniz'in ladin ormanlarıyla çevrili dağ gölü. Yaylalara açılan yürüyüş yolları ve sisli sabahlarıyla bilinir.",
      en: "A mountain lake ringed by the spruce forests of the eastern Black Sea, known for misty mornings and trails up to the high pastures.",
    },
    see: [
      { tr: "Göl çevresi yürüyüşü", en: "The lakeside walk" },
      { tr: "Demirkapı yaylası", en: "Demirkapı plateau" },
      { tr: "Sümela Manastırı (Maçka)", en: "Sumela Monastery (Maçka)" },
    ],
  },
  {
    id: "nemrut",
    name: "Nemrut Dağı",
    region: { tr: "Adıyaman", en: "Adıyaman" },
    lat: 37.9806,
    lon: 38.7408,
    motif: "circuit",
    palette: ["#1a1423", "#e74c3c", "#fad7a0"],
    tag: "history",
    text: {
      tr: "Kommagene Kralı I. Antiokhos'un 2.100 metreyi aşan zirvedeki mezar anıtı ve dev taş başları. Gün doğumu ve gün batımı burada ayrı bir tören gibidir.",
      en: "The mountain-top tomb sanctuary of King Antiochus I of Commagene, above 2,100 metres, with its giant stone heads. Sunrise and sunset here feel like a ceremony.",
    },
    see: [
      { tr: "Doğu ve Batı terasları", en: "The east and west terraces" },
      { tr: "Arsameia", en: "Arsameia" },
      { tr: "Cendere Köprüsü", en: "Cendere Bridge" },
    ],
  },
];

const S = {
  title: { tr: "Seyahat", en: "Travel" },
  featured: { tr: "Öne çıkan", en: "Featured" },
  city: { tr: "Şehirler", en: "Cities" },
  nature: { tr: "Doğa", en: "Nature" },
  history: { tr: "Tarih", en: "History" },
  map: { tr: "Haritada göster", en: "Show on map" },
  weather: { tr: "Hava durumu", en: "Weather" },
  see: { tr: "Görülecek yerler", en: "Things to see" },
} satisfies Record<string, L>;

export function TravelApp({ param }: { param?: string }) {
  const spot = SPOTS.find((s) => s.id === param);
  return spot ? <Detail s={spot} /> : <TravelHub />;
}

function TravelHub() {
  const { lang, openApp } = useOS();
  const l = (v: L) => pick(lang, v);
  // A different featured place each day.
  const [day] = useState(() => Math.floor(Date.now() / 86_400_000));
  const top = SPOTS[day % SPOTS.length];
  const card = (s: Spot) => (
    <button key={s.id} className="tv-card" onClick={() => openApp("travel", s.id)}>
      <span className="tv-art">
        <CoverArt seed={s.id} motif={s.motif} palette={s.palette} />
      </span>
      <strong>{s.name}</strong>
      <small>{l(s.region)}</small>
    </button>
  );
  const sections: Section[] = (["city", "nature", "history"] as const).map((tag) => ({
    id: tag,
    title: l(S[tag]),
    content: <div className="tv-grid">{SPOTS.filter((s) => s.tag === tag).map(card)}</div>,
  }));
  return (
    <Hub
      title={l(S.title)}
      hero={
        <button className="news-hero" onClick={() => openApp("travel", top.id)}>
          <CoverArt seed={top.id} motif={top.motif} palette={top.palette} animated />
          <span className="news-hero-text">
            <small>{l(S.featured)}</small>
            <strong>{top.name}</strong>
            <span>{l(top.text)}</span>
          </span>
        </button>
      }
      sections={sections}
    />
  );
}

function Detail({ s }: { s: Spot }) {
  const { lang, openApp, phone } = useOS();
  const l = (v: L) => pick(lang, v);
  const [, setPlace] = useWeatherPlace();
  return (
    <div className="article">
      {!phone && (
        <header className="page-head">
          <BackButton />
          <h1>{l(S.title)}</h1>
        </header>
      )}
      <div className="article-scroll">
        <div className="article-art">
          <CoverArt seed={s.id} motif={s.motif} palette={s.palette} animated />
        </div>
        <div className="article-text">
          {phone && <BackButton />}
          <small className="accent-text">{l(s.region).toLocaleUpperCase(lang)}</small>
          <h1>{s.name}</h1>
          <p className="lead">{l(s.text)}</p>
          <h3>{l(S.see)}</h3>
          <ul className="tv-see">
            {s.see.map((x) => (
              <li key={x.en}>{l(x)}</li>
            ))}
          </ul>
          <div className="p-actions">
            <button className="btn primary" onClick={() => openApp("maps", `${s.lat},${s.lon},12`)}>
              <Icon name="maps" size={16} /> {l(S.map)}
            </button>
            <button
              className="btn"
              onClick={() => {
                setPlace({ name: s.name, detail: l(s.region), lat: s.lat, lon: s.lon });
                openApp("weather");
              }}
            >
              <Icon name="weather" size={16} /> {l(S.weather)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
