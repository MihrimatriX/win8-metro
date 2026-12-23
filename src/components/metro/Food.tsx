"use client";
/** Food & Drink: a small cookbook with photos, ingredient amounts that follow the servings, and a shopping list. */
import { useState } from "react";
import { useOS } from "@/lib/os";
import { usePersisted } from "@/lib/live";
import type { L } from "@/lib/types";
import { RECIPES, type Item, type Kind, type Recipe } from "@/content/recipes";
import { BackButton, Hub, type Section } from "../AppHost";
import { Icon } from "../Icons";
import { Photo, PhotoCredit } from "../Photo";
import { AppBar } from "./AppBar";
import "./apps.css";

const l = (tr: string, en: string): L => ({ tr, en });

const KIND: Record<Kind, L> = {
  soup: l("Çorbalar", "Soups"),
  main: l("Ana yemekler", "Mains"),
  sweet: l("Tatlılar", "Desserts"),
};

const Picture = ({ r, small }: { r: Recipe; small?: boolean }) => (
  <Photo id={`fd-${r.id}`} small={small} className="fd-pic" alt="" />
);

type Shop = { id: string; text: string; done: boolean };

export function FoodApp({ param }: { param?: string }) {
  const { lang, toast } = useOS();
  const tr = lang === "tr";
  const [openId, setOpenId] = useState<string | null>(param ?? null);
  const [serves, setServes] = useState<Record<string, number>>({});
  const [list, setList] = usePersisted<Shop[]>("w8.food.list", []);
  const [text, setText] = useState("");
  const [pickOfDay] = useState(() => RECIPES[Math.floor(Date.now() / 86_400_000) % RECIPES.length]);
  const add = (items: string[]) =>
    setList([...list, ...items.map((x, k) => ({ id: `${Date.now()}-${k}`, text: x, done: false }))]);

  const r = RECIPES.find((x) => x.id === openId);
  if (r) {
    const n = serves[r.id] ?? r.serves;
    const line = (it: Item) =>
      [
        it.n === undefined
          ? ""
          : (Math.round(((it.n * n) / r.serves) * 4) / 4 || 0.25).toLocaleString(tr ? "tr-TR" : "en-US"),
        it.unit?.[lang] ?? "",
        it.what[lang],
      ]
        .filter(Boolean)
        .join(" ");
    const change = (d: number) => setServes({ ...serves, [r.id]: Math.min(24, Math.max(1, n + d)) });
    return (
      <div className="mx-page fd-recipe">
        <header className="page-head">
          <BackButton onClick={() => setOpenId(null)} />
          <h1>{r.name[lang]}</h1>
        </header>
        <div className="mx-body fd-cols">
          <div className="fd-cover">
            <Picture r={r} />
            <PhotoCredit id={`fd-${r.id}`} />
            <p>{r.note[lang]}</p>
            <p className="dim">
              {r.minutes} {tr ? "dakika" : "minutes"}
            </p>
          </div>
          <div>
            <h2>{tr ? "Malzemeler" : "Ingredients"}</h2>
            <div className="fd-serves">
              <button className="circle-btn small" onClick={() => change(-1)} aria-label={tr ? "Azalt" : "Fewer"}>
                <Icon name="minus" size={14} />
              </button>
              <span>
                {n} {tr ? "kişilik" : n === 1 ? "serving" : "servings"}
              </span>
              <button className="circle-btn small" onClick={() => change(1)} aria-label={tr ? "Artır" : "More"}>
                <Icon name="plus" size={14} />
              </button>
            </div>
            <ul className="fd-items">
              {r.items.map((it) => (
                <li key={it.what.en}>{line(it)}</li>
              ))}
            </ul>
            <button
              className="btn"
              onClick={() => {
                add(r.items.filter((x) => x.n !== undefined && x.what.en !== "water").map(line));
                toast({
                  title: tr ? "Alışveriş listesine eklendi" : "Added to your shopping list",
                  body: r.name[lang],
                  color: "#c27c0e",
                  icon: "food",
                });
              }}
            >
              {tr ? "Alışveriş listesine ekle" : "Add to shopping list"}
            </button>
          </div>
          <div>
            <h2>{tr ? "Hazırlanışı" : "Directions"}</h2>
            <ol className="fd-steps">
              {r.steps.map((s) => (
                <li key={s.en}>{s[lang]}</li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    );
  }

  const cards = (k: Kind) => (
    <div className="fd-cards">
      {RECIPES.filter((x) => x.kind === k).map((x) => (
        <button key={x.id} onClick={() => setOpenId(x.id)} data-nav>
          <Picture r={x} small />
          <strong>{x.name[lang]}</strong>
          <small>{x.note[lang]}</small>
        </button>
      ))}
    </div>
  );

  const sections: Section[] = [
    ...(["main", "soup", "sweet"] as const).map((k) => ({
      id: k,
      title: KIND[k][lang],
      wide: true,
      content: cards(k),
    })),
    {
      id: "list",
      title: tr ? "Alışveriş listesi" : "Shopping list",
      content: (
        <>
          <form
            className="fd-add"
            onSubmit={(e) => {
              e.preventDefault();
              if (!text.trim()) return;
              add([text.trim()]);
              setText("");
            }}
          >
            <input
              className="mx-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={tr ? "Öğe ekle" : "Add an item"}
              aria-label={tr ? "Öğe ekle" : "Add an item"}
            />
            <button className="btn">{tr ? "Ekle" : "Add"}</button>
          </form>
          <ul className="fd-list">
            {list.map((x) => (
              <li key={x.id} className={x.done ? "done" : ""}>
                <label>
                  <input
                    type="checkbox"
                    checked={x.done}
                    onChange={() => setList(list.map((y) => (y.id === x.id ? { ...y, done: !y.done } : y)))}
                  />
                  {x.text}
                </label>
              </li>
            ))}
          </ul>
          {!list.length && <p className="dim">{tr ? "Liste boş." : "The list is empty."}</p>}
          {list.some((x) => x.done) && (
            <button className="btn" onClick={() => setList(list.filter((x) => !x.done))}>
              {tr ? "Alınanları kaldır" : "Remove checked items"}
            </button>
          )}
        </>
      ),
    },
  ];
  return (
    <>
      <Hub
        title={tr ? "Yiyecek ve İçecek" : "Food & Drink"}
        sections={sections}
        hero={
          <button className="fd-hero" onClick={() => setOpenId(pickOfDay.id)}>
            <Picture r={pickOfDay} />
            <span>
              <small>{tr ? "Günün tarifi" : "Recipe of the day"}</small>
              <strong>{pickOfDay.name[lang]}</strong>
              {pickOfDay.note[lang]}
            </span>
          </button>
        }
      />
      <AppBar
        right={[
          {
            icon: "trash",
            label: tr ? "Listeyi temizle" : "Clear list",
            disabled: !list.length,
            onClick: () => setList([]),
          },
        ]}
      />
    </>
  );
}
