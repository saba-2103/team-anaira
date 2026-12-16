"use client";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CITIES, CITY_ORDER, CityId, PEOPLE, Person } from "@/data/office";
import Room from "./Room";
import ProfilePanel from "./ProfilePanel";
import Directory from "./Directory";
import Story from "./Story";
import { play, setSoundEnabled } from "./sound";

export type Panel = { kind: "person"; person: Person } | { kind: "hiring" } | null;

export default function Office() {
  const [city, setCity] = useState<CityId>("bengaluru");
  const [dir, setDir] = useState(1);
  const [panel, setPanel] = useState<Panel>(null);
  const [directory, setDirectory] = useState(false);
  const [story, setStory] = useState(false);
  const [sound, setSound] = useState(false);
  const reduce = useReducedMotion();

  const go = useCallback((to: CityId, d: number) => {
    if (to === city) return;
    setDir(d);
    setCity(to);
    setPanel(null);
    play("door");
  }, [city]);

  const openPerson = useCallback((p: Person) => {
    if (p.city !== city) go(p.city, CITY_ORDER.indexOf(p.city) > CITY_ORDER.indexOf(city) ? 1 : -1);
    setPanel({ kind: "person", person: p });
    setDirectory(false);
    play("open");
  }, [city, go]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.key === "Escape") { setPanel(null); setDirectory(false); setStory(false); }
      if (panel || directory || story) return;
      if (e.key === "ArrowLeft") go(CITIES[city].left, -1);
      if (e.key === "ArrowRight") go(CITIES[city].right, 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [city, panel, directory, story, go]);

  const toggleSound = () => {
    setSound(!sound);
    setSoundEnabled(!sound);
    if (!sound) setTimeout(() => play("blip"), 0);
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="wordmark">Anaira</span>
          <span className="eyebrow">THE OFFICE · v0.1</span>
        </div>
        <nav className="cities" aria-label="Choose a city">
          {CITY_ORDER.map((id, i) => (
            <button key={id} className={`chip ${id === city ? "active" : ""}`} aria-pressed={id === city}
              onClick={() => go(id, i > CITY_ORDER.indexOf(city) ? 1 : -1)}>
              <span className="code">{CITIES[id].code}</span><span className="label">{CITIES[id].name}</span>
            </button>
          ))}
        </nav>
        <div className="actions">
          <button className="hud" onClick={() => { setDirectory(true); play("blip"); }}><span className="glyph">▦</span><span className="label">Directory</span></button>
          <button className="hud" onClick={() => { setStory(true); play("blip"); }}><span className="glyph">✦</span><span className="label">Know more</span></button>
          <button className="hud icon" onClick={toggleSound} aria-label={sound ? "Turn sound off" : "Turn sound on"} aria-pressed={sound}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 9v6h4l5 4V5L8 9H4z" />
              {sound ? <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /> : <path d="M17 9l5 6M22 9l-5 6" />}
            </svg>
          </button>
        </div>
      </header>

      <main className="viewport">
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div key={city} className="floor" custom={dir}
            initial={reduce ? { opacity: 0 } : { x: `${dir * 100}%` }}
            animate={reduce ? { opacity: 1 } : { x: 0 }}
            exit={reduce ? { opacity: 0 } : { x: `${-dir * 100}%` }}
            transition={{ duration: reduce ? 0.2 : 0.6, ease: [0.65, 0, 0.35, 1] }}>
            <Room city={CITIES[city]} people={PEOPLE.filter((p) => p.city === city)}
              selectedId={panel?.kind === "person" ? panel.person.id : undefined}
              onPerson={openPerson} onHiring={() => { setPanel({ kind: "hiring" }); play("open"); }}
              onDoor={(side) => go(side === "left" ? CITIES[city].left : CITIES[city].right, side === "left" ? -1 : 1)} />
          </motion.div>
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {panel && <ProfilePanel key="panel" panel={panel} onClose={() => setPanel(null)} />}
        {directory && <Directory key="dir" current={city} onPick={openPerson} onClose={() => setDirectory(false)} />}
        {story && <Story key="story" onClose={() => setStory(false)} />}
      </AnimatePresence>
    </div>
  );
}
