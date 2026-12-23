"use client";
/** People: contacts you add yourself, next to a few pioneers of computing whose birthdays fill "What's new". */
import { useState } from "react";
import { useOS } from "@/lib/os";
import { usePersisted } from "@/lib/live";
import { pick } from "@/lib/i18n";
import { owner } from "@/content/portfolio";
import { BackButton, Hub, type Section } from "../AppHost";
import { Icon } from "../Icons";
import { Avatar } from "../Lock";
import { Photo, PhotoCredit } from "../Photo";
import { hasPhoto } from "@/lib/photos";
import { PIONEERS, initials, tint, type Person } from "@/content/people";
import { AppBar } from "./AppBar";
import { MetroDialog } from "./Dialog";
import "./apps.css";

function Face({ p, size }: { p: Person; size: number }) {
  if (p.id === "me") return <Avatar user="owner" size={size} />;
  if (hasPhoto(`pp-${p.id}`))
    return (
      <span className="pp-face" style={{ width: size, height: size }}>
        <Photo id={`pp-${p.id}`} small={size < 200} />
      </span>
    );
  return (
    <span className="pp-face" style={{ background: tint(p.id), width: size, height: size, fontSize: size * 0.4 }}>
      {initials(p.name)}
    </span>
  );
}

/** Whole days until the next time a "MM-DD" date comes around. */
function daysUntil(mmdd: string) {
  const [m, d] = mmdd.split("-").map(Number);
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  let next = Date.UTC(now.getFullYear(), m - 1, d);
  if (next < today) next = Date.UTC(now.getFullYear() + 1, m - 1, d);
  return Math.round((next - today) / 86_400_000);
}

export function PeopleApp({ param }: { param?: string }) {
  const { lang, phone, openApp } = useOS();
  const tr = lang === "tr";
  const [mine, setMine] = usePersisted<Person[]>("w8.people", []);
  const [favs, setFavs] = usePersisted<string[]>("w8.people.favs", ["lovelace", "arf"]);
  const [openId, setOpenId] = useState<string | null>(param ?? null);
  const [form, setForm] = useState<Person | null>(null);
  const [asking, setAsking] = useState(false);
  const loc = tr ? "tr-TR" : "en-US";
  const me: Person = { id: "me", name: owner.name };
  const all = [...mine, ...PIONEERS].sort((a, b) => a.name.localeCompare(b.name, lang));
  const person = openId === "me" ? me : all.find((p) => p.id === openId);
  const blank = (): Person => ({ id: `c${Date.now()}`, name: "", mine: true });
  const day = (mmdd: string) =>
    new Date(`2000-${mmdd}T12:00:00`).toLocaleDateString(loc, { day: "numeric", month: "long" });

  if (form)
    return (
      <div className="mx-page">
        <header className="page-head">
          <BackButton onClick={() => setForm(null)} />
          <h1>{tr ? (form.name ? "Kişiyi düzenle" : "Yeni kişi") : form.name ? "Edit contact" : "New contact"}</h1>
        </header>
        <form
          className="mx-body pp-form"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const v = (k: string) => String(f.get(k) ?? "").trim();
            if (!v("name")) return;
            const saved: Person = {
              id: form.id,
              mine: true,
              name: v("name"),
              email: v("email") || undefined,
              phone: v("phone") || undefined,
              birthday: v("birthday").slice(5) || undefined,
            };
            setMine([...mine.filter((p) => p.id !== form.id), saved]);
            setForm(null);
            setOpenId(saved.id);
          }}
        >
          <label>
            {tr ? "Ad" : "Name"}
            <input name="name" className="mx-input" defaultValue={form.name} autoFocus required />
          </label>
          <label>
            {tr ? "E-posta" : "Email"}
            <input name="email" type="email" className="mx-input" defaultValue={form.email} />
          </label>
          <label>
            {tr ? "Telefon" : "Phone"}
            <input name="phone" type="tel" className="mx-input" defaultValue={form.phone} />
          </label>
          <label>
            {tr ? "Doğum günü" : "Birthday"}
            <input
              name="birthday"
              type="date"
              className="mx-input"
              defaultValue={form.birthday ? `2000-${form.birthday}` : undefined}
            />
          </label>
          <div className="al-btns">
            <button className="btn primary">{tr ? "Kaydet" : "Save"}</button>
            <button type="button" className="btn" onClick={() => setForm(null)}>
              {tr ? "İptal" : "Cancel"}
            </button>
          </div>
        </form>
      </div>
    );

  if (person) {
    const fav = favs.includes(person.id);
    return (
      <div className="mx-page">
        <header className="page-head">
          <BackButton onClick={() => setOpenId(null)} />
          <h1>{person.name}</h1>
        </header>
        <div className="mx-body pp-card">
          <Face p={person} size={phone ? 160 : 260} />
          <div>
            {person.years && <p className="pp-years">{person.years}</p>}
            {person.about && <p className="pp-about">{pick(lang, person.about)}</p>}
            <PhotoCredit id={`pp-${person.id}`} />
            {person.birthday && (
              <p>
                <small>{tr ? "Doğum günü" : "Birthday"}</small>
                {day(person.birthday)}
              </p>
            )}
            {person.email && (
              <p>
                <small>{tr ? "E-posta gönder" : "Send email"}</small>
                <a href={`mailto:${person.email}`}>{person.email}</a>
              </p>
            )}
            {person.phone && (
              <p>
                <small>{tr ? "Ara" : "Call"}</small>
                <a href={`tel:${person.phone}`}>{person.phone}</a>
              </p>
            )}
            {person.id === "me" && (
              <button className="btn" onClick={() => openApp("settings", "account")}>
                {tr ? "Hesap ayarları" : "Account settings"}
              </button>
            )}
          </div>
        </div>
        {person.id !== "me" && (
          <AppBar
            sticky
            left={[
              {
                icon: "star",
                label: tr ? (fav ? "Sık kullanılandan çıkar" : "Sık kullanılan") : fav ? "Unfavorite" : "Favorite",
                active: fav,
                onClick: () => setFavs(fav ? favs.filter((x) => x !== person.id) : [...favs, person.id]),
              },
            ]}
            right={[
              { icon: "edit", label: tr ? "Düzenle" : "Edit", hidden: !person.mine, onClick: () => setForm(person) },
              { icon: "trash", label: tr ? "Sil" : "Delete", hidden: !person.mine, onClick: () => setAsking(true) },
            ]}
          />
        )}
        {asking && (
          <MetroDialog
            title={tr ? "Bu kişi silinsin mi?" : "Delete this contact?"}
            text={person.name}
            buttons={[
              {
                label: tr ? "Sil" : "Delete",
                onClick: () => {
                  setMine(mine.filter((p) => p.id !== person.id));
                  setFavs(favs.filter((x) => x !== person.id));
                  setOpenId(null);
                },
              },
              { label: tr ? "İptal" : "Cancel" },
            ]}
            onClose={() => setAsking(false)}
          />
        )}
      </div>
    );
  }

  const soon = all
    .filter((p) => p.birthday)
    .map((p) => ({ p, d: daysUntil(p.birthday!) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 5);
  const row = (p: Person) => (
    <button key={p.id} className="pp-row" onClick={() => setOpenId(p.id)} data-nav>
      <Face p={p} size={50} />
      <span>{p.name}</span>
    </button>
  );
  const sections: Section[] = [
    {
      id: "me",
      title: tr ? "Ben" : "Me",
      content: (
        <button className="pp-me" onClick={() => setOpenId("me")}>
          <Avatar user="owner" size={200} />
          <strong>{owner.name}</strong>
        </button>
      ),
    },
    {
      id: "new",
      title: tr ? "Yenilikler" : "What's new",
      content: soon.map(({ p, d }) => (
        <button key={p.id} className="pp-news" onClick={() => setOpenId(p.id)}>
          <Face p={p} size={60} />
          <span>
            <strong>{p.name}</strong>
            <small>
              {d === 0
                ? tr
                  ? "Doğum günü bugün!"
                  : "Birthday is today!"
                : tr
                  ? `Doğum günü ${day(p.birthday!)} (${d} gün sonra)`
                  : `Birthday on ${day(p.birthday!)} (in ${d} ${d === 1 ? "day" : "days"})`}
            </small>
          </span>
        </button>
      )),
    },
    {
      id: "favs",
      title: tr ? "Sık Kullanılanlar" : "Favorites",
      content: (
        <div className="pp-favs">
          {all
            .filter((p) => favs.includes(p.id))
            .map((p) => (
              <button key={p.id} onClick={() => setOpenId(p.id)} data-nav>
                <Face p={p} size={150} />
                <span>{p.name}</span>
              </button>
            ))}
        </div>
      ),
    },
    {
      id: "all",
      title: tr ? "Tümü" : "All",
      content: (
        <>
          <button className="pp-row pp-add" onClick={() => setForm(blank())} data-nav>
            <span className="pp-face">
              <Icon name="plus" size={24} />
            </span>
            <span>{tr ? "Yeni kişi" : "New contact"}</span>
          </button>
          {all.map(row)}
        </>
      ),
    },
  ];
  return (
    <>
      <Hub title={tr ? "Kişiler" : "People"} sections={sections} className="pp-hub" />
      <AppBar right={[{ icon: "plus", label: tr ? "Yeni kişi" : "New contact", onClick: () => setForm(blank()) }]} />
    </>
  );
}
