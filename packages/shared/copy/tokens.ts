/** The colors of src/index.css, for apps without a style sheet. tests/parity.test.ts compares the two, so they cannot drift apart. */
const FILLS = { rail: "#0B1118", "on-rail": "#E2EBF2", signal: "#35D0DC", cobalt: "#3B63E0", phosphor: "#3FD98A", amber: "#FFB84D", coral: "#FF6B5E", "on-fill": "#081820", "on-cobalt": "#FFFFFF" };
/** The color behind the splash screens, the same on every theme, so nothing flashes on the way in. */
export const CANVAS = "#10171F";
export const DARK = { ...FILLS, canvas: "#10171F", surface: "#18222D", raised: "#212E3B", ink: "#EDF3F7", muted: "#A5B4C2", line: "#2C3B4A", edge: "#6F8396", primary: "#35D0DC", "on-primary": "#06232A", tint: "#153C4A", ok: "#5FE3A1", "ok-bg": "#123A2A", due: "#FFC45C", "due-bg": "#42300F", miss: "#FF9C94", "miss-bg": "#4A1F22", info: "#B9C8FF", "info-bg": "#233056", stage: "#243444" };
export type Token = keyof typeof DARK;
export const LIGHT: Record<Token, string> = { ...FILLS, canvas: "#F1F5F8", surface: "#FFFFFF", raised: "#E6EDF3", ink: "#14202B", muted: "#4C5D6C", line: "#D6E0E8", edge: "#738799", primary: "#006A76", "on-primary": "#FFFFFF", tint: "#D3F1F4", ok: "#0A6540", "ok-bg": "#D6F5E4", due: "#744800", "due-bg": "#FFEDCC", miss: "#A82626", "miss-bg": "#FDE3E1", info: "#2A48B8", "info-bg": "#E0E7FF", stage: "#D0DEE9" };
