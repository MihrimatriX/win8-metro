"use client";
/** Health & Fitness: a body-mass calculator, a water counter for today and an interval timer that walks you through a workout. */
import { useEffect, useState } from "react";
import { useOS } from "@/lib/os";
import { usePersisted } from "@/lib/live";
import { sound } from "@/lib/sound";
import type { L } from "@/lib/types";
import { BackButton, Hub, type Section } from "../AppHost";
import { Icon } from "../Icons";
import { Photo, PhotoCredit } from "../Photo";
import { HABITS } from "@/content/habits";
import "./apps.css";

const l = (tr: string, en: string): L => ({ tr, en });

type Pose = "jack" | "sit" | "push" | "crunch" | "step" | "squat" | "plank" | "lunge";
type Move = { pose: Pose; name: L; how: L };
const MOVES: Move[] = [
  {
    pose: "jack",
    name: l("Zıplama açma", "Jumping jacks"),
    how: l("Kolları ve bacakları birlikte açıp kapat.", "Open and close arms and legs together."),
  },
  {
    pose: "sit",
    name: l("Duvarda oturma", "Wall sit"),
    how: l("Sırtın duvarda, dizlerin 90 derece. Bekle.", "Back on the wall, knees at 90 degrees. Hold."),
  },
  {
    pose: "push",
    name: l("Şınav", "Push-ups"),
    how: l(
      "Vücudun düz bir çizgi; zorsa dizlerin üzerinde yap.",
      "Keep a straight line; drop to your knees if it's hard.",
    ),
  },
  {
    pose: "crunch",
    name: l("Mekik", "Crunches"),
    how: l("Omuzlarını kaldır, boynunu çekme.", "Lift your shoulders, don't pull your neck."),
  },
  {
    pose: "step",
    name: l("Sandalyeye çıkma", "Step-ups"),
    how: l("Sağlam bir sandalye; ayakları sırayla değiştir.", "Use a sturdy chair and alternate feet."),
  },
  {
    pose: "squat",
    name: l("Çömelme", "Squats"),
    how: l("Topukların yerde, dizlerin ayak yönünde.", "Heels down, knees in line with your feet."),
  },
  {
    pose: "plank",
    name: l("Plank", "Plank"),
    how: l("Dirseklerin üzerinde dur, belini düşürme.", "Rest on your elbows, don't let your hips sag."),
  },
  {
    pose: "lunge",
    name: l("Hamle", "Lunges"),
    how: l("Öne bir adım, arka diz yere yaklaşsın.", "Step forward, back knee close to the floor."),
  },
];
const WORK = 30;
const REST = 10;

/** Stick figures: head, then limbs as one path. */
const FIGURE: Record<Pose, { head: [number, number]; d: string; prop?: string }> = {
  jack: { head: [50, 18], d: "M50 27V56M50 34L28 16M50 34L72 16M50 56L32 88M50 56L68 88" },
  sit: { head: [36, 24], d: "M36 33V60H60V88M36 40L52 54", prop: "M26 8V92" },
  push: { head: [80, 42], d: "M71 46L18 68M66 48V72H74M18 68L14 76", prop: "M6 78H94" },
  crunch: { head: [30, 46], d: "M36 53L56 70M56 70L72 48L84 72M40 57L62 52", prop: "M6 76H94" },
  step: { head: [42, 14], d: "M42 23V50M42 30L56 40M42 50L58 54V68M42 50L36 88", prop: "M50 70H88V92" },
  squat: { head: [42, 28], d: "M44 37L34 60M42 42L68 42M34 60H58L52 88H60", prop: "M20 90H84" },
  plank: { head: [82, 48], d: "M74 52L16 68M70 53L66 72H78M16 68L12 76", prop: "M6 78H94" },
  lunge: { head: [48, 14], d: "M48 23V52M48 30L40 48M48 52L70 60V88M48 52L36 78L18 84", prop: "M10 90H90" },
};
function Figure({ pose }: { pose: Pose }) {
  const f = FIGURE[pose];
  return (
    <svg viewBox="0 0 100 100" className="hf-figure" aria-hidden="true">
      {f.prop && <path d={f.prop} fill="none" stroke="currentColor" strokeWidth="2.5" opacity="0.4" />}
      <circle cx={f.head[0]} cy={f.head[1]} r="7.5" fill="currentColor" />
      <path d={f.d} fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Workout({ onEnd }: { onEnd: () => void }) {
  const { lang } = useOS();
  const tr = lang === "tr";
  // One counter for the whole session: every move is WORK seconds, then REST seconds before the next one.
  const [s, setS] = useState(0);
  const [run, setRun] = useState(true);
  const total = MOVES.length * (WORK + REST) - REST;
  const done = s >= total;
  useEffect(() => {
    if (!run || done) return;
    const id = window.setInterval(() => setS((x) => x + 1), 1000);
    return () => window.clearInterval(id);
  }, [run, done]);
  const i = Math.min(MOVES.length - 1, Math.floor(s / (WORK + REST)));
  const inMove = s % (WORK + REST);
  const rest = !done && inMove >= WORK;
  const left = rest ? WORK + REST - inMove : WORK - inMove;
  const show = MOVES[rest ? i + 1 : i];
  useEffect(() => {
    if (done || (s && (inMove === 0 || inMove === WORK))) sound.notify();
  }, [s, inMove, done]);
  return (
    <div className="mx-page">
      <header className="page-head">
        <BackButton onClick={onEnd} />
        <h1>{tr ? "5 dakikalık antrenman" : "5-minute workout"}</h1>
      </header>
      <div className={`mx-body hf-run ${rest ? "rest" : ""}`}>
        {done ? (
          <>
            <Icon name="check" size={120} />
            <h2>{tr ? "Bitti, eline sağlık!" : "Done. Well played!"}</h2>
            <button className="btn primary" onClick={onEnd}>
              {tr ? "Kapat" : "Close"}
            </button>
          </>
        ) : (
          <>
            <Figure pose={show.pose} />
            <div>
              <p className="hf-phase">
                {rest ? (tr ? "Dinlen. Sıradaki:" : "Rest. Next up:") : `${i + 1} / ${MOVES.length}`}
              </p>
              <h2>{show.name[lang]}</h2>
              <p>{show.how[lang]}</p>
              <div className="hf-left">{left}</div>
              <div className="pcs-meter">
                <i style={{ width: `${(s / total) * 100}%`, background: "var(--app)" }} />
              </div>
              <div className="al-btns">
                <button className="btn primary" onClick={() => setRun((x) => !x)}>
                  {run ? (tr ? "Duraklat" : "Pause") : tr ? "Sürdür" : "Resume"}
                </button>
                <button className="btn" onClick={() => setS((i + 1) * (WORK + REST))}>
                  {tr ? "Atla" : "Skip"}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const today = () => new Date().toLocaleDateString("sv-SE");
const GOAL = 8;

export function HealthApp() {
  const { lang } = useOS();
  const tr = lang === "tr";
  const [body, setBody] = usePersisted("w8.health.body", { cm: 175, kg: 70 });
  const [water, setWater] = usePersisted("w8.health.water", { day: "", glasses: 0 });
  const [running, setRunning] = useState(false);
  if (running) return <Workout onEnd={() => setRunning(false)} />;

  const glasses = water.day === today() ? water.glasses : 0;
  const drink = (n: number) => setWater({ day: today(), glasses: Math.max(0, n) });
  const bmi = body.kg / (body.cm / 100) ** 2;
  const band =
    bmi < 18.5
      ? l("Zayıf", "Underweight")
      : bmi < 25
        ? l("Normal", "Normal")
        : bmi < 30
          ? l("Fazla kilolu", "Overweight")
          : l("Obez", "Obese");

  const sections: Section[] = [
    {
      id: "bmi",
      title: tr ? "Vücut kitle indeksi" : "Body mass index",
      content: (
        <div className="hf-bmi">
          <div className="hf-num">{bmi.toLocaleString(tr ? "tr-TR" : "en-US", { maximumFractionDigits: 1 })}</div>
          <strong>{band[lang]}</strong>
          <div className="hf-scale">
            <i style={{ left: `${Math.min(100, Math.max(0, ((bmi - 15) / 25) * 100))}%` }} />
          </div>
          <label>
            <span>{tr ? "Boy" : "Height"}</span>
            <input
              type="range"
              min={120}
              max={220}
              value={body.cm}
              onChange={(e) => setBody({ ...body, cm: +e.target.value })}
            />
            <b>{body.cm} cm</b>
          </label>
          <label>
            <span>{tr ? "Kilo" : "Weight"}</span>
            <input
              type="range"
              min={30}
              max={180}
              value={body.kg}
              onChange={(e) => setBody({ ...body, kg: +e.target.value })}
            />
            <b>{body.kg} kg</b>
          </label>
          <p className="dim small">
            {tr
              ? "Yetişkinler için kaba bir ölçüdür; kas oranını, yaşı ya da gebeliği hesaba katmaz. Karar vermeden önce doktoruna danış."
              : "A rough measure for adults; it ignores muscle, age and pregnancy. Talk to a doctor before acting on it."}
          </p>
        </div>
      ),
    },
    {
      id: "tips",
      title: tr ? "İyi alışkanlıklar" : "Good habits",
      content: (
        <div className="hf-tips">
          {HABITS.map((x) => (
            <article key={x.photo}>
              <Photo id={x.photo} small />
              <strong>{x.name[lang]}</strong>
              <p>{x.text[lang]}</p>
              <PhotoCredit id={x.photo} />
            </article>
          ))}
        </div>
      ),
    },
    {
      id: "water",
      title: tr ? "Bugün içtiğin su" : "Water today",
      content: (
        <div className="hf-water">
          <div className="hf-num">
            {glasses}
            <small> / {GOAL}</small>
          </div>
          <div className="hf-glasses">
            {Array.from({ length: Math.max(GOAL, glasses) }, (_, i) => (
              <button
                key={i}
                className={i < glasses ? "on" : ""}
                onClick={() => drink(i + 1 === glasses ? i : i + 1)}
                aria-label={`${i + 1}. ${tr ? "bardak" : "glass"}`}
              >
                <svg viewBox="0 0 40 50" aria-hidden="true">
                  <path className="hf-fill" d="M7.5 16H32.500L30 46H10Z" />
                  <path d="M5 4H35L31.5 47H8.500Z" fill="none" stroke="currentColor" strokeWidth="2.5" />
                </svg>
              </button>
            ))}
          </div>
          <button className="btn" onClick={() => drink(glasses + 1)}>
            {tr ? "Bir bardak ekle" : "Add a glass"}
          </button>
        </div>
      ),
    },
    {
      id: "moves",
      title: tr ? "Hareketler" : "Exercises",
      wide: true,
      content: (
        <div className="hf-moves">
          {MOVES.map((m) => (
            <div key={m.pose}>
              <Figure pose={m.pose} />
              <strong>{m.name[lang]}</strong>
              <small>{m.how[lang]}</small>
            </div>
          ))}
        </div>
      ),
    },
  ];
  return (
    <Hub
      title={tr ? "Sağlık ve Fitness" : "Health & Fitness"}
      sections={sections}
      hero={
        <button className="hf-hero" onClick={() => setRunning(true)}>
          <Photo id="hf-run" />
          <span className="hf-hero-text">
            <strong>{tr ? "5 dakikalık antrenman" : "5-minute workout"}</strong>
            <span>
              {tr
                ? "Sekiz hareket, 30 saniye çalış, 10 saniye dinlen. Alet gerekmez."
                : "Eight moves, 30 seconds on, 10 seconds off. No equipment."}
            </span>
            <em>
              <Icon name="play" size={18} /> {tr ? "Başla" : "Start"}
            </em>
          </span>
        </button>
      }
    />
  );
}
