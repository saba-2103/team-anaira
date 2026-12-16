"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useLife, type Act } from "./useLife";
import { useSprites } from "./useSprites";
import { makeMx, seatGroup, type Layout } from "@/data/layout";
import ROOM_ART from "@/data/roomArt.json";

type Piece = { id: string; src: string; x: number; y: number; w: number; h: number; gx: number; anchor: string };
const ART = ROOM_ART as Record<string, Piece[]>;
import { BAYS, City, CITIES, CITY_ORDER, CityId, dirTo, HIRING, Person, Pet, POLLY_INTRO, STAGE, TEAM_COLORS } from "@/data/office";
import { play } from "./sound";

type Props = {
  city: City;
  people: Person[];
  teams: string[];
  selectedId?: string;
  sound: boolean;
  pets: Pet[];
  onPerson: (p: Person) => void;
  onHiring: () => void;
  onCity: (to: CityId, dir: number) => void;
  onDirectory: () => void;
  onStory: () => void;
  onSound: () => void;
};

// The room fills the window: height fits, and the room widens to fill the width (see data/layout.ts).
// Narrow/portrait screens keep the base room and scroll sideways.
function useFit(ref: React.RefObject<HTMLDivElement | null>) {
  const [fit, setFit] = useState({ scale: 1, W: STAGE.w as number });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      const phone = width < 640 || width / height < 1.1;
      if (phone) setFit({ scale: Math.min(height / STAGE.h, 0.9), W: STAGE.w });
      else if (width / height >= STAGE.w / STAGE.h) { const scale = height / STAGE.h; setFit({ scale, W: Math.round(width / scale) }); }
      else setFit({ scale: width / STAGE.w, W: STAGE.w });
      if (phone) requestAnimationFrame(() => { el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2; });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return fit;
}


export default function Room(props: Props) {
  const { city, people, pets, teams, selectedId, sound, onPerson, onHiring, onCity, onDirectory, onStory, onSound } = props;
  const wrap = useRef<HTMLDivElement>(null);
  const { scale, W } = useFit(wrap);
  const L = useMemo(() => makeMx(W), [W]);
  const reduce = useReducedMotion();
  const acts = useLife(people, !reduce, L);
  const [intro, setIntro] = useState(-1);

  useEffect(() => {
    if (!localStorage.getItem("polly-intro-seen")) setIntro(0);
  }, []);

  const nextIntro = () => {
    play("blip");
    if (intro + 1 >= POLLY_INTRO.length) { setIntro(-1); localStorage.setItem("polly-intro-seen", "1"); }
    else setIntro(intro + 1);
  };

  const [hx, hy] = BAYS[HIRING.bay];
  const face = intro >= 0 ? POLLY_INTRO[intro].face : "happy";

  return (
    <div className="stage-wrap" ref={wrap}>
      <div className="stage-sizer" style={{ width: W * scale, height: STAGE.h * scale }}>
        <div className="stage" style={{ width: W, height: STAGE.h, transform: `scale(${scale})` }}>
          <div className="room-floor" role="img" aria-label={`${city.name} office: team bays, kitchen, lounge and a window onto the city`} style={{ width: W, height: STAGE.h }} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="room-piece" src="/art/room/shared/wallL.webp" alt="" style={{ left: 0, top: 212, width: 36, height: STAGE.h - 212 }} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="room-piece" src="/art/room/shared/wallR.webp" alt="" style={{ left: W - 36, top: 212, width: 36, height: STAGE.h - 212 }} />
          {[...ART.shared, ...ART[city.id]].map((a) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={a.id} className="room-piece" src={a.src} alt="" width={a.w} height={a.h}
              style={{ left: a.anchor === "left" ? a.x : a.anchor === "right" ? a.x + L.E : a.x + L.dx(a.gx), top: a.y }} />
          ))}

          {/* The back wall is the navbar. Left: brand + city lift panel. */}
          <nav className="wall-brand" style={{ left: 24, top: 22 }} aria-label="Anaira office">
            <div className="wordmark">Anaira</div>
            <div className="eyebrow">THE OFFICE · v0.2</div>
            <div className="wall-controls">
            <div className="lift" role="group" aria-label="Choose a city">
              {CITY_ORDER.map((id) => (
                <button key={id} className={id === city.id ? "on" : ""} aria-pressed={id === city.id} title={CITIES[id].name}
                  onClick={() => onCity(id, dirTo(city.id, id))}>
                  {CITIES[id].code}
                </button>
              ))}
            </div>
            <button className="radio" onClick={onSound} aria-pressed={sound} aria-label={sound ? "Turn sound off" : "Turn sound on"}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 9v6h4l5 4V5L8 9H4z" />
              {sound ? <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /> : <path d="M17 9l5 6M22 9l-5 6" />}
            </svg>
          </button>
            </div>
          </nav>

          {/* Right: notice board (directory) and story poster. */}
          <button className="corkboard" style={{ left: 1556 + L.E, top: 22 }} onClick={onDirectory}>
            <span className="pins"><i /><i /><i /><i /><i /><i /></span>
            WHO&apos;S WHO
          </button>
          <button className="poster" style={{ left: 1556 + L.E, top: 114 }} onClick={onStory}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/art/sprites/polly_wink.webp" alt="" width={26} height={30} />
            <span>OUR<br />STORY</span>
          </button>


          {BAYS.map(([x, y], b) => teams[b] && (
            <div key={b} className="team-label" style={{ left: x + 8 + L.dx(x + 117.5), top: y + 160 }}>
              <i style={{ background: TEAM_COLORS[b] }} />BAY 0{b + 1} · {teams[b].toUpperCase()}
            </div>
          ))}

          {/* Signpost stands (painted into the art) are the doors to the next city. */}
          {(["left", "right"] as const).map((side) => {
            const to = CITIES[side === "left" ? city.left : city.right];
            return (
              <button key={side} className="signpost" style={{ left: side === "left" ? 116 + L.dx(200) : 1396 + L.dx(1480), top: 410 }}
                onClick={() => onCity(to.id, side === "left" ? -1 : 1)} aria-label={`Walk to ${to.name}`} title={`Walk to ${to.name}`} />
            );
          })}

          {people.map((p) => <Actor key={p.id} p={p} L={L} act={acts[p.id]} selected={p.id === selectedId} onClick={() => onPerson(p)} />)}
          {people.flatMap((o) => pets.filter((pet) => pet.ownerId === o.id).map((pet, k) => (
            <PetActor key={pet.id} pet={pet} owner={o} L={L} act={acts[o.id]} k={k} />
          )))}

          <button className="name-tag hiring" style={{ left: hx + 170 + L.dx(hx + 117.5), top: hy + 132 }} onClick={onHiring}>+ Your desk here</button>

          <button className="polly float" style={{ left: 810 + L.dx(860), top: 462 }} onClick={() => (intro >= 0 ? nextIntro() : (setIntro(0), play("blip")))}
            aria-label="Polly, your guide">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/art/sprites/polly_${face}.webp`} alt="" width={80} height={92} />
          </button>
          {intro >= 0 && (
            <div className="bubble" style={{ left: 898 + L.dx(860), top: 522 }} role="dialog" aria-label="Polly says">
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

// Sprite sizes and the point of each sprite that stands on the floor ("feet").
const POSE = {
  walk: { w: 60, h: 112, ax: 30, ay: 104 },
  stand: { w: 60, h: 112, ax: 30, ay: 104 },
  lounge: { w: 84, h: 80, ax: 42, ay: 72 },
};

function Actor({ p, L, act: given, selected, onClick }: { p: Person; L: Layout; act?: Act; selected: boolean; onClick: () => void }) {
  const seat = { ...p.seat, x: p.seat.x + L.dx(seatGroup(p.seat, p.bay)) };
  // People without a desk or cushion stand on the floor until they start roaming.
  const act: Act | undefined = (!given || given.pose === "home") && p.seat.kind === "walk"
    ? { pose: "stand", fx: seat.x + seat.w / 2, fy: seat.y + seat.h, dur: 0, dir: 1, face: "down" } : given;
  const atHome = !act || act.pose === "home";
  const box = atHome ? { w: seat.w, h: seat.h, x: seat.x, y: seat.y } : { w: POSE[act.pose as keyof typeof POSE].w, h: POSE[act.pose as keyof typeof POSE].h,
    x: act.fx - POSE[act.pose as keyof typeof POSE].ax, y: act.fy - POSE[act.pose as keyof typeof POSE].ay };
  const sheet = !atHome && act.pose !== "lounge"; // walk-cycle sheet: rows down / up / side, 4 frames
  const sp = useSprites(p);
  const src = !sp ? "" : act?.pose === "lounge" || (atHome && p.seat.kind === "lounge") ? sp.lounge
    : sheet ? sp.walk : p.seat.kind === "back" ? sp.back : sp.front;
  return (
    <button className={`person ${selected ? "selected" : ""}`} onClick={onClick} aria-label={`${p.name}${p.role ? `, ${p.role}` : ""}`}
      style={{ left: 0, top: 0, width: box.w, height: box.h, zIndex: Math.round(box.y + box.h),
        transform: `translate(${box.x}px, ${box.y}px)`, transition: `transform ${act?.dur ?? 0}s linear` }}>
      {sheet ? (
        <span className={`sheet person-sheet ${act.pose === "walk" ? "cycle" : ""}`}
          style={{ backgroundImage: src ? `url(${src})` : undefined, backgroundPositionY: ROW[act.face] * -112,
            transform: act.face === "side" && act.dir < 0 ? "scaleX(-1)" : undefined }} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        src ? <img src={src} alt="" width={box.w} height={box.h} /> : null
      )}
      <span className="name-tag">
        <i style={{ background: TEAM_COLORS[p.bay] }} />
        {p.name.split(" ")[0]}<span className="reveal"> · {p.role ?? p.team}</span>
      </span>
    </button>
  );
}

const PET_W = 56, PET_H = 44;
const ROW = { down: 0, up: 1, side: 2 };

// A pet sits beside its owner, and trails them a step behind whenever they get up.
function PetActor({ pet, owner, L, act, k }: { pet: Pet; owner: Person; L: Layout; act?: Act; k: number }) {
  const shift = L.dx(seatGroup(owner.seat, owner.bay));
  const seat = { ...owner.seat, x: owner.seat.x + shift };
  let fx: number, fy: number, flip: number, row = 3; // row 3 = idle, tail wagging
  if (!act || act.pose === "home") {
    const leftOfOwner = seat.kind !== "walk" && seat.kind !== "lounge" && owner.seat.x < BAYS[owner.bay][0] + 100;
    fx = leftOfOwner ? seat.x - PET_W / 2 + 6 - k * 30 : seat.x + seat.w + PET_W / 2 - 8 + k * 30;
    fy = seat.y + seat.h + (seat.kind === "front" ? 6 : -4);
    flip = leftOfOwner ? 1 : -1;
  } else if (act.pose === "walk") {
    fx = act.fx; fy = act.fy + 2; row = ROW[act.face]; flip = act.face === "side" ? act.dir : 1; // same path, a step behind
  } else {
    fx = act.fx + 48 + k * 30; fy = act.fy + 2; flip = -1;
  }
  const x = fx - PET_W / 2, y = fy - PET_H + 2;
  const moving = act?.pose === "walk";
  const lag = moving ? 0.45 + k * 0.4 : 0;
  return (
    <div className="pet" aria-label={`${pet.name}, ${owner.name}'s ${pet.kind}`}
      style={{ left: 0, top: 0, width: PET_W, height: PET_H, zIndex: Math.round(y + PET_H),
        transform: `translate(${x}px, ${y}px)`, transition: `transform ${act?.dur ?? 0}s linear ${lag}s` }}>
      <span className={`sheet pet-sheet ${moving ? "cycle" : "wag"}`}
        style={{ backgroundImage: `url(/art/pets/${pet.sprite}.webp)`, backgroundPositionY: row * -PET_H,
          transform: `scaleX(${flip})`, transition: `background-position-y 0s ${lag}s, transform 0s ${lag}s` }} />
      <span className="name-tag pet-tag">{pet.name}</span>
    </div>
  );
}
