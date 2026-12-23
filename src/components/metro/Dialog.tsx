"use client";
/** The Windows 8 message dialog: a band across the whole screen, title and text in the middle, buttons on the right. */
import { useEffect } from "react";

export function MetroDialog({
  title,
  text,
  buttons,
  onClose,
}: {
  title: string;
  text?: string;
  /** The first button does the thing, the last one backs out and gets the focus, so a stray Enter is harmless. */
  buttons: { label: string; onClick?: () => void }[];
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);
  return (
    <div className="mdlg" role="alertdialog" aria-modal="true" aria-label={title}>
      <div className="mdlg-band">
        <div className="mdlg-in">
          <h2>{title}</h2>
          {text && <p>{text}</p>}
          <div className="mdlg-btns">
            {buttons.map((b, i) => (
              <button
                key={b.label}
                className={`btn ${i ? "" : "primary"}`}
                autoFocus={i === buttons.length - 1}
                onClick={() => {
                  onClose();
                  b.onClick?.();
                }}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
