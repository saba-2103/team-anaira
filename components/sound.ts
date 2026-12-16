"use client";
import { Howl } from "howler";

type Sfx = "blip" | "door" | "open";
const cache: Partial<Record<Sfx, Howl>> = {};
let enabled = false;

export function setSoundEnabled(on: boolean) {
  enabled = on;
}

export function play(name: Sfx) {
  if (!enabled || typeof window === "undefined") return;
  cache[name] ??= new Howl({ src: [`/sfx/${name}.wav`], volume: 0.5 });
  cache[name]!.play();
}
