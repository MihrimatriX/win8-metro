"use client";
/** The icon of a file or folder as Explorer and the desktop draw it: thumbnails, folder previews, shortcut arrows. */
import { projects } from "@/content/portfolio";
import { fs, type FNode } from "@/lib/fs";
import { app, appByExe } from "@/lib/model";
import { artPhoto, photoUrl } from "@/lib/photos";
import { CoverArt } from "../CoverArt";
import { Icon } from "../Icons";
import { ShellIcon } from "../icons/ShellIcons";
import { nodeIcon, parseAppTarget } from "./shell";

/** The first picture in a folder, shown looking out of it. */
export function folderPicture(path: string): string | undefined {
  for (const n of fs.list(path)) {
    if (n.kind !== "img") continue;
    const photo = n.art && artPhoto(n.art);
    if (n.data || photo) return n.data ?? photoUrl(photo!, true);
  }
}

/** Shortcuts to Store apps have no program icon: they show the logo on its tile color, projects their own. */
function StoreTile({ target, size }: { target: string; size: number }) {
  const t = parseAppTarget(target);
  const p = t?.id === "projects" && projects.find((x) => x.id === t.param);
  const a = t && app(t.id);
  if (!a) return <ShellIcon name="file-lnk" size={size} />;
  return (
    <span className="w8-storeicon" style={{ background: p ? p.palette[1] : a.color }}>
      <Icon name={p ? p.icon : a.icon} size={Math.round(size * 0.72)} />
    </span>
  );
}

function Picture({ node, path, size }: { node: FNode; path?: string; size: number }) {
  if (size >= 48 && node.kind === "img" && (node.art || node.data))
    return (
      <span className="w8-thumb">
        {node.art ? (
          <CoverArt {...node.art} small />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- data URL from the virtual disk
          <img src={node.data} alt="" />
        )}
      </span>
    );
  const target = node.kind === "lnk" ? (node.target ?? "") : "";
  if (target.startsWith("app:") && !appByExe(target.split(":")[1])?.shell)
    return <StoreTile target={target} size={size} />;
  const icon = nodeIcon(node, path);
  return (
    <ShellIcon
      name={icon}
      size={size}
      picture={icon === "folder" && path && size >= 48 ? folderPicture(path) : undefined}
    />
  );
}

export function FileIcon({ node, path, size }: { node: FNode; path?: string; size: number }) {
  const arrow = size >= 48 ? 14 : size >= 32 ? 11 : 9;
  return (
    <span className="w8-fileicon" style={{ width: size, height: size }}>
      <Picture node={node} path={path} size={size} />
      {(node.kind === "lnk" || node.kind === "url") && (
        <svg className="w8-lnk-arrow" viewBox="0 0 10 10" width={arrow} height={arrow} aria-hidden="true">
          <rect width="10" height="10" fill="#fff" stroke="#999" strokeWidth="0.6" />
          <path d="M2.5 7.5 7 3M4 3h3v3" fill="none" stroke="#1565c0" strokeWidth="1.3" />
        </svg>
      )}
    </span>
  );
}
