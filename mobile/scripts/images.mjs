// Draws the app icon, the adaptive icon layers and the splash picture from the web app's own icon. Run with: npm run images
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const svg = readFileSync(new URL("../../public/icon.svg", import.meta.url), "utf8"); const art = svg.replace(/<rect width="120" height="120"[^>]*\/>/, "");
const square = svg.replace('rx="26"', 'rx="0"'), inset = art.replace('viewBox="0 0 120 120"', 'viewBox="-45 -45 210 210"'); // Android may crop an adaptive icon to its middle two thirds
const PICTURES = { icon: [square, 1024], "icon-front": [inset, 1024], "icon-mono": [inset, 1024, true], splash: [art, 512] };
const browser = await chromium.launch(); const page = await browser.newPage();
for (const [name, [body, size, mono]] of Object.entries(PICTURES)) {
  await page.setViewportSize({ width: size, height: size }); await page.setContent(`<style>*{margin:0}svg{display:block;width:${size}px;height:${size}px;}</style>${body}`);
  if (mono) await page.evaluate(async ([text, size]) => { // light parts turn white and dark parts turn clear, so the face still shows in one color
    const img = new Image(); img.src = `data:image/svg+xml,${encodeURIComponent(text.replace("<svg ", `<svg width="${size}" height="${size}" `))}`; await img.decode(); const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d"); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, size, size);
    for (let i = 0; i < d.data.length; i += 4) { const light = (d.data[i] * 0.3 + d.data[i + 1] * 0.6 + d.data[i + 2] * 0.1) / 255; d.data[i + 3] *= Math.min(1, Math.max(0, (light - 0.2) / 0.2)); d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; } g.putImageData(d, 0, 0); document.body.replaceChildren(c); }, [body, size]);
  writeFileSync(new URL(`../assets/${name}.png`, import.meta.url), await page.screenshot({ omitBackground: name !== "icon" }));
}
await browser.close();
