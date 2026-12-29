/** The part of a player this needs, so the rules below can be tested without a phone. */
export type Player = { volume: number; play(): void; seekTo(s: number): Promise<void>; remove(): void };
type Seat = { name: string; player: Player; at: number; fresh: boolean };
/**
 * A few players, kept ready. Android gives an app a limited number of audio tracks and every player holds one, so the one that has waited longest makes room.
 * A sound that is asked for again while it is still ringing gets a second player, so quick taps overlap instead of cutting each other off.
 */
export function pool(make: (name: string, broken: () => void) => Player, { size = 14, each = 2, ring = 350 } = {}, now = Date.now) {
  let seats: Seat[] = [];
  const drop = (s: Seat) => { seats = seats.filter(x => x !== s); try { s.player.remove(); } catch { /* already gone */ } };
  const seat = (name: string): Seat => {
    const mine = seats.filter(s => s.name === name).sort((a, b) => a.at - b.at); if (mine[0] && (mine[0].fresh || mine.length >= each || now() - mine[0].at > ring)) return mine[0];
    if (seats.length >= size) drop(seats.reduce((a, b) => (b.at < a.at ? b : a))); const s: Seat = { name, player: null as unknown as Player, at: now(), fresh: true }; s.player = make(name, () => drop(s)); seats.push(s); return s;
  };
  return {
    /** Has a sound loaded before it is needed. */
    ready(name: string) { if (!seats.some(s => s.name === name)) seat(name); },
    play(name: string, volume: number) {
      const s = seat(name); s.at = now(); s.player.volume = volume; if (s.fresh) { s.fresh = false; s.player.play(); return; }
      s.player.seekTo(0).then(() => s.player.play()).catch(() => drop(s)); // one that has finished stays at its end until it is wound back
    },
    empty() { [...seats].forEach(drop); }, count: () => seats.length,
  };
}
