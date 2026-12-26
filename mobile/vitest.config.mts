import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));
/** Storage and downloads run for real here, on Node's own SQLite in place of the phone's. */
export default defineConfig({
  resolve: { alias: [
    { find: /^@bytesized\/shared\/art\/character$/, replacement: at("../packages/shared/art/character.tsx") }, { find: /^@bytesized\/shared\/(.*)$/, replacement: `${at("../packages/shared")}/$1.ts` },
    { find: "@bytesized/platform", replacement: at("tests/stand-ins/platform.ts") }, { find: "@bytesized/material", replacement: at("src/platform/material.ts") }, { find: /^idb$/, replacement: at("src/platform/idb.ts") },
    { find: "./engine", replacement: at("tests/stand-ins/engine.ts") }, { find: "./shipped", replacement: at("tests/stand-ins/shipped.ts") }, { find: "./device", replacement: at("tests/stand-ins/device.ts") }, { find: "expo-crypto", replacement: at("tests/stand-ins/crypto.ts") }, { find: /^\.\/index$/, replacement: at("tests/stand-ins/platform.ts") },
    { find: /^~\/(.*)$/, replacement: `${at("src")}/$1` },
    { find: /^react$/, replacement: at("node_modules/react") }, { find: "@supabase/supabase-js", replacement: at("node_modules/@supabase/supabase-js") },
  ] },
  define: { __DEV__: "false" },
  test: { include: ["tests/**/*.test.ts"], server: { deps: { inline: [/@bytesized/] } } },
});
