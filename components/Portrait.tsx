"use client";
import type { CSSProperties } from "react";
import type { Person } from "@/data/office";
import { useSprites } from "./useSprites";

// Front-facing seated sprite, used in the directory and profile panel.
export function Portrait({ p, style }: { p: Person; style?: CSSProperties }) {
  const s = useSprites(p);
  // eslint-disable-next-line @next/next/no-img-element
  return s ? <img src={s.front} alt="" style={style} /> : <span style={{ display: "inline-block", ...style }} />;
}
