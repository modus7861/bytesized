import { z } from "zod";

const base = {
  prompt: z.string().min(5), misconception_tag: z.string().min(2), explanation: z.string().min(5),
  refs: z.array(z.string()).optional(), // NIST, OWASP or MITRE ATT&CK sources shown after the answer
};
export const LogPayload = z.object({ ...base, lines: z.array(z.string()).min(2), answers: z.array(z.number().int().nonnegative()).min(1) })
  .refine(p => p.answers.every(i => i < p.lines.length), "answer index out of range");
const usesPalette = (tokens: string[], answer: string[]) => { const left = [...tokens]; return answer.every(t => { const i = left.indexOf(t); if (i < 0) return false; left.splice(i, 1); return true; }); };
export const CommandPayload = z.object({ ...base, tokens: z.array(z.string()).min(2), answer: z.array(z.string()).min(1), alternatives: z.array(z.array(z.string()).min(1)).optional() })
  .refine(p => [p.answer, ...(p.alternatives ?? [])].every(a => usesPalette(p.tokens, a)), "answer uses tokens not in the palette");
export const PolicyPayload = z.object({ ...base, options: z.array(z.string()).min(2), answer: z.number().int().nonnegative() })
  .refine(p => p.answer < p.options.length, "answer index out of range");

export const Scenario = z.object({
  id: z.string().uuid().optional(), cert_code: z.enum(["CC", "SEC+", "CYSA+", "PT+"]), slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(3), schema_version: z.number().int().default(1),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  kind: z.enum(["log", "command", "policy"]), payload: z.unknown(),
}).superRefine((s, ctx) => {
  const r = { log: LogPayload, command: CommandPayload, policy: PolicyPayload }[s.kind].safeParse(s.payload);
  if (!r.success) r.error.issues.forEach(i => ctx.addIssue({ code: "custom", message: i.message, path: ["payload", ...i.path] }));
});
