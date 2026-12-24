import { lazy, Suspense, useState } from "react";
import type { Cert } from "../../shared/types";
import { play } from "../lib/sound";
import Icon from "./Icon";

const ShareDialog = lazy(() => import("./ShareDialog"));
/** Opens the progress image. The drawing code loads on first use and is cached for offline. */
export default function ShareProgress({ cert, className = "btn" }: { cert: Cert; className?: string }) {
  const [open, setOpen] = useState(false);
  return <><button type="button" className={className} onClick={() => { play("tap"); setOpen(true); }}><Icon name="share" className="size-5" />Share progress</button>{open && <Suspense fallback={null}><ShareDialog cert={cert} onClose={() => setOpen(false)} /></Suspense>}</>;
}
