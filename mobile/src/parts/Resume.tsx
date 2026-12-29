import { useRuns } from "@bytesized/shared/app/drafts";
import { canEnter, resumeLink, resumeText } from "@bytesized/shared/app/session";
import type { Cert } from "@bytesized/shared/types";
import { go, Icon, Press, T, V } from "~/ui/kit";
import { play } from "~/ui/sound";

/** One tap back into whatever was left open. Shown on Home, so nothing half done is ever out of sight. */
export default function Resume({ cert }: { cert: Cert }) {
  const d = useRuns(cert).find(d => canEnter(cert, d)); if (!d) return null;
  return <Press accessibilityRole="link" onPress={() => { play("page"); go(resumeLink(d)); }} c="card min-h-20 flex-row items-center gap-4 border-primary p-4"><Icon name="bolt" c="size-8 text-primary" /><V c="flex-1"><T c="font-display text-lg font-bold leading-tight">Resume where you left off</T><T c="text-sm text-muted">{resumeText(d)}</T></V><Icon name="next" c="size-5 text-muted" /></Press>;
}
