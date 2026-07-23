"use client";

// /ai-receptionist-australia ka services grid — pehle 6 cards, baaki "Show all" button se
// (user request 2026-07-23). Baaki poora page server component hai; sirf yahi toggle client
// par chalta hai, isliye page ka JS bundle mamuli hi badhta hai.
//
// Button ka look homepage ke FAQ "Show all N questions" button se hu-ba-hu match karta hai.
// Card ki CSS (.ar-svc / .ar-card) parent ke style block me hai — global hai, yahan bhi lagti hai.
import { useState } from "react";

export type Service = { kw: string; ic: string; body: string };

const PREVIEW = 6;

export default function ServiceGrid({ services }: { services: Service[] }) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? services : services.slice(0, PREVIEW);

  return (
    <>
      <div className="ar-svc">
        {visible.map((s) => (
          <article className="ar-card" key={s.kw}>
            <div className="ar-ico"><i className={s.ic} aria-hidden="true" /></div>
            <h3>{s.kw}</h3>
            <p>{s.body}</p>
          </article>
        ))}
      </div>
      {services.length > PREVIEW && (
        <div style={{ display: "flex", justifyContent: "center", marginTop: 28 }}>
          <button
            type="button"
            onClick={() => setShowAll((s) => !s)}
            aria-expanded={showAll}
            className="btnp"
            style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "var(--surface)", color: "var(--blue-ink)", border: "1.5px solid rgba(39,113,229,.4)", cursor: "pointer", fontFamily: "inherit", fontWeight: 700, fontSize: 15, padding: "13px 26px", borderRadius: 999, boxShadow: "0 8px 20px -14px rgba(39,113,229,.5)" }}
          >
            {showAll ? (
              <>Show fewer services <i className="fa-solid fa-chevron-up" aria-hidden="true" style={{ fontSize: 11 }} /></>
            ) : (
              <>Show all {services.length} services <i className="fa-solid fa-chevron-down" aria-hidden="true" style={{ fontSize: 11 }} /></>
            )}
          </button>
        </div>
      )}
    </>
  );
}
