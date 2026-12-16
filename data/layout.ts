import { BAYS, Seat, STAGE } from "./office";

// The room is drawn for 1680 px wide. On wider screens the extra width E is shared out:
// 20% to each side margin (doors, holograms, signposts) and 60% between the bay columns.
export function makeMx(W: number) {
  const E = Math.max(0, W - STAGE.w);
  const mx = (x: number) => {
    if (x <= 36) return x;
    if (x <= 310) return 36 + ((x - 36) * (274 + 0.2 * E)) / 274;
    if (x <= 1370) return 310 + 0.2 * E + ((x - 310) * (1060 + 0.6 * E)) / 1060;
    if (x <= 1644) return 1370 + 0.8 * E + ((x - 1370) * (274 + 0.2 * E)) / 274;
    return x + E;
  };
  const dx = (gx: number) => mx(gx) - gx; // shift for everything belonging to a group centred at gx
  return { W, E, mx, dx };
}
export type Layout = ReturnType<typeof makeMx>;

// Centre of the group a seat belongs to (its bay, the lounge rug or the carrom corner).
export function seatGroup(seat: Seat, bay: number) {
  if (seat.kind === "front" || seat.kind === "back") return BAYS[bay][0] + 117.5;
  if (seat.kind === "lounge") return seat.y > 900 ? 1080 : 860;
  return seat.x + seat.w / 2;
}
