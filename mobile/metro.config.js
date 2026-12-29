const { getDefaultConfig } = require("expo/metro-config");
const path = require("node:path");

/** The app reads packages/shared straight from the repository, so a change there is in the next bundle with nothing to publish or copy. */
const config = getDefaultConfig(__dirname); const shared = path.resolve(__dirname, "../packages/shared"); const own = path.resolve(__dirname, "node_modules");
config.resolver.assetExts.push("wasm", "pack"); // wasm is for the browser preview only, and .pack files are the exams that ship with the app
config.watchFolders = [shared];
config.resolver.nodeModulesPaths = [own];
const HERE = { "@bytesized/platform": "src/platform/index.ts", "@bytesized/material": "src/platform/material.ts" };
config.resolver.resolveRequest = (context, name, platform) => {
  if (HERE[name]) return { type: "sourceFile", filePath: path.join(__dirname, HERE[name]) };
  if (name.startsWith("~/")) return context.resolveRequest(context, path.join(__dirname, "src", name.slice(2)), platform);
  if (name === "idb" && platform !== "web") return { type: "sourceFile", filePath: path.join(__dirname, "src/platform/idb.ts") }; // the same calls, kept in SQLite
  if (name.startsWith("@bytesized/shared/")) return context.resolveRequest(context, path.join(shared, name.slice("@bytesized/shared/".length)), platform);
  // Shared code uses this app's own React and Supabase, never the web app's.
  if (context.originModulePath.startsWith(shared) && !name.startsWith(".") && !path.isAbsolute(name)) return context.resolveRequest({ ...context, originModulePath: path.join(__dirname, "index.ts") }, name, platform);
  return context.resolveRequest(context, name, platform);
};
module.exports = config;
