import { encode } from "uqr";
import type { ShareStats } from "@bytesized/shared/shareStats";

/** Draws the progress image on the device. Nothing is uploaded, and it works offline. */
export type Shape = "square" | "story"; export type Format = "png" | "jpg";
export const SIZES: Record<Shape, [width: number, height: number]> = { square: [1080, 1080], story: [1080, 1920] };
export const SITE = "https://bytesized-alpha.vercel.app";
export type CardData = { name: string; cert: string; stats: ShareStats; qr: boolean };
const C = { back: "#0b1118", panel: "#18222d", line: "#2c3b4a", ink: "#edf3f7", muted: "#a5b4c2", cyan: "#35d0dc", green: "#3fd98a", amber: "#ffb84d", stage: "#243444" };
const DISPLAY = '"IBM Plex Sans Condensed", system-ui, sans-serif', SANS = '"IBM Plex Sans", system-ui, sans-serif';
const font = (px: number, weight = 700, family = DISPLAY) => `${weight} ${px}px ${family}`;

const picture = (src: string) => new Promise<HTMLImageElement | null>(done => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = src; });
/** Turns the character on screen into a picture. Page styles do not reach inside it, so the one themed color is written in. */
export function snapshot(svg: SVGSVGElement): Promise<HTMLImageElement | null> {
  const copy = svg.cloneNode(true) as SVGSVGElement; copy.setAttribute("xmlns", "http://www.w3.org/2000/svg"); copy.setAttribute("viewBox", "-12 -18 144 148.5"); copy.setAttribute("width", "864"); copy.setAttribute("height", "891"); copy.querySelectorAll(".fill-stage").forEach(e => e.setAttribute("fill", C.stage));
  return picture(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`);
}
let ready: Promise<HTMLImageElement | null> | null = null;
const prepare = () => ready ??= Promise.all([picture("/icon.svg"), document.fonts.load(font(40), "A1"), document.fonts.load(font(40, 700, SANS), "A1"), document.fonts.load(font(40, 400, SANS), "A1")].map(p => (p as Promise<unknown>).catch(() => null))).then(r => r[0] as HTMLImageElement | null);

export async function drawCard(canvas: HTMLCanvasElement, shape: Shape, d: CardData, who: HTMLImageElement | null) {
  const logo = await prepare(); const [W, H] = SIZES[shape]; canvas.width = W; canvas.height = H; const c = canvas.getContext("2d")!; const tall = shape === "story"; const M = 72; const inner = W - 2 * M; const s = d.stats;
  const box = (x: number, y: number, w: number, h: number, r: number, fill: string, stroke?: string) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = 3; c.stroke(); } };
  const say = (t: string, x: number, y: number, f: string, color = C.ink, align: CanvasTextAlign = "left") => { c.font = f; c.fillStyle = color; c.textAlign = align; c.textBaseline = "alphabetic"; c.fillText(t, x, y); return c.measureText(t).width; };
  /** The largest size, up to `px`, at which the text fits. Past the smallest it ends in an ellipsis. */
  const fit = (t: string, x: number, y: number, w: number, px: number, min: number, color = C.ink, align: CanvasTextAlign = "left") => { let n = px; for (c.font = font(n); n > min && c.measureText(t).width > w; c.font = font(n)) n -= 2; let u = t; while (u.length > 1 && c.measureText(u).width > w) u = u.slice(0, -2).trimEnd() + "…"; say(u, x, y, font(n), color, align); };

  // Backdrop: slate with a quiet grid and one line of signal along the top.
  c.fillStyle = C.back; c.fillRect(0, 0, W, H); c.strokeStyle = "rgba(111,131,150,.10)"; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= W; x += 60) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = 0; y <= H; y += 60) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke(); c.fillStyle = C.cyan; c.fillRect(0, 0, W, 10);

  // Top: brand and certification. A story leaves room for the controls apps draw over it.
  const top = tall ? 210 : 64; if (logo) c.drawImage(logo, M, top, 72, 72); say("ByteSized", M + (logo ? 90 : 0), top + 54, font(52)); c.font = font(38); const bw = c.measureText(d.cert).width + 56; box(W - M - bw, top + 3, bw, 66, 16, "#153c4a", C.cyan); say(d.cert, W - M - bw / 2, top + 50, font(38), C.cyan, "center");

  // Middle: character, name and level count.
  const big = String(s.cleared), of = ` / ${s.total}`; const count = (x: number, y: number, px: number, align: "left" | "center") => { c.font = font(px); const a = c.measureText(big).width; c.font = font(px * 0.5); const b = c.measureText(of).width; const from = align === "left" ? x : x - (a + b) / 2; say(big, from, y, font(px), C.cyan); say(of, from + a, y, font(px * 0.5), C.muted); };
  let y: number;
  if (tall) { if (who) c.drawImage(who, W / 2 - 292, 289, 585, 603); fit(d.name, W / 2, 960, inner, 84, 40, C.ink, "center"); count(W / 2, 1130, 170, "center"); say("levels cleared", W / 2, 1186, font(38, 400, SANS), C.muted, "center"); y = 1232; }
  else { if (who) c.drawImage(who, M - 37, 147, 414, 427); const x = 452; fit(d.name, x, 266, W - M - x, 68, 34); count(x, 430, 160, "left"); say("levels cleared", x, 484, font(36, 400, SANS), C.muted); y = 592; }

  // Progress, with a mark at every Checkpoint.
  box(M, y, inner, 26, 13, C.line); const done = Math.max(0, Math.min(1, s.cleared / s.total)); if (done > 0) { c.save(); c.beginPath(); c.roundRect(M, y, inner, 26, 13); c.clip(); c.fillStyle = C.green; c.fillRect(M, y, inner * done, 26); c.restore(); } c.fillStyle = C.back; for (let n = 5; n < s.total; n += 5) c.fillRect(M + (inner * n) / s.total - 1.5, y, 3, 26);

  // Three numbers.
  const gap = 20, tw = (inner - 2 * gap) / 3, th = tall ? 196 : 158; y += tall ? 62 : 54;
  ([[String(s.checkpoints), s.checkpoints === 1 ? "Checkpoint" : "Checkpoints", C.amber], [String(s.days), s.streak > 1 ? `study days, ${s.streak} in a row` : s.days === 1 ? "study day" : "study days", C.cyan], [s.accuracy === null ? "–" : `${s.accuracy}%`, "mastery accuracy", C.green]] as const).forEach(([v, l, color], i) => { const x = M + i * (tw + gap); box(x, y, tw, th, 22, C.panel, C.line); say(v, x + 26, y + (tall ? 100 : 80), font(tall ? 88 : 74), color); let n = tall ? 30 : 28; for (c.font = font(n, 400, SANS); n > 19 && c.measureText(l).width > tw - 48; c.font = font(n, 400, SANS)) n--; say(l, x + 26, y + th - (tall ? 38 : 30), font(n, 400, SANS), C.muted); });
  y += th + gap;

  // Strongest domain.
  const dh = tall ? 140 : 100; box(M, y, inner, dh, 22, C.panel, C.line); const label = "Strongest domain"; if (tall) { say(label, M + 28, y + 52, font(30, 400, SANS), C.muted); fit(s.strongest ?? "Still finding out", M + 28, y + 108, inner - 56, 48, 28); } else { const w = say(label, M + 26, y + 62, font(28, 400, SANS), C.muted); fit(s.strongest ?? "Still finding out", W - M - 26, y + 64, inner - w - 84, 40, 24, C.ink, "right"); } y += dh;

  // Footer: the address, and a code to scan if the learner wants one.
  const side = tall ? 150 : 104; const base = tall ? y + 36 : H - 28 - side; if (d.qr) { const qr = encode(SITE, { ecc: "M", border: 2 }); const px = side / qr.size; box(W - M - side, base, side, side, 10, "#ffffff"); c.fillStyle = "#0b1118"; qr.data.forEach((row, r) => row.forEach((on, q) => { if (on) c.fillRect(W - M - side + q * px, base + r * px, px + 0.4, px + 0.4); })); }
  const mid = base + side / 2; say("Pass the exam. Keep the skill.", M, mid - 4, font(tall ? 38 : 32)); say(SITE.replace("https://", ""), M, mid + (tall ? 42 : 36), font(tall ? 30 : 26, 400, SANS), C.muted);
}
export const toFile = (canvas: HTMLCanvasElement, format: Format, name: string) => new Promise<File>((done, fail) => canvas.toBlob(b => (b ? done(new File([b], `${name}.${format}`, { type: b.type })) : fail(new Error("The image could not be made"))), format === "png" ? "image/png" : "image/jpeg", 0.92));

// ---------- handing it over ----------
type Native = { isNativePlatform?: () => boolean; Plugins?: { Filesystem?: { writeFile(o: { path: string; data: string; directory: string }): Promise<{ uri: string }> }; Share?: { share(o: { title?: string; files?: string[]; url?: string }): Promise<unknown> } } };
const native = () => { const c = (window as { Capacitor?: Native }).Capacitor; return c?.isNativePlatform?.() ? c : null; };
const base64 = (f: File) => new Promise<string>((done, fail) => { const r = new FileReader(); r.onload = () => done(String(r.result).split(",")[1]); r.onerror = () => fail(r.error); r.readAsDataURL(f); });
/** shared: a share sheet took it. saved: it went to the downloads. closed: the learner changed their mind. hold: this app shell can do neither, so the image is shown to save by hand. */
export type Outcome = "shared" | "saved" | "closed" | "hold";
export function download(f: File): Outcome {
  if (native()) return "hold"; // an app's web view ignores download links
  const a = document.createElement("a"); const url = URL.createObjectURL(f); a.href = url; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60_000); return "saved";
}
export async function share(f: File, title: string): Promise<Outcome> {
  const app = native()?.Plugins;
  try {
    if (app?.Filesystem && app.Share) { const { uri } = await app.Filesystem.writeFile({ path: f.name, data: await base64(f), directory: "CACHE" }); await app.Share.share({ title, files: [uri] }); return "shared"; }
    if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], title }); return "shared"; }
  } catch (e) { if (/abort|cancel/i.test(`${(e as Error)?.name} ${(e as Error)?.message}`)) return "closed"; }
  return download(f);
}
