"use client";
import { useEffect, useState } from "react";
import { spritesFor, type Sprites } from "@/lib/avatar";
import type { Person } from "@/data/office";

// Each person's sprites, drawn once in the browser and cached by look.
export function useSprites(p: Person): Sprites | null {
  const key = JSON.stringify([p.look, p.bag]);
  const [s, setS] = useState<Sprites | null>(null);
  useEffect(() => setS(spritesFor(p.look, p.bag)), [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return s;
}
