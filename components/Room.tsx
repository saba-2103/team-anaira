"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { BAYS, City, CITIES, HIRING_BAY, LOB_COLORS, Lob, Person, POLLY_INTRO, STAGE, TEAM_COLORS } from "@/data/office";
import { play } from "./sound";

type Props = {
  city: City;
  people: Person[];
  selectedId?: string;
  onPerson: (p: Person) => void;
  onHiring: () => void;
  onDoor: (side: "left" | "right") => void;
};

function useFit(ref: React.RefObject<HTMLDivElement | null>) {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      // Phones: keep the room readable and let it scroll sideways.
      setScale(width < 860 ? Math.min(height / STAGE.h, 0.75) : Math.min(width / STAGE.w, height / STAGE.h));
      requestAnimationFrame(() => { el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2; });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return scale;
}

const LOB_SPOTS: [Lob, number, number][] = [["motor", 104, 374], ["health", 1336, 374], ["life", 104, 834], ["credit", 1336, 834]];

export default function Room({ city, people, selectedId, onPerson, onHiring, onDoor }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const scale = useFit(wrap);
  const reduce = useReducedMotion();
  const [intro, setIntro] = useState(-1);
  const [settled, setSettled] = useState(1284);

  useEffect(() => {
    if (!localStorage.getItem("polly-intro-seen")) setIntro(0);
    const t = setInterval(() => setSettled((s) => s + 1), 4000);
    return () => clearInterval(t);
  }, []);

  const nextIntro = () => {
    play("blip");
    if (intro + 1 >= POLLY_INTRO.length) { setIntro(-1); localStorage.setItem("polly-intro-seen", "1"); }
    else setIntro(intro + 1);
  };

  const hb = HIRING_BAY[city.id];
  const [hx, hy] = BAYS[hb];
  const face = intro >= 0 ? POLLY_INTRO[intro].face : "happy";

  return (
    <div className="stage-wrap" ref={wrap}>
      <div className="stage-sizer" style={{ width: STAGE.w * scale, height: STAGE.h * scale }}>
      <div className="stage" style={{ width: STAGE.w, height: STAGE.h, transform: `scale(${scale})` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="room-art" src={`/art/rooms/${city.id}.webp`} alt={`${city.name} office: team bays, kitchen, lounge and a window onto the city`} width={STAGE.w} height={STAGE.h} />

        <div className="wall-screen" style={{ left: 40, top: 40 }} aria-hidden>
          <div className="ws-title">MOTOR · CLAIMS LIVE</div>
          <pre className="ascii">{`     .--------------.
  __/  ||     ||    \\__
 |  _   ANAIRA    _    |
 '-(o)-----------(o)--'`}</pre>
          <div className="ticker">&gt; settled today ...... {settled.toLocaleString("en-IN")}</div>
        </div>

        <div className="menu-board" style={{ left: 1196, top: 30 }}>
          <div className="mb-eyebrow">TODAY&apos;S SPECIAL</div>
          <div className="mb-dish">{city.dish}</div>
          <div className="mb-side">{city.side}</div>
          <div className="mb-foot">~ on the house ~</div>
        </div>

        {LOB_SPOTS.map(([lob, x, y]) => (
          <div key={lob} className="lob-tag" style={{ left: Math.min(Math.max(x - 50, 8), 1332), top: y, color: LOB_COLORS[lob], borderColor: LOB_COLORS[lob] }}>
            <i style={{ background: LOB_COLORS[lob] }} />{lob.toUpperCase()} · LOB
          </div>
        ))}

        {BAYS.map(([x, y], b) => (
          <div key={b} className="team-label" style={{ left: x + 8, top: y + 160 }}>
            <i style={{ background: TEAM_COLORS[b] }} />BAY 0{b + 1} · {city.teams[b].toUpperCase()}
          </div>
        ))}

        {(["left", "right"] as const).map((side) => {
          const to = CITIES[side === "left" ? city.left : city.right];
          return (
            <button key={side} className={`door door-${side}`} onClick={() => onDoor(side)} aria-label={`Walk to ${to.name}`}>
              <span className="door-sign">
                {side === "left" && <span className="arrow">←</span>}
                <span><small>DOOR TO</small>{to.name}</span>
                {side === "right" && <span className="arrow">→</span>}
              </span>
            </button>
          );
        })}

        {people.map((p) => <PersonSprite key={p.id} p={p} selected={p.id === selectedId} reduce={!!reduce} onClick={() => onPerson(p)} />)}

        <button className="name-tag hiring" style={{ left: hx + 155.45, top: hy + 104 }} onClick={onHiring}>+ Your desk here</button>

        <motion.button className="polly" style={{ left: 690, top: 462 }} onClick={() => (intro >= 0 ? nextIntro() : (setIntro(0), play("blip")))}
          animate={reduce ? undefined : { y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          aria-label="Polly, your guide">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/art/sprites/polly_${face}.webp`} alt="" width={80} height={92} />
        </motion.button>
        {intro >= 0 && (
          <div className="bubble" style={{ left: 778, top: 522 }} role="dialog" aria-label="Polly says">
            <div className="speaker">POLLY</div>
            <p>{POLLY_INTRO[intro].text}</p>
            <button className="next" onClick={nextIntro}>[ {intro + 1 < POLLY_INTRO.length ? "next ▸" : "got it ✓"} ]</button>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}

function PersonSprite({ p, selected, reduce, onClick }: { p: Person; selected: boolean; reduce: boolean; onClick: () => void }) {
  const { seat } = p;
  const walking = p.path && !reduce;
  const xs = p.path?.map(([x]) => x - seat.x) ?? [];
  const ys = p.path?.map(([, y]) => y - seat.y) ?? [];
  return (
    <motion.button
      className={`person ${selected ? "selected" : ""} ${p.isNew ? "is-new" : ""}`}
      style={{ left: seat.x, top: seat.y, width: seat.w, height: seat.h, zIndex: Math.round(seat.y + seat.h) }}
      animate={walking ? { x: [...xs, xs[0]], y: [...ys, ys[0]] } : undefined}
      transition={walking ? { duration: xs.length * 5, repeat: Infinity, ease: "linear" } : undefined}
      onClick={onClick}
      aria-label={`${p.name}, ${p.role}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/art/sprites/${p.sprite}.webp`} alt="" width={seat.w} height={seat.h} className={walking ? "bob" : ""} />
      <span className="name-tag">
        {p.isNew && <b className="new">NEW</b>}
        <i style={{ background: TEAM_COLORS[p.bay] }} />
        {p.name.split(" ")[0]} · {p.team}
      </span>
    </motion.button>
  );
}
