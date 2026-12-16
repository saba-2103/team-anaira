"use client";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { CITIES, CITY_ORDER, CityId, PEOPLE, Person, TEAM_COLORS } from "@/data/office";

export default function Directory({ current, onPick, onClose }: { current: CityId; onPick: (p: Person) => void; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [city, setCity] = useState<CityId | "all">(current);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return PEOPLE.filter((p) => (city === "all" || p.city === city) &&
      (!s || `${p.name} ${p.team} ${p.role} ${p.title}`.toLowerCase().includes(s)));
  }, [q, city]);

  return (
    <>
      <motion.div className="scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.aside className="side-panel directory" role="dialog" aria-modal="true" aria-label="Directory"
        initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 30, stiffness: 300 }}>
        <div className="sp-header">
          <span className="eyebrow">DIRECTORY · {list.length} PEOPLE</span>
          <button className="close" onClick={onClose}>[ esc ✕ ]</button>
        </div>
        <input className="search" placeholder="Search name, team, title…" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
        <div className="filters">
          {(["all", ...CITY_ORDER] as const).map((c) => (
            <button key={c} className={`chip small ${city === c ? "active" : ""}`} onClick={() => setCity(c)}>
              {c === "all" ? "All" : CITIES[c].name}
            </button>
          ))}
        </div>
        <ul className="dir-list">
          {list.map((p) => (
            <li key={p.id}>
              <button onClick={() => onPick(p)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <span className="avatar" style={{ background: TEAM_COLORS[p.bay] }}><img src={`/art/sprites/${p.sprite}.webp`} alt="" /></span>
                <span className="who"><b>{p.name}</b><small>{p.team} · {CITIES[p.city].code}</small></span>
                {p.isNew && <b className="new">NEW</b>}
              </button>
            </li>
          ))}
          {!list.length && <li className="empty">Nobody here by that name. Polly checked twice.</li>}
        </ul>
      </motion.aside>
    </>
  );
}
