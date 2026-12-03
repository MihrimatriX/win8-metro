"use client";
/** SkyDrive: the Win8.1 SkyDrive app over the virtual file system, so it shows the same files as File Explorer. */
import { useState } from "react";
import { useOS } from "@/lib/os";
import { pick } from "@/lib/i18n";
import { HOME, KNOWN, basename, dirname, formatSize, fs, join, normalize, useFS, type FNode } from "@/lib/fs";
import type { L } from "@/lib/types";
import { BackButton } from "../AppHost";
import { CoverArt } from "../CoverArt";
import { Icon } from "../Icons";
import { useOpenPath } from "../desktop/shell";
import "./apps.css";

const S = {
  title: { tr: "SkyDrive", en: "SkyDrive" },
  items: { tr: "öğe", en: "items" },
  empty: { tr: "Bu klasör boş.", en: "This folder is empty." },
  note: {
    tr: "Dosyalar bu tarayıcıda saklanır; Dosya Gezgini ile aynı klasörlerdir.",
    en: "Files are kept in this browser; these are the same folders File Explorer shows.",
  },
} satisfies Record<string, L>;

const ROOTS = [KNOWN.documents, KNOWN.pictures, KNOWN.music, KNOWN.videos, KNOWN.desktop, KNOWN.downloads];
const FOLDER_COLORS = ["#2672ec", "#00a300", "#e3a21a", "#9f00a7", "#2d89ef", "#da532c"];

export function SkyDriveApp({ param }: { param?: string }) {
  const { lang } = useOS();
  const l = (v: L) => pick(lang, v);
  useFS();
  const openPath = useOpenPath();
  const [here, setHere] = useState<string>(() => (param && fs.isDir(param) ? normalize(param) : HOME));

  const atRoot = normalize(here) === normalize(HOME);
  const nodes: { path: string; node: FNode }[] = atRoot
    ? ROOTS.flatMap((p) => {
        const node = fs.get(p);
        return node ? [{ path: p, node }] : [];
      })
    : fs.list(here).map((node) => ({ path: join(here, node.name), node }));
  const dirs = nodes.filter((x) => x.node.kind === "dir");
  const files = nodes.filter((x) => x.node.kind !== "dir");

  // Breadcrumb from HOME down to here.
  const crumbs: string[] = [];
  for (let p = normalize(here); p.length >= normalize(HOME).length; p = dirname(p)) {
    crumbs.unshift(p);
    if (normalize(p) === normalize(HOME) || dirname(p) === p) break;
  }

  const open = (path: string, node: FNode) => (node.kind === "dir" ? setHere(path) : openPath(path));

  return (
    <div className="mx-page sd">
      <header className="page-head">
        <BackButton onClick={atRoot ? undefined : () => setHere(dirname(here))} />
        <h1 className="sd-crumbs">
          {crumbs.map((p, i) => (
            <span key={p}>
              {i > 0 && <span className="sd-sep">›</span>}
              <button onClick={() => setHere(p)} disabled={i === crumbs.length - 1}>
                {i === 0 ? l(S.title) : fs.label(fs.get(p)!, lang)}
              </button>
            </span>
          ))}
        </h1>
      </header>
      <div className="mx-body sd-body">
        {nodes.length === 0 && <p className="dim">{l(S.empty)}</p>}
        <div className="sd-grid">
          {dirs.map(({ path, node }, i) => (
            <button
              key={path}
              className="sd-tile sd-dir"
              style={{ background: FOLDER_COLORS[(atRoot ? i : basename(path).length) % FOLDER_COLORS.length] }}
              onClick={() => open(path, node)}
            >
              <Icon name="skydrive" size={40} strokeWidth={1.4} />
              <span className="sd-name">{fs.label(node, lang)}</span>
              <small>
                {fs.list(path).length} {l(S.items)}
              </small>
            </button>
          ))}
          {files.map(({ path, node }) => (
            <button key={path} className="sd-tile sd-file" onClick={() => open(path, node)} title={node.name}>
              <span className="sd-thumb">
                <Thumb node={node} />
              </span>
              <span className="sd-name">{node.name}</span>
              <small>{formatSize(fs.size(node), lang)}</small>
            </button>
          ))}
        </div>
        {atRoot && <p className="sd-foot dim">{l(S.note)}</p>}
      </div>
    </div>
  );
}

const KIND_ICON = {
  txt: "reader",
  rtf: "reader",
  html: "ie",
  audio: "music",
  video: "video",
  lnk: "share",
  url: "ie",
  exe: "desktop",
} as const;

function Thumb({ node }: { node: FNode }) {
  if (node.kind === "img" && node.data)
    // eslint-disable-next-line @next/next/no-img-element -- data URL from the virtual disk
    return <img src={node.data} alt="" />;
  if (node.kind === "img" && node.art)
    return (
      <CoverArt seed={node.art.seed} motif={node.art.motif} palette={node.art.palette} variant={node.art.variant} />
    );
  const icon = KIND_ICON[node.kind as keyof typeof KIND_ICON] ?? "reader";
  return <Icon name={icon} size={36} strokeWidth={1.4} />;
}
