"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { POLLY_STORY } from "@/data/office";
import { play } from "./sound";

// "Know more": a short visual-novel style story told by Polly.
export default function Story({ onClose }: { onClose: () => void }) {
  const [i, setI] = useState(0);
  const step = POLLY_STORY[i];
  const last = i === POLLY_STORY.length - 1;
  const next = () => { play("blip"); if (last) onClose(); else setI(i + 1); };

  return (
    <motion.div className="story" role="dialog" aria-modal="true" aria-label="About Anaira"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="story-scrim" onClick={onClose} />
      <motion.div className="story-card" initial={{ y: 40 }} animate={{ y: 0 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <motion.img key={step.img} src={`/art/story/${step.img}.webp`} alt="" className="story-scene" width={640} height={320}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
        <div className="story-box">
        <motion.img key={step.face} src={`/art/sprites/polly_${step.face}.webp`} alt="" className="story-polly"
          initial={{ scale: 0.9 }} animate={{ scale: 1 }} />
        <div className="story-text">
          <div className="speaker">POLLY · {i + 1}/{POLLY_STORY.length}</div>
          <p>{step.text}</p>
          <div className="story-actions">
            {i > 0 && <button className="next" onClick={() => setI(i - 1)}>[ ◂ back ]</button>}
            <button className="next primary" onClick={next} autoFocus>[ {last ? "done ✓" : "next ▸"} ]</button>
          </div>
        </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
