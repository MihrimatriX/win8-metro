"use client";
/** Video: the Win8.1 Xbox Video collection. Plays Camera recordings and local files the visitor opens (kept for the session). */
import { useRef, useState } from "react";
import { useOS } from "@/lib/os";
import { pick } from "@/lib/i18n";
import { basename } from "@/lib/fs";
import type { L } from "@/lib/types";
import { BackButton } from "../AppHost";
import { Icon } from "../Icons";
import { clock, mediaStore, useSessionMedia, type SessionMedia } from "./mediaStore";
import "./apps.css";

const S = {
  title: { tr: "Video", en: "Video" },
  mine: { tr: "Videolarım", en: "My videos" },
  open: { tr: "Dosya aç", en: "Open file" },
  empty: {
    tr: "Henüz video yok. Kamera ile kayıt yap ya da bilgisayarından bir video dosyası aç; dosya hiçbir yere yüklenmez, yalnızca bu sekmede oynatılır.",
    en: "No videos yet. Record one with Camera or open a video file from your computer; it isn't uploaded anywhere, it only plays in this tab.",
  },
  camera: { tr: "Kamera", en: "Camera" },
  local: { tr: "Bu bilgisayar", en: "This PC" },
  remove: { tr: "Listeden kaldır", en: "Remove from list" },
  missing: {
    tr: "Bu video yalnızca örnek bir dosya; içinde oynatılacak bir şey yok.",
    en: "This video is only a sample file; there is nothing in it to play.",
  },
} satisfies Record<string, L>;

export function VideoApp({ param }: { param?: string }) {
  const { lang, openApp } = useOS();
  const l = (v: L) => pick(lang, v);
  const videos = useSessionMedia((m) => m.kind === "video");
  const [playing, setPlaying] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  // Opened from Explorer with a path: play the session copy if there is one.
  const fromPath = param?.includes("\\") ? videos.find((v) => v.path === param) : undefined;
  const current = videos.find((v) => v.id === (playing ?? fromPath?.id ?? param));
  if (param?.includes("\\") && !fromPath && !playing) return <Missing name={basename(param)} text={l(S.missing)} />;
  if (current) return <Player m={current} onBack={() => (playing ? setPlaying(null) : openApp("video"))} />;

  const onFiles = (files: FileList | null) => {
    let first: SessionMedia | null = null;
    for (const f of Array.from(files ?? [])) {
      if (!f.type.startsWith("video/")) continue;
      const m = mediaStore.add({
        kind: "video",
        source: "user",
        name: f.name,
        url: URL.createObjectURL(f),
        blob: f,
        created: f.lastModified || Date.now(),
      });
      first ??= m;
    }
    if (first) setPlaying(first.id);
  };

  return (
    <div className="mx-page vd">
      <header className="page-head">
        <BackButton />
        <h1>{l(S.title)}</h1>
      </header>
      <div className="mx-body">
        <div className="vd-bar">
          <h2>{l(S.mine)}</h2>
          <button className="btn primary" onClick={() => input.current?.click()}>
            <Icon name="video" size={16} /> {l(S.open)}
          </button>
          <input
            ref={input}
            type="file"
            accept="video/*"
            multiple
            hidden
            onChange={(e) => {
              onFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </div>
        {videos.length === 0 && <p className="dim vd-empty">{l(S.empty)}</p>}
        <div className="vd-grid">
          {videos.map((v) => (
            <button key={v.id} className="vd-card" onClick={() => setPlaying(v.id)}>
              <span className="vd-thumb">
                {v.poster ? (
                  // eslint-disable-next-line @next/next/no-img-element -- data URL still
                  <img src={v.poster} alt="" />
                ) : (
                  <video src={v.url} preload="metadata" muted />
                )}
                <Icon name="video" size={28} />
              </span>
              <strong>{v.name}</strong>
              <small>
                {l(v.source === "camera" ? S.camera : S.local)}
                {v.duration ? ` · ${clock(v.duration / 1000)}` : ""}
              </small>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Player({ m, onBack }: { m: SessionMedia; onBack: () => void }) {
  const { lang } = useOS();
  return (
    <div className="vd-player">
      <video src={m.url} controls autoPlay playsInline />
      <div className="vd-player-top">
        <BackButton onClick={onBack} />
        <span>{m.name}</span>
        {m.source === "user" && (
          <button
            className="btn"
            onClick={() => {
              mediaStore.remove(m.id);
              onBack();
            }}
          >
            {pick(lang, S.remove)}
          </button>
        )}
      </div>
    </div>
  );
}

function Missing({ name, text }: { name: string; text: string }) {
  return (
    <div className="mx-page vd">
      <header className="page-head">
        <BackButton />
        <h1>{name}</h1>
      </header>
      <div className="mx-body">
        <p className="dim">{text}</p>
      </div>
    </div>
  );
}
