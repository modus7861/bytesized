// Every color is a semantic token defined in src/index.css, so both themes share all class names. See docs/design-system.md.
const names = ["canvas", "surface", "raised", "ink", "muted", "line", "edge", "primary", "on-primary", "tint", "ok", "ok-bg", "due", "due-bg", "miss", "miss-bg", "info", "info-bg", "stage", "rail", "on-rail", "signal", "cobalt", "on-cobalt", "phosphor", "amber", "coral", "on-fill"];
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}", "./packages/shared/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: Object.fromEntries(names.map(n => [n, `rgb(var(--${n}) / <alpha-value>)`])),
    fontFamily: {
      display: ['"IBM Plex Sans Condensed"', "system-ui", "sans-serif"],
      sans: ['"IBM Plex Sans"', "system-ui", "sans-serif"],
      mono: ['"IBM Plex Mono"', "ui-monospace", "monospace"],
    },
  } },
};
