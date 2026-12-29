import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { nativeRoutes, webRoutes } from "../scripts/parity.mjs";
import { DOORS, isDoor, turnedTo } from "../packages/shared/doors";

const out = { member: false, resetting: false, admin: false }, inside = { ...out, member: true }, halfway = { ...inside, resetting: true }, overseer = { ...inside, admin: true };
test("without an account every page of both apps leads to the log-in page, except the ones for getting in", () => {
  const all = [...new Set([...webRoutes(), ...nativeRoutes()])].map(r => r.replace(/:\w+/, "7")); expect(all.length).toBeGreaterThan(25);
  for (const at of all) { expect(turnedTo(at, out), at).toBe(DOORS.includes(at) ? null : "/login"); expect(turnedTo(at, inside), at).toBeNull(); }
  expect([...DOORS].sort()).toEqual(["/auth", "/auth/confirm", "/forgot-password", "/login", "/reset-password", "/signup"]);
  for (const at of ["/home/", "/login/../home", "/play?mode=level", "/nowhere", "//home", "/LOGIN/x"]) expect(turnedTo(at, out), at).toBe("/login"); expect(isDoor("/login/?from=/home")).toBe(true);
});
test("a super admin opens the console and their own settings, and no page of study", () => {
  const all = [...new Set([...webRoutes(), ...nativeRoutes()])].map(r => r.replace(/:\w+/, "7")).filter(r => !isDoor(r)); const mine = all.filter(at => turnedTo(at, overseer) === null); expect(mine.sort()).toEqual(["/account", "/console", "/console/7"]);
  for (const at of all) if (!mine.includes(at)) expect(turnedTo(at, overseer), at).toBe("/console"); expect(turnedTo("/consoles", overseer)).toBe("/console"); expect(turnedTo("/console", { ...overseer, resetting: true })).toBe("/reset-password"); expect(turnedTo("/console", { ...overseer, member: false })).toBe("/login");
});
test("a reset link opens the new password page and nothing else until it is set", () => { for (const at of ["/", "/home", "/login", "/account", "/console", "/welcome"]) expect(turnedTo(at, halfway)).toBe("/reset-password"); expect(turnedTo("/reset-password", halfway)).toBeNull(); });
test("no phone page is left outside the wall", () => {
  const layout = readFileSync("mobile/src/app/_layout.tsx", "utf8"); const members = new Set([...layout.match(/const MEMBERS = \[(.*?)\];/s)![1].matchAll(/"([^"]+)"/g)].map(m => m[1])).add("(tabs)").add("play"); for (const n of layout.match(/const ADMINS = \[(.*?)\];/s)![1].matchAll(/"([^"]+)"/g)) members.add(n[1]);
  const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap(f => (f.name === "(tabs)" ? ["(tabs)"] : f.isDirectory() ? files(`${dir}/${f.name}`).map(x => `${f.name}/${x}`) : [f.name.replace(/\.tsx$/, "")])).filter(n => !/^[_+]/.test(n));
  const open = files("mobile/src/app").filter(f => !members.has(f)); expect(open.sort()).toEqual(["auth", "auth/confirm", "forgot-password", "index", "login", "reset-password", "signup"]); for (const m of members) expect(files("mobile/src/app"), m).toContain(m);
  expect(layout).toMatch(/<Stack\.Protected guard=\{inside && !admin\}>.*MEMBERS\.map/s); expect(layout).toMatch(/<Stack\.Protected guard=\{inside && admin\}>\{ADMINS\.map/);
});
test("neither app offers a way in without an account", () => { const all = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap(f => (f.isDirectory() ? all(`${dir}/${f.name}`) : /\.tsx?$/.test(f.name) ? [`${dir}/${f.name}`] : [])); for (const f of [...all("src"), ...all("mobile/src"), ...all("packages/shared")]) expect(readFileSync(f, "utf8"), f).not.toMatch(/as a guest[ ,.]|Just looking|Continue on this device|accountRequired/i); });
