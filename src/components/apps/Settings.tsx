"use client";
/** PC settings, laid out like Windows 8.1: a colored list of categories, each opening its own list of pages. */
import { useEffect, useState } from "react";
import { useOS, useTick } from "@/lib/os";
import { COLORS, defaultTiles } from "@/lib/model";
import { owner, projects } from "@/content/portfolio";
import { PHOTOS } from "@/content/photos";
import type { L } from "@/lib/types";
import type { Sensor } from "@/lib/privacy";
import { fs, formatSize, HOME, useFS } from "@/lib/fs";
import { CoverArt } from "../CoverArt";
import { PhotoCredit } from "../Photo";
import { Icon } from "../Icons";
import { Avatar, LOCK_PICTURES, lockArt } from "../Lock";
import { BackButton } from "../AppHost";
import { MetroDialog } from "../metro/Dialog";

const l = (tr: string, en: string): L => ({ tr, en });

type Cat = { id: string; title: L; phoneOnly?: boolean; pages: [id: string, title: L][] };
const CATS: Cat[] = [
  {
    id: "personalize",
    title: l("Başlangıç ve tema", "Start and theme"),
    phoneOnly: true,
    pages: [["theme", l("Renk ve tema", "Color and theme")]],
  },
  {
    id: "pc",
    title: l("Bilgisayar ve cihazlar", "PC and devices"),
    pages: [
      ["lock", l("Kilit ekranı", "Lock screen")],
      ["display", l("Ekran", "Display")],
      ["corners", l("Köşeler ve kenarlar", "Corners and edges")],
      ["disk", l("Disk alanı", "Disk space")],
      ["pcinfo", l("Bilgisayar bilgisi", "PC info")],
    ],
  },
  {
    id: "accounts",
    title: l("Hesaplar", "Accounts"),
    pages: [
      ["account", l("Hesabınız", "Your account")],
      ["others", l("Diğer hesaplar", "Other accounts")],
    ],
  },
  { id: "skydrive", title: l("SkyDrive", "SkyDrive"), pages: [["storage", l("Dosya depolama alanı", "File storage")]] },
  {
    id: "search",
    title: l("Arama ve uygulamalar", "Search and apps"),
    pages: [["notify", l("Bildirimler", "Notifications")]],
  },
  {
    id: "privacy",
    title: l("Gizlilik", "Privacy"),
    pages: [
      ["location", l("Konum", "Location")],
      ["camera", l("Web kamerası", "Webcam")],
      ["mic", l("Mikrofon", "Microphone")],
    ],
  },
  { id: "network", title: l("Ağ", "Network"), pages: [["connections", l("Bağlantılar", "Connections")]] },
  {
    id: "time",
    title: l("Saat ve dil", "Time and language"),
    pages: [
      ["datetime", l("Tarih ve saat", "Date and time")],
      ["language", l("Bölge ve dil", "Region and language")],
    ],
  },
  {
    id: "ease",
    title: l("Erişim kolaylığı", "Ease of Access"),
    pages: [["other", l("Diğer seçenekler", "Other options")]],
  },
  {
    id: "update",
    title: l("Güncelleştirme ve kurtarma", "Update and recovery"),
    pages: [
      ["wu", l("Windows Update", "Windows Update")],
      ["recovery", l("Kurtarma", "Recovery")],
    ],
  },
];
type Place = { cat: string | null; page: string | null };
/** Where a link such as openApp("settings", "pcinfo") lands: a page, a category, or the front page. */
const placeOf = (arg?: string): Place => {
  const byPage = CATS.find((c) => c.pages.some(([p]) => p === arg));
  if (byPage) return { cat: byPage.id, page: arg! };
  const cat = CATS.find((c) => c.id === arg && !c.phoneOnly);
  return cat ? { cat: cat.id, page: cat.pages[0][0] } : { cat: null, page: null };
};

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  const { t } = useOS();
  return (
    <div className="toggle-row">
      <span>{label}</span>
      <small>{on ? t("on") : t("off")}</small>
      <button
        className={`toggle ${on ? "on" : ""}`}
        onClick={() => onChange(!on)}
        role="switch"
        aria-checked={on}
        aria-label={label}
      >
        <i />
      </button>
    </div>
  );
}

export function SettingsApp({ param }: { param?: string }) {
  const { t, lang, phone, open } = useOS();
  const [at, setAt] = useState<Place>(() => placeOf(param));
  const cats = CATS.filter((c) => phone || !c.phoneOnly);
  const cat = cats.find((c) => c.id === at.cat);
  const up = () => setAt(phone && at.page ? { cat: at.cat, page: null } : { cat: null, page: null });
  // One-page categories open straight on the phone, where a list with a single line would only be in the way.
  const enter = (c: Cat) => setAt({ cat: c.id, page: phone && c.pages.length > 1 ? null : c.pages[0][0] });
  const back = (
    <button className="circle-btn back-btn" onClick={up} aria-label={t("back")} title={t("back")} data-nav>
      <Icon name="back" size={20} />
    </button>
  );

  const nav = (
    <nav className="pcs-nav" key={cat?.id ?? "top"}>
      <header>
        {cat ? back : <BackButton />}
        <h1>{cat ? cat.title[lang] : t(phone ? "app.settingsPhone" : "app.settings")}</h1>
      </header>
      {cat
        ? cat.pages.map(([id, title]) => (
            <button
              key={id}
              className={at.page === id ? "on" : ""}
              onClick={() => setAt({ cat: cat.id, page: id })}
              data-nav
            >
              {title[lang]}
            </button>
          ))
        : cats.map((c) => (
            <button key={c.id} onClick={() => enter(c)} data-nav>
              {c.title[lang]}
            </button>
          ))}
      {!cat && !phone && (
        <button className="pcs-cp" onClick={() => open({ kind: "app", app: "control" })} data-nav>
          {t("app.control")}
        </button>
      )}
    </nav>
  );

  const title = cat?.pages.find(([p]) => p === at.page)?.[1][lang];
  if (phone && !at.page) return <div className="pcs phone">{nav}</div>;
  return (
    <div className={`pcs ${phone ? "phone" : ""}`}>
      {!phone && nav}
      <div className="pcs-main" key={at.page ?? "home"}>
        {phone ? (
          <header className="pcs-phone-head">
            <button
              className="circle-btn back-btn"
              onClick={() => (cat && cat.pages.length < 2 ? setAt({ cat: null, page: null }) : up())}
              aria-label={t("back")}
            >
              <Icon name="back" size={20} />
            </button>
            <h1>{title}</h1>
          </header>
        ) : (
          <h1 className="pcs-title">{title ?? t("pc.personalize")}</h1>
        )}
        {!at.page && <Home go={(page) => setAt(placeOf(page))} />}
        {at.page === "theme" && <Theme />}
        {at.page === "lock" && <LockScreen />}
        {at.page === "display" && <Display />}
        {at.page === "corners" && <Corners />}
        {at.page === "disk" && <Disk />}
        {at.page === "pcinfo" && <PcInfo />}
        {at.page === "account" && <Accounts />}
        {at.page === "others" && <OtherAccounts />}
        {at.page === "storage" && <SkyDriveInfo />}
        {at.page === "notify" && <Notify />}
        {(at.page === "location" || at.page === "camera" || at.page === "mic") && <SensorPage sensor={at.page} />}
        {at.page === "connections" && <Network />}
        {at.page === "datetime" && <DateTime />}
        {at.page === "language" && <Language />}
        {at.page === "other" && <Ease />}
        {at.page === "wu" && <Update />}
        {at.page === "recovery" && <Recovery />}
      </div>
    </div>
  );
}

/** The front page: the three pictures people change first, then shortcuts to the pages used most. */
function Home({ go }: { go: (page: string) => void }) {
  const { t, lang, lockImage, user, setCharm } = useOS();
  const art = lockArt(lockImage);
  const often = ["display", "corners", "notify", "language", "wu", "pcinfo"];
  const name = (id: string) => CATS.flatMap((c) => c.pages).find(([p]) => p === id)![1][lang];
  return (
    <>
      <div className="pcs-home">
        <button className="pcs-home-lock" onClick={() => go("lock")}>
          <CoverArt seed={art.seed} motif={art.motif} palette={art.palette} small />
          <span>{name("lock")}</span>
        </button>
        <button onClick={() => go("account")}>
          <Avatar user={user} size={180} />
          <span>{lang === "tr" ? "Hesap resmi" : "Account picture"}</span>
        </button>
        <button onClick={() => setCharm("personalize")}>
          <i className="pcs-home-start" />
          <span>{t("start")}</span>
        </button>
      </div>
      <h2>{lang === "tr" ? "En sık kullanılan ayarlar" : "Top settings"}</h2>
      <div className="pcs-often">
        {often.map((id) => (
          <button key={id} onClick={() => go(id)}>
            {name(id)}
          </button>
        ))}
      </div>
    </>
  );
}

function LockScreen() {
  const { t, lang, lockImage, setPref, openApp } = useOS();
  const art = lockArt(lockImage);
  const now = new Date(useTick(1000));
  const current = lockImage === "daisy" ? "wp-daisy" : lockImage;
  // A picture chosen in Photos joins the ones that come with Windows.
  const pics = [...new Set([...LOCK_PICTURES, current])].map((id) => ({ id, ...lockArt(id) }));
  return (
    <>
      <h2>{t("settings.lockImage")}</h2>
      <div className="pcs-lockprev">
        <CoverArt seed={art.seed} motif={art.motif} palette={art.palette} />
        <span>
          {now.toLocaleTimeString(lang === "tr" ? "tr-TR" : "en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          })}
        </span>
      </div>
      <div className="pcs-thumbs">
        {pics.map((p) => (
          <button
            key={p.id}
            className={current === p.id ? "on" : ""}
            onClick={() => setPref("lockImage", p.id)}
            aria-label={PHOTOS[p.id]?.name?.[lang] ?? p.id}
            title={PHOTOS[p.id]?.name?.[lang]}
          >
            <CoverArt seed={p.seed} motif={p.motif} palette={p.palette} small />
          </button>
        ))}
      </div>
      <button className="btn pcs-browse" onClick={() => openApp("photos")}>
        {lang === "tr" ? "Gözat" : "Browse"}
      </button>
      <p>
        <PhotoCredit id={current} />
      </p>
    </>
  );
}

/** Phone only: on the PC these live in the Settings charm → Personalize. */
function Theme() {
  const { t, accent, setPref, phoneTheme } = useOS();
  return (
    <>
      <h2>{t("settings.theme")}</h2>
      <div className="pcs-chips">
        {(["dark", "light"] as const).map((th) => (
          <button
            key={th}
            className={`chip-btn ${phoneTheme === th ? "on" : ""}`}
            onClick={() => setPref("phoneTheme", th)}
          >
            {t(th === "dark" ? "settings.dark" : "settings.light")}
          </button>
        ))}
      </div>
      <h2>{t("settings.accent")}</h2>
      <div className="swatches big">
        {COLORS.map((c, i) => (
          <button
            key={i}
            className={`swatch ${accent === i ? "on" : ""}`}
            style={{ background: c.accent }}
            onClick={() => {
              setPref("accent", i);
              setPref("color", i);
            }}
            aria-label={c.accent}
          />
        ))}
      </div>
    </>
  );
}

function Display() {
  const { t, lang, brightness, setPref, moreTiles } = useOS();
  const px = typeof window === "undefined" ? 1 : window.devicePixelRatio;
  return (
    <>
      <h2>{lang === "tr" ? "Çözünürlük" : "Resolution"}</h2>
      <p className="pcs-big">
        {Math.round(window.screen.width * px)} × {Math.round(window.screen.height * px)}
      </p>
      <h2>{t("settings.brightness")}</h2>
      <input
        className="pcs-range"
        type="range"
        min={20}
        max={100}
        value={brightness}
        onChange={(e) => setPref("brightness", Number(e.target.value))}
        aria-label={t("settings.brightness")}
      />
      <h2>{t("start")}</h2>
      <Toggle label={t("tiles.more")} on={moreTiles} onChange={(v) => setPref("moreTiles", v)} />
    </>
  );
}

function Corners() {
  const { lang, cornerSwitch, cornerCharms, setPref } = useOS();
  const tr = lang === "tr";
  return (
    <>
      <h2>{tr ? "Uygulama değiştirme" : "App switching"}</h2>
      <Toggle
        label={
          tr
            ? "Sol üst köşeyi gösterdiğimde son uygulamalar arasında geçiş yap"
            : "When I point to the upper-left corner, switch between my recent apps"
        }
        on={cornerSwitch}
        onChange={(v) => setPref("cornerSwitch", v)}
      />
      <h2>{tr ? "Köşe gezintisi" : "Corner navigation"}</h2>
      <Toggle
        label={
          tr
            ? "Sağ üst köşeyi gösterdiğimde charm'ları göster"
            : "When I point to the upper-right corner, show the charms"
        }
        on={cornerCharms}
        onChange={(v) => setPref("cornerCharms", v)}
      />
      <p className="dim small">
        {tr
          ? "Sağ alt köşe ve Win+C charm'ları her zaman açar."
          : "The lower-right corner and Win+C always open the charms."}
      </p>
    </>
  );
}

function Disk() {
  const { lang, open } = useOS();
  useFS();
  const tr = lang === "tr";
  const [quota, setQuota] = useState<{ used: number; total: number } | null>(null);
  useEffect(() => {
    let live = true;
    navigator.storage
      ?.estimate?.()
      .then((e) => live && e.quota && setQuota({ used: e.usage ?? 0, total: e.quota }))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  const size = (p: string) => {
    const n = fs.get(p);
    return n ? fs.size(n) : 0;
  };
  const rows: [string, string][] = [
    [tr ? "Resimler" : "Pictures", `${HOME}\\Pictures`],
    [tr ? "Belgeler" : "Documents", `${HOME}\\Documents`],
    [tr ? "Müzik" : "Music", `${HOME}\\Music`],
    [tr ? "İndirilenler" : "Downloads", `${HOME}\\Downloads`],
  ];
  return (
    <>
      <h2>{tr ? "Bu bilgisayarda boş alan" : "Free space on this PC"}</h2>
      {quota ? (
        <>
          <p className="pcs-big">{formatSize(quota.total - quota.used, lang)}</p>
          <p className="dim">
            {tr
              ? "Tarayıcınızın bu siteye ayırdığı alan. Dosyalarınız yalnızca bu bilgisayarda saklanır."
              : "The space your browser sets aside for this site. Your files are kept on this computer only."}
          </p>
        </>
      ) : (
        <p className="dim">{tr ? "Tarayıcı bu bilgiyi vermiyor." : "Your browser doesn't share this."}</p>
      )}
      <h2>{tr ? "Medya ve dosyalar" : "Media and files"}</h2>
      <dl className="p-details">
        {rows.map(([k, p]) => (
          <div key={k} style={{ display: "contents" }}>
            <dt>{k}</dt>
            <dd>{formatSize(size(p), lang)}</dd>
          </div>
        ))}
      </dl>
      <button className="btn" onClick={() => open({ kind: "app", app: "explorer" })}>
        {tr ? "Dosyalarımı göster" : "See my files"}
      </button>
    </>
  );
}

function Accounts() {
  const { t, user, power } = useOS();
  return (
    <>
      <div className="pcs-account">
        <Avatar user={user} size={110} />
        <div>
          <strong>{user === "owner" ? owner.name : t("login.guest")}</strong>
          <small>
            {t("pc.signedInAs")}: {user === "owner" ? owner.name : user}
          </small>
          <button className="btn" onClick={() => power("signout")}>
            {t("power.signout")}
          </button>
        </div>
      </div>
    </>
  );
}

function OtherAccounts() {
  const { t, lang, user, power } = useOS();
  const other = user === "owner" ? "guest" : "owner";
  return (
    <>
      <h2>{lang === "tr" ? "Diğer hesapları yönet" : "Manage other accounts"}</h2>
      <div className="pcs-account">
        <Avatar user={other} size={60} />
        <div>
          <strong>{other === "owner" ? owner.name : t("login.guest")}</strong>
          <button className="btn" onClick={() => power("signout")}>
            {lang === "tr" ? "Bu hesaba geç" : "Switch to this account"}
          </button>
        </div>
      </div>
    </>
  );
}

function SkyDriveInfo() {
  const { lang, openApp } = useOS();
  useFS();
  const used = fs.size(fs.get(HOME) ?? { name: "", kind: "dir", created: 0, modified: 0 });
  const total = 7 * 1024 ** 3;
  return (
    <>
      <p className="pcs-big">
        {formatSize(total - used, lang)} {lang === "tr" ? "kullanılabilir" : "available"}
      </p>
      <div className="pcs-meter">
        <i style={{ width: `${Math.max(1, (used / total) * 100)}%` }} />
      </div>
      <p className="dim">
        {formatSize(used, lang)} / {formatSize(total, lang)}
      </p>
      <button className="btn" onClick={() => openApp("skydrive")}>
        {lang === "tr" ? "SkyDrive'ı aç" : "Open SkyDrive"}
      </button>
    </>
  );
}

/** "Off" is stored as the last date JavaScript knows. */
const FOREVER = 8.64e15;
function Notify() {
  const { t, lang, quietUntil, setPref, toast } = useOS();
  const now = useTick(30_000);
  const quiet = quietUntil > now;
  const tr = lang === "tr";
  return (
    <>
      <h2>{t("settings.notifications")}</h2>
      <Toggle
        label={tr ? "Uygulama bildirimlerini göster" : "Show app notifications"}
        on={!quiet}
        onChange={(v) => setPref("quietUntil", v ? 0 : FOREVER)}
      />
      {quiet && quietUntil < FOREVER && (
        <p className="dim">
          {tr ? "Şu saate kadar gizli: " : "Hidden until "}
          {new Date(quietUntil).toLocaleTimeString(tr ? "tr-TR" : "en-US", { hour: "2-digit", minute: "2-digit" })}
        </p>
      )}
      <button
        className="btn"
        disabled={quiet}
        onClick={() =>
          toast({
            title: tr ? "Bildirimler açık" : "Notifications are on",
            body: tr ? "Uygulamalar burada haber verir." : "Apps let you know things here.",
            color: "var(--accent)",
            icon: "bell",
          })
        }
      >
        {tr ? "Örnek bildirim göster" : "Show a sample"}
      </button>
    </>
  );
}

const SENSOR: Record<Sensor, { ask: L; apps: L; permission: string }> = {
  location: {
    ask: l("Windows'un ve uygulamaların konumumu kullanmasına izin ver", "Let Windows and apps use my location"),
    apps: l("Hava Durumu, Haritalar", "Weather, Maps"),
    permission: "geolocation",
  },
  camera: {
    ask: l("Uygulamaların web kameramı kullanmasına izin ver", "Let apps use my webcam"),
    apps: l("Kamera", "Camera"),
    permission: "camera",
  },
  mic: {
    ask: l("Uygulamaların mikrofonumu kullanmasına izin ver", "Let apps use my microphone"),
    apps: l("Kamera, Ses Kaydedici", "Camera, Sound Recorder"),
    permission: "microphone",
  },
};
const PERMISSION: Record<PermissionState, L> = {
  granted: l("izin verildi", "allowed"),
  denied: l("engellendi", "blocked"),
  prompt: l("uygulama isteyince sorulacak", "asks when an app needs it"),
};

function SensorPage({ sensor }: { sensor: Sensor }) {
  const { lang, privacy, setPref } = useOS();
  const s = SENSOR[sensor];
  const [state, setState] = useState<PermissionState | null>(null);
  useEffect(() => {
    let live = true;
    navigator.permissions
      ?.query({ name: s.permission as PermissionName })
      .then((r) => live && setState(r.state))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [s.permission]);
  return (
    <>
      <Toggle
        label={s.ask[lang]}
        on={privacy[sensor]}
        onChange={(v) => setPref("privacy", { ...privacy, [sensor]: v })}
      />
      <h2>{lang === "tr" ? "Bunu kullanan uygulamalar" : "Apps that use this"}</h2>
      <p>{s.apps[lang]}</p>
      {state && (
        <p className="dim">
          {lang === "tr" ? "Tarayıcı izni: " : "Browser permission: "}
          {PERMISSION[state][lang]}
        </p>
      )}
    </>
  );
}

function Network() {
  const { lang } = useOS();
  const [airplane, setAirplane] = useState(false);
  const online = typeof navigator === "undefined" ? true : navigator.onLine;
  const conn =
    (typeof navigator !== "undefined"
      ? (navigator as Navigator & { connection?: { effectiveType?: string; downlink?: number } }).connection
      : undefined) ?? {};
  return (
    <>
      <Toggle label={lang === "tr" ? "Uçak modu" : "Airplane mode"} on={airplane} onChange={setAirplane} />
      <h2>{lang === "tr" ? "Bağlantılar" : "Connections"}</h2>
      <div className="pcs-net">
        <Icon name="wifi" size={28} />
        <div>
          <strong>{lang === "tr" ? "Ev ağı" : "Home network"}</strong>
          <small>
            {airplane
              ? lang === "tr"
                ? "Kapalı"
                : "Off"
              : online
                ? lang === "tr"
                  ? "Bağlı"
                  : "Connected"
                : lang === "tr"
                  ? "İnternet erişimi yok"
                  : "No Internet access"}
          </small>
          {conn.effectiveType && <small>{`${conn.effectiveType.toUpperCase()} · ${conn.downlink ?? "?"} Mb/s`}</small>}
        </div>
      </div>
    </>
  );
}

function DateTime() {
  const { lang } = useOS();
  const now = new Date(useTick(1000));
  const loc = lang === "tr" ? "tr-TR" : "en-US";
  return (
    <>
      <p className="pcs-big">{now.toLocaleString(loc, { dateStyle: "full", timeStyle: "medium" })}</p>
      <h2>{lang === "tr" ? "Saat dilimi" : "Time zone"}</h2>
      <p>{Intl.DateTimeFormat().resolvedOptions().timeZone}</p>
    </>
  );
}

function Language() {
  const { t, lang, setPref } = useOS();
  return (
    <>
      <h2>{t("settings.language")}</h2>
      <div className="pcs-radio">
        {(["tr", "en"] as const).map((x) => (
          <button key={x} className={lang === x ? "on" : ""} onClick={() => setPref("lang", x)}>
            <span className="radio" /> {x === "tr" ? "Türkçe" : "English"}
          </button>
        ))}
      </div>
    </>
  );
}

function Ease() {
  const { t, sfx, motion, setPref } = useOS();
  return (
    <>
      <Toggle
        label={t("settings.motion")}
        on={motion === "full"}
        onChange={(v) => setPref("motion", v ? "full" : "reduced")}
      />
      <Toggle label={t("settings.sound")} on={sfx} onChange={(v) => setPref("sfx", v)} />
    </>
  );
}

function Update() {
  const { t } = useOS();
  const [checking, setChecking] = useState(false);
  useEffect(() => {
    if (!checking) return;
    const id = window.setTimeout(() => setChecking(false), 2600);
    return () => window.clearTimeout(id);
  }, [checking]);
  return (
    <>
      <p className="pcs-big">{checking ? t("pc.checking") : t("pc.upToDate")}</p>
      {checking && (
        <div className="dots-bar">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
      )}
      <button className="btn" onClick={() => setChecking(true)} disabled={checking}>
        {t("pc.check")}
      </button>
    </>
  );
}

function Recovery() {
  const { t, lang, resetAchievements, toast, setTiles } = useOS();
  const [ask, setAsk] = useState(false);
  const wipe = () => {
    try {
      Object.keys(window.localStorage)
        .filter((k) => k.startsWith("afu-metro:") || k.startsWith("w8."))
        .forEach((k) => window.localStorage.removeItem(k));
    } catch {
      /* nothing stored */
    }
    window.location.reload();
  };
  return (
    <>
      <h2>{t("tile.reset")}</h2>
      <button className="btn" onClick={() => setTiles(() => defaultTiles())}>
        {t("tile.reset")}
      </button>
      <h2>{t("settings.reset")}</h2>
      <button
        className="btn"
        onClick={() => {
          resetAchievements();
          toast({ title: t("settings.resetDone"), body: "", color: "#1e7145", icon: "achievements" });
        }}
      >
        {t("settings.reset")}
      </button>
      <h2>{t("pc.resetAll")}</h2>
      <p className="dim">{t("pc.resetAllNote")}</p>
      <button className="btn" onClick={() => setAsk(true)}>
        {t("pc.resetAllGo")}
      </button>
      {ask && (
        <MetroDialog
          title={t("pc.resetAll")}
          text={t("pc.resetAllConfirm")}
          buttons={[{ label: t("pc.resetAllGo"), onClick: wipe }, { label: lang === "tr" ? "İptal" : "Cancel" }]}
          onClose={() => setAsk(false)}
        />
      )}
    </>
  );
}

function PcInfo() {
  const { t, sessionStart, lang } = useOS();
  const now = useTick(1000);
  const s = Math.floor((now - sessionStart) / 1000);
  const rows: [string, string][] = [
    [t("pc.edition"), "Windows 8.1 Pro"],
    [t("pc.build"), "6.3.9600"],
    [lang === "tr" ? "Bilgisayar adı" : "PC name", `${owner.name}-PC`],
    [
      "CPU",
      `${typeof navigator !== "undefined" ? (navigator.hardwareConcurrency ?? "?") : "?"} ${lang === "tr" ? "çekirdek" : "cores"}`,
    ],
    [t("pc.screen"), typeof window !== "undefined" ? `${window.innerWidth} × ${window.innerHeight}` : ""],
    [t("group.projects"), String(projects.length)],
    [t("pc.uptime"), `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`],
  ];
  return (
    <>
      <dl className="p-details">
        {rows.map(([k, v]) => (
          <div key={k} style={{ display: "contents" }}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <p className="dim small">
        {lang === "tr"
          ? "Tarayıcıda çalışan, hayran yapımı bir Windows 8.1 yeniden yapımı. Microsoft ile bağlantılı değildir; tüm simgeler sıfırdan çizildi."
          : "A fan-made Windows 8.1 re-creation that runs in the browser. Not affiliated with Microsoft; every icon is drawn from scratch."}
      </p>
    </>
  );
}
