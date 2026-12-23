"use client";
/** Help+Tips: the short animated lessons Windows 8.1 shipped with. Each one ends with a button that does the thing. */
import { useState, type ReactNode } from "react";
import { useOS } from "@/lib/os";
import type { L } from "@/lib/types";
import { BackButton } from "../AppHost";
import { PHOTOS } from "@/content/photos";
import { Icon } from "../Icons";
import { Photo, PhotoCredit } from "../Photo";
import "./apps.css";

const l = (tr: string, en: string): L => ({ tr, en });

/** A little tablet that plays the gesture; `scene` picks the animation in apps.css. */
function Demo({ scene, children }: { scene: string; children?: ReactNode }) {
  return (
    <svg viewBox="0 0 240 150" className={`hp-demo hp-${scene}`} aria-hidden="true">
      <rect x="2" y="2" width="236" height="146" rx="8" fill="#1b1b1b" />
      <svg x="14" y="14" width="212" height="122" viewBox="0 0 212 122">
        <rect width="212" height="122" fill="var(--start-bg)" />
        {children}
        <path
          className="hp-cursor"
          d="M0 0V15L3.8 11.6L6.4 17.4L9 16.2L6.5 10.6H11.5Z"
          fill="#fff"
          stroke="#000"
          strokeWidth="0.8"
        />
      </svg>
    </svg>
  );
}
const tiles = (
  <g className="hp-tiles">
    {["#008299", "#d24726", "#2672ec", "#603cba", "#008a00", "#ac193d", "#c27c0e", "#094ab2"].map((c, k) => (
      <rect key={c} x={20 + (k % 4) * 27} y={34 + Math.floor(k / 4) * 27} width="24" height="24" fill={c} />
    ))}
  </g>
);

export function HelpApp({ param }: { param?: string }) {
  const { lang, open, openApp, setCharm } = useOS();
  const tr = lang === "tr";
  const [at, setAt] = useState<string | null>(param ?? null);

  const topics: { id: string; title: L; color: string; demo: ReactNode; steps: L[]; go: L; act: () => void }[] = [
    {
      id: "start",
      title: l("Başlangıç ve uygulamalar", "Start and apps"),
      color: "#603cba",
      demo: <Demo scene="start">{tiles}</Demo>,
      steps: [
        l(
          "Windows tuşu her yerden Başlangıç ekranına döner; bir daha basınca son uygulamaya geçer.",
          "The Windows key returns to Start from anywhere; press it again for your last app.",
        ),
        l(
          "Aramak için Başlangıç'ta yazmaya başla, kutuya tıklaman gerekmez.",
          "To search, just start typing on Start. There's no box to click.",
        ),
        l(
          "Kutucuğa sağ tıkla (dokunmatikte basılı tut): boyutlandır, kaldır ya da canlı içeriği kapat.",
          "Right-click a tile (press and hold on touch) to resize it, unpin it or turn off live updates.",
        ),
        l(
          "Sol alttaki aşağı ok, yüklü tüm uygulamaları gösterir.",
          "The down arrow at the bottom left shows every installed app.",
        ),
      ],
      go: l("Başlangıç'a git", "Go to Start"),
      act: () => open({ kind: "start" }),
    },
    {
      id: "corners",
      title: l("Köşeler ve charm'lar", "Corners and charms"),
      color: "#d24726",
      demo: (
        <Demo scene="corners">
          {tiles}
          <g className="hp-bar">
            <rect x="184" width="28" height="122" fill="#111" />
            {[16, 38, 60, 82, 104].map((y, k) => (
              <rect
                key={y}
                x="193"
                y={y - 5}
                width="10"
                height="10"
                fill={k === 2 ? "var(--accent)" : "#fff"}
                opacity="0.9"
              />
            ))}
          </g>
        </Demo>
      ),
      steps: [
        l(
          "Fareyi sağ üst ya da sağ alt köşeye götür, sonra kenar boyunca ilerle: charm'lar açılır.",
          "Move the mouse to the top-right or bottom-right corner, then along the edge: the charms open.",
        ),
        l("Dokunmatikte ekranın sağ kenarından içeri kaydır.", "On touch, swipe in from the right edge."),
        l(
          "Ara, Paylaş, Başlangıç, Cihazlar ve Ayarlar her uygulamada aynı yerdedir.",
          "Search, Share, Start, Devices and Settings are in the same place in every app.",
        ),
        l(
          "Ayarlar charm'ında ses, parlaklık, ağ ve kapatma düğmesi bulunur.",
          "The Settings charm holds volume, brightness, network and the power button.",
        ),
      ],
      go: l("Charm'ları aç", "Open the charms"),
      act: () => setCharm("bar"),
    },
    {
      id: "switch",
      title: l("Uygulamalar arasında geçiş", "Switching between apps"),
      color: "#008299",
      demo: (
        <Demo scene="switch">
          <rect width="212" height="122" fill="#2672ec" />
          <circle cx="106" cy="61" r="16" fill="#fff" />
          <rect className="hp-thumb" x="4" y="4" width="46" height="30" fill="#008299" stroke="#fff" />
        </Demo>
      ),
      steps: [
        l(
          "Fareyi sol üst köşeye götür, son uygulamanın küçük resmine tıkla.",
          "Move to the top-left corner and click the picture of your last app.",
        ),
        l(
          "Köşeden aşağı inersen açık olan bütün uygulamalar listelenir.",
          "Slide down from the corner to list every open app.",
        ),
        l(
          "Kapatmak için uygulamayı üst kenardan tutup ekranın altına sürükle.",
          "To close an app, grab its top edge and drag it to the bottom of the screen.",
        ),
      ],
      go: l("Hava Durumu'nu aç ve dene", "Open Weather and try it"),
      act: () => openApp("weather"),
    },
    {
      id: "commands",
      title: l("Uygulama komutları", "App commands"),
      color: "#008a00",
      demo: (
        <Demo scene="commands">
          <rect width="212" height="122" fill="#f3f3f3" />
          <rect x="20" y="22" width="60" height="6" fill="#999" />
          <rect x="20" y="36" width="120" height="4" fill="#ccc" />
          <rect x="20" y="46" width="100" height="4" fill="#ccc" />
          <g className="hp-appbar">
            <rect y="98" width="212" height="24" fill="#181818" />
            {[150, 170, 190].map((x) => (
              <circle key={x} cx={x} cy="110" r="6" fill="none" stroke="#fff" strokeWidth="1.5" />
            ))}
          </g>
        </Demo>
      ),
      steps: [
        l(
          "Uygulamaların düğmeleri gizlidir. Boş bir yere sağ tıkla, komut çubuğu açılır.",
          "Apps keep their buttons out of sight. Right-click an empty spot to bring up the app bar.",
        ),
        l(
          "Dokunmatikte alt kenardan yukarı kaydır; klavyede Ctrl + Boşluk'a bas.",
          "On touch, swipe up from the bottom edge; on a keyboard press Ctrl + Space.",
        ),
      ],
      go: l("Kişiler'de dene", "Try it in People"),
      act: () => openApp("people"),
    },
    {
      id: "desktop",
      title: l("Masaüstü", "The desktop"),
      color: "#2672ec",
      demo: (
        <Demo scene="desktop">
          <rect width="212" height="122" fill="#8fc9cf" />
          <g className="hp-win">
            <rect x="60" y="24" width="90" height="60" fill="#6badf6" />
            <rect x="63" y="34" width="84" height="47" fill="#fff" />
            <rect x="137" y="24" width="13" height="7" fill="#c75050" />
          </g>
          <rect y="112" width="212" height="10" fill="#4f86b8" />
        </Demo>
      ),
      steps: [
        l(
          "Alıştığın masaüstü duruyor: Dosya Gezgini, Paint, Not Defteri ve görev çubuğu.",
          "The desktop you know is still here: File Explorer, Paint, Notepad and the taskbar.",
        ),
        l(
          "Pencereyi kenara sürükle, ekranın yarısına yaslansın; üste sürükle, büyüsün.",
          "Drag a window to a side to snap it to half the screen, or to the top to maximize it.",
        ),
        l(
          "Başlat düğmesine sağ tıklayınca gelişmiş araçlar menüsü açılır.",
          "Right-click the Start button for the power-user menu.",
        ),
      ],
      go: l("Masaüstüne git", "Go to the desktop"),
      act: () => openApp("desktop"),
    },
    {
      id: "settings",
      title: l("Ayarlar", "Settings"),
      color: "#8c0095",
      demo: (
        <Demo scene="settings">
          {tiles}
          <rect className="hp-tint" width="212" height="122" fill="#d24726" />
          <rect x="140" width="72" height="122" fill="#111" opacity="0.85" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => (
            <rect
              key={k}
              x={150 + (k % 3) * 18}
              y={30 + Math.floor(k / 3) * 18}
              width="16"
              height="16"
              fill={
                ["#d24726", "#008299", "#603cba", "#008a00", "#2672ec", "#8c0095", "#c27c0e", "#ac193d", "#5133ab"][k]
              }
            />
          ))}
        </Demo>
      ),
      steps: [
        l(
          "Başlangıç'ın rengini, desenini ve vurgu rengini Ayarlar charm'ı → Kişiselleştir'den değiştir.",
          "Change Start's color, pattern and accent from the Settings charm → Personalize.",
        ),
        l(
          "Kilit ekranı, köşeler, dil ve kurtarma seçenekleri Bilgisayar ayarları'ndadır.",
          "The lock screen, corners, language and recovery options are in PC settings.",
        ),
      ],
      go: l("Bilgisayar ayarlarını aç", "Open PC settings"),
      act: () => openApp("settings"),
    },
  ];
  const topic = topics.find((x) => x.id === at);
  if (topic)
    return (
      <div className="mx-page">
        <header className="page-head">
          <BackButton onClick={() => setAt(null)} />
          <h1>{topic.title[lang]}</h1>
        </header>
        <div className="mx-body hp-topic">
          {topic.demo}
          <div>
            <ul>
              {topic.steps.map((s) => (
                <li key={s.en}>{s[lang]}</li>
              ))}
            </ul>
            <button className="btn primary" onClick={topic.act}>
              {topic.go[lang]}
            </button>
          </div>
        </div>
      </div>
    );
  if (at === "credits")
    return (
      <div className="mx-page">
        <header className="page-head">
          <BackButton onClick={() => setAt(null)} />
          <h1>{tr ? "Fotoğraf künyeleri" : "Photo credits"}</h1>
        </header>
        <div className="mx-body hp-credits">
          {Object.entries(PHOTOS)
            .filter(([, p]) => p.by)
            .map(([id, p]) => (
              <figure key={id}>
                <Photo id={id} small />
                <figcaption>
                  <strong>{p.name?.[lang]}</strong>
                  <PhotoCredit id={id} poster={id.startsWith("vd-")} />
                </figcaption>
              </figure>
            ))}
        </div>
      </div>
    );
  return (
    <div className="mx-page">
      <header className="page-head">
        <BackButton />
        <h1>{tr ? "Yardım ve İpuçları" : "Help & Tips"}</h1>
      </header>
      <div className="mx-body hp-home">
        <div className="hp-grid">
          {topics.map((x) => (
            <button key={x.id} style={{ background: x.color }} onClick={() => setAt(x.id)} data-nav>
              {x.demo}
              <strong>
                {x.title[lang]} <Icon name="forward" size={16} />
              </strong>
            </button>
          ))}
        </div>
        <button className="btn" onClick={() => setAt("credits")}>
          {tr ? "Fotoğraf künyeleri" : "Photo credits"}
        </button>
      </div>
    </div>
  );
}
