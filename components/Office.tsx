"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CITIES, CITY_ORDER, CityId, Person, Pet } from "@/data/office";
import Room from "./Room";
import ProfilePanel from "./ProfilePanel";
import Directory from "./Directory";
import Story from "./Story";
import { play, setSoundEnabled } from "./sound";

export type Panel = { kind: "person"; person: Person } | { kind: "hiring" } | null;

export default function Office({ people, bayTeams, pets }: { people: Person[]; bayTeams: Record<CityId, string[]>; pets: Pet[] }) {
  const [city, setCity] = useState<CityId>("bengaluru");
  const [dir, setDir] = useState(1);
  const [panel, setPanel] = useState<Panel>(null);
  const [directory, setDirectory] = useState(false);
  const [story, setStory] = useState(false);
  const [sound, setSound] = useState(false);
  const reduce = useReducedMotion();
  const here = useMemo(() => people.filter((p) => p.city === city), [people, city]);
  const herePets = useMemo(() => pets.filter((p) => p.city === city), [pets, city]);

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
      <main className="viewport">
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div key={city} className="floor" custom={dir}
            initial={reduce ? { opacity: 0 } : { x: `${dir * 100}%` }}
            animate={reduce ? { opacity: 1 } : { x: 0 }}
            exit={reduce ? { opacity: 0 } : { x: `${-dir * 100}%` }}
            transition={{ duration: reduce ? 0.2 : 0.6, ease: [0.65, 0, 0.35, 1] }}>
            <Room city={CITIES[city]} people={here} teams={bayTeams[city]} sound={sound}
              pets={herePets}
              selectedId={panel?.kind === "person" ? panel.person.id : undefined}
              onPerson={openPerson} onHiring={() => { setPanel({ kind: "hiring" }); play("open"); }}
              onCity={go} onDirectory={() => { setDirectory(true); play("blip"); }}
              onStory={() => { setStory(true); play("blip"); }} onSound={toggleSound} />
          </motion.div>
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {panel && <ProfilePanel key="panel" panel={panel} onClose={() => setPanel(null)} />}
        {directory && <Directory key="dir" people={people} current={city} onPick={openPerson} onClose={() => setDirectory(false)} />}
        {story && <Story key="story" onClose={() => setStory(false)} />}
      </AnimatePresence>
    </div>
  );
}
