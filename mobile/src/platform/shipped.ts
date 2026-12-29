import { Asset } from "expo-asset";
import type { Cert } from "@bytesized/shared/types";
import { readAsset } from "./device";

/** The four exams that come inside the app, one file each, so a first lesson never waits for the site. Written by npm run mobile:manifest. */
const FILES: Record<Cert, number> = {
  CC: require("../../assets/packs/isc2_cc.pack"), "SEC+": require("../../assets/packs/security_plus.pack"), "CYSA+": require("../../assets/packs/cysa_plus.pack"), "PT+": require("../../assets/packs/pentest_plus.pack"),
};
export async function shippedText(cert: Cert): Promise<string> { const a = Asset.fromModule(FILES[cert]); await a.downloadAsync(); return readAsset(a.localUri ?? a.uri); }
