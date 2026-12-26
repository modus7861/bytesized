import { useState } from "react";
import { Modal } from "react-native";
import type { Cert } from "@bytesized/shared/types";
import { Btn, Icon, InkRoot } from "~/ui/kit";
import { play } from "~/ui/sound";
import ShareDialog from "./ShareDialog";

/** Opens the progress image. */
export default function ShareProgress({ cert, c = "" }: { cert: Cert; c?: string }) {
  const [open, setOpen] = useState(false); const close = () => setOpen(false);
  return <><Btn c={c} onPress={() => { play("tap"); setOpen(true); }}><Icon name="share" c="size-5" />Share progress</Btn><Modal visible={open} animationType="slide" statusBarTranslucent navigationBarTranslucent onRequestClose={close}><InkRoot>{open && <ShareDialog cert={cert} onClose={close} />}</InkRoot></Modal></>;
}
