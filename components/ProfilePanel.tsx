"use client";
import { motion } from "motion/react";
import { CITIES, TEAM_COLORS } from "@/data/office";
import type { Panel } from "./Office";

export default function ProfilePanel({ panel, onClose }: { panel: NonNullable<Panel>; onClose: () => void }) {
  return (
    <>
      <motion.div className="scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.aside className="side-panel" role="dialog" aria-modal="true" aria-label="Profile"
        initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 30, stiffness: 300 }}>
        {panel.kind === "hiring" ? <Hiring onClose={onClose} /> : <Profile panel={panel} onClose={onClose} />}
      </motion.aside>
    </>
  );
}

function Header({ label, onClose }: { label: string; onClose: () => void }) {
  return (
    <div className="sp-header">
      <span className="eyebrow">{label}</span>
      <button className="close" onClick={onClose} autoFocus>[ esc ✕ ]</button>
    </div>
  );
}

function Profile({ panel, onClose }: { panel: Extract<Panel, { kind: "person" }>; onClose: () => void }) {
  const p = panel.person;
  const color = TEAM_COLORS[p.bay];
  const first = p.name.split(" ")[0];
  return (
    <>
      <Header label={`PROFILE · BAY 0${p.bay + 1}`} onClose={onClose} />
      <div className="mini-room" style={{ background: color }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/art/sprites/${p.portrait}.webp`} alt="" style={{ width: 158 }} />
      </div>
      <div className="identity">
        <h2>{p.name}</h2>
        <p>{p.role ?? "Role coming soon"} · {CITIES[p.city].name}</p>
        <div className="tags">
          <span className="team-label static"><i style={{ background: color }} />{p.team.toUpperCase()}</span>
        </div>
      </div>
      <div className="quip">
        <span className="eyebrow electric">UNOFFICIAL TITLE</span>
        <h3>{p.title ?? "To be decided"}</h3>
        <p>{p.quip ? <>&ldquo;{p.quip}&rdquo;</> : <>Polly hasn&apos;t interviewed {first} yet. Check back soon.</>}</p>
      </div>
      <dl className="facts">
        <div><dt>CITY</dt><dd>{CITIES[p.city].name}</dd></div>
        <div><dt>FAV DISH HERE</dt><dd>{CITIES[p.city].dish}</dd></div>
      </dl>
    </>
  );
}

function Hiring({ onClose }: { onClose: () => void }) {
  return (
    <>
      <Header label="OPEN DESK" onClose={onClose} />
      <div className="mini-room hiring-room"><span>+</span></div>
      <div className="identity">
        <h2>Your desk here</h2>
        <p>We&apos;re growing across Bengaluru, Mumbai and Pune.</p>
      </div>
      <div className="quip">
        <span className="eyebrow electric">COMING SOON</span>
        <h3>Open roles will live here</h3>
        <p>Polly is still setting up this desk. Check back soon.</p>
      </div>
    </>
  );
}
