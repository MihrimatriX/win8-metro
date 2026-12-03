"use client";
/** Sound Recorder: one big round button, a running clock and the list of recordings (kept for the session). */
import { useEffect, useRef, useState } from "react";
import { useOS, useTick } from "@/lib/os";
import { pick } from "@/lib/i18n";
import { sound } from "@/lib/sound";
import type { L } from "@/lib/types";
import { BackButton } from "../AppHost";
import { Icon } from "../Icons";
import {
  download,
  fileStamp,
  hms,
  mediaError,
  mediaStore,
  mimeExt,
  recorderMime,
  stopStream,
  useSessionMedia,
} from "./mediaStore";
import "./apps.css";

const S = {
  title: { tr: "Ses Kaydedici", en: "Sound Recorder" },
  record: { tr: "Kaydet", en: "Record" },
  stop: { tr: "Durdur", en: "Stop" },
  denied: {
    tr: "Mikrofon izni verilmedi. Adres çubuğundaki izinlerden mikrofona izin ver.",
    en: "Microphone access was blocked. Allow it from the site permissions in the address bar.",
  },
  missing: { tr: "Mikrofon bulunamadı.", en: "No microphone was found." },
  unsupported: { tr: "Bu tarayıcı ses kaydını desteklemiyor.", en: "This browser can't record audio." },
  empty: {
    tr: "Kayıtların burada görünür. Sayfayı yenileyene kadar saklanırlar; kalıcı olması için indir.",
    en: "Your recordings show up here. They last until the page reloads; download one to keep it.",
  },
  save: { tr: "İndir", en: "Download" },
  remove: { tr: "Sil", en: "Delete" },
  recording: { tr: "Kayıt", en: "Recording" },
} satisfies Record<string, L>;

type Rec = { start: number; recorder: MediaRecorder; stream: MediaStream };

export function SoundRecorderApp() {
  const { lang } = useOS();
  const l = (v: L) => pick(lang, v);
  const [rec, setRec] = useState<Rec | null>(null);
  const [err, setErr] = useState<keyof typeof S | null>(null);
  const [level, setLevel] = useState(0);
  const list = useSessionMedia((m) => m.kind === "audio" && m.source === "recorder");
  const now = useTick(rec ? 250 : 60_000);
  const recRef = useRef<Rec | null>(null);

  // Stop and release the microphone when the app closes mid-recording.
  useEffect(
    () => () => {
      const r = recRef.current;
      if (r && r.recorder.state !== "inactive") r.recorder.stop();
      stopStream(r?.stream);
    },
    [],
  );

  // Input level meter while recording.
  useEffect(() => {
    if (!rec) return;
    const ctx = new AudioContext();
    const an = ctx.createAnalyser();
    an.fftSize = 256;
    ctx.createMediaStreamSource(rec.stream).connect(an);
    const buf = new Uint8Array(an.fftSize);
    let id = 0;
    const loop = () => {
      an.getByteTimeDomainData(buf);
      let peak = 0;
      for (const v of buf) peak = Math.max(peak, Math.abs(v - 128));
      setLevel(peak / 128);
      id = requestAnimationFrame(loop);
    };
    loop();
    return () => {
      cancelAnimationFrame(id);
      ctx.close().catch(() => {});
    };
  }, [rec]);

  const start = async () => {
    setErr(null);
    if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices) return setErr("unsupported");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      return setErr(mediaError(e));
    }
    const mime = recorderMime("audio");
    const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const chunks: Blob[] = [];
    const started = Date.now();
    const stamp = fileStamp();
    recorder.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    recorder.onstop = () => {
      stopStream(stream);
      const type = recorder.mimeType || mime || "audio/webm";
      const blob = new Blob(chunks, { type });
      if (!blob.size) return;
      mediaStore.add({
        kind: "audio",
        source: "recorder",
        name: `${pick(lang, S.recording)} ${stamp}.${mimeExt(type, "m4a")}`,
        url: URL.createObjectURL(blob),
        blob,
        created: started,
        duration: Date.now() - started,
      });
    };
    recorder.start(1000);
    sound.tap();
    const r = { start: started, recorder, stream };
    recRef.current = r;
    setRec(r);
  };

  const stop = () => {
    const r = recRef.current;
    if (r && r.recorder.state !== "inactive") r.recorder.stop();
    recRef.current = null;
    setRec(null);
    setLevel(0);
    sound.tap();
  };

  return (
    <div className="mx-page sr">
      <header className="page-head">
        <BackButton />
        <h1>{l(S.title)}</h1>
      </header>
      <div className="sr-main">
        <button
          className={`sr-btn ${rec ? "on" : ""}`}
          onClick={rec ? stop : start}
          aria-label={l(rec ? S.stop : S.record)}
          style={{ ["--lvl" as string]: level.toFixed(2) }}
        >
          {rec ? <span className="sr-stop" /> : <Icon name="soundrec" size={64} strokeWidth={1.4} />}
        </button>
        <span className="sr-time">{rec ? hms(now - rec.start) : "00:00:00"}</span>
        <span className="sr-cap">{l(rec ? S.stop : S.record)}</span>
        {err && <p className="sr-err">{l(S[err])}</p>}
      </div>
      <div className="sr-list">
        {list.length === 0 && <p className="dim">{l(S.empty)}</p>}
        <ul>
          {list.map((m) => (
            <li key={m.id}>
              <div className="sr-item-head">
                <strong>{m.name}</strong>
                <small>{hms(m.duration ?? 0)}</small>
              </div>
              <audio src={m.url} controls preload="metadata" />
              <div className="sr-item-btns">
                <button className="btn" onClick={() => download(m.url, m.name)}>
                  {l(S.save)}
                </button>
                <button className="btn" onClick={() => mediaStore.remove(m.id)}>
                  {l(S.remove)}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
