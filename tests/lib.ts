import { readMaterial } from "../scripts/material";
import { buildStudy } from "../shared/library";
import type { Cert } from "../shared/types";
import { CERTS } from "../shared/vendor";
export const material = readMaterial(); export const { almanac, lessons, questions, base, seedRows } = material; export { CERTS };
export const outline = (c: Cert) => base.outlines[c];
/** The same four closed libraries the app builds. */
export const study = buildStudy(base, [], [], []); export const { libs, campaigns } = study;
