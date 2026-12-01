"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Poppins } from "next/font/google";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["600", "700"],
});

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function readyLines(shotIndex: number) {
  if (shotIndex >= 3) return { title: "Get Ready", detail: "for the Last Shot" };
  const ordinals = ["1st", "2nd", "3rd"];
  return { title: "Get Ready", detail: `for the ${ordinals[shotIndex]} Shot` };
}

type ShotReadyPopupProps = {
  open?: boolean;
  shotIndex: number;
};

export default function ShotReadyPopup({ open, shotIndex }: ShotReadyPopupProps) {
  const copy = readyLines(shotIndex);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className={`${poppins.className} absolute inset-0 z-40 flex items-center justify-center overflow-hidden rounded-[1.8rem] px-6`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          <motion.div
            className="absolute inset-0 bg-black/25"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
          />

          <motion.div
            className="relative z-10 w-[min(86vw,680px)] rounded-[2rem] border-[6px] border-white bg-[#FEF1E7] px-8 py-10 text-center shadow-[0_16px_32px_rgba(74,13,16,0.18)]"
            initial={{ opacity: 0, y: 22, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <p className="text-[clamp(2.6rem,7vw,4.2rem)] font-bold leading-[1.05] text-[#FF5900]">
              {copy.title}
            </p>
            <p className="mt-2 text-[clamp(1.7rem,4.6vw,2.6rem)] font-semibold leading-tight text-[#FF5900]">
              {copy.detail}
            </p>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
