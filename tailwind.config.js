// Every color is a semantic token defined in src/index.css, so light and dark share all class names. See docs/design-system.md.
const names = ["canvas", "surface", "ink", "muted", "line", "edge", "primary", "on-primary", "tint", "ok", "ok-bg", "due", "due-bg", "miss", "miss-bg", "info", "info-bg", "stage", "rail", "on-rail", "kalamansi", "mangga", "gumamela", "on-fill"];
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: Object.fromEntries(names.map(n => [n, `rgb(var(--${n}) / <alpha-value>)`])),
    fontFamily: {
      display: ['"Barlow Semi Condensed"', "system-ui", "sans-serif"],
      sans: ['"Atkinson Hyperlegible"', "system-ui", "sans-serif"],
      mono: ['"Atkinson Hyperlegible Mono"', "ui-monospace", "monospace"],
    },
  } },
};
