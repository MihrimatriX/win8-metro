"use client";
import { useState } from "react";
import { useOS } from "@/lib/os";
import "./desktop.css";

/** The Metro "Networks" pane that slides in from the right from the tray network icon and the Settings charm. */
export function NetworkPane({ onClose }: { onClose: () => void }) {
  const { lang } = useOS();
  const tr = lang === "tr";
  const [airplane, setAirplane] = useState(false);
  const online = typeof navigator === "undefined" ? true : navigator.onLine;
  return (
    <>
      <div className="pane-scrim" onClick={onClose} />
      <aside className="w8-netpane">
        <h2>{tr ? "Ağlar" : "Networks"}</h2>
        <div className="w8-net-row">
          <span>{tr ? "Uçak modu" : "Airplane mode"}</span>
          <button
            className={`w8-toggle ${airplane ? "on" : ""}`}
            onClick={() => setAirplane((a) => !a)}
            aria-pressed={airplane}
          >
            <i />
          </button>
          <small>{airplane ? (tr ? "Açık" : "On") : tr ? "Kapalı" : "Off"}</small>
        </div>
        <h3>{tr ? "Bağlantılar" : "Connections"}</h3>
        {!airplane && (
          <>
            <div className="w8-net-item on">
              <svg width="22" height="18" viewBox="0 0 18 16" fill="currentColor">
                <rect x="1" y="11" width="3" height="4" />
                <rect x="5" y="8" width="3" height="7" />
                <rect x="9" y="5" width="3" height="10" />
                <rect x="13" y="2" width="3" height="13" />
              </svg>
              <span>
                {tr ? "Ev ağı" : "Home network"}
                <small>
                  {online ? (tr ? "Bağlı" : "Connected") : tr ? "İnternet erişimi yok" : "No Internet access"}
                </small>
              </span>
            </div>
            {["Kafe-WiFi", "TurkNet_5G", "DIRECT-HP-Yazıcı"].map((n, i) => (
              <div key={n} className="w8-net-item">
                <svg width="22" height="18" viewBox="0 0 18 16" fill="currentColor" opacity="0.8">
                  {[0, 1, 2, 3].map((k) => (
                    <rect
                      key={k}
                      x={1 + k * 4}
                      y={11 - k * 3}
                      width="3"
                      height={4 + k * 3}
                      opacity={k < 3 - (i % 3) ? 1 : 0.3}
                    />
                  ))}
                </svg>
                <span>{n}</span>
              </div>
            ))}
          </>
        )}
      </aside>
    </>
  );
}
