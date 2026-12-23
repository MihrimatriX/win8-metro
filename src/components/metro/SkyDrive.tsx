"use client";
/** SkyDrive: the Win8.1 SkyDrive app over the virtual file system, so it shows the same files as File Explorer. */
import { useState } from "react";
import { useOS } from "@/lib/os";
import { pick } from "@/lib/i18n";
import { HOME, KNOWN, dirname, formatSize, fs, join, normalize, useFS, type FNode } from "@/lib/fs";
import type { L } from "@/lib/types";
import { BackButton } from "../AppHost";
import { CoverArt } from "../CoverArt";
import { FileIcon, folderPicture } from "../desktop/FileIcon";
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
          {dirs.map(({ path, node }) => {
            const picture = folderPicture(path) ?? deepPicture(path);
            return (
              <button key={path} className="sd-tile sd-dir" onClick={() => open(path, node)}>
                {picture && (
                  // eslint-disable-next-line @next/next/no-img-element -- a picture from the virtual disk
                  <img src={picture} alt="" />
                )}
                <span className="sd-name">{fs.label(node, lang)}</span>
                <small>{fs.list(path).length}</small>
              </button>
            );
          })}
          {files.map(({ path, node }) => (
            <button key={path} className="sd-tile sd-file" onClick={() => open(path, node)} title={node.name}>
              <span className="sd-thumb">
                <Thumb node={node} path={path} />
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

/** Folders without pictures of their own borrow one from their first folder that has some. */
const deepPicture = (path: string) =>
  fs
    .list(path)
    .filter((n) => n.kind === "dir")
    .map((n) => folderPicture(join(path, n.name)))
    .find(Boolean);

function Thumb({ node, path }: { node: FNode; path: string }) {
  if (node.kind === "img" && node.data)
    // eslint-disable-next-line @next/next/no-img-element -- data URL from the virtual disk
    return <img src={node.data} alt="" />;
  if (node.kind === "img" && node.art) return <CoverArt {...node.art} small />;
  return <FileIcon node={node} path={path} size={48} />;
}
