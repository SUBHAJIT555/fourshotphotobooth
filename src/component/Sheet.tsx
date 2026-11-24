import { motion, AnimatePresence } from "framer-motion";
import { IoMdClose } from "react-icons/io";
import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { enableDragScroll } from "../utils/dragScroll";

type SheetSide = "top" | "bottom";

type SheetProps = {
  isOpen?: boolean;
  onClose: () => void;
  children?: ReactNode;
  side?: SheetSide;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
};

export default function Sheet({
  isOpen,
  onClose,
  children,
  side = "bottom",
  activeTab,
  onTabChange,
}: SheetProps) {
  void activeTab;
  void onTabChange;

  const isTop = side === "top";
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      enableDragScroll(scrollRef.current);
      scrollRef.current.style.cursor = "none";
    }
  }, [isOpen]);

  const sheetVariants = {
    hidden: { y: isTop ? "-100%" : "100%" },
    visible: { y: 0 },
    exit: { y: isTop ? "-100%" : "100%" },
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[40] "
            onClick={onClose}
          />

          <motion.div
            variants={sheetVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className={`
              fixed 
              ${isTop ? "top-0 rounded-b-3xl" : "bottom-0 rounded-t-3xl"} 
              left-0 right-0 bg-white mx-4 z-[50]
            `}
            style={{ maxHeight: "75vh" }}
          >
            <div className="flex justify-end p-4">
              <button
                onClick={onClose}
                className="w-9 h-9 bg-[#FF5900] text-white rounded-full flex items-center justify-center hover:bg-[#e04d00]"
              >
                <IoMdClose className="text-lg" />
              </button>
            </div>

            <div
              ref={scrollRef}
              className="overflow-y-auto px-4 pb-5 h-full select-none "
              style={{
                WebkitOverflowScrolling: "auto",
              }}
            >
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}