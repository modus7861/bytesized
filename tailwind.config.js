// Colors are CSS variables set in src/index.css, so light and dark share every class name.
const v = n => `rgb(var(--${n}) / <alpha-value>)`;
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { ink: v("ink"), paper: v("paper"), surface: v("surface"), line: v("line"), muted: v("muted"), mark: v("mark"), "mark-ink": v("mark-ink") },
    fontFamily: { display: ['"Bricolage Grotesque"', "system-ui", "sans-serif"], sans: ['"Atkinson Hyperlegible"', "system-ui", "sans-serif"] },
  } },
};
