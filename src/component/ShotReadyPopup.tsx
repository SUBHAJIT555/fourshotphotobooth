"use client";

import { AnimatePresence, motion } from "framer-motion";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function readyCopy(shotIndex: number) {
  if (shotIndex >= 3) return "Get Ready for the Last Shot";
  const ordinals = ["1st", "2nd", "3rd"];
  return `Get Ready for the ${ordinals[shotIndex]} Shot`;
}

type ShotReadyPopupProps = {
  open?: boolean;
  shotIndex: number;
};

/**
 * Video-matched ready prompt: orange panel, white border + text.
 * Smooth cubic-bezier enter/exit — no blink.
 */
export default function ShotReadyPopup({ open, shotIndex }: ShotReadyPopupProps) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="absolute inset-0 z-30 flex items-center justify-center px-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          <motion.div
            className="absolute inset-0 rounded-3xl bg-black/35"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
          />

          <motion.div
            className="relative z-10 w-[min(92%,420px)] rounded-xl border-[3px] border-white bg-[#FF5900] px-6 py-7 text-center shadow-[0_10px_28px_rgba(255,89,0,0.35)]"
            initial={{ opacity: 0, y: 22, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <p className="text-[clamp(1.35rem,4.2vw,2rem)] font-bold leading-snug tracking-wide text-white">
              {readyCopy(shotIndex)}
            </p>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}